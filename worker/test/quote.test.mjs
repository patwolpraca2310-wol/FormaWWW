import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import {createWorker,validate} from '../src/index.mjs';
import {RETRY_CRON,RETRY_DELAYS} from '../src/queue.mjs';
const P=globalThis.FormaPricing,origin='https://formawww.pl';
const contact={service:'new-website',website:'',name:'Anna',company:'',email:'anna@example.com',phone:'',message:'',fax_number:''};
const quote=(change={},amounts={})=>{const selection={...P.DEFAULT,...change},e=P.estimate(selection);return {version:P.CONFIG.version,selection,once:e.once,monthly:e.monthly,...amounts};};

function fixture(t) {
  const db=new DatabaseSync(':memory:');db.exec(readFileSync(new URL('../schema.sql',import.meta.url),'utf8'));t.after(()=>db.close());t.mock.method(console,'info',()=>{});
  const f={db,mails:[],time:Date.UTC(2026,11,29,12),resend:()=>Response.json({id:'offline-only'})};
  const worker=createWorker({now:()=>f.time,fetchImpl:async(_url,init)=>{f.mails.push({...JSON.parse(init.body),key:init.headers['Idempotency-Key']??new Headers(init.headers).get('Idempotency-Key')});return f.resend();}});
  const env={FORM_ENABLED:'true',ALLOWED_ORIGINS:origin,FROM_EMAIL:'formularz@send.formawww.pl',ABUSE_SECRET:'offline-quote-secret-not-for-production-1',RESEND_API_KEY:'re_OFFLINE_TEST_NOT_A_REAL_KEY',
    REQUEST_LIMITER:{limit:async()=>({success:true})},SITE_LIMITER:{limit:async()=>({success:true})},
    CONTACT_DB:{prepare:sql=>({bind:(...v)=>({first:async()=>db.prepare(sql).get(...v)||null,run:async()=>({success:true,meta:{changes:Number(db.prepare(sql).run(...v).changes)}})})})}};
  f.send=body=>worker.fetch(new Request('https://form.example/contact',{method:'POST',headers:{Origin:origin,'Content-Type':'application/json','CF-Connecting-IP':'192.0.2.7'},body:JSON.stringify(body)}),env,{waitUntil(){}});
  f.cron=async()=>{const tasks=[];await worker.scheduled({cron:RETRY_CRON},env,{waitUntil:p=>tasks.push(p)});await Promise.all(tasks);};
  f.rows=()=>db.prepare('SELECT * FROM contact_submissions').all();
  return f;
}

