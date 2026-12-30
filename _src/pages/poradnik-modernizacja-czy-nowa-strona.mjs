import {article} from '../articles.mjs';
import {short} from '../text.mjs';
const faq = [
  ['Co przygotować przed rozmową o modernizacji?', 'Adres strony, dostęp do domeny i hostingu oraz trzy rzeczy, które najbardziej przeszkadzają. Resztę sprawdzamy na początku.'],
  ['Czy muszę zmieniać domenę?', 'Nie. Nowa strona może działać pod dotychczasowym adresem. Zmiana domeny ma sens tylko wtedy, gdy zmienia się nazwa firmy albo obecny adres przeszkadza.'],
  ['Czy strona będzie niedostępna podczas prac?', 'Nie musi. Nową wersję buduje się obok starej, a podmienia dopiero po akceptacji.'],
  ['Ile lat powinna działać strona?', 'Nie ma jednej liczby. O wymianie decyduje to, czy strona nadal mówi prawdę o firmie, działa na telefonie i pozwala wygodnie się skontaktować, a nie data jej powstania.']
];
export default article(1, {
  title: 'Modernizacja strony czy nowa strona? Sześć testów | FormaWWW',
  description: 'Kiedy wystarczy modernizacja strony internetowej, a kiedy lepiej zbudować nową? Sześć testów na kwadrans i lista rzeczy, które trzeba zachować.',
  lead: 'Sześć testów, które zrobisz bez wiedzy technicznej. Wystarczą telefon i kwadrans.',
  faq,
  before: short('Wybierz modernizację, jeżeli treści i adresy są dobre, a problemem jest wygląd, szybkość albo telefon. Wybierz nową stronę, jeżeli firma robi dziś co innego, strony nie da się bezpiecznie zmieniać albo naprawa każdej części kosztuje tyle co zbudowanie jej od nowa.'),
  parts: [
    ['testy', 'Sześć testów na kwadrans', `<ol class="tests"><li><h3>Test obcej osoby</h3><p>Pokaż stronę główną komuś spoza firmy na pięć sekund. Zapytaj, co firma robi i dla kogo. Jeżeli nie potrafi odpowiedzieć, problemem są treść i układ, a nie kolory.</p></li><li><h3>Test telefonu</h3><p>Otwórz stronę na swoim telefonie i spróbuj wysłać zapytanie jedną ręką. Musisz powiększać tekst albo przesuwać ekran na boki? To najmocniejszy argument za zmianą.</p></li><li><h3>Test aktualności</h3><p>Przeczytaj ofertę, ceny, godziny i nazwiska. Policz błędy. Kilka poprawisz w godzinę. Jeżeli nie zgadza się większość, strona opisuje inną firmę.</p></li><li><h3>Test szybkości</h3><p>Wpisz adres w bezpłatnym narzędziu <a href="https://pagespeed.web.dev/">PageSpeed Insights</a> i sprawdź wynik dla telefonu. Zobacz, czy problemem są duże zdjęcia, co łatwo poprawić, czy cała konstrukcja strony.</p></li><li><h3>Test zmiany</h3><p>Spróbuj zmienić jeden akapit albo poproś o to osobę, która opiekuje się stroną. Jeżeli nikt nie wie, jak to zrobić, albo każdy boi się, że coś się zepsuje, modernizacja może kosztować więcej niż nowa strona.</p></li><li><h3>Test wyszukiwarki</h3><p>Wpisz w Google <code>site:twojadomena.pl</code>. Zobaczysz, które podstrony są znane wyszukiwarce. Dokładniejsze dane, na przykład liczbę wejść, pokazuje <a href="https://search.google.com/search-console/about?hl=pl">Google Search Console</a>. Podstrony, na które wchodzą ludzie, trzeba będzie zachować albo przekierować.</p></li></ol>`],
    ['wynik', 'Co oznacza wynik', `<div class="table-wrap" tabindex="0" role="region" aria-label="Wynik testów i zalecenie"><table class="plain-table"><thead><tr><th scope="col">Sytuacja</th><th scope="col">Rozsądny pierwszy krok</th></tr></thead><tbody>
<tr><th scope="row">Nie zgadza się kilka informacji</th><td>Poprawki treści. Nie zamawiaj przebudowy.</td></tr>
<tr><th scope="row">Treść jest dobra, ale strona źle działa na telefonie</th><td>Modernizacja wyglądu i układu z zachowaniem treści i adresów.</td></tr>
<tr><th scope="row">Strona jest wolna przez zdjęcia i dodatki</th><td>Optymalizacja. Efekt widać bez zmiany wyglądu.</td></tr>
<tr><th scope="row">Firma zmieniła ofertę albo klientów</th><td>Nowa struktura i treść, czyli w praktyce nowa strona.</td></tr>
<tr><th scope="row">Nikt nie potrafi bezpiecznie zmienić strony</th><td>Nowa strona na prostszych podstawach.</td></tr>
<tr><th scope="row">Strona nie przechodzi trzech lub więcej testów</th><td>Porównaj obie ścieżki: poproś o wycenę modernizacji i nowej strony.</td></tr>
</tbody></table></div>`],
    ['zachowaj', 'Czego nie wolno zgubić', `<p>Najwięcej szkód przy przebudowie powstaje nie z powodu złego projektu, tylko dlatego, że nikt nie zrobił listy rzeczy do zachowania.</p>
<ul><li><b>Adresy podstron.</b> Jeżeli muszą się zmienić, każdy stary adres powinien prowadzić do nowego. To przekierowanie stałe, oznaczane numerem 301.</li><li><b>Treści, które przyprowadzają klientów.</b> Sprawdź w Search Console, na jakie podstrony ludzie wchodzą z Google.</li><li><b>Dostępy.</b> Domena, hosting, poczta, statystyki i wizytówka Google powinny należeć do Twojej firmy.</li><li><b>Poczta.</b> Zmiana hostingu może wyłączyć skrzynki w tej samej domenie. Zaplanuj to osobno.</li><li><b>Kopia starej strony.</b> Pliki i baza danych zapisane, zanim cokolwiek się zmieni.</li></ul>`],
    ['etapami', 'Modernizacja etapami', `<p>Modernizacja nie musi być jednym dużym zleceniem. Zacznij od podstrony, która ma największe znaczenie, zwykle głównej albo najważniejszej usługi. Sprawdź efekt i dopiero potem zdecyduj o reszcie.</p><p>Taki sposób działa, gdy obecna strona pozwala mieszać stare i nowe części. Jeżeli nie pozwala, lepiej poczekać i zrobić całość raz.</p><p>Na stronie o <a href="modernizacja-stron-internetowych.html">modernizacji</a> możesz zaznaczyć objawy swojej strony i od razu zobaczyć podpowiedź.</p>`]
  ],
  end: {title: 'Pokaż nam swoją stronę', text: 'Podaj adres w formularzu. Podczas bezpłatnej rozmowy powiemy, co warto zostawić, co zmienić i czy w ogóle warto zaczynać.', preset: 'modernizacja', topic: 'redesign'}
});
