import {SITE, APPROVED} from '../config.mjs';
import {ARTICLES} from '../articles.mjs';
import {top, closing} from '../layout.mjs';
import {urlOf} from '../lib.mjs';
import {draft} from '../text.mjs';
const FILE = 'poradnik.html';
export default {
  title: 'Poradnik: zanim zamówisz stronę internetową | FormaWWW',
  description: 'Od czego zależy cena strony, kiedy wystarczy modernizacja i co przygotować przed rozmową z wykonawcą. Krótkie, praktyczne teksty dla przedsiębiorców.',
  sign: 'pytanie', css: ['css/text.css'], trail: [['Poradnik', FILE]],
  schema: [{'@type': 'Blog', '@id': urlOf(FILE) + '#poradnik', url: urlOf(FILE), name: 'Poradnik FormaWWW', inLanguage: 'pl-PL', publisher: {'@id': SITE + '#brand'}, blogPost: ARTICLES.map(a => ({'@type': 'BlogPosting', '@id': urlOf(a.file) + '#artykul', headline: a.title, url: urlOf(a.file)}))}],
  body: `${top({title: 'Zanim zamówisz stronę', lead: 'Trzy krótkie teksty, które pomogą Ci podjąć decyzję, policzyć budżet i przygotować się do rozmowy. Przydadzą się także wtedy, gdy wybierzesz kogoś innego.', trail: [['Poradnik', FILE]], sign: 'pytanie'})}

<section class="band white edge guide" aria-labelledby="guide-title"><h2 class="sr" id="guide-title">Artykuły</h2>
${APPROVED.articles ? '' : draft('Wersje robocze artykułów, przed zatwierdzeniem przez właściciela.')}
<ol>${ARTICLES.map(a => `<li class="fills"><article><h3><a href="${a.file}">${a.name}</a></h3><p>${a.text}</p></article></li>`).join('\n')}</ol>
</section>
${closing({title: 'Masz pytanie, na które nie ma tu odpowiedzi?', text: 'Zadaj je. Odpowiemy na Twoim przykładzie, a pierwsza konsultacja jest bezpłatna.'})}`
};
