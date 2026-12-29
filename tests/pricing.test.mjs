import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';
import '../js/pricing.js';
const P=globalThis.FormaPricing,C=P.CONFIG,T=P.TEXT,opts=k=>Object.keys(T[k].options);

// The price worked out a second time, straight from the price list, without the code under test.
function expected(s){
  const only=s.mode==='usluga',once=[0,0],month=[...C.care[s.care]],add=([a,b],n=1)=>{once[0]+=a*n;once[1]+=b*n;};
  if(!only){
    if(s.kind!=='inny')add(C.base[s.mode][s.kind]);
    for(let page=2;page<=s.pages;page++)add(page<=C.pageLimit?C.page[s.mode]:C.pageMore[s.mode]);
    add(C.design[s.design]);for(const x of s.extras)if(!(x==='blog'&&s.kind==='blog'))add(C.extras[x]);for(const x of s.links)add(C.links[x]);
  }
  add(C.content[s.content],s.pages);add(C.seo[s.seo]);if(C.seoPage[s.seo])add(C.seoPage[s.seo],s.pages);
  const [low,high]=only?[1,1]:C.term[s.term],step=once[1]*high<1000?10:100;
  return {once:[Math.floor(once[0]*low/step)*step,Math.ceil(once[1]*high/step)*step],month,step};
}
const matters=s=>s.mode!=='usluga'||s.content!=='mam'||s.seo==='rozszerzone';
const subsets=list=>Array.from({length:1<<list.length},(_,n)=>list.filter((_,i)=>n>>i&1));

test('price list: every option has a price pair, from is never above to',()=>{
  const pair=(name,v)=>{assert.ok(Array.isArray(v)&&v.length===2&&v.every(n=>Number.isFinite(n)&&n>=0),name);assert.ok(v[0]<=v[1],name);};
  for(const mode of ['nowa','modernizacja']){for(const kind of opts('kind'))if(kind!=='inny')pair(mode+kind,C.base[mode][kind]);pair(mode,C.page[mode]);pair(mode,C.pageMore[mode]);}
  for(const [group,key] of [['design','design'],['content','content'],['extras','extras'],['links','links'],['seo','seo'],['care','care'],['term','term']]){
    assert.deepEqual(Object.keys(C[key]).sort(),opts(group).sort(),group);for(const x of opts(group))pair(group+x,C[key][x]);}
  assert.match(C.version,/^\d{4}-\d{2}-\d{2}$/);assert.equal(typeof C.approved,'boolean');assert.ok([null,'zwolnienie','vat'].includes(C.tax),'unknown tax status');
});

test('all 75 330 combinations of single answers, each with no, one and all additions: 226 thousand estimates',()=>{
  const extras=opts('extras'),links=opts('links');let n=0;
  for(const mode of opts('mode'))for(const kind of opts('kind'))for(const design of opts('design'))for(const content of opts('content'))for(const seo of opts('seo'))for(const care of opts('care'))for(const term of opts('term'))
    for(let pages=1;pages<=C.maxPages+1;pages++)for(const [e,l] of [[[],[]],[[extras[n%extras.length]],[links[n%links.length]]],[extras,links]]){
      const s={mode,kind,pages,design,content,extras:e,links:l,seo,care,term},r=P.estimate(s),x=expected(s);n++;
      if(r.once[0]!==x.once[0]||r.once[1]!==x.once[1]||r.monthly[0]!==x.month[0]||r.monthly[1]!==x.month[1])assert.fail(JSON.stringify({s,r:{once:r.once,monthly:r.monthly},x}));
      if(r.once[0]>r.once[1]||r.once[0]%x.step||r.once[1]%x.step||r.once[1]>0&&r.once[0]===0||r.individual!==(mode!=='usluga'&&kind==='inny'||matters(s)&&pages>C.maxPages))assert.fail(JSON.stringify({s,r}));
    }
  assert.equal(n,3*5*3*3*3*3*2*31*3);
});

test('all 32 768 sets of additions for four different websites add up exactly',()=>{
  for(const base of [{},{mode:'modernizacja',kind:'blog',term:'szybko'},{kind:'landing',pages:1,design:'efekty'},{pages:18,seo:'rozszerzone',care:'rozwojowa',content:'teksty'}])
    for(const extras of subsets(opts('extras')))for(const links of subsets(opts('links'))){
      const s={...P.DEFAULT,...base,extras,links},r=P.estimate(s),x=expected(s);if(r.once[0]!==x.once[0]||r.once[1]!==x.once[1])assert.fail(JSON.stringify(s));
    }
});

test('a wider scope never costs less, and the listed items add up to the total',()=>{
  for(const mode of ['nowa','modernizacja'])for(const kind of opts('kind').filter(x=>x!=='inny')){
    let last=[0,0];for(let pages=1;pages<=C.maxPages;pages++){const e=P.estimate({...P.DEFAULT,mode,kind,pages});assert.ok(e.once[0]>=last[0]&&e.once[1]>=last[1]);last=e.once;
      const sum=i=>e.items.filter(x=>!x[3]).reduce((a,x)=>a+x[i],0);assert.equal(e.once[0],Math.floor(sum(1)/C.round)*C.round);assert.equal(e.once[1],Math.ceil(sum(2)/C.round)*C.round);}
    const modern=P.estimate({...P.DEFAULT,mode:'modernizacja',kind}),fresh=P.estimate({...P.DEFAULT,kind});assert.ok(modern.once[0]<=fresh.once[0]&&modern.once[1]<=fresh.once[1],'modernisation never above a new website');
  }
});

