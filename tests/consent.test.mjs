import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
const source = name => readFileSync(new URL('../js/'+name,import.meta.url),'utf8');
const NOW=Date.now();
const record = analytics => ({version:3,analytics,updatedAt:NOW-100,expiresAt:NOW+100000});
const eventTarget = () => ({events:{},addEventListener(t,f){(this.events[t]??=[]).push(f);},fire(t,e={}){for(const f of this.events[t]??[])f(e);}});
function consent(initial=null,blocked=false){
  const el=()=>Object.assign(eventTarget(),{hidden:true,checked:false,open:false,isConnected:true,focus(){this.focused=true;},closest(){return null;}});
  const banner=el(),dialog=el(),check=el(),status=el(),accept=el(),reject=el(),open=el(),save=el(),close=el();
  dialog.showModal=()=>{dialog.open=true;};dialog.close=()=>{dialog.open=false;};dialog.querySelector=()=>close;
  const nodes={'[data-consent-banner]':banner,'[data-consent-dialog]':dialog,'[data-consent-analytics]':check,'[data-consent-status]':status,'[data-consent-accept]':accept,'[data-consent-reject]':reject,'[data-consent-open]':open,'[data-consent-save]':save,'[data-consent-close]':close};
  const storage=new Map(initial===null?[]:[['formawww.consent',typeof initial==='string'?initial:JSON.stringify(initial)]]);
  const actions=[];
  const window=Object.assign(eventTarget(),{FormaWWWAnalytics:{start:()=>actions.push('start'),stop:()=>actions.push('stop')}});
  const document=Object.assign(eventTarget(),{querySelector:s=>nodes[s],querySelectorAll:s=>[nodes[s]],activeElement:open,visibilityState:'visible'});
  const localStorage={getItem:k=>{if(blocked)throw Error('denied');return storage.get(k)??null;},setItem:(k,v)=>{if(blocked)throw Error('denied');storage.set(k,v);}};
  vm.runInNewContext(source('consent.js'),{window,document,localStorage,Date,JSON});
  return {banner,dialog,check,status,accept,reject,open,save,close,storage,actions,window,document};
}
test('no stored consent: no analytics, unchecked category and visible banner',()=>{
  const c=consent();assert.deepEqual(c.actions,['stop']);assert.equal(c.banner.hidden,false);assert.equal(c.check.checked,false);
});
test('refusal is stored with version and expiry and never starts analytics',()=>{
  const c=consent();c.reject.fire('click');const v=JSON.parse(c.storage.get('formawww.consent'));
  assert.equal(v.version,3);assert.equal(v.analytics,false);assert.equal(v.expiresAt-v.updatedAt,180*86400000);assert.ok(!c.actions.includes('start'));assert.equal(c.banner.hidden,true);
});
test('acceptance, settings, withdrawal and restored refusal',()=>{
  const c=consent();c.accept.fire('click');assert.equal(c.actions.at(-1),'start');
  c.open.fire('click',{preventDefault(){}});assert.equal(c.dialog.open,true);assert.equal(c.check.checked,true);
  c.check.checked=false;c.save.fire('click');assert.equal(c.actions.at(-1),'stop');assert.equal(c.dialog.open,false);
  assert.equal(consent(c.storage.get('formawww.consent')).actions.at(-1),'stop');
});
test('Escape does not silently grant consent',()=>{
  const c=consent();c.open.fire('click',{preventDefault(){}});c.dialog.fire('cancel',{preventDefault(){}});
  assert.equal(c.dialog.open,false);assert.equal(c.storage.size,0);assert.ok(!c.actions.includes('start'));
});
for(const bad of ['{broken', {...record(true),version:0},{...record(true),version:1},{...record(true),version:2},{...record(true),expiresAt:1},{...record(true),analytics:'true'},{...record(true),updatedAt:Date.now()+999999}]){
  test('invalid/outdated/expired consent fails closed: '+JSON.stringify(bad),()=>{const c=consent(bad);assert.deepEqual(c.actions,['stop']);assert.equal(c.banner.hidden,false);});
}
test('blocked storage does not crash and keeps explicit choice only in current document',()=>{
  const c=consent(null,true);c.accept.fire('click');c.document.fire('visibilitychange');assert.equal(c.actions.at(-1),'start');
  assert.match(c.status.textContent,/tylko na tej stronie/);assert.equal(consent(null,true).actions[0],'stop');
});
test('cross-tab revocation and storage clearing stop analytics',()=>{
  const c=consent(record(true));c.storage.set('formawww.consent',JSON.stringify(record(false)));c.window.fire('storage',{key:'formawww.consent'});assert.equal(c.actions.at(-1),'stop');
  c.storage.clear();c.window.fire('storage',{key:null});assert.equal(c.banner.hidden,false);
});