test('inquiry from the calculator: the owner gets contact details, the scope and the price in one plain message',async t=>{
  const f=fixture(t),q=quote({pages:7,extras:['cms','galeria'],links:['mapa'],seo:'lokalne',care:'techniczna'}),r=await f.send({...contact,phone:'+48 600 700 800',company:'Pracownia Test',message:'Zależy mi na prostym języku.',quote:q});
  assert.equal(r.status,200);assert.equal((await r.json()).accepted,true);assert.equal(f.mails.length,1);const m=f.mails[0];
  assert.equal(m.html,undefined);assert.equal(m.reply_to,contact.email);assert.deepEqual(m.to,['patryk.woloszyn@formawww.pl']);
  const space=x=>x.replaceAll('\u00a0',' '),e=P.estimate(q.selection);
  for(const text of ['Zapytanie z kalkulatora wyceny','Imię: Anna','Firma: Pracownia Test','E-mail: anna@example.com','Telefon: +48 600 700 800','Obecna strona: Nie podano','Jednorazowo: '+space(P.range(e.once)),'Miesięcznie: '+space(P.range(e.monthly)),'Liczba podstron: 7','Funkcje: Samodzielna edycja treści, Galeria','Połączenia: Mapa dojazdu','SEO: Widoczność lokalna','Opieka po publikacji: Techniczna','UWAGI KLIENTA\nZależy mi na prostym języku.'])assert.ok(m.text.includes(text),text);
  for(const [label] of P.describe(q.selection))assert.ok(m.text.includes(label+': '),label);
  assert.ok(m.subject.startsWith('FormaWWW: kalkulator, '));assert.ok(m.subject.includes(space(P.range(e.once))));assert.doesNotMatch(m.subject,/[\r\n]/);
  assert.ok(!m.text.includes('Uwaga: klient widział'));assert.equal(m.text.includes('niezatwierdzone'),!P.CONFIG.approved);
});
test('a message is optional with a complete scope, required without it',async t=>{
  const f=fixture(t);assert.equal((await f.send({...contact,quote:quote()})).status,200);assert.ok(f.mails[0].text.endsWith('UWAGI KLIENTA\nBrak'));
  const r=await f.send(contact);assert.equal(r.status,422);assert.ok((await r.json()).errors.message);assert.equal(f.mails.length,1);
});
test('amounts sent by the browser are never trusted, only compared',async t=>{
  const f=fixture(t);await f.send({...contact,quote:quote({}, {once:[1,2],monthly:[0,0],version:'2020-01-01'})});
  const text=f.mails[0].text,real=P.range(P.estimate(P.DEFAULT).once).replaceAll('\u00a0',' ');
  assert.ok(text.includes('Jednorazowo: '+real));assert.ok(text.includes('Uwaga: klient widział na stronie inne kwoty (cennik 2020-01-01): 1 do 2 zł'));assert.ok(!f.mails[0].subject.includes('1 do 2'));
});
test('individual and service-only scopes are described without a false price',async t=>{
  const f=fixture(t);await f.send({...contact,quote:quote({kind:'inny'})});assert.match(f.mails[0].subject,/wycena indywidualna$/);assert.match(f.mails[0].text,/Jednorazowo: wycena indywidualna/);
  await f.send({...contact,service:'maintenance',quote:quote(P.PRESETS.opieka)});assert.ok(f.mails[1].text.includes('Jednorazowo: brak\nMiesięcznie: '+P.range(P.CONFIG.care.techniczna).replaceAll('\u00a0',' ')));assert.doesNotMatch(f.mails[1].text,/Rodzaj strony|Wygląd/);
});
test('damaged or invented quotes are refused before anything is stored or sent',async t=>{
  const f=fixture(t),q=quote(),bad=[null,[],'x',{},{...q,extra:1},{...q,version:'jutro'},{...q,version:20261229},{...q,once:[1]},{...q,once:['1','2']},{...q,once:[-1,2]},{...q,once:[1.5,2]},{...q,monthly:[0,1e9]},{...q,selection:{...q.selection,pages:99}},{...q,selection:{...q.selection,mode:'constructor'}},{...q,selection:{...q.selection,extras:Array(21).fill('cms')}},{...q,selection:{...q.selection,uwaga:'<script>'}}];
  for(const x of bad){const r=await f.send({...contact,quote:x});assert.equal(r.status,400,JSON.stringify(x));assert.equal((await r.json()).code,'invalid_quote');}
  assert.equal(f.rows().length,0);assert.equal(f.mails.length,0);
});
test('the same scope is sent once, a changed scope is a new inquiry',async t=>{
  const f=fixture(t);await f.send({...contact,quote:quote()});await f.send({...contact,quote:quote()});assert.equal(f.mails.length,1);
  await f.send({...contact,quote:quote({pages:9})});assert.equal(f.mails.length,2);assert.equal(f.rows().length,2);
});
test('an ordinary message keeps its old shape, so repeated messages are still recognised',()=>{
  const data=validate({...contact,message:'Proszę o kontakt w sprawie strony.'});assert.ok(!('quote' in data));assert.deepEqual(Object.keys(data).sort(),['company','email','fax_number','message','name','phone','service','website']);
});
test('failed e-mail: the scope waits encrypted and arrives unchanged later',async t=>{
  const f=fixture(t);f.resend=()=>Response.json({},{status:429});const r=await f.send({...contact,quote:quote({extras:['jezyk']})});assert.equal(r.headers.get('X-Contact-Stored'),'1');
  const row=f.rows()[0];assert.ok(row.payload);for(const secret of ['Anna','example.com','jezyk','Druga wersja','landing'])assert.ok(!JSON.stringify(row).includes(secret),secret);
  f.resend=()=>Response.json({id:'late'});f.time+=RETRY_DELAYS[0]+1000;await f.cron();
  assert.equal(f.mails.length,2);assert.equal(f.mails[0].text,f.mails[1].text);assert.ok(f.mails[1].text.includes('Druga wersja językowa'));assert.equal(f.rows()[0].payload,null);
});
test('regression: a price list changed in the meantime does not hold back a waiting inquiry',async t=>{
  const removed=P.TEXT.extras.options.galeria,limit=P.CONFIG.maxPages,restore=()=>{P.TEXT.extras.options.galeria=removed;P.CONFIG.maxPages=limit;};t.after(restore);
  for(const change of [()=>{delete P.TEXT.extras.options.galeria;},()=>{P.CONFIG.maxPages=5;}]){
    restore();const f=fixture(t);f.resend=()=>Response.json({},{status:429});const q=quote({pages:7,extras:['cms','galeria']});await f.send({...contact,phone:'+48 600 700 800',message:'Proszę o telefon.',quote:q});
    change();f.resend=()=>Response.json({id:'late'});f.time+=RETRY_DELAYS[0]+1000;await f.cron();
    const m=f.mails.at(-1),seen=P.range(q.once).replaceAll('\u00a0',' ');assert.equal(f.mails.length,2);assert.equal(f.rows()[0].status,'sent');
    for(const text of ['Imię: Anna','Telefon: +48 600 700 800',`Kwoty, które widział klient (cennik ${P.CONFIG.version}): ${seen}`,'Liczba podstron: 7','Samodzielna edycja treści, ','UWAGI KLIENTA\nProszę o telefon.'])assert.ok(m.text.includes(text),text);
    assert.match(m.subject,/zakres z wcześniejszego cennika$/);assert.doesNotMatch(m.text,/undefined|null|NaN/);
  }
});