test('a single service: no hidden surcharge, no invented number of pages, never from zero',()=>{
  const one=x=>({...P.DEFAULT,mode:'usluga',content:'mam',...x});
  for(const content of ['redakcja','teksty']){assert.ok(C.content[content][0]>=50);assert.deepEqual(P.estimate(one({content,pages:1})).once,C.content[content]);}
  const fast=P.estimate(one({seo:'lokalne',term:'szybko'}));assert.deepEqual(fast.once,P.estimate(one({seo:'lokalne'})).once,'the question about the date is not asked here');assert.equal(fast.rush,false);
  const care=one({care:'techniczna',pages:31});assert.equal(P.estimate(care).individual,false);assert.ok(!P.describe(care).some(([k])=>k==='Liczba podstron'));
  const wide=one({seo:'rozszerzone',pages:12});assert.ok(P.describe(wide).some(([k,v])=>k==='Liczba podstron'&&v==='12'));assert.ok(P.estimate(wide).once[0]>P.estimate({...wide,pages:3}).once[0]);
});

test('descriptions are complete Polish text for every answer',()=>{
  for(const mode of opts('mode'))for(const kind of opts('kind'))for(const pages of [1,2,4,5,12,22,30,31])for(const seo of opts('seo'))for(const care of opts('care')){
    const s={...P.DEFAULT,mode,kind,pages,seo,care,extras:opts('extras'),links:opts('links')},rows=P.describe(s),e=P.estimate(s);
    assert.ok(rows.length>=(matters(s)?5:4));for(const row of rows)assert.ok(row.every(x=>typeof x==='string'&&x&&!/undefined|null|NaN|\[object/.test(x)),JSON.stringify(row));
    for(const item of e.items)assert.ok(!/undefined|null|NaN/.test(item[0]),item[0]);
  }
  assert.equal(P.range([1200,3400]),'1\u00a0200 do 3\u00a0400\u00a0zł');assert.equal(P.range([500,500]),'500\u00a0zł');assert.equal(P.money(1234567),'1\u00a0234\u00a0567\u00a0zł');
});

// The status is known only to the owner, so both labels are ready and checked before the answer comes.
test('tax: exempt keeps the amounts, VAT shows gross amounts with the net next to them, no status shows no claim',()=>{
  const source=readFileSync(new URL('../js/pricing.js',import.meta.url),'utf8'),load=tax=>{const box={},code=source.replace(/\n    tax: (?:null|'[a-z]+'),/,`\n    tax: ${tax},`);assert.ok(code.includes(`tax: ${tax},`));vm.runInNewContext(code,box);return box.FormaPricing;};
  const none=load('null'),free=load("'zwolnienie'"),vat=load("'vat'"),plain=x=>JSON.parse(JSON.stringify(x)),leaves=(x,path='')=>Object.entries(x).flatMap(([k,v])=>typeof v==='number'?[[path+k,v]]:v&&typeof v==='object'?leaves(v,path+k+'.'):[]);
  assert.equal(none.TAX,'');assert.match(free.TAX,/nie jest doliczany VAT/);assert.match(vat.TAX,/brutto, z 23% VAT/);assert.deepEqual(leaves(free.CONFIG),leaves(none.CONFIG));
  const net=new Map(leaves(none.CONFIG));let changed=0;for(const [path,gross] of leaves(vat.CONFIG)){const rate=/^(?:base|page|pageMore|design|content|extras|links|seo|seoPage|care)\./.test(path);assert.equal(gross,rate?Math.round(net.get(path)*1.23/10)*10:net.get(path),path);if(rate&&gross)changed++;}assert.ok(changed>=60,String(changed));
  const s=plain({...vat.DEFAULT,care:'techniczna'}),e=vat.estimate(s),back=none.estimate(s);assert.ok(Math.abs(e.once[0]/1.23-back.once[0])<=150&&Math.abs(e.once[1]/1.23-back.once[1])<=150);
  assert.equal(vat.netto(e),`${vat.range(e.once.map(n=>Math.round(n/1.23)))} oraz ${vat.range(e.monthly.map(n=>Math.round(n/1.23)))} miesięcznie`);assert.equal(vat.netto(vat.estimate(plain({...vat.DEFAULT,kind:'inny'}))),'');assert.equal(free.netto(e),'');assert.equal(none.netto(e),'');
});

test('only known answers are accepted',()=>{
  const ok=P.DEFAULT;assert.deepEqual(P.check(ok),ok);for(const [name,preset] of Object.entries(P.PRESETS))assert.ok(P.check({...ok,...preset}),name);
  const bad=[null,[],'x',{...ok,pages:0},{...ok,pages:32},{...ok,pages:2.5},{...ok,pages:'5'},{...ok,mode:'inna'},{...ok,mode:'toString'},{...ok,kind:'__proto__'},{...ok,extras:['cms','cms']},{...ok,extras:['constructor']},{...ok,extras:'cms'},{...ok,links:null},{...ok,extra:1},{mode:'nowa'}];
  for(const x of bad)assert.equal(P.check(x),null,JSON.stringify(x));assert.equal(P.estimate({...ok,pages:99}),null);
});
