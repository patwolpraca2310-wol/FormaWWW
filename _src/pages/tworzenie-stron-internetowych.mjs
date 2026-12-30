import {SERVICES} from '../config.mjs';
import {top, button, closing, faqBlock, more, talk} from '../layout.mjs';
import {serviceNode, faqNode, urlOf} from '../lib.mjs';
import {from, priceNote} from '../prices.mjs';
const S = SERVICES[0];
const faq = [
  ['Czy muszę mieć gotowy pomysł na stronę?', 'Nie. Wystarczy, że opowiesz, czym zajmuje się firma, kto jest klientem i co ma się stać po wejściu na stronę. Układ i kolejność treści proponujemy my.'],
  ['Ile podstron potrzebuje firma?', 'Tyle, ile masz osobnych tematów, których szuka klient. Małej firmie często wystarcza strona wizytówka: strona główna, oferta, informacje o firmie i kontakt. Osobna podstrona usługi ma sens dopiero wtedy, gdy jest o czym na niej napisać.'],
  ['Kiedy zobaczę wygląd strony?', 'Przed wdrożeniem. Najpierw pokazujemy układ treści i projekt wizualny, a kodowanie zaczynamy po Twojej akceptacji kierunku.'],
  ['Czy da się samodzielnie zmieniać treści?', 'Tak, jeżeli uwzględnimy to w zakresie. Panel do edycji zwiększa koszt, więc warto go dodać, gdy treści naprawdę będą się często zmieniać. W innym przypadku zmiany możesz zlecać w ramach <a href="opieka-nad-stronami.html">opieki</a>.'],
  ['Czy domena i hosting są w cenie?', 'To osobne koszty. Ich wysokość zależy od wybranego dostawcy, dlatego ustalamy je oddzielnie, zanim zaczniemy.']
];
const layers = [
  ['tresc', 'Treść', 'Co klient ma przeczytać i w jakiej kolejności. Tu zapada większość decyzji.', 'Nagłówki, opisy usług, odpowiedzi na pytania.'],
  ['uklad', 'Układ', 'Gdzie stoi nagłówek, gdzie przycisk i co widać bez przewijania.', 'Osobny układ dla komputera, tabletu i telefonu.'],
  ['wyglad', 'Wygląd', 'Kolory, litery, zdjęcia i odstępy, które pasują do Twojej marki.', 'Projekt do akceptacji przed wdrożeniem.'],
  ['kod', 'Kod', 'Działająca strona: szybka, obsługiwana klawiaturą i zrozumiała dla wyszukiwarek.', 'Testy na różnych ekranach przed publikacją.']
];
const kinds = [
  ['Strona jednej usługi', 'Landing page. Masz jeden cel: zapis, telefon albo sprzedaż jednej oferty.', '1', 'landing', ''],
  ['Strona firmowa', 'Klient ma poznać firmę, sprawdzić ofertę i się odezwać.', '4 do 10', 'nowa', 'przy 5 podstronach'],
  ['Portfolio', 'O wyborze decydują zdjęcia i opisy wykonanych prac.', '3 do 8', 'portfolio', 'przy 4 podstronach'],
  ['Serwis z artykułami', 'Klienci długo szukają wiedzy, zanim zdecydują się na zakup.', 'od 8', 'blog', 'przy 8 podstronach']
];
export default {
  title: 'Tworzenie stron internetowych dla firm | FormaWWW',
  description: 'Projektowanie i tworzenie stron internetowych dla małych i średnich firm z całej Polski: treść, wygląd i wdrożenie. Zobacz zakres i policz cenę.',
  sign: 'strona', css: ['css/service.css'], js: ['js/service.js'], trail: [['Oferta', 'oferta.html'], ['Tworzenie stron', S.file]],
  schema: [serviceNode(S), faqNode(urlOf(S.file), faq)],
  body: `${top({title: 'Tworzenie stron internetowych od pierwszego zdania', lead: 'Najpierw ustalamy, co klient ma zrozumieć i zrobić. Dopiero potem powstaje układ, wygląd i kod.', actions: button(talk(S.topic), 'Umów bezpłatną konsultację') + button('kalkulator-wyceny.html?start=nowa', 'Policz orientacyjną cenę', 'line'), trail: [['Oferta', 'oferta.html'], ['Tworzenie stron', S.file]], sign: 'strona'})}

<section class="band white edge say" aria-labelledby="when-title">
<h2 id="when-title">Kiedy warto zbudować stronę od nowa?</h2>
<div class="prose"><p class="lead">Wtedy, gdy klient szuka Twojej usługi, a nie ma gdzie sprawdzić, co dokładnie robisz, dla kogo i jak się skontaktować.</p>
<ul><li>Firma dopiero startuje albo nie ma strony, do której może odesłać klienta.</li><li>Zamiast strony www masz tylko profil w mediach społecznościowych, a informacje giną między wpisami.</li><li>Obecna strona opisuje firmę sprzed kilku lat i nie da się jej rozsądnie poprawić.</li><li>Uruchamiasz kampanię albo usługę, która zasługuje na osobną stronę.</li></ul>
<p>Jeżeli strona już istnieje, najpierw sprawdź, czy nie wystarczy <a href="modernizacja-stron-internetowych.html">modernizacja</a>. Bywa rozsądniejsza niż budowanie wszystkiego od początku.</p></div>
</section>

<section class="band dark layers" aria-labelledby="layers-title">
<div class="head"><h2 id="layers-title">Cztery warstwy jednej strony</h2><p>Klient widzi całość. My budujemy ją po kolei, bo błędu w treści nie naprawi żaden wygląd.</p></div>
<div class="layers-row" data-layers>
<div class="stack" aria-hidden="true">
<div class="sheet-kod"><i></i><i></i><i></i><i></i><i></i><i></i><i></i></div>
<div class="sheet-wyglad"><i></i></div>
<div class="sheet-uklad"><i></i><i></i><i></i><i></i></div>
<div class="sheet-tresc"><b>Montaż okien i drzwi we Wrocławiu</b><i></i><i></i><u>Bezpłatna wycena</u></div>
</div>
<ol class="layer-list">${layers.map(([id, name, text, more]) => `<li data-layer="${id}"><h3>${name}</h3><p>${text}</p><p class="note">${more}</p></li>`).join('')}</ol>
</div>
<p class="note layers-note">Autorska koncepcja, nie realizacja dla klienta. Firma jest wymyślona.</p>
</section>

<section class="band paper" aria-labelledby="kinds-title">
<div class="head"><h2 id="kinds-title">Jaka strona będzie właściwa?</h2><p>Rodzaj strony wynika z tego, jak klient podejmuje decyzję. Ceny obejmują redakcję Twoich tekstów.</p></div>
<div class="table-wrap" tabindex="0" role="region" aria-label="Tabela rodzajów stron"><table class="table kinds-table"><thead><tr><th scope="col">Rodzaj</th><th scope="col">Kiedy pasuje</th><th scope="col">Podstrony</th><th scope="col">Cena</th></tr></thead><tbody>
${kinds.map(([n, w, p, s, when]) => `<tr><th scope="row">${n}</th><td>${w}</td><td>${p}</td><td><b>${from(s)}</b>${when ? ` <span>${when}</span>` : ''} <a href="kalkulator-wyceny.html?start=${s}">Policz<span class="sr">: ${n}</span></a></td></tr>`).join('\n')}
</tbody></table></div>
${priceNote}
<p class="after">Sklep internetowy, rezerwacje z płatnością albo system dla klientów wymagają osobnej rozmowy. Napisz, czego potrzebujesz, a powiemy wprost, czy możemy pomóc. Więcej o kosztach w poradniku: <a href="poradnik/od-czego-zalezy-cena-strony.html">od czego zależy cena strony</a>.</p>
</section>

<section class="band white scope" aria-labelledby="scope-title">
<h2 id="scope-title">Co obejmuje projekt</h2>
<ol class="big-list"><li>Uporządkowanie oferty i struktury strony</li><li>Projekt wizualny dopasowany do marki</li><li>Przygotowanie lub opracowanie treści <small>osobna pozycja w wycenie, zobacz <a href="tresci-i-blog.html">treści na stronę</a></small></li><li>Wdrożenie na komputer, tablet i telefon</li><li>Techniczne podstawy SEO i testy działania</li><li>Publikacja po Twojej akceptacji</li></ol>
<p class="after">Nie każda strona wymaga wszystkiego. Zakres i cenę uzgadniamy przed rozpoczęciem. ${more('index.html#wspolpraca', 'Zobacz etapy współpracy')}</p>
</section>

${faqBlock('Pytania przed budową strony', faq)}
${closing({title: 'Opowiedz, co ma się zmienić po uruchomieniu strony', text: 'To najlepszy początek rozmowy. Reszta, czyli układ, treści i technologia, wynika z odpowiedzi.', preset: 'nowa', topic: S.topic})}`
};
