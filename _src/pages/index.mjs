import {SERVICES, OWNER, BRAND} from '../config.mjs';
import {button, more, phone, faqBlock, talk} from '../layout.mjs';
import {brandNode, personNode, siteNode, serviceNode, faqNode, mark} from '../lib.mjs';
import {fit, compare, LABEL} from '../demo.mjs';
import {founder} from '../owner.mjs';
import {notice, priceNote, lowest, from, estimate, range} from '../prices.mjs';

const faq = [
  ['Co wchodzi w cenę strony?', 'Rozmowa, układ treści, wygląd, wersje na komputer, tablet i telefon, techniczne podstawy SEO, testy i publikacja. Teksty, dodatkowe funkcje i opieka to osobne pozycje, które zobaczysz w <a href="kalkulator-wyceny.html">kalkulatorze wyceny</a>. Domenę i hosting opłacasz u dostawcy.'],
  ['Modernizacja czy nowa strona?', 'To zależy od stanu obecnej strony i celu zmian. Najpierw sprawdzamy jej strukturę, technologię i treści. Dopiero wtedy proponujemy poprawki albo przebudowę. Więcej o tym piszemy na stronie o <a href="modernizacja-stron-internetowych.html">modernizacji stron</a>.'],
  ['Ile trwa wykonanie strony?', 'To zależy od liczby podstron, gotowości tekstów i zdjęć oraz tempa akceptacji. Termin dostajesz w harmonogramie razem z wyceną, przed rozpoczęciem prac.'],
  ['Czy potrzebuję gotowych tekstów i zdjęć?', 'Nie. Możemy zacząć od informacji o firmie, Twojej oferty i materiałów, które już masz. Podczas rozmowy ustalimy, co wykorzystamy, a co trzeba przygotować.'],
  ['Jak zamówić stronę?', 'Zadzwoń albo wyślij <a href="kontakt.html#formularz">krótką wiadomość</a>. Pierwsza konsultacja jest bezpłatna i do niczego nie zobowiązuje. Rozmawiamy o firmie i obecnej stronie lub planach na nową, a potem dostajesz propozycję zakresu i cenę. Decyzja należy do Ciebie.']
];
const steps = [
  ['Rozmowa', 'Poznajemy firmę, klientów i cel strony. Proponujemy zakres, a potem wycenę i harmonogram.', 'Opowiadasz o firmie. Gotowy brief nie jest potrzebny.'],
  ['Projekt', 'Układamy treść i pokazujemy wygląd strony przed wdrożeniem.', 'Zgłaszasz uwagi i akceptujesz kierunek.'],
  ['Wdrożenie', 'Budujemy stronę. Sprawdzamy różne ekrany, obsługę klawiaturą, szybkość i podstawy SEO.', 'Oglądasz działającą stronę przed publikacją.'],
  ['Publikacja', 'Uruchamiamy stronę dopiero po Twojej akceptacji.', 'Decydujesz, czy potrzebujesz dalszej opieki.']
];

