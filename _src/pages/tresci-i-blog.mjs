import {SERVICES} from '../config.mjs';
import {top, button, closing, faqBlock, talk} from '../layout.mjs';
import {serviceNode, faqNode, urlOf} from '../lib.mjs';
const S = SERVICES[4];
const faq = [
  ['Skąd będziecie wiedzieć, co napisać o mojej firmie?', 'Z rozmowy z Tobą, z pytań, które zadają klienci, i z materiałów, które już masz: ofert, wiadomości, starych tekstów. Nie wymyślamy faktów. Jeżeli czegoś brakuje, dopytujemy.'],
  ['Czy mogę napisać teksty samodzielnie?', 'Tak. Możemy je potem skrócić, uporządkować i dopasować do układu strony. To tańsze niż pisanie od początku.'],
  ['Ile artykułów powinien mieć blog firmowy?', 'Lepiej kilka, które naprawdę odpowiadają na pytania, niż kilkadziesiąt napisanych dla samej liczby. Ważniejsza od częstotliwości jest przydatność i aktualność.'],
  ['Kto zatwierdza treści?', 'Ty. Tekst trafia na stronę dopiero po Twojej akceptacji, bo to Ty odpowiadasz za to, co firma obiecuje klientom.'],
  ['Czy tekst może szybko poprawić pozycję w Google?', 'Dobra treść pomaga wyszukiwarce zrozumieć stronę, ale nie działa jak przełącznik. Efekty zależą też od konkurencji i historii domeny. Więcej o tym piszemy na stronie o <a href="seo-i-optymalizacja.html">SEO</a>.']
];
const plans = [
  ['Montaż okien', 'Ile trwa wymiana okien w mieszkaniu?', 'Czas zależy głównie od liczby okien i dostępu do ścian. Tu podajesz własną liczbę godzin na jedno okno.', ['Co wydłuża montaż?', 'Jak przygotować mieszkanie?', 'Co zostaje do zrobienia po wyjściu ekipy?'], 'Umów pomiar'],
  ['Fotografia ślubna', 'Kiedy zarezerwować fotografa na ślub?', 'Najlepiej wtedy, gdy znasz datę i miejsce. Tu podajesz, które terminy u Ciebie znikają najszybciej.', ['Co ustalić przed podpisaniem umowy?', 'A jeśli do ślubu zostało mało czasu?', 'Jak wygląda pierwsza rozmowa?'], 'Sprawdź wolny termin'],
  ['Serwis rowerowy', 'Jak często oddawać rower do serwisu?', 'To zależy od tego, ile i gdzie jeździsz. Tu podajesz prostą zasadę, którą stosujesz w swoim warsztacie.', ['Po czym poznać, że już czas?', 'Co obejmuje przegląd?', 'Co możesz sprawdzić samodzielnie?'], 'Zarezerwuj przegląd']
];
const swaps = [
  ['Kompleksowe usługi na najwyższym poziomie', 'Wymieniamy okna w blokach i domach. Zabieramy stare ramy.'],
  ['Indywidualne podejście do klienta', 'Przed wyceną przyjeżdżamy na pomiar.'],
  ['Zapraszamy do zapoznania się z ofertą', 'Zobacz, co obejmuje przegląd roweru.']
];
export default {
  title: 'Teksty na stronę internetową i blog firmowy | FormaWWW',
  description: 'Piszemy opisy usług, teksty na stronę główną i artykuły na blog, językiem Twoich klientów. Zobacz, jak pytanie klienta zamienia się w artykuł.',
  sign: 'tekst', css: ['css/service.css'], js: ['js/service.js'], trail: [['Oferta', 'oferta.html'], ['Treści i blog', S.file]],
  schema: [serviceNode(S), faqNode(urlOf(S.file), faq)],
  body: `${top({title: 'Treści, po których klient wie, co dalej', lead: 'Piszemy opisy usług, teksty na stronę główną i artykuły na blog. Krótko, konkretnie i językiem Twoich klientów.', actions: button(talk(S.topic), 'Umów bezpłatną konsultację') + button('kalkulator-wyceny.html?start=tresci', 'Policz orientacyjną cenę', 'line'), trail: [['Oferta', 'oferta.html'], ['Treści i blog', S.file]], sign: 'tekst'})}

<section class="band white edge plan" aria-labelledby="plan-title">
<div class="head"><h2 id="plan-title">Od pytania klienta do artykułu</h2><p>Dobry temat już masz. To pytanie, na które odpowiadasz przez telefon trzeci raz w tym tygodniu.</p></div>
<div data-plans>
<div class="switch plan-switch" role="tablist" aria-label="Przykładowa branża" hidden>${plans.map(([b], i) => `<button type="button" role="tab" id="plan-tab-${i}" aria-controls="plan-${i}" aria-selected="${!i}"${i ? ' tabindex="-1"' : ''}>${b}</button>`).join('')}</div>
${plans.map(([b, q, a, h, c], i) => `<div class="outline" id="plan-${i}"><p class="outline-from">${b}. Klient pyta:</p><h3>${q}</h3><div class="outline-body"><p class="outline-tag">Odpowiedź w pierwszym akapicie</p><p class="lead">${a}</p><p class="outline-tag">Śródtytuły, czyli kolejne pytania</p><ul>${h.map(x => `<li>${x}</li>`).join('')}</ul><p class="outline-tag">Następny krok, czyli przykład przycisku</p><p><b class="outline-act">${c}</b></p></div></div>`).join('\n')}
</div>
<p class="note after">Przykładowe konspekty, a nie teksty dla klientów. Konkretne liczby zawsze pochodzą od Ciebie.</p>
</section>

<section class="band dark" aria-labelledby="swap-title">
<div class="head"><h2 id="swap-title">Zamiast ogólnika konkret</h2><p>Czytelnik nie wierzy przymiotnikom. Wierzy informacjom, które może sprawdzić.</p></div>
<dl class="swaps">${swaps.map(([a, b]) => `<div><dt><s>${a}</s></dt><dd>${b}</dd></div>`).join('\n')}</dl>
</section>

<section class="band paper blog" aria-labelledby="blog-title">
<h2 id="blog-title">Czy Twoja firma potrzebuje bloga?</h2>
<div class="yes-no"><div><h3>Tak, jeżeli</h3><ul class="ticks"><li>klienci długo się zastanawiają i szukają wiedzy przed zakupem,</li><li>te same pytania wracają w rozmowach i wiadomościach,</li><li>masz doświadczenie, którym możesz się podzielić na przykładach.</li></ul></div><div><h3>Jeszcze nie, jeżeli</h3><ul class="ticks"><li>podstrony usług są puste albo nieaktualne,</li><li>nikt nie będzie miał czasu sprawdzać tekstów,</li><li>jedynym celem jest częste publikowanie czegokolwiek.</li></ul></div></div>
<p class="after">Najpierw opisujemy usługi, potem ewentualnie rozwijamy blog. Przykład takiego podejścia znajdziesz w naszym <a href="poradnik.html">poradniku</a>.</p>
</section>

${faqBlock('Pytania o teksty', faq)}
${closing({title: 'Podaj jedno pytanie, które wciąż słyszysz od klientów', text: 'Podczas bezpłatnej rozmowy sprawdzimy, czy powinna na nie odpowiadać podstrona, artykuł czy jedno zdanie na stronie głównej.', preset: 'tresci', topic: S.topic})}`
};