function parentAnalytics(canonical='https://formawww.pl/kontakt.html',{hostname='formawww.pl',referrer='',type='navigate',search=''}={}){
  const children=[],cookieWrites=[];
  const window=eventTarget();
  const document=Object.assign(eventTarget(),{currentScript:{src:'https://formawww.pl/js/analytics.js?v=1'},title:'Kontakt | FormaWWW',referrer,
    querySelector:()=>({href:canonical}),createElement:()=>({attrs:{},setAttribute(k,v){this.attrs[k]=v;},contentWindow:{sent:[],clicks:[],named:[],FormaWWWTrackEvent(...x){this.named.push(x);},postMessage(m,o){this.sent.push({m,o});},FormaWWWTrackOutbound(host){this.clicks.push(host);},FormaWWWStopAnalytics(){this.stopped=true;}},remove(){this.removed=true;}}),body:{append:x=>children.push(x)}});
  Object.defineProperty(document,'cookie',{get:()=> '_ga=one; _ga_095R4W93FR=two; essential=keep',set:v=>cookieWrites.push(v)});
  const location={hostname,search,origin:'https://'+hostname,pathname:canonical.startsWith('https://formawww.pl/')?new URL(canonical).pathname:'/'};
  vm.runInNewContext(source('analytics.js'),{window,document,location,URL,URLSearchParams,performance:{getEntriesByType:()=>[{type}]}});
  const click=(href,options={})=>document.fire('click',{isTrusted:true,button:0,defaultPrevented:false,
    target:{closest:()=>({href,closest:()=>options.form?{}:null,hasAttribute:()=>!!options.download})},...options});
  return {api:window.FormaWWWAnalytics,window,document,click,children,cookieWrites,location};
}
test('no iframe/no tag before start; repeated start creates only one frame',()=>{
  const p=parentAnalytics();assert.equal(p.children.length,0);p.api.start();p.api.start();assert.equal(p.children.length,1);
  assert.equal(p.children[0].src,'https://formawww.pl/assets/analytics/frame.html');assert.equal(p.children[0].referrerPolicy,'no-referrer');
});
test('only canonical metadata crosses into the form-free document',()=>{
  const p=parentAnalytics();p.api.start();const f=p.children[0];
  p.window.fire('message',{origin:'https://evil.test',source:f.contentWindow,data:{type:'formawww:analytics-ready'}});assert.equal(f.contentWindow.sent.length,0);
  p.window.fire('message',{origin:'https://formawww.pl',source:f.contentWindow,data:{type:'formawww:analytics-ready'}});
  const payload=JSON.parse(JSON.stringify(f.contentWindow.sent[0].m));
  assert.deepEqual(Object.keys(payload.metadata).sort(),['page_location','page_referrer','page_title']);assert.equal(payload.metadata.page_referrer,'');
});
test('invalid canonical fails closed',()=>{for(const url of ['https://evil.test/','https://formawww.pl/?email=private','https://formawww.pl/private/name']){const p=parentAnalytics(url);p.api.start();assert.equal(p.children.length,0);}});
test('withdrawal disables, destroys frame, expires only GA cookies, rejects stale messages',()=>{
  const p=parentAnalytics();p.api.start();const f=p.children[0];p.api.stop();assert.ok(f.removed);assert.ok(f.contentWindow.stopped);assert.equal(p.window['ga-disable-G-095R4W93FR'],true);
  assert.ok(p.cookieWrites.length>0);assert.ok(p.cookieWrites.every(s=>s.startsWith('_ga')));assert.ok(p.cookieWrites.every(s=>s.includes('Max-Age=0')));
  p.window.fire('message',{origin:'https://formawww.pl',source:f.contentWindow,data:{type:'formawww:analytics-ready'}});assert.equal(f.contentWindow.sent.length,0);
});
test('regrant in same document does not request another page_view',()=>{
  const p=parentAnalytics();p.api.start();let f=p.children[0];p.window.fire('message',{origin:'https://formawww.pl',source:f.contentWindow,data:{type:'formawww:analytics-started'}});
  p.api.stop();p.api.start();f=p.children[1];p.window.fire('message',{origin:'https://formawww.pl',source:f.contentWindow,data:{type:'formawww:analytics-ready'}});assert.equal(f.contentWindow.sent[0].m.sendPageView,false);
});