export default {
  title: 'Strony internetowe dla firm z całej Polski | FormaWWW',
  description: 'Tworzymy i modernizujemy strony internetowe dla firm z całej Polski, także z Wrocławia i Dolnego Śląska. Policz cenę albo umów bezpłatną konsultację.',
  bodyClass: 'home', sign: 'F', scene: false, css: ['css/home.css', 'css/demo.css'], js: ['js/pricing.js', 'js/demo.js', 'js/home.js'],
  schema: [siteNode(), brandNode(), personNode(), ...SERVICES.map(serviceNode), faqNode('https://formawww.pl/', faq)],
  credits: 'Mapa powstała z danych i informacji programu Copernicus finansowanego przez Unię Europejską (warstwy EU-DEM) oraz danych SRTM i GMTED2010 dzięki uprzejmości U.S. Geological Survey, udostępnionych jako Terrain Tiles (Mapzen). Granice: Natural Earth. Wysokości są przewyższone.',
  body: `<div class="backdrop" aria-hidden="true"></div>
<div class="scene" aria-hidden="true"><canvas id="scene" data-engine="${mark('js/pillars.js').slice(3)}" data-shapes="${mark('js/shapes.js').slice(3)}" data-scene="${mark('js/home-scene.js').slice(3)}" data-map="${mark('js/home-map.js').slice(3)}" data-map-small="${mark('js/home-map-small.js').slice(3)}"></canvas><i class="thread"></i></div>

<section class="hero" aria-labelledby="hero-title">
<h1 id="hero-title">Strony internetowe <span>w dobrej formie</span></h1>
<div class="hero-copy">
<p class="lead">Projektujemy i modernizujemy strony dla firm z Wrocławia, Dolnego Śląska i całej Polski. Zakres i cenę poznajesz przed rozpoczęciem prac.</p>
<div class="actions">${button('kontakt.html#formularz', 'Umów bezpłatną konsultację')}${button('kalkulator-wyceny.html', 'Policz orientacyjną cenę', 'line')}</div>
<p class="hero-price">5 podstron z redakcją tekstów: orientacyjnie ${from('nowa')}. <a href="kalkulator-wyceny.html#stawki">Zobacz cennik</a></p>
</div>
</section>

<section class="beats" aria-labelledby="beats-title">
<div class="beat"><div class="beat-text"><h2 id="beats-title">Forma, która pracuje na Twoją firmę</h2><p>Na stronie każdy element ma zadanie: wyjaśnić ofertę, odpowiedzieć na pytanie albo doprowadzić do kontaktu.</p><p class="note">Pokazana strona to autorska koncepcja, nie realizacja dla klienta.</p></div></div>
<div class="beat"><div class="beat-text"><h3>Od razu wiadomo, co oferujesz i jak się odezwać</h3><p>Nagłówek odpowiada na pierwsze pytanie klienta, a przycisk stoi tam, gdzie zapada decyzja. Bez szukania w menu.</p></div></div>
<div class="beat"><div class="beat-text"><h3>Na telefonie równie wygodnie</h3><p>Telefon dostaje własny układ, a nie pomniejszoną wersję z komputera. Niżej sprawdzisz to na działającym przykładzie.</p></div></div>
</section>

<section class="band white edge starts" id="od-czego-zaczynamy" aria-labelledby="starts-title">
<div class="head"><h2 id="starts-title">Od czego zaczynamy?</h2><p>Wybierz zdanie, które brzmi jak Twoje. Każda z tych usług może być osobnym zleceniem.</p></div>
<ul class="start-list">
${SERVICES.map(s => `<li><a class="fills" href="${s.file}"><span class="start-need">${s.need}</span><span class="start-what"><b>${s.name}</b>${s.text}<em>${lowest[s.id]}</em></span><svg class="arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h15M13 5l7 7-7 7"/></svg></a></li>`).join('\n')}
</ul>
${priceNote}
</section>

<section class="band lime price edge" id="wycena" aria-labelledby="price-title">
<div class="price-text"><h2 id="price-title">Ile kosztuje strona internetowa?</h2><p>Strona firmowa z pięcioma podstronami to orientacyjnie ${range(estimate('nowa').once)} z redakcją Twoich tekstów, a ${range(estimate('nowa', {content: 'teksty'}).once)}, gdy piszemy je od zera. Dokładną cenę poznasz po bezpłatnej rozmowie, przed rozpoczęciem prac. Zobacz też, <a href="poradnik/od-czego-zalezy-cena-strony.html">od czego zależy cena strony</a>.</p><h3>W cenie każdej strony</h3><ul class="ticks"><li>układ na komputer, tablet i telefon</li><li>techniczne podstawy SEO</li><li>testy i publikacja po Twojej akceptacji</li></ul></div>
<form class="quick" data-quick action="kalkulator-wyceny.html" method="get" hidden>
<fieldset><legend>Czego potrzebujesz?</legend><div class="switch"><button type="button" data-set="mode:nowa" aria-pressed="true">Nowa strona</button><button type="button" data-set="mode:modernizacja" aria-pressed="false">Modernizacja</button></div></fieldset>
<div class="quick-row"><label for="quick-pages">Ile podstron?</label><output for="quick-pages" data-pages>5</output><input id="quick-pages" type="range" min="1" max="20" value="5"></div>
<fieldset><legend>Teksty</legend><div class="switch"><button type="button" data-set="content:mam" aria-pressed="false">Mam gotowe</button><button type="button" data-set="content:teksty" aria-pressed="true">Potrzebuję</button></div></fieldset>
<p class="quick-sum" aria-live="polite"><span>Orientacyjnie</span><b data-sum></b></p>
<p class="note" data-quick-note>${notice}</p>
<a class="button dark" href="kalkulator-wyceny.html" data-quick-link>Dopracuj wycenę w kalkulatorze</a>
</form>
<noscript><a class="button dark" href="kontakt.html#formularz">Zapytaj o wycenę</a></noscript>
</section>

<section class="band dark every" id="kazdy-ekran" aria-labelledby="every-title">
<div class="head"><h2 id="every-title">Jedna strona, każdy ekran</h2><p>Chwyć uchwyt i zmień szerokość albo wybierz ekran. To działająca strona, a nie obrazek, więc układ zmienia się tak samo jak u klienta.</p></div>
${fit}
</section>

<section class="band white versus" id="przed-i-po" aria-labelledby="versus-title">
<div class="head"><h2 id="versus-title">Ta sama firma, <br>przed i po</h2><p>Stara strona nie zawsze potrzebuje wymiany. Najpierw sprawdzamy, co nadal działa, a co utrudnia zrozumienie oferty lub kontakt. Potem proponujemy poprawki albo przebudowę.</p></div>
${compare}
<ul class="versus-why"><li><b>Usługa i miasto</b> zastąpiły powitanie w nagłówku.</li><li><b>Trzy pozycje menu</b> zamiast dziesięciu.</li><li><b>Wycena pod przyciskiem,</b> a nie w zakładce Kontakt.</li></ul>
<div class="versus-foot"><p class="note">${LABEL} Nie jest to porównanie wyników.</p>${more('modernizacja-stron-internetowych.html', 'Jak przebiega modernizacja')}</div>
</section>

<section class="band dark process edge" id="wspolpraca" aria-labelledby="process-title">
<div class="head"><h2 id="process-title">Jak wygląda współpraca</h2><div><p>Cztery etapy. Na każdym wiesz, co powstaje, co akceptujesz i co jest po Twojej stronie.</p>${more(talk(), 'Zacznij od bezpłatnej rozmowy')}</div></div>
<ol class="stairs">
${steps.map(([name, mine, yours]) => `<li><h3>${name}</h3><p>${mine}</p><p><b>Po Twojej stronie</b> ${yours}</p></li>`).join('\n')}
</ol>
</section>

<section class="band paper owner" id="o-nas" aria-labelledby="owner-title">
<div class="owner-text">
<h2 id="owner-title">O nas</h2>
<p class="lead">FormaWWW to marka, która tworzy i modernizuje strony internetowe, zajmuje się SEO, opieką techniczną i treściami dla firm z całej Polski.</p>
<h3>Z tego możesz nas rozliczyć</h3>
<ul class="ticks"><li>Wycenę poznasz przed rozpoczęciem prac.</li><li>Zmianę zakresu omawiamy przed jej wykonaniem.</li><li>Strona nie zostanie opublikowana bez Twojej akceptacji.</li></ul>
${more('o-formawww.html', 'Poznaj FormaWWW')}
</div>
${founder(true)}
</section>

${faqBlock('Pytania przed startem', faq)}

<section class="reach" id="kontakt" aria-labelledby="reach-title">
<div class="reach-text"><h2 id="reach-title">Strony dla firm z całej Polski</h2>
<p class="lead">Ustalenia prowadzimy przez telefon i e-mail, a projekt oglądasz w swojej przeglądarce. Niezależnie od tego, czy firma działa we Wrocławiu, nad morzem czy w górach.</p>
<div class="actions">${button('kontakt.html#formularz', 'Umów bezpłatną konsultację')}</div>
<p class="direct">${phone()}<a href="mailto:${BRAND.email}">${BRAND.email}</a></p></div>
</section>`
};
