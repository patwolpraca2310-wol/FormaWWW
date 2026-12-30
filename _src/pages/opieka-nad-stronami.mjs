import {SERVICES} from '../config.mjs';
import {top, button, closing, faqBlock, more, talk} from '../layout.mjs';
import {serviceNode, faqNode, urlOf} from '../lib.mjs';
import {CONFIG, range, priceNote} from '../prices.mjs';
const S = SERVICES[3];
const faq = [
  ['Czy zajmiecie się stroną, która powstała gdzie indziej?', 'Tak, jeżeli mamy do niej dostęp i technologia na to pozwala. Zaczynamy od przeglądu: sprawdzamy, na czym działa strona, co wymaga aktualizacji i czy istnieją kopie zapasowe.'],
  ['Czy muszę podpisywać umowę na rok?', 'Długość i warunki współpracy ustalamy indywidualnie. Możesz też zlecić pojedynczą zmianę bez stałej opieki.'],
  ['Co, jeżeli w danym miesiącu niczego nie potrzebuję?', 'Kontrola techniczna odbywa się niezależnie od zmian w treści. To, czy niewykorzystany czas przechodzi na kolejny miesiąc, zapisujemy w ustaleniach przed startem.'],
  ['Czy opieka obejmuje hosting i domenę?', 'Możemy pilnować terminów i pomóc w konfiguracji, ale hosting i domenę opłacasz osobno, na własnym koncie. Dzięki temu nie tracisz do nich dostępu.'],
  ['Jak zgłaszać zmiany?', 'Telefonicznie albo e-mailem. Wystarczy napisać, co i gdzie ma się zmienić. Większe zmiany najpierw wyceniamy.']
];
const year = [
  ['Styczeń', 'Nowy cennik i godziny otwarcia.', 't', 2], ['Luty', 'Kontrola formularza i kopii zapasowej.', 'k', 1], ['Marzec', 'Nowa usługa dostaje własną podstronę.', 'r', 4], ['Kwiecień', 'Świeże zdjęcia z realizacji.', 't', 2],
  ['Maj', 'Test szybkości na telefonie i lżejsze zdjęcia.', 'k', 3], ['Czerwiec', 'Informacja o przerwie urlopowej.', 't', 1], ['Lipiec', 'Przegląd techniczny i aktualizacje.', 'k', 2], ['Sierpień', 'Poprawki opisów po pytaniach klientów.', 't', 3],
  ['Wrzesień', 'Sekcja z odpowiedziami na częste pytania.', 'r', 3], ['Październik', 'Artykuł i odnośniki do oferty.', 't', 3], ['Listopad', 'Osobna strona pod kampanię.', 'r', 5], ['Grudzień', 'Przegląd roku i plan na kolejny.', 'r', 2]
];
const KIND = {t: 'Treści', k: 'Technika', r: 'Rozwój'};
const compare = [['Kontrola działania strony i formularza', 1, 1], ['Aktualizacje techniczne i kopie zapasowe', 1, 1], ['Reakcja na zgłoszone błędy', 1, 1], ['Zmiany tekstów, cen i zdjęć', 0, 1], ['Nowe sekcje i podstrony', 0, 1], ['Regularny przegląd treści', 0, 1]];
const yes = '<td class="yes"><span class="sr">tak</span></td>', no = '<td class="no"><span class="sr">nie</span></td>';
export default {
  title: 'Opieka nad stroną internetową firmy | FormaWWW',
  description: 'Zmiany treści, nowe sekcje, aktualizacje i kontrola działania strony w ustalonym zakresie. Także dla stron zbudowanych przez kogoś innego.',
  sign: 'petla', css: ['css/service.css'], js: ['js/service.js'], trail: [['Oferta', 'oferta.html'], ['Opieka nad stroną', S.file]],
  schema: [serviceNode(S), faqNode(urlOf(S.file), faq)],
  body: `${top({title: 'Opieka nad stroną, o której nie musisz pamiętać', lead: 'Zmieniamy treści, dodajemy sekcje i pilnujemy, żeby strona działała. Zakres ustalamy na początku.', actions: button(talk(S.topic), 'Umów bezpłatną konsultację') + button('kalkulator-wyceny.html?start=opieka', 'Policz orientacyjną cenę', 'line'), trail: [['Oferta', 'oferta.html'], ['Opieka nad stroną', S.file]], sign: 'petla'})}

<section class="band white edge year" aria-labelledby="year-title">
<div class="head"><h2 id="year-title">Przykładowy rok z życia strony</h2><p>Firma się zmienia, więc strona też. Tak mogą wyglądać kolejne miesiące, gdy ktoś jej pilnuje.</p></div>
<div class="switch year-switch" role="group" aria-label="Pokaż rodzaj prac" data-year-switch hidden><button type="button" data-kind="" aria-pressed="true">Wszystko</button>${Object.entries(KIND).map(([k, n]) => `<button type="button" data-kind="${k}" aria-pressed="false">${n}</button>`).join('')}</div>
<ol class="calendar" data-year>${year.map(([m, t, k, n], i) => `<li data-kind="${k}" class="n${n}"><h3>${m}</h3><p>${t}</p><p class="kind">${KIND[k]}</p></li>`).join('\n')}</ol>
<p class="note after">Przykład. Zakres i częstotliwość prac ustalamy pod konkretną stronę.</p>
</section>

<section class="band dark" aria-labelledby="levels-title">
<div class="head"><h2 id="levels-title">Opieka techniczna albo opieka z rozwojem</h2><p>Pierwsza pilnuje, żeby wszystko działało. Druga dodatkowo sprawia, że strona nadąża za firmą.</p></div>
<div class="table-wrap" tabindex="0" role="region" aria-label="Tabela zakresów opieki"><table class="table table-yes"><thead><tr><th scope="col">Co obejmuje</th><th scope="col">Techniczna</th><th scope="col">Techniczna i rozwój</th></tr></thead><tbody>
${compare.map(([n, ...v]) => `<tr><th scope="row">${n}</th>${v.map(x => x ? yes : no).join('')}</tr>`).join('\n')}
<tr class="table-sum"><th scope="row">Orientacyjnie, miesięcznie</th><td>${range(CONFIG.care.techniczna)}</td><td>${range(CONFIG.care.rozwojowa)}</td></tr>
</tbody></table></div>
${priceNote}
<p class="after">Potrzebujesz jednej zmiany? Możesz zlecić ją bez stałej opieki.</p>
</section>

<section class="band paper say" aria-labelledby="first-title">
<h2 id="first-title">Zaczynamy od przeglądu</h2>
<div class="prose"><p class="lead">Zanim przejmiemy stronę, sprawdzamy, z czym mamy do czynienia. Dzięki temu nic nie zaskoczy nas po pierwszej aktualizacji.</p>
<ol><li>Kto ma dostęp do domeny, hostingu i panelu strony.</li><li>Na czym działa strona i co wymaga aktualizacji.</li><li>Czy istnieje kopia zapasowa i czy da się ją odtworzyć.</li><li>Czy formularz i telefon na stronie naprawdę działają.</li><li>Które informacje są już nieaktualne.</li></ol>
<p>Jeżeli przegląd pokaże, że technologia utrudnia każdą zmianę, powiemy o tym od razu i zaproponujemy <a href="modernizacja-stron-internetowych.html">modernizację</a> zamiast stałego łatania.</p></div>
</section>

${faqBlock('Pytania o opiekę', faq)}
${closing({title: 'Powiedz, co na stronie jest już nieaktualne', text: 'Jedna rzecz na początek wystarczy. Przy okazji sprawdzimy, czy stała opieka w ogóle jest potrzebna.', preset: 'opieka', topic: S.topic})}`
};
