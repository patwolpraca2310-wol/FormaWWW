import {BRAND} from '../config.mjs';
import {button, faqBlock, closing} from '../layout.mjs';
import {faqNode, urlOf, mark} from '../lib.mjs';
import {contactFields, trap, errors} from '../form.mjs';
import {priceNote} from '../prices.mjs';
const {CONFIG: C, NOTICE, TAX, TEXT, DEFAULT, range, money} = globalThis.FormaPricing, FILE = 'kalkulator-wyceny.html', bare = f => mark(f).slice(3);

const picked = (k, v) => Array.isArray(DEFAULT[k]) ? DEFAULT[k].includes(v) : DEFAULT[k] === v;
// Inne słowa, gdy klient zamawia tylko jedną usługę, a nie całą stronę.
const OTHER = {'content:mam': ['Nie potrzebuję tekstów', 'Zostają te, które są.'], 'seo:podstawy': ['Nie potrzebuję SEO', 'Bez zmian w widoczności.'], 'care:brak': ['Nie potrzebuję opieki', 'Bez stałej współpracy.'], 'seo:lokalne': null, 'content:redakcja': null};
const choice = (k, v) => {
  const [name, text] = TEXT[k].options[v], many = Array.isArray(DEFAULT[k]), o = OTHER[k + ':' + v];
  return `<label class="choice fills"><input type="${many ? 'checkbox' : 'radio'}" name="${k}" value="${v}"${picked(k, v) ? ' checked' : ''} autocomplete="off"><span class="choice-text"><b${o ? ` data-other="${o[0]}"` : ''}>${name}</b><small${o ? ` data-other="${o[1]}"` : ''}>${text}</small></span><span class="choice-cost" data-cost="${k}:${v}"></span></label>`;
};
const group = (k, legend, {cls = '', attrs = '', hint = ''} = {}) => `<fieldset class="choices${cls ? ' ' + cls : ''}"${attrs}><legend>${legend}</legend>${hint ? `<p class="choices-hint">${hint}</p>` : ''}<div>${Object.keys(TEXT[k].options).map(v => choice(k, v)).join('')}</div></fieldset>`;

const STEPS = [
  ['projekt', 'Projekt', 'Co robimy?', '1', group('mode', 'Zakres', {cls: 'three'}) + group('kind', 'Rodzaj strony', {cls: 'two kinds', attrs: ' data-site-only'})],
  ['rozmiar', 'Wygląd', 'Ile podstron i jaki wygląd?', '2 3', `<div data-pages-home><div class="pages" data-pages-field><label for="calc-pages" data-other="Ilu podstron dotyczy zlecenie?">Ile podstron potrzebujesz?</label><p class="pages-shown" aria-hidden="true"><b data-pages-shown>${DEFAULT.pages}</b> <span data-pages-word>podstron</span></p>
<div class="pages-row"><button type="button" data-add="-1" aria-label="Mniej podstron"></button><input id="calc-pages" type="range" min="1" max="${C.maxPages + 1}" value="${DEFAULT.pages}" data-pages autocomplete="off"><button type="button" data-add="1" aria-label="Więcej podstron"></button></div>
<p class="note" data-pages-hint></p></div></div>` + group('design', 'Wygląd'), true],
  ['tresci', 'Teksty', 'Kto przygotuje teksty?', '4', group('content', 'Teksty na stronę') + '<div data-pages-slot></div>'],
  ['funkcje', 'Funkcje', 'Co strona ma umieć?', '5 6', group('extras', 'Funkcje', {cls: 'two', hint: 'Zaznacz tyle, ile potrzebujesz. Możesz też pominąć ten krok.'}) + group('links', 'Połączenia z innymi usługami', {cls: 'two'}), true],
  ['widocznosc', 'SEO i opieka', 'Co po uruchomieniu?', '7', group('seo', 'Widoczność w Google') + '<div data-pages-seo></div>' + group('care', 'Opieka nad stroną')],
  ['termin', 'Termin i uwagi', 'Kiedy i co jeszcze?', '1 2', group('term', 'Termin', {attrs: ' data-site-only'}) + `<div class="field"><label for="calc-message">Coś jeszcze, o czym warto wiedzieć? <small>opcjonalnie</small></label><textarea id="calc-message" name="message" form="calc-contact" rows="5" maxlength="4000" aria-describedby="calc-message-hint calc-message-error"></textarea><p class="hint" id="calc-message-hint">Na przykład strona, która Ci się podoba, termin albo funkcja, której nie ma na liście.</p><p class="field-error" id="calc-message-error" hidden></p></div>`]
];
const step = ([id, name, title, groups, body, site], i) => `<section class="step" id="krok-${id}" data-step="${id}" data-name="${name}" data-groups="${groups}"${site ? ' data-site-only' : ''} aria-labelledby="krok-${id}-t"${i ? ' hidden' : ''}><h2 id="krok-${id}-t" tabindex="-1">${title}</h2>
${body}
</section>`;

