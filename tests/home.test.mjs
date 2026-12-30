import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync,statSync} from 'node:fs';
import {gzipSync} from 'node:zlib';
const root=new URL('../',import.meta.url);
const read=file=>readFileSync(new URL(file,root),'utf8');
const html=read('index.html').replaceAll('\u00a0',' ').replace(/<!--[\s\S]*?-->/g,''),css=read('css/home.css'),js=read('js/home.js');
const visible=html.replace(/<head>[\s\S]*?<\/head>|<!--[\s\S]*?-->/g,'').replace(/<[^>]+>/g,' ').replace(/\s+/g,' ');
const data=JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1])['@graph'];

test('home: structured data repeats only facts visible on the page',()=>{
  const firm=data.find(x=>x['@id'].endsWith('#brand'));
  assert.equal(firm['@type'],'Organization');assert.equal(firm.address,undefined);
  for(const text of [firm.name,firm.email,'Wrocławia','całej Polski',data.find(x=>x['@type']==='Person').name])assert.ok(visible.includes(text),text);
  assert.ok(html.includes('tel:'+firm.telephone));
  assert.ok(!/aggregateRating|review|priceRange|openingHours/i.test(JSON.stringify(data)));
  const ids=new Set(data.map(x=>x['@id']));for(const offer of firm.makesOffer)assert.ok(ids.has(offer.itemOffered['@id']));
});
test('home: demonstrations are labelled as own concepts, no portfolio links',()=>{
  assert.equal((html.match(/Autorska koncepcja, nie realizacja dla klienta/g)||[]).length,2);assert.ok(html.includes('Pracownia jest wymyślona'));
  const modern=read('modernizacja-stron-internetowych.html').replaceAll('\u00a0',' ');
  assert.ok(modern.includes('Tekst i firma są wymyślone na potrzeby tej demonstracji.'));assert.ok(modern.includes('Autorska koncepcja, nie realizacja dla klienta. Firma jest wymyślona.'));
  assert.ok(!/href="[^"]*(realizacje|metamorfozy|portfolio)/.test(html));
});
test('home: contact path leads to the existing form and every button works without a script',()=>{
  assert.ok((html.match(/class="button[^"]*" href="kontakt\.html#formularz"/g)||[]).length>=3);
  assert.ok(read('kontakt.html').includes('id="formularz"'));
  assert.ok(!/href="#"|href=""|javascript:/.test(html));
});
test('home: every file used by the page exists',()=>{
  const files=[...html.matchAll(/(?:href|src)="((?:css|js|assets)\/[^"?#]+)/g)].map(m=>m[1]);
  for(const m of css.matchAll(/url\(\.\.\/([^)]+)\)/g))files.push(m[1]);
  for(const m of js.matchAll(/'(js\/[^'?]+)/g))files.push(m[1]);
  assert.ok(files.length>15);for(const file of files){assert.ok(existsSync(new URL(file,root)),file);assert.ok(statSync(new URL(file,root)).size>0,file);}
});
test('home: motion respects reduced motion and the scene has a still fallback',()=>{
  const scene=read('js/home-scene.js');
  assert.ok(read('js/pillars.js').includes('failIfMajorPerformanceCaveat: true'));assert.ok(read('js/pillars.js').includes('prefers-reduced-motion: reduce'));
  assert.match(css,/@supports \(animation-timeline:view\(\)\)\{@media\(prefers-reduced-motion:no-preference\)/);
  assert.match(css,/\.no-gl [^{]*\{[^}]*background:url\(\.\.\/assets\/images\/home-/);assert.ok((js+scene).includes('requestIdleCallback'));
  assert.ok(!/fetch\(|XMLHttpRequest|localStorage|sendBeacon/.test(scene+js));
});
test('home: code stays within the size budget',()=>{
  const size=list=>list.reduce((n,f)=>n+gzipSync(readFileSync(new URL(f,root))).length,0);
  assert.ok(size(['css/site.css','css/home.css','css/demo.css','css/form.css'])<24*1024);
  assert.ok(size(['js/site.js','js/home.js','js/demo.js','js/consent.js','js/analytics.js'])<20*1024);
  assert.ok(size(['js/home-scene.js','js/pillars.js','js/shapes.js','js/home-map.js'])<32*1024);
});

test('the page looks the same before and after scripts start, so nothing jumps',()=>{
  assert.match(css,/@media\(scripting:none\)/);
  assert.doesNotMatch(css,/html:not\(\.js\)|(^|[},])\.js /m);
  assert.doesNotMatch(js,/classList\.add\('js'\)/);
});
