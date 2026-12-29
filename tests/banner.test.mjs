import test from 'node:test';
import assert from 'node:assert/strict';
import vm from 'node:vm';
import {readFileSync} from 'node:fs';

// Only the visibility of the banner is simulated here; the consent rules are covered by consent.test.mjs.
const read=file=>readFileSync(new URL('../'+file,import.meta.url),'utf8');
function setup() {
  const target=()=>({events:{},addEventListener(k,f){(this.events[k]??=[]).push(f);},fire(k){for(const f of this.events[k]??[])f({preventDefault(){}});}});
  const node=()=>Object.assign(target(),{hidden:false,attrs:new Set(),focus(){},closest:()=>null,contains(x){return x===this.child;},
    setAttribute(k){this.attrs.add(k);},toggleAttribute(k,on){on ? this.attrs.add(k) : this.attrs.delete(k);},
    getBoundingClientRect:()=>({top:600,right:380,bottom:834,left:10}),querySelector:()=>node()});
  const nodes={},get=s=>nodes[s]??=node(),actions=[],observers=[],cta=node(),field=node();
  class IntersectionObserver{constructor(callback,options){Object.assign(this,{callback,options,seen:[]});observers.push(this);}observe(x){this.seen.push(x);}disconnect(){this.closed=true;}}
  class ResizeObserver{constructor(callback){this.callback=callback;}observe(){this.callback();}}
  const document=Object.assign(target(),{activeElement:null,visibilityState:'visible',documentElement:{clientWidth:390},querySelector:get,querySelectorAll:s=>s.startsWith('main .button') ? [cta,field] : [get(s)]});
  const window=Object.assign(target(),{innerHeight:844,FormaWWWAnalytics:{start:()=>actions.push('start'),stop:()=>actions.push('stop')}});
  vm.runInNewContext(read('js/consent.js'),{window,document,Date,JSON,IntersectionObserver,ResizeObserver,setTimeout:f=>f(),localStorage:{getItem:()=>null,setItem(){}}});
  const banner=get('[data-consent-banner]');banner.child=node();
  return {banner,cta,field,document,window,actions,observers,nodes,cover:(entry,on)=>observers.at(-1).callback([{target:entry,isIntersecting:on}]),yields:()=>banner.attrs.has('data-yield')};
}
test('banner starts out of the way and appears when nothing important is covered',()=>{
  const b=setup();assert.equal(b.yields(),true);b.cover(b.cta,false);assert.equal(b.yields(),false);assert.deepEqual(b.observers[0].seen,[b.cta,b.field]);
});
test('banner steps aside for a covered button and returns only when all are clear',()=>{
  const b=setup();b.cover(b.cta,true);b.cover(b.field,true);assert.equal(b.yields(),true);b.cover(b.cta,false);assert.equal(b.yields(),true);b.cover(b.field,false);assert.equal(b.yields(),false);
});
test('observed area is the banner with an 8 px margin and follows a resize',()=>{
  const b=setup();assert.equal(b.observers[0].options.rootMargin,'-592px -2px -2px -2px');
  b.window.fire('resize');assert.equal(b.observers.length,2);assert.equal(b.observers[0].closed,true);
});
test('keyboard focus inside the banner keeps it visible',()=>{
  const b=setup();b.cover(b.cta,false);b.document.activeElement=b.banner.child;b.cover(b.cta,true);assert.equal(b.yields(),false);
  b.document.activeElement=null;b.banner.fire('focusout');assert.equal(b.yields(),true);
});
test('stepping aside is not a decision: no analytics and the banner stays pending',()=>{
  const b=setup();b.cover(b.cta,true);assert.deepEqual(b.actions,['stop']);assert.equal(b.banner.hidden,false);
  b.nodes['[data-consent-accept]'].fire('click');assert.equal(b.actions.at(-1),'start');assert.equal(b.banner.hidden,true);
});
test('mobile banner keeps equal accept and reject buttons and a 44 px touch target',()=>{
  const css=read('css/site.css');assert.match(css,/\.consent-actions\{display:grid;grid-template-columns:1fr 1fr auto/);assert.match(css,/\.consent-banner \.consent-button\{min-height:46px/);
  assert.match(css,/prefers-reduced-motion:reduce\)\{\*,::before,::after\{transition-duration:\.01ms!important/);
});