const faq = [
  ['Czy kwota z kalkulatora jest ostateczna?', 'Nie. To orientacyjne widełki na podstawie Twoich odpowiedzi, a nie oferta. Ostateczną cenę ustalamy po bezpłatnej rozmowie i przed rozpoczęciem prac.'],
  ['Dlaczego widełki, a nie jedna kwota?', 'Bo dwie strony o tej samej liczbie podstron mogą wymagać innej pracy. Różnicę robi stan materiałów, złożoność układu i to, ile razy będziemy coś zmieniać. Rozmowa pozwala zawęzić widełki do konkretnej ceny.'],
  ['Czy mogę zacząć od mniejszego zakresu?', 'Tak. Często rozsądniej uruchomić mniejszą stronę i rozwijać ją, gdy wiadomo, o co pytają klienci. Zaznacz w kalkulatorze tylko to, co jest potrzebne na start.'],
  ['Czego nie obejmują te kwoty?', 'Domeny, hostingu, płatnych licencji i abonamentów zewnętrznych usług, na przykład systemu rezerwacji. To koszty dostawców, dlatego ustalamy je osobno.'],
  ['Co się dzieje z moimi odpowiedziami?', 'Cena liczy się w Twojej przeglądarce i nikt jej nie zapisuje. Odpowiedzi trafiają do nas dopiero wtedy, gdy na końcu wyślesz formularz. Szczegóły opisuje <a href="polityka-prywatnosci.html">polityka prywatności</a>.'],
  ['Czy po wysłaniu zakresu muszę coś zamawiać?', 'Nie. Wysłanie zakresu to początek rozmowy. Do niczego nie zobowiązuje i nic nie kosztuje.']
];

// Tabela stawek powstaje z tego samego pliku, z którego liczy kalkulator, więc nigdy się nie rozjedzie.
const b = C.base.nowa, percent = x => Math.round((x - 1) * 100), all = o => [Math.min(...Object.values(o).filter(x => x[1]).map(x => x[0])), Math.max(...Object.values(o).map(x => x[1]))];
const rates = [
  ['Nowa strona: podstawa i pierwsza podstrona', 'Rozmowa, układ treści, wygląd, wersja na komputer, tablet i telefon, techniczne podstawy SEO, testy i publikacja. Kwota zależy od rodzaju strony.', range(all(b))],
  ['Modernizacja: podstawa i pierwsza podstrona', 'To samo, ale na podstawie tego, co już działa.', range(all(C.base.modernizacja))],
  ['Każda kolejna podstrona', `Nowa strona. Przy modernizacji ${range(C.page.modernizacja)}. Od jedenastej podstrony obie stawki maleją, bo układy zaczynają się powtarzać.`, range(C.page.nowa)],
  ['Teksty na jedną podstronę', 'Mniej, gdy porządkujemy to, co już masz. Więcej, gdy piszemy od zera.', range(all(C.content))],
  ['Projekt indywidualny', 'Układ każdej ważnej podstrony od zera. Animacje i elementy 3D kosztują więcej.', range(all(C.design))],
  ['Jedna dodatkowa funkcja lub połączenie', 'Na przykład mapa, newsletter, blog, druga wersja językowa albo kalkulator.', range([all(C.links)[0], all(C.extras)[1]])],
  ['SEO lokalne', 'Dane firmy, wizytówka Google i treści o obszarze działania. Techniczne podstawy SEO są w cenie strony.', range(C.seo.lokalne)],
  ['SEO w zakresie rozszerzonym', `Analiza zapytań, plan treści i optymalizacja. Do tego ${range(C.seoPage.rozszerzone)} za każdą podstronę.`, range(C.seo.rozszerzone)],
  ['Opieka po publikacji', 'Miesięcznie, w uzgodnionym zakresie.', range(all(C.care))],
  ['Krótki termin', 'Praca poza kolejnością, jeżeli termin jest realny. Dotyczy prac jednorazowych.', `+ ${percent(C.term.szybko[0])} do ${percent(C.term.szybko[1])}%`]
];
const draft = C.approved ? '' : '<p class="draft">Stawki robocze, przed zatwierdzeniem przez właściciela.</p>', tax = TAX ? `<p class="note">${TAX}</p>` : '';

