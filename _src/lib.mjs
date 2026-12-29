// Małe narzędzia generatora: typografia, adresy, dane strukturalne.
import {createHash} from 'node:crypto';
import {readFileSync, existsSync} from 'node:fs';
import {SITE, BRAND, SERVICES} from './config.mjs';

export const ROOT = new URL('../', import.meta.url);
export const read = file => readFileSync(new URL(file, ROOT), 'utf8');
export const has = file => existsSync(new URL(file, ROOT));
export const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
export const plain = html => html.replace(/<[^>]+>/g, '').replace(/&nbsp;|\u00a0/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();

// Twarde spacje po jednoliterowych słowach i w liczbach. Dotyczy tylko tekstu, nie znaczników ani skryptów.
const words = t => t
  .replace(/(^|[\s(„>\u00a0])([aiouwzAIOUWZ])\s+(?=\S)/g, '$1$2\u00a0').replace(/(^|[\s(„>\u00a0])([aiouwzAIOUWZ])\s+(?=\S)/g, '$1$2\u00a0')
  .replace(/(\d)\s+(zł|px|ms|KB|MB|sekund|dni|godzin|miesi|minut|podstron|ekran|znak)/g, '$1\u00a0$2').replace(/(\d)\s+(?=\d{3}(?!\d))/g, '$1\u00a0')
  .replace(/\b(np|m\.in|tzn|art|ust|lit|ok|r)\.\s+(?=\S)/g, '$1.\u00a0');
// W nagłówkach i zdaniach wprowadzających krótkie słowo nie zostaje samo na końcu wiersza. Długiego słowa nie doklejamy, bo nie zmieściłoby się na telefonie.
const glue = t => t.replace(/(^|[\s(„\u00a0])(od|po|na|do|za|ze|we|dla|nad|pod|bez|przy|co|czy|nie)\s+(?=[^\s<]{1,9}(?:\s|$))/gi, '$1$2\u00a0');
export const typo = html => {
  let tag = '', heading = false;
  return html.split(/(<(?:script|style|textarea|code)\b[\s\S]*?<\/(?:script|style|textarea|code)>|<!--[\s\S]*?-->|<[^>]*>)/).map((x, i) => {
    if (i % 2) { tag = x; if (/^<(h[1-3][\s>]|p class="lead")/i.test(x)) heading = true; else if (/^<\/(h[1-3]|p)>/i.test(x)) heading = false; return x; }
    const t = words(heading ? glue(x) : x);
    return /^<(title|option)\b/i.test(tag) ? t : t.replace(/(?<![\p{L}.@/])e-mail\p{L}*/giu, '<span class="nb">$&</span>'); // „e-mail” nie łamie się po „e-”.
  }).join('');
};

// Sąsiednie napisy, na przykład nazwa i jej opis albo dwa przyciski, dostają w kodzie spację. Na ekranie nic się nie zmienia,
// ale w tekście skopiowanym albo odczytanym przez program słowa się nie sklejają.
export const spaced = html => html.replace(/([\p{L}\d.,!?”%)]<\/(?:b|strong|small|span|a|button|i)>)(?=(?:<(?:b|small|span|a|button|i)\b[^>]*>)?[\p{L}\d„(])/gu, '$1 ');

// Adres pliku z odciskiem treści, żeby przeglądarka nie używała starej wersji.
// Git w systemie Windows zmienia końce wierszy, więc w plikach tekstowych nie wpływają one na odcisk.
const marks = new Map(), content = file => /\.(css|js|svg)$/.test(file) ? read(file).replace(/\r\n/g, '\n') : readFileSync(new URL(file, ROOT));
export const mark = file => { if (!marks.has(file)) marks.set(file, createHash('sha256').update(content(file)).digest('hex').slice(0, 8)); return `${file}?v=${marks.get(file)}`; };
export const urlOf = file => SITE + (file === 'index.html' ? '' : file);

const id = x => SITE + '#' + x;
export const brandNode = () => ({
  '@type': 'ProfessionalService', '@id': id('brand'), name: BRAND.name, url: SITE, description: 'Tworzenie i modernizacja stron internetowych dla firm z całej Polski.',
  image: SITE + 'assets/images/og/formawww.jpg', logo: SITE + 'assets/icons/logo-512.png', email: BRAND.email, telephone: BRAND.phone, taxID: BRAND.nip,
  address: {'@type': 'PostalAddress', streetAddress: BRAND.street, postalCode: BRAND.zip, addressLocality: BRAND.city, addressRegion: BRAND.region, addressCountry: 'PL'},
  areaServed: [{'@type': 'Country', name: 'Polska'}, {'@type': 'AdministrativeArea', name: 'Dolny Śląsk'}, {'@type': 'City', name: 'Wrocław'}, {'@type': 'City', name: 'Niemcza'}],
  founder: {'@id': id('patryk-woloszyn')}, makesOffer: SERVICES.map(s => ({'@type': 'Offer', itemOffered: {'@id': id('usluga-' + s.id)}}))
});
export const personNode = () => ({'@type': 'Person', '@id': id('patryk-woloszyn'), name: BRAND.owner, url: SITE + 'o-formawww.html', email: BRAND.email, telephone: BRAND.phone, worksFor: {'@id': id('brand')}});
export const serviceNode = s => ({'@type': 'Service', '@id': id('usluga-' + s.id), name: s.name, serviceType: s.name, description: s.service, url: SITE + s.file,
  provider: {'@type': 'ProfessionalService', '@id': id('brand'), name: BRAND.name, url: SITE}, areaServed: [{'@type': 'Country', name: 'Polska'}, {'@type': 'AdministrativeArea', name: 'Dolny Śląsk'}, {'@type': 'City', name: 'Wrocław'}]});
export const siteNode = () => ({'@type': 'WebSite', '@id': id('website'), url: SITE, name: BRAND.name, inLanguage: 'pl-PL', publisher: {'@id': id('brand')}});
export const faqNode = (url, faq) => ({'@type': 'FAQPage', '@id': url + '#faq', inLanguage: 'pl-PL', mainEntity: faq.map(([q, a]) => ({'@type': 'Question', name: plain(q), acceptedAnswer: {'@type': 'Answer', text: plain(a)}}))});
export const crumbsNode = (url, trail) => ({'@type': 'BreadcrumbList', '@id': url + '#sciezka', itemListElement: trail.map(([name, file], i) => ({'@type': 'ListItem', position: i + 1, name, item: urlOf(file)}))});
