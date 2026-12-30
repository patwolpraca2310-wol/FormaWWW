import {article} from '../articles.mjs';
import {short} from '../text.mjs';
const questions = [
  ['Czym zajmuje się firma i dla kogo pracuje?', 'Jedno, dwa zdania, tak jak mówisz o tym znajomym.'],
  ['Która usługa jest najważniejsza?', 'Ta, na której najbardziej Ci zależy. Nie musi być najtańsza ani najpopularniejsza.'],
  ['Co klient ma zrobić na stronie?', 'Zadzwonić, wysłać zapytanie, zarezerwować termin, sprawdzić cenę. Wybierz jedno.'],
  ['O co klienci pytają najczęściej?', 'Trzy pytania z ostatnich rozmów wystarczą.'],
  ['Dlaczego wybierają właśnie Ciebie?', 'Najlepsze są ich własne słowa, na przykład z wiadomości.'],
  ['Gdzie działasz?', 'Miasto, region, cały kraj. To ważne także dla wyszukiwarki.'],
  ['Co jest nie tak z obecną stroną?', 'Pomiń, jeżeli jeszcze jej nie masz.'],
  ['Kiedy i dlaczego strona ma być gotowa?', 'Targi, sezon, nowa usługa. Powód pomaga ustalić kolejność prac.']
];
const faq = [
  ['Czy muszę mieć gotowe teksty?', 'Nie. Wystarczą fakty i odpowiedzi na pytania. Teksty możesz napisać samodzielnie albo <a href="tresci-i-blog.html">zlecić</a> razem ze stroną.'],
  ['Czy potrzebuję profesjonalnych zdjęć?', 'Dobre, prawdziwe zdjęcia pomagają, ale nie muszą być gotowe na początku. Najpierw ustalamy, co ma być na nich widać. Zdjęcia z telefonu przy dziennym świetle często wystarczą na start.'],
  ['Czy potrzebuję logo?', 'Nie zawsze. Mała firma może zacząć od dobrze zapisanej nazwy. Jeżeli masz logo, poszukaj pliku w formacie SVG, PDF albo AI.'],
  ['Czy trzeba kupić domenę przed rozmową?', 'Nie trzeba, ale warto sprawdzić, czy nazwa jest wolna. Domenę zarejestruj na swoją firmę, a nie na wykonawcę.']
];
export default article(2, {
  title: 'Co przygotować przed zamówieniem strony? Lista | FormaWWW',
  description: 'Co przygotować do strony internetowej: osiem pytań o firmę, materiały i dostępy. Gotowa lista do skopiowania, która skraca pierwszą rozmowę.',
  lead: 'Pół godziny przygotowań skraca późniejsze ustalenia. Oto lista, która wystarczy na pierwszą rozmowę.',
  faq,
  before: short('Przygotuj krótki opis firmy, najważniejszą usługę, trzy częste pytania klientów i jeden cel strony. Dołącz logo i zdjęcia, jeżeli je masz, i sprawdź, kto ma dostęp do domeny. Nie potrzebujesz projektu, gotowych tekstów ani wiedzy technicznej.'),
  parts: [
    ['pytania-o-firme', 'Osiem pytań na początek', `<p>Odpowiadaj krótko i zwyczajnym językiem. Nikt nie będzie tego oceniać, a z takich odpowiedzi powstają najlepsze teksty.</p>
<ol class="questions-list">${questions.map(([q, a]) => `<li><b>${q}</b><span>${a}</span></li>`).join('')}</ol>
<div class="copy-box"><p><b>Zabierz tę listę ze sobą</b><span>Wklej ją do wiadomości lub notatek i dopisz odpowiedzi.</span></p><button class="button dark" type="button" data-copy-text="${questions.map(([q], i) => `${i + 1}. ${q}`).join('&#10;&#10;')}" hidden>Skopiuj pytania</button></div>`],
    ['materialy', 'Materiały, które warto zebrać', `<ul><li><b>Logo i kolory,</b> jeżeli są ustalone. Najlepiej plik SVG lub PDF.</li><li><b>Zdjęcia</b> pracy, ludzi, miejsca i efektów. Upewnij się, że masz prawo ich używać i zgodę osób, które na nich są.</li><li><b>Teksty,</b> które już działają: opisy usług, oferty wysyłane klientom, dobrze napisane wiadomości.</li><li><b>Dokumenty,</b> które muszą znaleźć się na stronie, na przykład regulamin lub informacje wymagane w Twojej branży.</li><li><b>Trzy strony, które Ci się podobają,</b> i jedno zdanie o tym, co w nich lubisz. Nie po to, żeby je kopiować, tylko żeby szybciej się zrozumieć.</li></ul>`],
    ['dostepy', 'Dostępy, o których łatwo zapomnieć', `<p>Sprawdź, czy firma ma dostęp do tych miejsc. Jeżeli konto założył ktoś, z kim nie ma już kontaktu, odzyskanie go bywa najdłuższą częścią projektu.</p>
<div class="table-wrap" tabindex="0" role="region" aria-label="Lista dostępów"><table class="plain-table"><thead><tr><th scope="col">Co</th><th scope="col">Do czego służy</th></tr></thead><tbody>
<tr><th scope="row">Domena</th><td>Adres strony. Właścicielem powinna być Twoja firma.</td></tr>
<tr><th scope="row">Hosting</th><td>Miejsce, w którym strona działa. Często w tym samym miejscu jest poczta.</td></tr>
<tr><th scope="row">Obecna strona</th><td>Konto administratora, potrzebne przy modernizacji.</td></tr>
<tr><th scope="row">Profil Firmy w Google</th><td>Wizytówka na mapie, opinie i godziny otwarcia.</td></tr>
<tr><th scope="row">Search Console i statystyki</th><td>Informacje, skąd przychodzą odwiedzający.</td></tr>
</tbody></table></div>
<p class="warning"><b>Nie wysyłaj haseł e-mailem ani przez formularz.</b> Najbezpieczniej zaprosić wykonawcę jako osobnego użytkownika, a po zakończeniu prac usunąć jego dostęp.</p>`],
    ['nie-musisz', 'Czego nie musisz przygotowywać', `<ul><li>Projektu graficznego ani szkicu strony.</li><li>Listy słów kluczowych.</li><li>Decyzji, w jakiej technologii ma powstać strona.</li><li>Dokładnej liczby podstron.</li></ul><p>To zadania wykonawcy, na przykład przy <a href="tworzenie-stron-internetowych.html">tworzeniu strony od zera</a>. Twoja rola to znajomość firmy i klientów. Dobrze zadane pytania wydobędą resztę.</p>`],
    ['pierwsza-rozmowa', 'Jak wykorzystać pierwszą rozmowę', `<p>Rozmowa ma pomóc obu stronom. Zwróć uwagę, czy wykonawca pyta o klientów i cel, czy od razu o kolory. Poproś, żeby powiedział też, z czego możesz zrezygnować. Zapytaj o kolejne kroki, koszty i to, kto będzie z Tobą pracować.</p><p>Jeżeli chcesz przed rozmową poznać rząd wielkości, zajrzyj do tekstu <a href="poradnik/od-czego-zalezy-cena-strony.html">od czego zależy cena strony</a> albo do <a href="kalkulator-wyceny.html">kalkulatora</a>.</p>`]
  ],
  end: {title: 'Masz odpowiedzi choćby na dwa pytania?', text: 'To wystarczy, żeby zacząć. Resztę ustalimy podczas bezpłatnej rozmowy.', preset: 'nowa', topic: 'new-website'}
});