export default {
  title: 'Cennik stron internetowych i kalkulator wyceny | FormaWWW',
  description: 'Policz orientacyjną cenę strony internetowej w kilku krokach: nowa strona lub modernizacja, podstrony, teksty, funkcje, SEO i opieka. Bez podawania danych.',
  bodyClass: 'calc-page', css: ['css/form.css', 'css/service.css', 'css/calculator.css'], js: ['js/pricing.js', 'js/contact-transport.js', 'js/calculator.js', 'js/contact-form.js'], connect: true, withDock: false, trail: [['Kalkulator wyceny', FILE]],
  schema: [{'@type': 'WebApplication', '@id': urlOf(FILE) + '#kalkulator', name: 'Kalkulator wyceny strony internetowej', url: urlOf(FILE), applicationCategory: 'BusinessApplication', operatingSystem: 'Przeglądarka internetowa', inLanguage: 'pl-PL', isAccessibleForFree: true, description: 'Orientacyjna cena strony internetowej na podstawie rodzaju projektu, liczby podstron, wyglądu, tekstów, funkcji, SEO i opieki.', provider: {'@id': 'https://formawww.pl/#brand'}, offers: {'@type': 'Offer', price: 0, priceCurrency: 'PLN'}}, faqNode(urlOf(FILE), faq)],
  body: `<section class="calc" data-calc aria-labelledby="page-title">
<div class="calc-side">
<div class="calc-intro"><nav class="crumbs" aria-label="Ścieżka"><ol><li><a href="index.html">FormaWWW</a></li><li><span aria-current="page">Kalkulator wyceny</span></li></ol></nav>
<h1 id="page-title">Ile kosztuje strona internetowa?</h1>
<p class="lead">Zaznacz, czego potrzebujesz. Model i orientacyjna cena zmieniają się od razu. <a href="#stawki">Zobacz cały cennik</a></p>
<p class="calc-off" data-stale hidden>Ten link pochodzi z wcześniejszego cennika i nie da się go odczytać. Zaznacz zakres jeszcze raz.</p>
<noscript><p class="calc-off">Kalkulator wymaga JavaScript. Możesz sprawdzić <a href="#stawki">orientacyjne stawki</a> niżej albo <a href="mailto:${BRAND.email}">zapytać e-mailem</a>.</p></noscript></div>
<div class="calc-work"><nav class="calc-progress" aria-label="Kroki kalkulatora"><ol>${[...STEPS, ['wycena', 'Wycena']].map(([, name], i) => `<li><button type="button" data-go="${i}"${i ? '' : ' aria-current="step"'}><i aria-hidden="true"></i><span>${name}</span></button></li>`).join('')}</ol></nav>
<form class="questions" data-questions novalidate>
${STEPS.map(step).join('\n')}
</form>
<section class="step result-step" id="krok-wycena" data-step="wycena" data-name="Wycena" data-groups="" aria-labelledby="krok-wycena-t" hidden><h2 id="krok-wycena-t" tabindex="-1">Twoja orientacyjna wycena</h2>
<p class="calc-sum" data-sum></p><p class="calc-month" data-monthly hidden></p>
<p>${NOTICE}</p>${tax}<p class="note" data-net hidden></p>${draft}
<div class="actions result-act"><button class="button" type="button" data-to-form>Wyślij ten zakres</button><a class="tel" href="tel:${BRAND.phone}">Zadzwoń: ${BRAND.phoneText}</a></div>
<details class="bill" data-bill><summary>Z czego to wynika</summary><div><dl data-list></dl></div></details>
<div class="wish" data-wish hidden><h3>Twoje uwagi</h3><p></p><button class="more" type="button" data-edit="5">Zmień uwagi</button></div>
<p class="copy-row"><button class="more" type="button" data-copy hidden>Skopiuj link do tej wyceny</button><span role="status" data-copied></span></p>
<form class="calc-contact" id="calc-contact" data-contact-form data-inline data-contact-endpoint="${BRAND.endpoint}" action="kalkulator-wyceny.html" method="post" novalidate aria-labelledby="calc-contact-t">
<h3 id="calc-contact-t" tabindex="-1">Wyślij ten zakres i umów bezpłatną rozmowę</h3><p class="note">Pola bez dopisku „opcjonalnie” są wymagane.</p>
${errors('calc')}${trap('calc')}<input type="hidden" name="service" value="new-website">
${contactFields('calc', {website: ' data-site-address'})}
<div class="form-end"><button class="button dark" type="submit" data-contact-submit disabled><span data-submit-label>Wyślij zakres</span></button><p class="form-note">Dane wykorzystamy tylko do odpowiedzi na to zapytanie. <a href="polityka-prywatnosci.html">Polityka prywatności</a></p></div>
<p class="form-status" data-form-status role="status" aria-live="polite" aria-atomic="true" tabindex="-1"></p>
</form></section>
<section class="step done-step" data-sent aria-labelledby="done-t" hidden><h2 id="done-t" tabindex="-1" data-done-title>Dziękujemy, zakres dotarł</h2><p class="lead" data-done-text></p>
<h3>Zapisany zakres</h3><dl class="done-list" data-done-list></dl>
<div class="actions">${button('index.html', 'Wróć na stronę główną')}${button('poradnik.html', 'Zajrzyj do poradnika', 'line')}</div></section>
<div class="calc-nav"><button class="calc-back" type="button" data-back hidden>Wstecz</button><p class="calc-mini" aria-hidden="true"><span><span data-count>Krok 1 z ${STEPS.length}</span>${C.approved ? '' : '<span>, stawki robocze</span>'}</span><b data-sum></b></p><button class="button calc-next" type="button" data-next><span class="calc-next-long">Dalej: <span data-next-name>Wygląd</span></span></button></div></div>
</div>
<div class="calc-stage" data-own-act><img class="calc-still" src="assets/images/znak-zl.webp" width="1100" height="900" alt="" loading="lazy" decoding="async"><canvas aria-hidden="true" data-engine="${bare('js/pillars.js')}" data-signs="${bare('js/signs.js')}" data-signs-small="${bare('js/signs-small.js')}" data-shapes="${bare('js/shapes.js')}" data-scene="${bare('js/calculator-scene.js')}"></canvas><div class="calc-turn" aria-hidden="true"></div><p class="calc-tag" aria-hidden="true"></p>
<div class="calc-price"><p class="calc-label">Orientacyjnie</p><p class="calc-sum" data-sum></p><p class="calc-month" data-monthly hidden></p>${tax}${draft}</div></div>
<p class="sr" role="status" aria-live="polite" data-live></p>
</section>

<section class="band white edge" id="stawki" aria-labelledby="rates-title">
<div class="head"><h2 id="rates-title">Cennik: z tych stawek liczy kalkulator</h2><p>Suma tych samych pozycji daje kwotę, którą widzisz wyżej. Wszystkie są orientacyjne.</p></div>
<div class="table-wrap" tabindex="0" role="region" aria-label="Tabela stawek"><table class="table rates"><thead><tr><th scope="col">Pozycja</th><th scope="col">Co obejmuje</th><th scope="col">Orientacyjnie</th></tr></thead><tbody>
${rates.map(([n, t, r]) => `<tr><th scope="row">${n}</th><td>${t}</td><td><b>${r}</b></td></tr>`).join('\n')}
</tbody></table></div>
${priceNote}
</section>

<section class="band dark" aria-labelledby="lower-title">
<div class="head"><h2 id="lower-title">Jak zmniejszyć koszt, nie psując strony</h2><p>Na tym można oszczędzić bez szkody dla klientów, którzy będą z niej korzystać.</p></div>
<dl class="pairs"><div><dt>Zacznij od czterech podstron</dt><dd>Strona główna, oferta, o firmie i kontakt wystarczą na start. Kolejne dodamy, gdy będzie o czym na nich pisać.</dd></div><div><dt>Przygotuj materiały</dt><dd>Lista usług, zdjęcia i pytania klientów zebrane w jednym miejscu skracają pracę bardziej niż gotowy projekt graficzny.</dd></div><div><dt>Odłóż rzadkie funkcje</dt><dd>Panel do edycji nie ma sensu, jeżeli treść zmieniasz dwa razy w roku. Taką zmianę szybciej zlecić.</dd></div><div><dt>Nie wyrzucaj dobrych treści</dt><dd>Przy modernizacji sprawdzamy, co działa. Każdy tekst, który zostaje, to mniej pracy.</dd></div></dl>
</section>

${faqBlock('Pytania o wycenę', faq)}
${closing({title: 'Wolisz po prostu zapytać?', text: 'Zadzwoń albo napisz dwa zdania o firmie. Zakres i cenę ustalimy w rozmowie, bez wypełniania czegokolwiek.', calculator: false})}`
};
