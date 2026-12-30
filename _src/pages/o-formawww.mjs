import {top, button, closing, more} from '../layout.mjs';
import {brandNode, personNode, urlOf} from '../lib.mjs';
import {SERVICES, BRAND} from '../config.mjs';
import {founder, experience} from '../owner.mjs';
const FILE = 'o-formawww.html', rules = [
  ['Najpierw zrozumienie', 'Do kogo mówimy, co jest dla niego ważne i jaki krok ma zrobić dalej. Dopiero wokół tych odpowiedzi układamy treść, projekt i technologię.'],
  ['Telefon to nie dodatek', 'Kompozycję, długość tekstów i obsługę dopasowujemy do małego ekranu. Sprawdzamy też obsługę klawiaturą i czytelność.'],
  ['Mniej zbędnego ciężaru', 'Zdjęcia, skrypty i efekty dobieramy do zadania. Animacja ma wspierać odbiór, a nie opóźniać dostęp do oferty.'],
  ['Podstawa widoczności', 'Porządkujemy nagłówki, kod i linkowanie. Techniczne SEO jest fundamentem, a rozwój widoczności wymaga dalszej pracy.']
];
export default {
  title: 'O nas: strony internetowe i opieka dla firm | FormaWWW',
  description: 'Poznaj FormaWWW: tworzenie i modernizacja stron, SEO, opieka techniczna i treści dla firm z całej Polski. Zasady współpracy i założyciel marki.',
  sign: 'i', css: ['css/service.css', 'css/about.css'], js: ['js/about.js'], trail: [['O nas', FILE]],
  schema: [{'@type': 'AboutPage', '@id': urlOf(FILE) + '#o-marce', url: urlOf(FILE), mainEntity: {'@id': 'https://formawww.pl/#brand'}}, brandNode(), personNode()],
  body: `${top({title: 'Ty znasz swoją firmę, my\u00a0zrobimy z tego stronę', lead: 'FormaWWW tworzy i modernizuje strony internetowe, porządkuje SEO, opiekuje się stronami i pisze treści. Dla firm z całej Polski.', actions: button('kontakt.html#formularz', 'Umów bezpłatną konsultację'), trail: [['O nas', FILE]], sign: 'i'})}

<section class="band white edge" aria-labelledby="what-title">
<div class="head"><h2 id="what-title">Czym się zajmujemy</h2><p>Pięć usług, które możesz zamówić razem albo osobno.</p></div>
<dl class="pairs">${SERVICES.map(s => `<div><dt><a href="${s.file}">${s.name}</a></dt><dd>${s.service}</dd></div>`).join('')}</dl>
</section>

<section class="band paper owner" id="zalozyciel" aria-labelledby="founder-title">
${founder()}
<div class="owner-text"><h2 id="founder-title">${BRAND.owner}</h2>
<p class="role">Założyciel FormaWWW</p>
<p class="lead">FormaWWW to marka, której założycielem jest Patryk Wołoszyn. Stawiamy na jasne zasady: zakres i cenę poznajesz przed rozpoczęciem prac, a strona trafia do sieci dopiero po Twojej akceptacji.</p>
<h3>Jak współpracujemy</h3>
<ul class="ticks"><li>Projekt pokazujemy etapami, a Ty zgłaszasz uwagi.</li><li>Zmianę zakresu, ceny lub terminu uzgadniamy, zanim ją wprowadzimy.</li><li>Ustalenia możemy prowadzić przez telefon i e-mail.</li></ul></div>
</section>
${experience}
<section class="band white" id="podejscie" aria-labelledby="rules-title">
<div class="head"><h2 id="rules-title">Wygląd ma przyciągać, a całość pomagać firmie</h2><p>Cztery zasady, do których wracamy przy każdej decyzji projektowej.</p></div>
<dl class="pairs">${rules.map(([n, t]) => `<div><dt>${n}</dt><dd>${t}</dd></div>`).join('')}</dl>
</section>

<section class="band dark proof" aria-labelledby="proof-title">
<div class="head"><h2 id="proof-title">Sprawdź nas na tej stronie</h2><p>Zamiast obietnic masz przed sobą działającą stronę FormaWWW. Możesz ją zbadać w kilka minut.</p></div>
<div class="proof-row">
<ol class="proof-list">
<li><h3>Policz cenę</h3><p><a href="kalkulator-wyceny.html">Kalkulator</a>, układ i trójwymiarowe znaki powstały specjalnie dla tej strony.</p></li>
<li><h3>Zmień szerokość okna</h3><p>Układ się dopasuje, zamiast się zmniejszyć. Na telefonie zobaczysz inne ułożenie niż na komputerze.</p></li>
<li><h3>Odłóż mysz</h3><p>Całą stronę przejdziesz klawiszem Tab, a linki i przyciski uruchomisz Enterem.</p></li>
<li><h3>Wyłącz animacje w systemie</h3><p>Strona to uszanuje. Treść nie zależy od żadnego efektu.</p></li>
<li><h3>Zmierz szybkość</h3><p>Wpisz adres tej strony w bezpłatnym narzędziu Google. ${more('https://pagespeed.web.dev/analysis?url=https%3A%2F%2Fformawww.pl%2F', 'Otwórz PageSpeed Insights')}</p></li>
</ol>
<div class="meter-box" data-measure hidden><p class="meter-label">Zmierzone przed chwilą w Twojej przeglądarce</p>
<dl><div><dt>Główna treść widoczna po</dt><dd data-m="paint"></dd></div><div><dt>Pobrane dane tej podstrony</dt><dd data-m="weight"></dd></div><div><dt>Pliki cookie</dt><dd data-m="cookies"></dd></div></dl>
<p class="note">Wynik zależy od Twojego urządzenia i łącza. Nigdzie go nie wysyłamy ani nie zapisujemy.</p></div>
</div>
</section>

<section class="band paper say" aria-labelledby="where-title">
<h2 id="where-title">Dla firm z całej Polski</h2>
<div class="prose"><p class="lead">Obsługujemy firmy z Wrocławia, Dolnego Śląska i każdego innego miejsca w kraju.</p><p>Ustalenia prowadzimy przez telefon i e-mail, a projekt oglądasz w swojej przeglądarce. Odległość nie zmienia zakresu ani zasad współpracy.</p><p>${more('oferta.html', 'Zobacz, w czym możemy pomóc')}</p></div>
</section>
${closing({title: 'Zacznijmy od tego, czego potrzebuje firma', text: 'Nie musisz znać całego zakresu. Pierwsza rozmowa jest bezpłatna i do niczego nie zobowiązuje.'})}`
};
