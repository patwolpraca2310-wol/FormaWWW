// Składa wszystkie podstrony z _src/pages. Wynik to zwykłe pliki HTML w katalogu głównym, gotowe do otwarcia i publikacji.
//   node _src/build.mjs             zapisuje strony, sitemap.xml i site.webmanifest
//   node _src/build.mjs --check     tylko sprawdza, czy pliki odpowiadają źródłom
//   node _src/build.mjs --release   sprawdza zgody właściciela i dopiero wtedy zapisuje strony do publikacji
import {writeFileSync, existsSync, mkdirSync, readFileSync} from 'node:fs';
import '../js/pricing.js';
import {ROOT, urlOf} from './lib.mjs';
import {APPROVED, ORDER, UPDATED} from './config.mjs';
import {render} from './layout.mjs';

const args = process.argv.slice(2), files = new Map();
const pages = [];
for (const name of ORDER) {
  const module = await import(new URL(`./pages/${name.replace('/', '-')}.mjs`, import.meta.url));
  pages.push({file: name + '.html', ...module.default});
}
for (const page of pages) files.set(page.file, render(page));

const listed = pages.filter(p => !p.noindex);
files.set('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${listed.map(p => `  <url><loc>${urlOf(p.file)}</loc><lastmod>${p.updated || UPDATED.iso}</lastmod></url>`).join('\n')}
</urlset>
`);
files.set('site.webmanifest', JSON.stringify({
  name: 'FormaWWW', short_name: 'FormaWWW', description: 'Strony internetowe w dobrej formie.', lang: 'pl', start_url: './', display: 'browser', background_color: '#2438c4', theme_color: '#2438c4',
  icons: [{src: 'assets/icons/logo-192.png', sizes: '192x192', type: 'image/png'}, {src: 'assets/icons/logo-512.png', sizes: '512x512', type: 'image/png'}]
}, null, 2) + '\n');

if (args.includes('--check')) {
  const old = [...files].filter(([file, text]) => !existsSync(new URL(file, ROOT)) || readFileSync(new URL(file, ROOT), 'utf8').replace(/\r\n/g, '\n') !== text).map(([file]) => file);
  if (old.length) { console.error('Nieaktualne pliki, uruchom node _src/build.mjs:\n' + old.join('\n')); process.exit(1); }
  console.log(`Zgodne ze źródłami: ${files.size} plików.`);
} else if (args.includes('--release')) {
  const wait = Object.entries(APPROVED).filter(([, ok]) => !ok).map(([k]) => ({privacy: 'zmiany w polityce prywatności', terms: 'zmiany w regulaminie', articles: 'artykuły w poradniku', texts: 'treści podstron usługowych i strony O FormaWWW'})[k]);
  const {CONFIG: {approved}, TAX} = globalThis.FormaPricing; // Read as a program: a comment in the file must not count as consent.
  if (approved !== true) wait.push('stawki kalkulatora (js/pricing.js, pole approved)');
  if (!TAX) wait.push('status podatkowy: zwolnienie z VAT albo czynny podatnik (js/pricing.js, pole tax)');
  if (wait.length) { console.error('Przed publikacją właściciel musi zatwierdzić:\n- ' + wait.join('\n- ')); process.exit(1); }
  console.log('Wszystkie zgody są zapisane.'); save();
} else save();

function save() {
  for (const [file, text] of files) {
    const url = new URL(file, ROOT); mkdirSync(new URL('./', url), {recursive: true}); writeFileSync(url, text);
  }
  console.log(`Zapisano ${files.size} plików.`);
}