function tagFrame(){
  const scripts=[],messages=[],parent={postMessage:(...x)=>messages.push(x)};
  const window=Object.assign(eventTarget(),{parent});
  const document={createElement:()=>Object.assign(eventTarget(),{remove(){this.removed=true;}}),head:{append:s=>scripts.push(s)}};
  vm.runInNewContext(source('analytics-frame.js'),{window,document,location:{origin:'https://formawww.pl',hostname:'formawww.pl'},URL,Date});
  const send=(data={},origin='https://formawww.pl')=>window.fire('message',{source:parent,origin,data:{type:'formawww:analytics-start',sendPageView:true,metadata:{page_location:'https://formawww.pl/kontakt.html',page_title:'Kontakt',email:'PRIVATE',message:'PRIVATE',page_referrer:'PRIVATE'},...data}});
  return {window,scripts,messages,send,commands:()=>window.dataLayer.map(args=>Array.from(args))};
}
test('all four defaults denied; script only loaded after a valid consent message',()=>{
  const t=tagFrame();assert.equal(t.scripts.length,0);assert.ok(Object.values(t.commands()[0][2]).every(x=>x==='denied'));
  t.send({},'https://evil.test');assert.equal(t.scripts.length,0);t.send();assert.equal(t.scripts.length,1);assert.equal(t.scripts[0].src,'https://www.googletagmanager.com/gtag/js?id=G-095R4W93FR&l=dataLayer');
});
test('single explicit page_view, ads denied, no PII, no automatic initial view',()=>{
  const t=tagFrame();t.send();t.send();const commands=t.commands();
  assert.equal(commands.filter(x=>x[0]==='event'&&x[1]==='page_view').length,1);
  assert.equal(commands.find(x=>x[0]==='config')[2].send_page_view,false);
  const globalConfig=commands.findIndex(x=>x[0]==='set'&&x[1]?.send_page_view===false);
  assert.ok(globalConfig>=0 && globalConfig<commands.findIndex(x=>x[0]==='js'),'global send_page_view=false must precede js initialization');
  const grant=commands.find(x=>x[0]==='consent'&&x[1]==='update')[2];assert.equal(grant.analytics_storage,'granted');assert.equal(grant.ad_user_data,'denied');assert.equal(grant.ad_storage,'denied');assert.equal(grant.ad_personalization,'denied');
  assert.ok(!JSON.stringify(commands).includes('PRIVATE'));assert.equal(commands.find(x=>x[0]==='config')[2].allow_user_provided_data,false);
});
test('early withdrawal never loads Google; later withdrawal sets disable first',()=>{
  const t=tagFrame();t.window.FormaWWWStopAnalytics();t.send();assert.equal(t.scripts.length,0);
  const u=tagFrame();u.send();u.window.FormaWWWStopAnalytics();assert.equal(u.window['ga-disable-G-095R4W93FR'],true);assert.ok(u.scripts[0].removed);
});

test('outbound clicks require consent, send only hostname and stop immediately on withdrawal',()=>{
  const p=parentAnalytics();p.click('https://docs.github.com/private?email=PRIVATE#PRIVATE');assert.equal(p.children.length,0);
  p.api.stop();p.click('https://docs.github.com');assert.equal(p.children.length,0);
  p.api.start();p.api.start();p.click('https://docs.github.com/private?email=PRIVATE#PRIVATE');
  assert.deepEqual(p.children[0].contentWindow.clicks,['docs.github.com']);
  p.api.stop();p.click('https://docs.github.com');assert.equal(p.children[0].contentWindow.clicks.length,1);
  p.api.start();p.click('https://docs.github.com');assert.deepEqual(p.children[1].contentWindow.clicks,['docs.github.com']);
  assert.equal(p.document.events.click.length,1);
});

test('internal links, anchors, non-http schemes, downloads and form content are ignored',()=>{
  const p=parentAnalytics();p.api.start();
  for(const href of ['https://formawww.pl/oferta.html','https://formawww.pl/#main','https://www.formawww.pl/',
    'https://formawww.pl./','mailto:private@example.com','tel:+48123456789','javascript:alert(1)','data:text/plain,PRIVATE',
    'https://user:password@external.test/','not a url'])p.click(href);
  for(const options of [{form:true},{download:true},{isTrusted:false},{defaultPrevented:true},{button:1}])p.click('https://external.test/',options);
  assert.deepEqual(p.children[0].contentWindow.clicks,[]);
});

