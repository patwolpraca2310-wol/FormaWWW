// Artykuły poradnika: spis dla strony poradnika, odnośników i danych strukturalnych.
import {SITE, BRAND, UPDATED, PUBLISHED, APPROVED} from './config.mjs';
import {urlOf, faqNode, plain} from './lib.mjs';
import {top, closing, faqBlock} from './layout.mjs';
import {textPage, reading, draft} from './text.mjs';
export const ARTICLES = [
  {file: 'poradnik/od-czego-zalezy-cena-strony.html', sign: 'zl', name: 'Od czego zależy cena strony', title: 'Od czego zależy cena strony internetowej', text: 'Za co płacisz, co podnosi koszt, a z czego można zrezygnować bez straty. Z trzema przykładami i listą pytań do wykonawcy.'},
  {file: 'poradnik/modernizacja-czy-nowa-strona.html', sign: 'odswiez', name: 'Modernizacja czy nowa strona', title: 'Modernizacja czy nowa strona? Sprawdź w kwadrans', text: 'Sześć prostych testów obecnej strony i lista rzeczy, których nie wolno zgubić przy przebudowie.'},
  {file: 'poradnik/co-przygotowac-przed-strona.html', sign: 'pytanie', name: 'Co przygotować przed zamówieniem strony', title: 'Co przygotować przed zamówieniem strony', text: 'Osiem pytań do przemyślenia, materiały i dostępy. Listę możesz skopiować i uzupełnić.'}
];
export const article = (index, {title, description, lead, parts, before = '', faq, end}) => {
  const a = ARTICLES[index], url = urlOf(a.file), minutes = reading(parts), others = ARTICLES.filter(x => x !== a), trail = [['Poradnik', 'poradnik.html'], [a.name, a.file]];
  return {
    title, description, type: 'article', sign: a.sign, css: ['css/text.css'], js: ['js/text.js'], trail,
    schema: [{'@type': 'Article', '@id': url + '#artykul', headline: a.title, description, inLanguage: 'pl-PL', datePublished: PUBLISHED, dateModified: UPDATED.iso, mainEntityOfPage: {'@id': url + '#page'}, image: SITE + 'assets/images/og/' + a.file.split('/')[1].replace('.html', '.jpg'),
      author: {'@type': 'Person', '@id': SITE + '#patryk-woloszyn', name: BRAND.owner, url: SITE + 'o-formawww.html'}, publisher: {'@type': 'Organization', '@id': SITE + '#brand', name: BRAND.name, url: SITE}}, faqNode(url, faq)],
    body: `${top({title: a.title, lead, trail, sign: a.sign, small: true, extra: `<p class="byline"><a href="o-formawww.html">${BRAND.owner}</a>, założyciel FormaWWW, <time datetime="${UPDATED.iso}">${UPDATED.text}</time>. Czytanie: około ${minutes} min.</p>`})}
${textPage(parts, {before: (APPROVED.articles ? '' : draft('Wersja robocza artykułu, przed zatwierdzeniem przez właściciela.')) + before, after: `<nav class="next-read" aria-labelledby="next-read-title"><h2 id="next-read-title">Czytaj dalej</h2><ul>${others.map(o => `<li><a href="${o.file}"><b>${o.name}</b><span>${o.text}</span></a></li>`).join('')}</ul></nav>`})}
${faqBlock('Krótkie odpowiedzi', faq)}
${closing(end)}`
  };
};
export const words = html => plain(html).split(/\s+/).length;
