import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import {readFileSync,existsSync} from 'node:fs';
import {ORDER,SERVICES,APPROVED} from '../_src/config.mjs';
import '../js/pricing.js';
const root=new URL('../',import.meta.url),read=file=>readFileSync(new URL(file,root),'utf8').replaceAll('\u00a0',' '),pages=ORDER.map(name=>name+'.html');
const src=new Map(pages.map(file=>[file,read(file)])),public_=pages.filter(file=>!['404.html','dziekujemy.html'].includes(file));
const strip=html=>html.replace(/<script\b[\s\S]*?<\/script>|<!--[\s\S]*?-->/g,' '),text=html=>strip(html).replace(/<[^>]+>/g,' ').replace(/&nbsp;/g,' ').replace(/&amp;/g,'&').replace(/\s+/g,' ').trim();
const graph=file=>JSON.parse(src.get(file).match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1])['@graph'];
const build=arg=>spawnSync(process.execPath,[fileURLToPath(new URL('_src/build.mjs',root)),arg],{encoding:'utf8'});

test('published files are exactly what the sources produce',()=>{const r=build('--check');assert.equal(r.status,0,r.stderr);});
test('version marks do not depend on how Git writes line endings',()=>{
  let n=0;for(const [file,html] of src)for(const [,path,mark] of html.matchAll(/(?:href|src)="\/?(?:\.\.\/)?((?:css|js)\/[^"?]+)\?v=([0-9a-f]{8})"/g)){
    const lf=readFileSync(new URL(path,root),'utf8').replace(/\r\n/g,'\n');assert.equal(createHash('sha256').update(lf).digest('hex').slice(0,8),mark,`${file}: ${path}`);n++;}
  assert.ok(n>100,String(n));
});
test('publishing is refused until the owner approves every open point',()=>{
  const ready=Object.values(APPROVED).every(Boolean)&&FormaPricing.CONFIG.approved&&FormaPricing.TAX,r=build('--release');assert.equal(r.status===0,!!ready,r.stderr+r.stdout);
  // Each open point is named. The price list once passed only because a comment in the file said "approved: true".
  for(const [open,text] of [[!APPROVED.privacy,'polityce prywatności'],[!APPROVED.terms,'regulaminie'],[!APPROVED.articles,'artykuły'],[!APPROVED.texts,'treści podstron'],[!FormaPricing.CONFIG.approved,'stawki kalkulatora'],[!FormaPricing.TAX,'status podatkowy']])assert.equal(r.stderr.includes(text),!!open,text);
});
test('every internal link leads to an existing page and an existing place on it',()=>{
  const topics=new Set([...src.get('kontakt.html').matchAll(/<option value="([^"]+)"/g)].map(m=>m[1]));let n=0;
  for(const [file,html] of src)for(const m of strip(html).matchAll(/<(?:a|link|img|script)\b[^>]*?\s(?:href|src)="([^"]*)"/g)){
    const raw=m[1];if(/^(?:tel|mailto|data):/.test(raw))continue;if(/^https?:/.test(raw)&&!raw.startsWith('https://formawww.pl/'))continue;
    if(raw.startsWith('#')){assert.ok(strip(html).includes(` id="${raw.slice(1)}"`),`${file}: ${raw}`);continue;}
    const url=new URL(raw,'https://formawww.pl/'+(file==='404.html'?'deep/address/':file)),path=decodeURIComponent(url.pathname.slice(1))||'index.html';n++;
    assert.ok(existsSync(new URL(path,root)),`${file}: ${raw}`);
    if(url.hash&&path.endsWith('.html')&&url.hash!=='#wycena')assert.match(src.get(path),new RegExp(`\\sid="${url.hash.slice(1)}"`),`${file}: ${raw}`);
    const start=url.searchParams.get('start'),topic=url.searchParams.get('temat');if(start)assert.ok(Object.hasOwn(FormaPricing.PRESETS,start),raw);if(topic)assert.ok(topics.has(topic),raw);
  }
  assert.ok(n>600,String(n));
});
test('addresses and anchors known from the previous website still work',()=>{
  for(const [file,ids] of [['oferta.html','nowe-strony modernizacja opieka seo tresci rozwoj'],['kontakt.html','formularz'],['polityka-prywatnosci.html','administrator obecny-stan zakres cele dobrowolnosc przechowywanie odbiorcy prawa logi analityka cookies aktualizacje'],['regulamin.html','uslugodawca serwis kontakt-zakres wycena terminy poprawki platnosci prawa-autorskie hosting zmiany reklamacje postanowienia']])
    for(const id of ids.split(' '))assert.ok(src.get(file).includes(` id="${id}"`),file+'#'+id);
});
test('titles and descriptions are unique and fit in search results',()=>{
  for(const part of [/<title>([^<]+)<\/title>/,/<meta name="description" content="([^"]+)"/]){const all=pages.map(file=>src.get(file).match(part)[1]);assert.equal(new Set(all).size,all.length);}
  for(const file of public_){const title=src.get(file).match(/<title>([^<]+)/)[1],about=src.get(file).match(/name="description" content="([^"]+)/)[1];assert.ok(title.length>=20&&title.length<=66,`${file}: ${title.length}`);assert.ok(about.length>=90&&about.length<=165,`${file}: ${about.length}`);}
});
test('one main heading per page and no skipped heading levels',()=>{
  for(const [file,html] of src){const levels=[...strip(html).matchAll(/<h([1-6])\b/g)].map(m=>+m[1]);assert.equal(levels.filter(x=>x===1).length,1,file);levels.reduce((a,b)=>{assert.ok(b<=a+1,`${file}: h${a} -> h${b}`);return b;},0);}
});
test('identifiers are unique and every label, description and control refers to an existing element',()=>{
  for(const [file,html] of src){const body=strip(html),ids=[...body.matchAll(/\sid="([^"]+)"/g)].map(m=>m[1]);assert.equal(new Set(ids).size,ids.length,file+': '+ids.filter((x,i)=>ids.indexOf(x)!==i));
    for(const m of body.matchAll(/\s(?:for|aria-labelledby|aria-describedby|aria-controls)="([^"]+)"/g))for(const id of m[1].split(/\s+/))assert.ok(ids.includes(id),`${file}: ${id}`);}
});
test('pictures have a text alternative and reserved space',()=>{
  for(const [file,html] of src)for(const m of html.matchAll(/<img\b[^>]*>/g)){assert.match(m[0],/\salt="/,file+m[0]);assert.match(m[0],/\swidth="\d+"/,file+m[0]);assert.match(m[0],/\sheight="\d+"/,file+m[0]);}
});
test('structured data: valid, consistent and visible on the page',()=>{
  for(const file of public_){const data=graph(file),seen=text(src.get(file)),page=data.find(x=>x['@type']==='WebPage');assert.equal(page.url,src.get(file).match(/rel="canonical" href="([^"]+)"/)[1]);
    assert.ok(!/aggregateRating|"review|priceRange|openingHours|award/i.test(JSON.stringify(data)),file);
    for(const q of data.find(x=>x['@type']==='FAQPage')?.mainEntity??[]){assert.ok(seen.includes(q.name),`${file}: ${q.name}`);assert.ok(seen.replace(/\s([.,)])/g,'$1').includes(q.acceptedAnswer.text.slice(0,60)),`${file}: ${q.acceptedAnswer.text}`);}
    for(const c of data.find(x=>x['@type']==='BreadcrumbList')?.itemListElement??[])assert.ok(pages.includes(c.item.replace('https://formawww.pl/','')||'index.html'),c.item);}
  for(const s of SERVICES)assert.ok(graph(s.file).some(x=>x['@type']==='Service'&&x.url.endsWith(s.file)),s.file);
});
test('every page can be reached within two clicks from the home page',()=>{
  const links=file=>[...strip(src.get(file)).matchAll(/<a\b[^>]*?\shref="([^"#?]*)[^"]*"/g)].map(m=>new URL(m[1]||file,'https://formawww.pl/'+file)).filter(u=>u.origin==='https://formawww.pl').map(u=>u.pathname.slice(1)||'index.html');
  const first=new Set(links('index.html')),second=new Set([...first].filter(f=>src.has(f)).flatMap(links));for(const file of public_)assert.ok(first.has(file)||second.has(file)||file==='index.html',file);
});
test('analytics allow lists and the map of 3D signs know every page',()=>{
  const paths=pages.map(file=>'/'+(file==='index.html'?'':file)).sort(),list=file=>[...read(file).match(/new Set\(\[([\s\S]*?)\]\)/)[1].matchAll(/'([^']+)'/g)].map(m=>m[1]).sort();
  assert.deepEqual(list('js/analytics.js'),paths);assert.deepEqual(list('js/analytics-frame.js'),paths);
  const signs=read('js/sign-scene.js'),known=read('js/signs.js')+"'F':'strona':";for(const file of pages){const sign=src.get(file).match(/data-sign="([^"]+)"/)?.[1];if(!sign)continue;assert.ok(signs.includes(`'${file}': '${sign}'`),file);assert.ok(known.includes(`'${sign}':`),sign);assert.ok(existsSync(new URL(`assets/images/znak-${sign}.webp`,root)),sign);}
});
test('only confirmed statements: no promised positions, answer times, opinions or invented experience',()=>{
  for(const [file,html] of src){const seen=text(html);assert.ok(!seen.includes('—'),file+': '+seen.slice(Math.max(0,seen.indexOf('—')-40),seen.indexOf('—')+40));
    assert.doesNotMatch(seen,/w ciągu \d+ (?:godzin|h)|24\/7|gwarantuję|gwarancja pozycji|lat doświadczenia|zadowolonych klientów|zrealizowanych projektów|\d+\+ (?:klientów|projektów|realizacji)|lider/i,file);}
});
test('every page with an amount says that it is only an estimate and how it is taxed',()=>{
  let n=0;for(const [file,html] of src){const seen=text(html);if(!/\d zł/.test(seen)&&!html.includes('data-sum'))continue;n++;assert.ok(seen.includes(FormaPricing.NOTICE),file);assert.ok(seen.includes(FormaPricing.TAX),file);}assert.ok(n>=7,String(n));
});
// A rule cut in half once joined the next one, and the browser quietly dropped both.
test('stylesheets: every rule is complete',()=>{
  const used=new Set([...src.values()].flatMap(html=>[...html.matchAll(/(?:css|\.\.\/css)\/([\w-]+\.css)/g)].map(m=>m[1])));assert.ok(used.size>=8);
  for(const file of used){const css=read('css/'+file).replace(/\r\n/g,'\n').replace(/\/\*[\s\S]*?\*\//g,'\n');let depth=0;
    for(const [,before,mark] of css.matchAll(/([^{}]*)([{}])/g)){if(mark==='{'){const selector=before.slice(before.lastIndexOf(';')+1).trim();assert.ok(selector&&!/\n|[,>+~]$/.test(selector),`${file}: ${selector.slice(0,120)}`);depth++;}else depth--;assert.ok(depth>=0,file);}
    assert.equal(depth,0,file);}
});
test('drafts are marked on the page until they are approved',()=>{
  for(const file of pages.filter(f=>f.startsWith('poradnik')))assert.equal(/class="draft"/.test(src.get(file)),!APPROVED.articles,file);
  assert.equal(src.get('polityka-prywatnosci.html').includes('Projekt zmian'),!APPROVED.privacy);assert.equal(src.get('regulamin.html').includes('Projekt zmian'),!APPROVED.terms);
  assert.equal(src.get('kalkulator-wyceny.html').includes('tawki robocze'),!FormaPricing.CONFIG.approved);
});
test('calculator: every element its script looks for exists once and no state attribute has the same name',()=>{
  const js=read('js/calculator.js'),html=strip(src.get('kalkulator-wyceny.html')),wanted=new Set([...js.matchAll(/(?<!\$)\$\('\[(data-[a-z-]+)\]', calc\)/g)].map(m=>m[1]));assert.ok(wanted.size>12);
  for(const name of wanted)assert.equal((html.match(new RegExp(`\\s${name}(?=[\\s=>])`,'g'))||[]).length,1,name);
  for(const m of js.matchAll(/(?:toggle|set)Attribute\('(data-[a-z-]+)'/g))assert.ok(!wanted.has(m[1]),m[1]);
});
test('forms: every field a visitor can fill in has its own place for an error message',()=>{
  for(const file of ['kontakt.html','kalkulator-wyceny.html']){const html=strip(src.get(file)),names=['service','website','name','company','email','phone','message'];
    for(const name of names){const field=[...html.matchAll(/<(?:input|select|textarea)\b[^>]*>/g)].map(m=>m[0]).find(x=>x.includes(` name="${name}"`));assert.ok(field,`${file}: ${name}`);if(/type="hidden"/.test(field))continue;const id=field.match(/\sid="([^"]+)"/)[1];assert.ok(html.includes(` id="${id}-error"`),`${file}: ${id}`);assert.ok(html.includes(` for="${id}"`),`${file}: ${id}`);}}
});
test('the owner and the client are described without forms that reveal a gender',()=>{
  const forms=/(?<![\p{L}])\p{L}*(?:łeś|łaś|łbyś|łabyś|łbym|łabym)(?![\p{L}])|(?<![\p{L}])(?:mógł|mógłby|powinieneś|powinnaś|powinienem|powinnam|zrobiłem|zaprojektowałem|przygotowałem|napisałem|zbudowałem|jestem pewien)(?![\p{L}])/iu;
  for(const [file,html] of src){const m=text(html).match(forms);assert.ok(!m,`${file}: ${m?.[0]}`);}for(const file of ['service.js','calculator.js','home.js','contact-form.js','contact-transport.js','about.js']){const m=read('js/'+file).match(forms);assert.ok(!m,`${file}: ${m?.[0]}`);}
});
test('the firm speaks as a brand, not in the first person singular',()=>{
  const one=/(?<![\p{L}])(?:projektuję|modernizuję|tworzę|zajmuję|prowadzę|pracuję|sprawdzam|proponuję|porządkuję|piszę|korzystam|zrobię|odpowiadam|odezwę|wyceniam|wykorzystam|dziękuję|nazywam się|ze mną)(?![\p{L}])/iu;
  for(const [file,html] of src){const m=(text(html)+' '+(html.match(/name="description" content="[^"]*"/)?.[0]||'')).match(one);assert.ok(!m,`${file}: ${m?.[0]}`);}
});
test('the street address appears only where it has to, and nowhere in structured data or on the map',()=>{
  const legal=['kontakt.html','polityka-prywatnosci.html','regulamin.html'];
  for(const [file,html] of src)if(!legal.includes(file))assert.ok(!/Niemcz|Spółdzielcza/.test(html.replaceAll('\u00a0',' ')),file);
  for(const file of legal)assert.ok(src.get(file).includes('Niemcza'),file);
  for(const [file,html] of src)assert.ok(!/"streetAddress"|"addressLocality"/.test(html),file);
  assert.ok(!/Niemcz/.test(read('js/home-map.js')+read('js/home-map-small.js')+read('js/home-scene.js')));
});
