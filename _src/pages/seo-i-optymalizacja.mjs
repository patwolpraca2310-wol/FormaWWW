import {SERVICES} from '../config.mjs';
import {top, button, closing, faqBlock, talk} from '../layout.mjs';
import {serviceNode, faqNode, urlOf} from '../lib.mjs';
import {CONFIG, range, money, priceNote} from '../prices.mjs';
const S = SERVICES[2];
const faq = [
  ['Czy SEO jest w cenie nowej strony?', 'Techniczne podstawy tak: poprawne nagłówki, tytuły i opisy, szybkość, mapa strony i dane strukturalne. Analiza zapytań, rozwój treści i dalsza praca nad widocznością to osobny zakres.'],
  ['Po jakim czasie widać efekty?', 'Nie ma jednej odpowiedzi. Wpływ mają konkurencja, historia domeny i liczba dobrych treści. Zmiany techniczne wyszukiwarka zauważa dopiero po ponownym odwiedzeniu strony, a na ocenę treści potrzeba zwykle miesięcy.'],
  ['Czy gwarantujecie pierwsze miejsce w Google?', 'Nie, i nikt nie może tego uczciwie obiecać. Możemy zagwarantować zakres prac: co sprawdzimy, co poprawimy i co dostaniesz w podsumowaniu.'],
  ['Czym SEO różni się od pozycjonowania?', 'Pozycjonowaniem nazywa się zwykle stałą pracę nad widocznością. SEO obejmuje też jednorazowe uporządkowanie strony: technikę, treści i dane firmy. Zaczynamy od tego drugiego, a dalszą pracę ustalamy osobno.'],
  ['Czy blog jest potrzebny, żeby firma była widoczna w Google?', 'Nie zawsze. Firmie lokalnej często więcej dają dobrze opisane usługi, aktualna wizytówka Google i opinie prawdziwych klientów. Blog ma sens, gdy klienci zadają pytania, na które warto odpowiedzieć szerzej.'],
  ['Czy zajmujecie się reklamami Google Ads?', 'To inna usługa i nie ma jej w tej ofercie. SEO dotyczy wyników bezpłatnych.']
];
const defs = [
  ['co to jest seo', 'SEO', 'Praca nad stroną, dzięki której wyszukiwarka może ją znaleźć, zrozumieć i pokazać przy właściwym pytaniu. Obejmuje technikę, treści i spójność informacji o firmie w sieci.'],
  ['czym jest pozycjonowanie', 'Pozycjonowanie', 'Stała praca nad lepszą widocznością przy wybranych zapytaniach. Optymalizacja strony jest jego początkiem, a wyniku nie da się zagwarantować.'],
  ['co to jest aeo', 'AEO <small lang="en">Answer Engine Optimization</small>', 'Pisanie tak, żeby na konkretne pytanie od razu padała konkretna odpowiedź. Korzysta z niej klient, wyszukiwarka i asystent głosowy.'],
  ['co to jest geo', 'GEO <small lang="en">Generative Engine Optimization</small>', 'Dbanie o to, żeby systemy AI miały z czego poprawnie opisać firmę: jasne fakty, spójne dane i stronę, do której mogą odesłać.']
];
const yes = '<td class="yes"><span class="sr">tak</span></td>', no = '<td class="no"><span class="sr">nie</span></td>';
const rows = [['Nagłówki, tytuły, opisy, mapa strony', 1, 1, 1], ['Szybkość i wersja na telefon', 1, 1, 1], ['Dane strukturalne o firmie i usługach', 1, 1, 1], ['Wizytówka Google i zgodność danych firmy', 0, 1, 1], ['Treści o obszarze działania', 0, 1, 1], ['Analiza zapytań klientów', 0, 0, 1], ['Plan treści i linkowanie między podstronami', 0, 0, 1], ['Optymalizacja każdej podstrony', 0, 0, 1]];
const prices = ['w cenie nowej strony', range(CONFIG.seo.lokalne), `od ${money(CONFIG.seo.rozszerzone[0])} plus ${range(CONFIG.seoPage.rozszerzone)} za podstronę`];
export default {
  title: 'SEO i optymalizacja stron dla małych firm | FormaWWW',
  description: 'SEO dla firm bez obietnic pierwszego miejsca. Porządek techniczny, treści i widoczność lokalna. Sprawdź podgląd swojej strony w wynikach Google.',
  sign: 'lupa', css: ['css/service.css', 'css/form.css'], js: ['js/service.js'], trail: [['Oferta', 'oferta.html'], ['SEO i optymalizacja', S.file]],
  schema: [serviceNode(S), faqNode(urlOf(S.file), faq)],
  body: `${top({title: 'SEO bez obietnic pierwszego miejsca', lead: 'Porządkujemy stronę tak, żeby klient i wyszukiwarka rozumieli to samo: co robisz, gdzie i dla kogo.', actions: button(talk(S.topic), 'Umów bezpłatną konsultację') + button('#podglad', 'Zobacz podgląd w Google', 'line'), trail: [['Oferta', 'oferta.html'], ['SEO i optymalizacja', S.file]], sign: 'lupa'})}

<section class="band white edge snippet" id="podglad" aria-labelledby="snippet-title">
<div class="head"><h2 id="snippet-title">Tak może wyglądać Twój wynik w Google</h2><p>Wpisz tytuł i opis. Zobaczysz, co się zmieści, a co może zostać ucięte. Niczego nie wysyłamy ani nie zapisujemy.</p></div>
<div class="snippet-row" data-snippet>
<div class="fields">
<p class="field"><label for="sn-title">Tytuł strony</label><input id="sn-title" type="text" maxlength="160" value="Montaż okien we Wrocławiu | Okna i drzwi" autocomplete="off"><span class="meter" aria-hidden="true"><i data-title-bar></i></span><output class="hint" for="sn-title" data-title-note></output></p>
<p class="field"><label for="sn-text">Opis strony</label><textarea id="sn-text" rows="4" maxlength="400" autocomplete="off">Wymieniamy okna i drzwi w domach i mieszkaniach. Bezpłatny pomiar, montaż i odbiór starych okien. Sprawdź, jak przygotować mieszkanie.</textarea><span class="meter" aria-hidden="true"><i data-text-bar></i></span><output class="hint" for="sn-text" data-text-note></output></p>
<p class="field"><label for="sn-url">Adres</label><input id="sn-url" type="text" maxlength="120" value="twojafirma.pl/montaz-okien" autocomplete="off" inputmode="url"></p>
</div>
<div class="result"><p class="result-site" aria-hidden="true"><i></i><span><b data-out-site></b><span data-out-url></span></span></p><p class="result-title" data-out-title aria-hidden="true"></p><p class="result-text" data-out-text aria-hidden="true"></p><p class="note">Podgląd orientacyjny. Google sam decyduje, co pokaże, i może zmienić tytuł lub opis.</p></div>
</div>
</section>

<section class="band paper answers" aria-labelledby="defs-title">
<div class="head"><h2 id="defs-title">SEO, AEO, GEO. O co w tym chodzi?</h2><p>Cztery pojęcia, które często się mieszają. Bez żargonu.</p></div>
<div class="answer-list">${defs.map(([q, t, d]) => `<article><p class="query" aria-hidden="true">${q}</p><h3>${t}</h3><p>${d}</p></article>`).join('\n')}</div>
<p class="after">Do odpowiedzi AI w Google nie potrzeba osobnych sztuczek. Według <a href="https://developers.google.com/search/docs/fundamentals/ai-optimization-guide" rel="noopener">dokumentacji Google</a> liczą się te same podstawy co w zwykłych wynikach. Trzeba tylko sprawdzić w Search Console, czy strona jest dopuszczona do tych odpowiedzi.</p>
</section>

<section class="band dark" aria-labelledby="range-title">
<div class="head"><h2 id="range-title">Trzy zakresy pracy</h2><p>Zaczynamy od tego, czego strona potrzebuje, a nie od największego pakietu.</p></div>
<div class="table-wrap" tabindex="0" role="region" aria-label="Tabela zakresów SEO"><table class="table table-yes"><thead><tr><th scope="col">Co obejmuje</th><th scope="col">Podstawy</th><th scope="col">Lokalne</th><th scope="col">Rozszerzone</th></tr></thead><tbody>
${rows.map(([n, ...v]) => `<tr><th scope="row">${n}</th>${v.map(x => x ? yes : no).join('')}</tr>`).join('\n')}
<tr class="table-sum"><th scope="row">Orientacyjnie, jednorazowo</th>${prices.map(x => `<td>${x}</td>`).join('')}</tr>
</tbody></table></div>
<div class="sum-list"><p>Orientacyjnie, jednorazowo</p><dl>${prices.map((x, i) => `<div><dt>${['Podstawy', 'Lokalne', 'Rozszerzone'][i]}</dt><dd>${x}</dd></div>`).join('')}</dl></div>
${priceNote}
<p class="after">Podstawy są częścią każdej nowej strony. Pozostałe zakresy możesz zamówić także do strony, którą już masz.</p>
</section>

<section class="band white not" aria-labelledby="not-title">
<h2 id="not-title">Czego nie robimy</h2>
<ul class="big-list crossed"><li>Nie obiecujemy konkretnych pozycji.</li><li>Nie kupujemy linków ani opinii.</li><li>Nie tworzymy dziesiątek podstron z nazwami miast.</li><li>Nie upychamy słów kluczowych kosztem zdań.</li></ul>
<p class="after">Takie skróty mogą zaszkodzić stronie, a sprzątanie po nich trwa dłużej niż uczciwa praca.</p>
</section>

${faqBlock('Pytania o SEO', faq)}
${closing({title: 'Sprawdźmy, co klient widzi, gdy Cię szuka', text: 'Przed rozmową zapisz trzy pytania, które Twoi klienci mogliby wpisać w Google. Od nich zaczniemy.', preset: 'seo', topic: S.topic, ask: 'Porozmawiajmy o widoczności'})}`
};
