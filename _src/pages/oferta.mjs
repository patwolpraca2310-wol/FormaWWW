import {SERVICES} from '../config.mjs';
import {top, button, closing, faqBlock, more} from '../layout.mjs';
import {serviceNode, faqNode, urlOf} from '../lib.mjs';
import {CONFIG, money, from, lowest, priceNote} from '../prices.mjs';
const FILE = 'oferta.html';
const rows = {
  'nowa-strona': {id: 'nowe-strony', sign: 'strona', text: 'Dla firmy, która zaczyna, zmienia kierunek albo potrzebuje profesjonalnej strony. Projekt powstaje wokół Twojej oferty i klientów.', list: ['Uporządkowanie oferty i struktury strony', 'Projekt wizualny dopasowany do marki', 'Wdrożenie na komputer, tablet i telefon', 'Techniczne podstawy SEO i testy działania']},
  modernizacja: {id: 'modernizacja', sign: 'odswiez', text: 'Stara strona nie zawsze potrzebuje wymiany. Najpierw sprawdzamy, co nadal działa, a co utrudnia zrozumienie oferty lub kontakt.', list: ['Poprawki, gdy podstawa jest dobra', 'Przebudowa, gdy strona ogranicza firmę', 'Zachowane adresy i wartościowe treści', 'Wygoda na telefonie i szybkość']},
  seo: {id: 'seo', sign: 'lupa', text: 'Porządkujemy to, co widzą wyszukiwarki i systemy AI. Nie obiecujemy pozycji. Proponujemy działania, których zakres możemy jasno określić.', list: ['Struktura, nagłówki, opisy i szybkość', 'Widoczność lokalna i spójne dane firmy', 'Treści odpowiadające na pytania klientów']},
  opieka: {id: 'opieka', sign: 'petla', text: 'Nowa usługa, zmiana ceny, kolejny pomysł. Strona może rosnąć razem z firmą, bez przebudowy przy każdej zmianie.', list: ['Aktualizacja treści i materiałów', 'Nowe sekcje i poprawki działania', 'Opieka techniczna w uzgodnionym zakresie']},
  tresci: {id: 'tresci', sign: 'tekst', text: 'Dobre teksty wyjaśniają ofertę i odpowiadają na pytania, zanim klient zadzwoni. Pomagają też podjąć decyzję o kontakcie.', list: ['Teksty o firmie i usługach', 'Blog i nowe tematy związane z ofertą', 'Poprawa i aktualizacja istniejących materiałów']}
};
const choose = [
  ['Firma dopiero startuje', 'nowa-strona'], ['Na telefonie strony nie da się wygodnie używać', 'modernizacja'], ['Strona wygląda dobrze, ale trudno ją znaleźć', 'seo'], ['Informacje się zmieniają, a nie ma kto ich poprawić', 'opieka'], ['Klienci wciąż pytają o to samo', 'tresci']
];
// Te same pytania poradnik o cenie strony radzi zadać każdemu wykonawcy. Tu są odpowiedzi FormaWWW.
const seven = [
  ['Kto pisze teksty i ile poprawek obejmuje cena?', 'Ty albo my. Możesz też przysłać własne teksty do skrócenia. Zakres poprawek wpisujemy do ustaleń, zanim zaczniemy.'],
  ['Czy projekt powstaje dla mnie, czy na gotowym szablonie?', 'W podstawowej wersji dopasowujemy sprawdzony układ do Twojego logo, kolorów i zdjęć. W projekcie indywidualnym układ ważnych podstron powstaje od zera.'],
  ['Co się stanie, jeżeli w trakcie zmienię zakres?', 'Najpierw podajemy, jak to zmieni cenę i termin. Zaczynamy po Twojej zgodzie.'],
  ['Kto będzie właścicielem domeny, treści i plików?', 'Domena jest zarejestrowana na Twoją firmę. Prawa do projektu, treści i plików zapisujemy w umowie.'],
  ['Jakie opłaty pojawią się po roku?', 'Domena, hosting i ewentualne licencje, płacone dostawcom. Opieka tylko wtedy, gdy ją zamówisz.'],
  ['Kto będzie zmieniać treści po publikacji?', 'Ty przez panel, jeżeli dodamy go do zakresu, albo my: jednorazowo lub w ramach opieki.'],
  ['Co dokładnie oznacza „SEO” w tej ofercie?', 'Nagłówki, tytuły, opisy, szybkość, mapę strony i dane strukturalne. Nie oznacza obiecanej pozycji.']
];
const faq = [
  ['Czy muszę wiedzieć, czego dokładnie potrzebuję?', 'Nie. Możemy zacząć od Twojej oferty i obecnej sytuacji. Pomożemy określić, czy potrzebujesz nowej strony, modernizacji czy jednej z pozostałych usług.'],
  ['Czy mogę zlecić tylko jedną usługę?', 'Tak. Opieka, treści lub optymalizacja mogą być osobnym zakresem współpracy. Najpierw sprawdzamy technologię i możliwości obecnej strony.'],
  ['Od czego zależy wycena?', 'Od liczby podstron, potrzebnych treści i funkcji oraz stanu obecnej strony. Orientacyjne widełki pokaże <a href="kalkulator-wyceny.html">kalkulator</a>, a dokładną cenę poznasz po rozmowie, przed rozpoczęciem prac.'],
  ['Czy robicie sklepy internetowe i aplikacje?', 'Takie projekty wymagają osobnej rozmowy. Opisz, co ma się dać kupić albo zrobić na stronie, a powiemy wprost, czy to zakres dla nas.']
];
export default {
  title: 'Oferta: strony internetowe, SEO, opieka i treści | FormaWWW',
  description: 'Tworzenie i modernizacja stron internetowych, SEO, opieka i treści. Pięć usług, które możesz zamówić razem albo osobno. Sprawdź zakres i orientacyjne ceny.',
  sign: 'gwiazdka', css: ['css/service.css'], trail: [['Oferta', FILE]],
  schema: [{'@type': 'OfferCatalog', '@id': urlOf(FILE) + '#katalog', name: 'Oferta FormaWWW', itemListElement: SERVICES.map((s, i) => ({'@type': 'Offer', position: i + 1, itemOffered: {'@id': 'https://formawww.pl/#usluga-' + s.id}}))}, ...SERVICES.map(serviceNode), faqNode(urlOf(FILE), faq)],
  body: `${top({title: 'Od jednej poprawki po całą stronę', lead: 'Pięć usług, które możesz zamówić razem albo osobno. Każda zaczyna się od bezpłatnej rozmowy.', trail: [['Oferta', FILE]], sign: 'gwiazdka', extra: `<ul class="offer-index">${SERVICES.map((s, i) => `<li><a href="#${rows[s.id].id}" data-raise="${i + 1}">${s.short}</a></li>`).join('')}</ul>`})}

<div class="band white edge offers">
${SERVICES.map(s => { const r = rows[s.id]; return `<section class="offer" id="${r.id}" aria-labelledby="${r.id}-t">${s.id === 'opieka' ? '<span id="rozwoj"></span>' : ''}
<a class="offer-sign" href="${s.file}" tabindex="-1" aria-hidden="true"><img src="assets/images/znak-${r.sign}.webp" width="760" height="622" alt="" loading="lazy" decoding="async"></a>
<div class="offer-body"><h2 id="${r.id}-t">${s.name}</h2><p class="lead">${r.text}</p><ul class="ticks">${r.list.map(x => `<li>${x}</li>`).join('')}</ul><div class="actions">${button(s.file, 'Zobacz szczegóły', 'dark')}${more('kalkulator-wyceny.html?start=' + s.preset, `Policz cenę<span class="sr">: ${s.name}</span>`)}</div></div></section>`; }).join('\n')}
</div>

<section class="band paper" aria-labelledby="choose-title">
<div class="head"><h2 id="choose-title">Co wybrać na początek?</h2><p>Znajdź zdanie najbliższe Twojej sytuacji. To najniższe kwoty dla każdej usługi. Strona firmowa z pięcioma podstronami i redakcją tekstów zaczyna się ${from('nowa')}.</p></div>
<div class="table-wrap" tabindex="0" role="region" aria-label="Tabela: od czego zacząć"><table class="table choose"><thead><tr><th scope="col">Sytuacja</th><th scope="col">Zacznij od</th><th scope="col">Orientacyjnie</th></tr></thead><tbody>
${choose.map(([when, id]) => { const s = SERVICES.find(x => x.id === id); return `<tr><th scope="row">${when}</th><td><a href="${s.file}">${s.short}</a></td><td><b>${lowest[id]}</b>${id === 'tresci' ? `<span>pisanie od zera od ${money(CONFIG.content.teksty[0])}</span>` : ''}</td></tr>`; }).join('\n')}
</tbody></table></div>
${priceNote}
</section>

<section class="band dark scope" aria-labelledby="always-title">
<h2 id="always-title">W każdym zleceniu</h2>
<ol class="big-list"><li>Jasne ustalenia od rozmowy do publikacji</li><li>Cena znana przed rozpoczęciem prac</li><li>Projekt pokazywany etapami</li><li>Publikacja dopiero po Twojej akceptacji</li></ol>
<p class="after">Koszty domeny, hostingu i licencji zależą od dostawców, dlatego ustalamy je osobno. ${more('index.html#wspolpraca', 'Zobacz etapy współpracy')}</p>
</section>

<section class="band paper" id="siedem-pytan" aria-labelledby="seven-title">
<div class="head"><h2 id="seven-title">Siedem pytań, które warto nam zadać</h2><p>W poradniku radzimy zadać je <a href="poradnik/od-czego-zalezy-cena-strony.html#porownanie-wycen">każdemu wykonawcy</a>. Oto nasze odpowiedzi.</p></div>
<ol class="asks">${seven.map(([q, a]) => `<li><h3>${q}</h3><p>${a}</p></li>`).join('\n')}</ol>
</section>

${faqBlock('Zanim zaczniemy', faq)}
${closing({title: 'Nie wiesz, od czego zacząć?', text: 'Opisz sytuację własnymi słowami. Powiemy, która usługa ma sens, a której możesz nie zamawiać.'})}`
};