// The form at the end of the calculator, with a small DOM fixture.
function calculator(send,values={}) {
  const events=[],node=()=>({hidden:true,attrs:{},dataset:{},events:{},children:[],textContent:'',setAttribute(k,v){this.attrs[k]=v;},removeAttribute(k){delete this.attrs[k];},getAttribute(k){return this.attrs[k]??null;},
    addEventListener(k,f){this.events[k]=f;},focus(){},append(x){this.children.push(x);},replaceChildren(){this.children=[];},get childElementCount(){return this.children.length;}});
  const all={...contact,...values},ids=new Map(),fields=Object.fromEntries(Object.entries(all).map(([name,value])=>{ids.set('cc-'+name+'-error',node());return [name,Object.assign(node(),{id:'cc-'+name,name,value,required:['name','email'].includes(name),maxLength:5000,minLength:0,validity:{typeMismatch:false},closest:()=>null})];}));
  const nodes=Object.fromEntries(['contact-submit','submit-label','form-status','error-summary','error-list'].map(k=>['[data-'+k+']',node()]));
  const form=Object.assign(node(),{dataset:{contactEndpoint:'https://form.example.workers.dev/contact',inline:''},elements:{namedItem:n=>fields[n]},querySelector:s=>nodes[s],dispatchEvent:e=>events.push([e.type,e.detail])});
  const redirects=[],q=quote({pages:4}),window={location:{assign:x=>redirects.push(x)},FormaQuote:()=>({quote:q,summary:'Zakres z kalkulatora wyceny:\nLiczba podstron: 4'}),FormaWWWContactTransport:{submit:send,isConfigured:()=>true,errorMessage:e=>'Błąd: '+e.code}};
  vm.runInNewContext(readFileSync(new URL('../../js/contact-form.js',import.meta.url),'utf8'),{window,URL,CustomEvent:class{constructor(type,o){this.type=type;this.detail=o?.detail;}},document:{querySelector:()=>form,getElementById:id=>ids.get(id)??null,createElement:node}});
  return {q,fields,events,redirects,status:nodes['[data-form-status]'],summary:nodes['[data-error-summary]'],submit:()=>form.events.submit({preventDefault(){}})};
}
test('form: sends the scope and confirms in place, without leaving the calculator',async()=>{
  const sent=[],c=calculator(async p=>{sent.push(p);return {mode:'accepted'};});await c.submit();
  assert.equal(sent.length,1);assert.equal(sent[0].quote,c.q);assert.deepEqual(c.events,[['formawww:sent','accepted']]);assert.deepEqual(c.redirects,[]);
});
test('form: a Worker that does not know quotes still receives the whole scope as text',async()=>{
  for(const code of ['unexpected_fields','invalid_quote']){
    const sent=[],c=calculator(async p=>{sent.push(p);if(p.quote)throw {code};return {mode:'accepted'};},{message:'Proszę o telefon po 16.'});await c.submit();
    assert.equal(sent.length,2);assert.ok(!('quote' in sent[1]));assert.equal(sent[1].message,'Zakres z kalkulatora wyceny:\nLiczba podstron: 4\n\nUwagi:\nProszę o telefon po 16.');assert.deepEqual(c.events,[['formawww:sent','accepted']]);
  }
});
test('form: other errors are shown once, nothing is sent twice and the answers stay',async()=>{
  for(const code of ['network_error','rate_limited','server_error','delivery_unknown']){
    let n=0;const c=calculator(async()=>{n++;throw {code};},{message:'Ważna uwaga'});await c.submit();assert.equal(n,1);assert.deepEqual(c.events,[]);assert.equal(c.status.textContent,'Błąd: '+code);assert.equal(c.fields.message.value,'Ważna uwaga');
  }
});
test('form: missing name and e-mail are reported before sending',async()=>{
  let n=0;const c=calculator(async()=>{n++;},{name:'',email:''});await c.submit();assert.equal(n,0);assert.equal(c.fields.name.getAttribute('aria-invalid'),'true');assert.equal(c.fields.email.getAttribute('aria-invalid'),'true');assert.equal(c.summary.hidden,false);
});
