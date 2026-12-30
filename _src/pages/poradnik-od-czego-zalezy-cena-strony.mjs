import {article} from '../articles.mjs';
import {short} from '../text.mjs';
import {notice} from '../prices.mjs';
const P = globalThis.FormaPricing, price = (preset, change = {}) => { const e = P.estimate({...P.DEFAULT, ...P.PRESETS[preset], ...change}); return P.range(e.once); };
const faq = [
  ['Ile kosztuje prosta strona dla małej firmy?', `Strona, która mieści całą ofertę na jednej podstronie, kosztuje według kalkulatora orientacyjnie ${price('landing')}. Dokładną cenę podajemy po rozmowie, gdy znamy zakres.`],
  ['Dlaczego jedna wycena jest kilka razy wyższa od drugiej?', 'Najczęściej dlatego, że obejmują co innego. Sprawdź, czy obie zawierają treści, projekt graficzny, wersję na telefon, podstawy SEO, poprawki i pomoc przy publikacji.'],
  ['Czy za domenę i hosting płacę osobno?', 'Zwykle tak. To opłaty dla dostawców tych usług, najczęściej coroczne. Domena powinna być zarejestrowana na Twoją firmę, a nie na wykonawcę.'],
  ['Czy strona wymaga stałych opłat?', 'Tylko za to, co jest stale potrzebne: domenę, hosting i ewentualne licencje. Opieka nad stroną jest osobną usługą. Zamawiasz ją, jeżeli nie chcesz zajmować się zmianami samodzielnie.']
];
export default article(0, {
  title: 'Od czego zależy cena strony internetowej? | FormaWWW',
  description: 'Od czego zależy cena strony internetowej: liczba podstron, projekt, treści, funkcje i termin. Zobacz, co podnosi koszt i jak porównać dwie wyceny.',
  lead: 'Nie płacisz za liczbę plików, tylko za decyzje i pracę. Zobacz, które z nich kosztują najwięcej.',
  faq,
  before: short('Cena strony zależy głównie od liczby różnych podstron, od tego, kto przygotuje treści, i od funkcji, które trzeba zbudować i sprawdzić. Projekt graficzny, krótki termin i integracje podnoszą koszt. Liczba zdjęć albo długość tekstu, który już masz, zmienia go niewiele.'),
  parts: [
    ['za-co-placisz', 'Za co właściwie płacisz', `<p>Gotowa strona wygląda jak jeden przedmiot, ale powstaje w kilku etapach. W dobrej wycenie widać każdy z nich.</p>
<ul><li><b>Ustalenia.</b> Do kogo mówi strona, co ma się na niej wydarzyć i co jest najważniejsze.</li><li><b>Układ i treść.</b> Kolejność informacji, teksty, nagłówki i wezwania do kontaktu.</li><li><b>Projekt wizualny.</b> Wygląd dopasowany do marki, osobno przemyślany na telefon i komputer.</li><li><b>Budowa.</b> Zamiana projektu w działającą stronę, formularz, podstawy SEO i dostępności.</li><li><b>Sprawdzenie i publikacja.</b> Testy na różnych ekranach, poprawki, podłączenie domeny.</li></ul>
<p>Jeżeli oferta mówi tylko „strona internetowa, 5 podstron”, zapytaj, które z tych etapów obejmuje. Jak wygląda to u nas, opisujemy na stronie o <a href="tworzenie-stron-internetowych.html">tworzeniu stron internetowych</a>.</p>`],
    ['co-podnosi-koszt', 'Co podnosi koszt najbardziej', `<div class="table-wrap" tabindex="0" role="region" aria-label="Wpływ zakresu na cenę"><table class="plain-table"><thead><tr><th scope="col">Element</th><th scope="col">Dlaczego kosztuje</th><th scope="col">Wpływ</th></tr></thead><tbody>
<tr><th scope="row">Liczba różnych podstron</th><td>Każda ma inny cel, więc wymaga osobnego układu i treści.</td><td>duży</td></tr>
<tr><th scope="row">Projekt graficzny od zera</th><td>Własne układy, grafiki i animacje powstają i są sprawdzane osobno dla telefonu i komputera.</td><td>duży</td></tr>
<tr><th scope="row">Przygotowanie treści</th><td>Trzeba porozmawiać, zebrać fakty, napisać i uzgodnić tekst.</td><td>duży</td></tr>
<tr><th scope="row">Nietypowe funkcje</th><td>Kalkulatory, konta użytkowników i sprzedaż trzeba zaprojektować, zbudować i przetestować.</td><td>duży</td></tr>
<tr><th scope="row">Panel do edycji treści</th><td>Trzeba go skonfigurować, zabezpieczyć i pokazać, jak z niego korzystać.</td><td>średni</td></tr>
<tr><th scope="row">Połączenia z innymi systemami</th><td>Mapa to drobiazg, a system CRM albo rezerwacji wymaga sprawdzenia dokumentacji i ograniczeń.</td><td>od małego do średniego</td></tr>
<tr><th scope="row">Drugi język</th><td>Dochodzi tłumaczenie (kalkulator go nie liczy), przełączanie wersji i podwójna aktualizacja.</td><td>średni</td></tr>
<tr><th scope="row">Krótki termin</th><td>Wymaga przesunięcia innych prac.</td><td>średni</td></tr>
<tr><th scope="row">Podstrony o tym samym układzie</th><td>Druga i kolejna realizacja czy usługa korzysta z gotowego wzoru.</td><td>mały</td></tr>
<tr><th scope="row">Długość gotowego tekstu</th><td>Jeżeli tekst jest sprawdzony, jego długość zmienia niewiele.</td><td>mały</td></tr>
</tbody></table></div>`],
    ['przyklady', 'Trzy przykładowe zakresy', `<p>Kwoty pochodzą z cennika, z którego korzysta <a href="kalkulator-wyceny.html">kalkulator</a>. Obejmują redakcję dostarczonych tekstów.</p>
<dl class="examples"><div><dt>Cała oferta na jednej podstronie</dt><dd><b>${price('landing')}</b><span>Wystarczy na start, gdy masz jedną usługę albo jedną grupę klientów.</span><a href="kalkulator-wyceny.html?start=landing">Zmień ten zakres</a></dd></div><div><dt>Strona firmowa z kilkoma podstronami</dt><dd><b>${price('nowa')}</b><span>Strona główna, usługi, o firmie, kontakt.</span><a href="kalkulator-wyceny.html?start=nowa">Zmień ten zakres</a></dd></div><div><dt>Modernizacja istniejącej strony</dt><dd><b>${price('modernizacja')}</b><span>Nowy wygląd i układ, zachowane adresy i sprawdzone treści.</span><a href="kalkulator-wyceny.html?start=modernizacja">Zmień ten zakres</a></dd></div></dl>
<p class="note">${notice}</p>`],
    ['jak-obnizyc', 'Jak obniżyć cenę bez straty jakości', `<ol><li><b>Zacznij od mniejszego zakresu.</b> Lepiej wypadają trzy dopracowane podstrony niż dziesięć pustych. Resztę dodasz, gdy będzie potrzebna.</li><li><b>Przygotuj fakty.</b> Lista usług, ceny lub widełki, obszar działania i odpowiedzi na częste pytania skracają pracę nad <a href="tresci-i-blog.html">treścią na stronę</a>.</li><li><b>Odłóż funkcje, których nikt jeszcze nie potrzebuje.</b> Rezerwacje online mają sens, gdy telefonów jest za dużo.</li><li><b>Wyznacz jedną osobę do decyzji.</b> Sprzeczne uwagi od trzech osób wydłużają każdy etap.</li><li><b>Zaplanuj termin wcześniej.</b> Wtedy nie dopłacasz za pośpiech.</li></ol>
<p>Nie warto oszczędzać na wersji na telefon, szybkości i czytelnym kontakcie. Te trzy rzeczy decydują, czy klient w ogóle skorzysta ze strony.</p>`],
    ['porownanie-wycen', 'Jak porównać dwie wyceny', `<p>Zadaj obu wykonawcom te same pytania. Odpowiedzi porównasz łatwiej niż kwoty.</p>
<ul><li>Kto pisze teksty i ile poprawek obejmuje cena?</li><li>Czy projekt powstaje dla mnie, czy na gotowym szablonie?</li><li>Co się stanie, jeżeli w trakcie zmienię zakres?</li><li>Kto będzie właścicielem domeny, treści i plików?</li><li>Jakie opłaty pojawią się po roku?</li><li>Kto będzie zmieniać treści po publikacji?</li><li>Co dokładnie oznacza „SEO” w tej ofercie?</li></ul>
<p>Nasze odpowiedzi na te pytania znajdziesz <a href="oferta.html#siedem-pytan">w ofercie</a>.</p>
<p>Obietnica pierwszego miejsca w Google to sygnał ostrzegawczy. Nikt poza wyszukiwarką nie decyduje o kolejności wyników. Więcej o tym piszemy na stronie o <a href="seo-i-optymalizacja.html">SEO i optymalizacji</a>.</p>`]
  ],
  end: {title: 'Sprawdź swój zakres', text: 'Kalkulator pokazuje, jak każda odpowiedź zmienia widełki. Nie musisz podawać żadnych danych, żeby zobaczyć wynik.'}
});
