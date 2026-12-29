import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import {createWorker} from '../src/index.mjs';
import {RETRY_CRON} from '../src/queue.mjs';

// Form -> transport -> Worker -> SQLite in memory, with a simulated Resend. Nothing leaves this process.
const read=path=>readFileSync(new URL(path,import.meta.url),'utf8');
const endpoint='https://formawww-contact.example.workers.dev/contact', origin='https://formawww.pl';

function transport(fetch) {
  const window={setTimeout,clearTimeout};
  vm.runInNewContext(read('../../js/contact-transport.js'),{window,URL,AbortController,fetch});
  return window.FormaWWWContactTransport;
}
const answer=(status,body,stored)=>async()=>Response.json(body,{status,headers:stored===undefined ? {} : {'X-Contact-Stored':stored}});

for (const [status,code] of [[409,'pending'],[409,'delivery_unknown'],[429,'rate_limited'],[502,'delivery_failed'],[503,'delivery_unknown'],[504,'delivery_unknown']]) {
  test('transport: '+status+' '+code+' counts as stored only with the header',async()=>{
    const body={accepted:false,code};
    assert.equal((await transport(answer(status,body,'1')).submit({},{endpoint})).mode,'stored');
    for (const value of [undefined,'0','true']) await assert.rejects(transport(answer(status,body,value)).submit({},{endpoint}),error=>error.code===code);
  });
}
test('transport: the header never hides acceptance or field errors',async()=>{
  assert.equal((await transport(answer(200,{accepted:true},'1')).submit({},{endpoint})).mode,'accepted');
  assert.equal((await transport(answer(422,{errors:{email:'Popraw'}},'1')).submit({},{endpoint})).mode,'invalid');
});

function page(fetch) {
  const node=()=>({hidden:true,attrs:{},dataset:{},events:{},children:[],textContent:'',
    setAttribute(k,v){this.attrs[k]=v;},removeAttribute(k){delete this.attrs[k];},getAttribute(k){return this.attrs[k]??null;},
    addEventListener(k,f){this.events[k]=f;},focus(){this.focused=true;},append(x){this.children.push(x);},
    replaceChildren(){this.children=[];},get childElementCount(){return this.children.length;}});
  const values={service:'redesign',website:'',name:'Anna',company:'',email:'anna@example.com',phone:'',message:'Proszę o kontakt w sprawie strony.',fax_number:''};
  const ids=new Map(),redirects=[];
  const fields=Object.fromEntries(Object.entries(values).map(([name,value])=>{
    ids.set('ct-'+name+'-error',node());
    return [name,Object.assign(node(),{id:'ct-'+name,name,value,required:false,maxLength:5000,minLength:0,validity:{typeMismatch:false}})];
  }));
  const nodes=Object.fromEntries(['contact-submit','submit-label','form-status','error-summary','error-list'].map(k=>['[data-'+k+']',node()]));
  const form=Object.assign(node(),{dataset:{contactEndpoint:endpoint},elements:{namedItem:name=>fields[name]},querySelector:s=>nodes[s]});
  const window={setTimeout,clearTimeout,location:{assign:url=>redirects.push(url)}};
  const context=vm.createContext({window,URL,AbortController,fetch,document:{querySelector:s=>s==='[data-contact-form]' ? form : null,getElementById:id=>ids.get(id)??null,createElement:node}});
  vm.runInContext(read('../../js/contact-transport.js'),context);vm.runInContext(read('../../js/contact-form.js'),context);
  return {fields,redirects,status:nodes['[data-form-status]'],button:nodes['[data-contact-submit]'],label:nodes['[data-submit-label]'],submit:()=>form.events.submit({preventDefault(){}})};
}
function server(t) {
  const db=new DatabaseSync(':memory:');db.exec(read('../schema.sql'));t.after(()=>db.close());t.mock.method(console,'info',()=>{});
  const s={db,time:Date.UTC(2026,11,29,12),mails:0,requests:0,resend:()=>Response.json({},{status:429})};
  const worker=createWorker({now:()=>s.time,fetchImpl:async()=>{s.mails++;return s.resend();}});
  const env={FORM_ENABLED:'true',ALLOWED_ORIGINS:origin,FROM_EMAIL:'formularz@send.formawww.pl',ABUSE_SECRET:'offline-stored-secret-not-for-production-1',RESEND_API_KEY:'re_OFFLINE_TEST_NOT_A_REAL_KEY',
    REQUEST_LIMITER:{limit:async()=>({success:true})},SITE_LIMITER:{limit:async()=>({success:true})},
    CONTACT_DB:{prepare:sql=>({bind:(...v)=>({first:async()=>db.prepare(sql).get(...v)||null,run:async()=>({success:true,meta:{changes:Number(db.prepare(sql).run(...v).changes)}})})})}};
  s.fetch=async(url,init)=>{s.requests++;return worker.fetch(new Request(url,{...init,headers:{...init.headers,Origin:origin,'CF-Connecting-IP':'192.0.2.1'}}),env,{waitUntil(){}});};
  s.cron=async()=>{const tasks=[];await worker.scheduled({cron:RETRY_CRON},env,{waitUntil:p=>tasks.push(p)});await Promise.all(tasks);};
  return s;
}
test('failed e-mail: the visitor is told the truth, cannot double-send, and the inquiry arrives later',async t=>{
  const s=server(t),p=page(s.fetch);await p.submit();
  assert.deepEqual(p.redirects,[],'no thank-you page without confirmed sending');
  assert.match(p.status.textContent,/zostało zapisane/);assert.equal(p.status.dataset.error,'false');assert.equal(p.status.focused,true);
  assert.equal(p.button.disabled,true);assert.equal(p.label.textContent,'Zgłoszenie zapisane');
  assert.equal(p.fields.message.value,'Proszę o kontakt w sprawie strony.');
  p.fields.message.events.input();assert.match(p.status.textContent,/zostało zapisane/);
  await p.submit();assert.equal(s.requests,1);
  s.resend=()=>Response.json({id:'offline'});s.time+=10*60_000;await s.cron();
  assert.equal(s.mails,2);const row=s.db.prepare('SELECT status,payload FROM contact_submissions').get();assert.equal(row.status,'sent');assert.equal(row.payload,null);
});
test('database failure: nothing is claimed to be stored and the visitor can retry',async t=>{
  const s=server(t);s.db.exec('DROP TABLE contact_submissions');const p=page(s.fetch);await p.submit();
  assert.deepEqual(p.redirects,[]);assert.equal(p.status.dataset.error,'true');assert.doesNotMatch(p.status.textContent,/zostało zapisane/);assert.equal(p.button.disabled,false);assert.equal(s.mails,0);
});