test('outbound bridge failures do not prevent or delay native link navigation',()=>{
  const p=parentAnalytics();p.api.start();p.children[0].contentWindow.FormaWWWTrackOutbound=()=>{throw Error('loading');};
  assert.doesNotThrow(()=>p.click('https://external.test/'));
  delete p.children[0].contentWindow.FormaWWWTrackOutbound;assert.doesNotThrow(()=>p.click('https://external.test/'));
});

test('frame emits exactly one minimal click and never another page_view',()=>{
  const t=tagFrame();t.window.FormaWWWTrackOutbound('docs.github.com');assert.equal(t.commands().filter(x=>x[0]==='event').length,0);
  t.send();t.window.FormaWWWTrackOutbound('docs.github.com');
  const clicks=t.commands().filter(x=>x[0]==='event'&&x[1]==='click');assert.equal(clicks.length,1);
  assert.deepEqual(JSON.parse(JSON.stringify(clicks[0][2])),{send_to:'G-095R4W93FR',outbound:true,link_domain:'docs.github.com',transport_type:'beacon'});
  assert.equal(t.commands().filter(x=>x[0]==='event'&&x[1]==='page_view').length,1);
  t.window.FormaWWWStopAnalytics();t.window.FormaWWWTrackOutbound('docs.github.com');
  assert.equal(t.commands().filter(x=>x[0]==='event'&&x[1]==='click').length,1);
});

test('frame rejects unsanitized, internal and malformed destinations',()=>{
  const t=tagFrame();t.send();
  for(const host of [null,{},'formawww.pl','www.formawww.pl','https://docs.github.com/','docs.github.com/private',
    'docs.github.com?email=PRIVATE','private@example.com','bad host.test','-bad.test','a'.repeat(254)])t.window.FormaWWWTrackOutbound(host);
  assert.equal(t.commands().filter(x=>x[0]==='event'&&x[1]==='click').length,0);
});

const named=t=>[...t.commands()].filter(x=>x[0]==='event'&&x[1]!=='page_view').map(x=>JSON.parse(JSON.stringify([x[1],x[2]])));
const started=p=>{const f=p.children.at(-1);p.window.fire('message',{origin:'https://formawww.pl',source:f.contentWindow,data:{type:'formawww:analytics-started'}});return f.contentWindow;};

test('copies outside formawww.pl never add visits to its statistics',()=>{
  for(const hostname of ['','localhost','127.0.0.1','example.test','formawww.pl.evil.test','notformawww.pl']){const p=parentAnalytics(undefined,{hostname});p.api.start();assert.equal(p.children.length,0,hostname);}
  const p=parentAnalytics(undefined,{hostname:'www.formawww.pl'});p.api.start();assert.equal(p.children.length,1);
});

test('conversion events are dropped without consent, not queued for later',()=>{
  const p=parentAnalytics(),tell=(name,method)=>p.document.fire('formawww:event',{detail:{name,method}});
  tell('calculator_start');p.click('tel:+48123456789');p.api.start();const box=started(p);assert.deepEqual(box.named,[]);
  tell('calculator_result');tell('generate_lead','calculator');p.click('tel:+48123456789');p.click('mailto:private@example.com');
  assert.deepEqual(box.named,[['calculator_result',undefined],['generate_lead','calculator'],['contact_click','phone'],['contact_click','email']]);
  p.api.stop();tell('generate_lead','calculator');p.click('tel:+48123456789');assert.equal(box.named.length,4);
});

test('thank-you page counts one inquiry, only right after the contact form and only with consent',()=>{
  const page='https://formawww.pl/dziekujemy.html',from={referrer:'https://formawww.pl/kontakt.html?temat=seo'};
  let p=parentAnalytics(page,from);p.api.start();let box=started(p);started(p);assert.deepEqual(box.named,[['generate_lead','form']]);
  p.api.stop();p.api.start();assert.deepEqual(started(p).named,[]);
  for(const options of [{},{referrer:'https://evil.test/kontakt.html'},{referrer:'https://formawww.pl/'},{...from,type:'reload'},{...from,type:'back_forward'}]){p=parentAnalytics(page,options);p.api.start();assert.deepEqual(started(p).named,[],JSON.stringify(options));}
  p=parentAnalytics('https://formawww.pl/kontakt.html',from);p.api.start();assert.deepEqual(started(p).named,[]);
});

