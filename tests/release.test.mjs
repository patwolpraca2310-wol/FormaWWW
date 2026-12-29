import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
const root=new URL('../',import.meta.url);
const read=file=>readFileSync(new URL(file,root),'utf8');
const {ORDER}=await import('../_src/config.mjs');
const pages=ORDER.map(name=>name+'.html'),hidden=['dziekujemy.html','404.html'];
test('indexation and sitemap: every public page once, thank-you and 404 stay out',()=>{
  const xml=read('sitemap.xml'),urls=[...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m=>m[1]);assert.ok(!xml.includes('<!--'));
  assert.deepEqual(urls,pages.filter(file=>!hidden.includes(file)).map(file=>'https://formawww.pl/'+(file==='index.html'?'':file)));
  for(const file of pages){const src=read(file),expected=hidden.includes(file)?'noindex, follow':'index, follow, max-image-preview:large';assert.ok(src.includes('name="robots" content="'+expected+'"'),file);
    assert.ok(src.includes('<link rel="canonical" href="https://formawww.pl/'+(file==='index.html'?'':file)+'">'),file);}
  assert.equal(read('robots.txt').replaceAll('\r\n','\n'),'User-agent: *\nAllow: /\n\nSitemap: https://formawww.pl/sitemap.xml\n');
  assert.ok(!xml.includes('404.html'));assert.ok(!xml.includes('dziekujemy.html'));assert.ok(!xml.includes('analytics/'));
});
test('every public page has valid share metadata, local scripts and a cookie-settings link',()=>{
  for(const file of pages){const src=read(file);
    for(const property of ['og:image','og:image:width','og:image:height','og:image:alt'])assert.equal((src.match(new RegExp('property="'+property+'"','g'))||[]).length,1,file+': '+property);
    for(const name of ['twitter:card','twitter:title','twitter:description','twitter:image'])assert.equal((src.match(new RegExp('name="'+name+'"','g'))||[]).length,1,file+': '+name);
    const image=src.match(/property="og:image" content="https:\/\/formawww\.pl\/([^"]+)"/)[1],bytes=readFileSync(new URL(image,root));
    if(image.endsWith('.png'))assert.deepEqual([bytes.readUInt32BE(16),bytes.readUInt32BE(20)],[1200,630],file);
    else{let at=2;while(bytes[at+1]<0xc0||bytes[at+1]>0xc3)at+=2+bytes.readUInt16BE(at+2);assert.deepEqual([bytes.readUInt16BE(at+7),bytes.readUInt16BE(at+5)],[1200,630],file);}
    assert.ok(bytes.length<200*1024,image);
    assert.ok(src.includes('summary_large_image'));assert.ok(src.includes('data-consent-open'));
    assert.match(src,/js\/analytics\.js\?v=[0-9a-f]{8}/);assert.match(src,/js\/consent\.js\?v=[0-9a-f]{8}/);assert.ok(!src.includes('googletagmanager.com'));
    assert.ok(!/\son[a-z]+=|\sstyle=|<style\b/.test(src),file+': nothing inline, so the content policy stays strict');
  }
});
test('404 has same-document anchors, no base and root-relative resources at nested paths',()=>{
  const src=read('404.html');assert.ok(!/<base\b/.test(src));
  for(const path of ['/missing','/missing/deeper/example']){
    const url='https://formawww.pl'+path;
    for(const id of ['main','top']) assert.equal(new URL('#'+id,url).pathname,path);
    for(const match of src.matchAll(/(?:href|src)="([^"]+)"/g)){
      if(match[1].startsWith('#')||/^[a-z]+:/.test(match[1]))continue;
      assert.ok(match[1].startsWith('/'),match[1]);
      assert.ok(existsSync(new URL(match[1].split(/[?#]/)[0].slice(1),root)));
    }
  }
});
// GitHub Pages used to serve the deployment notes and the Worker's sources as pages of the site.
test('GitHub Pages: technical files stay in the repository, everything public is published',()=>{
  const out=read('_config.yml').match(/^exclude: \[([^\]]+)\]$/m)[1].split(',').map(x=>x.trim());assert.deepEqual(out,['worker','tests','README.md']);
  for(const name of out)assert.ok(existsSync(new URL(name,root)),name);
  for(const name of [...pages,'CNAME','robots.txt','sitemap.xml','site.webmanifest','assets/','css/','js/','poradnik/'])assert.ok(existsSync(new URL(name,root))&&!name.startsWith('_')&&!out.some(x=>name.startsWith(x)),name); // Jekyll skips names with an underscore and compares only the beginning.
});
test('SVG favicon exists and only the empty root draft remains ignored',()=>{
  assert.ok(read('assets/icons/favicon.svg').startsWith('<svg'));
  assert.match(read('.gitignore'),/^\/favicon\.svg$/m);assert.doesNotMatch(read('.gitignore'),/^favicon\.svg$/m);
});
test('the default share image is a real 1200x630 PNG',()=>{
  const b=readFileSync(new URL('assets/images/formawww-og.png',root));assert.equal(b.readUInt32BE(16),1200);assert.equal(b.readUInt32BE(20),630);
});
test('Google policy is isolated to technical frame and never adds unsafe script allowances',()=>{
  const frame=read('assets/analytics/frame.html');assert.ok(frame.includes('noindex, follow'));
  assert.ok(!frame.includes('unsafe-inline'));assert.ok(!frame.includes('unsafe-eval'));assert.ok(!frame.includes('*.'));
  for(const file of pages){const src=read(file);assert.ok(src.includes("script-src 'self';"));assert.ok(src.includes("frame-src 'self'"));}
  assert.ok(!/<form\b|<input\b|<textarea\b/.test(frame));
});
test('contact fields and transport remain intact, company optional',()=>{
  const src=read('kontakt.html');const form=src.match(/<form\b[\s\S]*?<\/form>/)[0];
  assert.ok(form.includes('https://formawww-contact.kontakt-patrykwoloszyn.workers.dev/contact'));
  assert.ok(form.includes('name="fax_number"'));assert.ok(!/name="company"[^>]*required/.test(form));
  assert.ok(!/analytics|gtag|dataLayer/.test(read('js/contact-form.js')));assert.ok(!/analytics|gtag|dataLayer/.test(read('js/contact-transport.js')));
});