test('frame accepts four named events with one allowed word and nothing else',()=>{
  const t=tagFrame();t.window.FormaWWWTrackEvent('generate_lead','form');assert.equal(named(t).length,0);t.send();
  for(const bad of [['purchase'],['generate_lead'],['generate_lead','PRIVATE'],['generate_lead',{toString:()=>'form'}],['contact_click','+48123456789'],['calculator_result','2500'],['__proto__'],['constructor'],[null],[{}]])t.window.FormaWWWTrackEvent(...bad);
  assert.equal(named(t).length,0);
  for(const ok of [['generate_lead','form'],['generate_lead','calculator'],['contact_click','phone'],['contact_click','email'],['calculator_start'],['calculator_result']])t.window.FormaWWWTrackEvent(...ok);
  assert.deepEqual(named(t).map(([name,data])=>[name,Object.keys(data).sort().join()]),[['generate_lead','method,send_to,transport_type'],['generate_lead','method,send_to,transport_type'],['contact_click','method,send_to,transport_type'],['contact_click','method,send_to,transport_type'],['calculator_start','send_to,transport_type'],['calculator_result','send_to,transport_type']]);
  t.window.FormaWWWStopAnalytics();t.window.FormaWWWTrackEvent('generate_lead','form');assert.equal(named(t).length,6);
});

// What the parent page hands to the tag document for a visit that began at this address.
function handed(search='',referrer='',path='/kontakt.html'){
  const p=parentAnalytics('https://formawww.pl'+path,{search,referrer});p.api.start();const f=p.children[0];
  p.window.fire('message',{origin:'https://formawww.pl',source:f.contentWindow,data:{type:'formawww:analytics-ready'}});
  const {page_location,page_referrer}=f.contentWindow.sent[0].m.metadata;const url=new URL(page_location);
  return {page_location,page_referrer,path:url.pathname,params:Object.fromEntries(url.searchParams)};
}
const sentByFrame=metadata=>{const t=tagFrame();t.send({metadata:{page_title:'Kontakt',page_referrer:'',...metadata}});
  return t.commands().find(x=>x[0]==='event'&&x[1]==='page_view')?.[2];};

test('campaign parameters and Google click identifiers reach the tag; every other parameter is dropped',()=>{
  const gclid='Cj0KCQiA_demo-ClickId_1234567890';
  const got=handed('?utm_source=facebook&utm_medium=paid_social&utm_campaign=wiosna-2027&utm_term=strony+www&utm_content=baner%20A&utm_id=21234567890&gclid='+gclid+
    '&gbraid=0AAAAAo_demo123&wbraid=CjkKCAiA_demo&w=nowa-firma-5&temat=seo&email=jan%40example.com&fbclid=PRIVATE&_gl=PRIVATE&UTM_SOURCE=PRIVATE');
  assert.deepEqual(got.params,{utm_source:'facebook',utm_medium:'paid_social',utm_campaign:'wiosna-2027',utm_term:'strony www',utm_content:'baner A',utm_id:'21234567890',gclid,gbraid:'0AAAAAo_demo123',wbraid:'CjkKCAiA_demo'});
  assert.equal(got.path,'/kontakt.html');assert.ok(!got.page_location.includes('PRIVATE'));
  assert.deepEqual(handed('?w=nowa-firma&temat=seo').params,{});
});
test('campaign values that look like personal data are refused, ad platform numbers are not',()=>{
  for(const value of ['jan.kowalski%40example.com','jan%2540example.com','%2B48+123+456+789','123-456-789','48123456789','https%3A%2F%2Fevil.test%2Fa','%3Cscript%3E','a'.repeat(101)]){
    for(const key of ['utm_source','utm_campaign','utm_term','utm_content'])assert.deepEqual(handed('?'+key+'='+value).params,{},key+'='+value);
  }
  for(const [key,value] of [['utm_campaign','120210000000000000'],['utm_id','21234567890'],['utm_campaign','black-friday-2027'],['utm_content','zima_2027_wersja_2'],['utm_term','strona dla firmy Wrocław']])
    assert.deepEqual(handed('?'+key+'='+encodeURIComponent(value)).params,{[key]:value});
  for(const value of ['short','jan%40example.com','a'.repeat(513)])assert.deepEqual(handed('?gclid='+value).params,{});
});
test('of the referring page only the host is passed; moves within the site pass nothing',()=>{
  for(const [from,expected] of [['https://www.google.com/search?q=PRIVATE','https://www.google.com/'],['https://l.facebook.com/l.php?u=PRIVATE','https://l.facebook.com/'],
    ['https://www.linkedin.com/feed/#PRIVATE','https://www.linkedin.com/'],['https://user:PRIVATE@partner.example.com:8443/a','https://partner.example.com/'],['http://www.bing.com/','https://www.bing.com/'],
    ['android-app://com.google.android.googlequicksearchbox/','https://www.google.com/'],['android-app://com.linkedin.android/','https://www.linkedin.com/'],
    ['android-app://private.unknown.app/',''],['https://formawww.pl/oferta.html',''],['https://www.formawww.pl/',''],['https://192.168.0.1/admin',''],['http://localhost/',''],['file:///C:/PRIVATE',''],['not a url',''],['','']])
    assert.equal(handed('',from).page_referrer,expected,from);
});
test('Facebook, LinkedIn and Microsoft marks name the source without their values leaving the page',()=>{
  assert.equal(handed('?fbclid=PRIVATE123').page_referrer,'https://www.facebook.com/');
  assert.equal(handed('?fbclid=PRIVATE123','https://www.instagram.com/').page_referrer,'https://www.instagram.com/');
  assert.equal(handed('?fbclid=PRIVATE123','https://formawww.pl/oferta.html').page_referrer,'');
  assert.deepEqual(handed('?li_fat_id=PRIVATE123').params,{utm_source:'linkedin',utm_medium:'cpc'});
  assert.deepEqual(handed('?msclkid=PRIVATE123').params,{utm_source:'bing',utm_medium:'cpc'});
  assert.deepEqual(handed('?li_fat_id=PRIVATE123&utm_source=newsletter&utm_medium=email').params,{utm_source:'newsletter',utm_medium:'email'});
  for(const search of ['?fbclid=PRIVATE123','?li_fat_id=PRIVATE123','?msclkid=PRIVATE123'])assert.ok(!JSON.stringify(handed(search)).includes('PRIVATE'),search);
});
test('the source is read once, on arrival, and nothing leaves before consent',()=>{
  const p=parentAnalytics(undefined,{search:'?utm_source=linkedin&utm_medium=social',referrer:'https://www.linkedin.com/'});
  assert.equal(p.children.length,0);p.api.stop();assert.equal(p.children.length,0);
  p.location.search='?w=rewritten-by-the-calculator';p.api.start();const f=p.children[0];
  p.window.fire('message',{origin:'https://formawww.pl',source:f.contentWindow,data:{type:'formawww:analytics-ready'}});
  assert.equal(f.contentWindow.sent[0].m.metadata.page_location,'https://formawww.pl/kontakt.html?utm_source=linkedin&utm_medium=social');
});
test('the tag document checks the source again',()=>{
  const ok=sentByFrame({page_location:'https://formawww.pl/?utm_source=google&utm_medium=cpc&gclid=Cj0KCQiA_demo123',page_referrer:'https://www.google.com/'});
  assert.equal(ok.page_location,'https://formawww.pl/?utm_source=google&utm_medium=cpc&gclid=Cj0KCQiA_demo123');assert.equal(ok.page_referrer,'https://www.google.com/');
  for(const query of ['email=a%40example.com','w=nowa','utm_source=a%40example.com','utm_term=123456789','utm_source=a&utm_source=b','gclid=x','fbclid=Cj0KCQiA_demo123'])
    assert.equal(sentByFrame({page_location:'https://formawww.pl/?'+query}),undefined,query);
  for(const page_referrer of ['https://www.google.com/search?q=PRIVATE','https://formawww.pl/','https://www.formawww.pl/','PRIVATE',undefined])
    assert.equal(sentByFrame({page_location:'https://formawww.pl/',page_referrer}).page_referrer,'',String(page_referrer));
});
test('an inquiry sent without consent is not counted when consent comes on the thank-you page',()=>{
  const p=parentAnalytics('https://formawww.pl/dziekujemy.html',{referrer:'https://formawww.pl/kontakt.html'});
  p.api.stop();p.api.start();assert.deepEqual(started(p).named,[]);
  const short=parentAnalytics('https://formawww.pl/dziekujemy.html',{referrer:'https://formawww.pl/kontakt'});short.api.start();assert.deepEqual(started(short).named,[['generate_lead','form']]);
});
