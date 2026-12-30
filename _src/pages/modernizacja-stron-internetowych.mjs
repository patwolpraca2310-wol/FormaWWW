import {SERVICES} from '../config.mjs';
import {top, button, closing, faqBlock, more, talk} from '../layout.mjs';
import {serviceNode, faqNode, urlOf} from '../lib.mjs';
import {edit, phones} from '../demo.mjs';
const S = SERVICES[1];
const faq = [
  ['Czy po przebudowie stracę pozycje w Google?', 'Pozycji nie da się zagwarantować, bo o wynikach decyduje wyszukiwarka. Ryzyko ogranicza porządna przeprowadzka: te same adresy tam, gdzie to możliwe, przekierowania tam, gdzie adres musi się zmienić, i zachowanie treści, które przyciągają odwiedzających.'],
  ['Czy strona będzie niedostępna w trakcie prac?', 'Nową wersję przygotowujemy osobno, a obecna strona działa do czasu Twojej akceptacji. Moment zamiany ustalamy wspólnie.'],
  ['Czy możecie pracować na stronie zrobionej przez kogoś innego?', 'Tak, o ile uzyskamy dostęp do plików lub panelu, a licencje na to pozwalają. Najpierw sprawdzamy technologię i mówimy, co da się rozsądnie poprawić.'],
  ['Czy muszę zmieniać domenę albo hosting?', 'Zwykle nie. Domena zostaje Twoja. Zmianę hostingu proponujemy tylko wtedy, gdy obecny utrudnia działanie strony, i zawsze podajemy powód.'],
  ['Od czego zależy cena modernizacji?', 'Od stanu obecnej strony, liczby podstron i tego, czy zmieniamy tylko treści i wygląd, czy także technologię. Orientacyjne widełki pokaże <a href="kalkulator-wyceny.html?start=modernizacja">kalkulator</a>.']
];
const signs = [
  ['Na telefonie trzeba powiększać tekst albo przewijać w bok.', 2, 'układ na telefon'],
  ['Korzysta z systemu lub wtyczek, których nikt nie aktualizuje.', 2, 'technologia'],
  ['Długo się otwiera.', 1, 'szybkość'],
  ['Wygląd nie pasuje już do firmy.', 1, 'wygląd'],
  ['Nawet prosta zmiana na stronie sprawia kłopot.', 1, 'wygodna edycja'],
  ['Oferta lub ceny są nieaktualne.', 0, 'treści'],
  ['Klienci pytają o rzeczy, które powinny być na stronie.', 0, 'odpowiedzi na pytania'],
  ['Nie wiadomo, kto ma dostęp do domeny i hostingu.', 0, 'porządek w dostępach']
];
export default {
  title: 'Modernizacja i przebudowa strony internetowej | FormaWWW',
  description: 'Modernizacja i przebudowa strony firmowej bez wyrzucania tego, co działa. Sprawdź, czy wystarczą poprawki i co zachować przy przeprowadzce.',
  sign: 'odswiez', css: ['css/service.css', 'css/demo.css'], js: ['js/demo.js', 'js/service.js'], trail: [['Oferta', 'oferta.html'], ['Modernizacja stron', S.file]],
  schema: [serviceNode(S), faqNode(urlOf(S.file), faq)],
  body: `${top({title: 'Modernizacja strony zaczyna się od pytania, co zostawić', lead: 'Nie każda stara strona wymaga wymiany. Sprawdzamy, co nadal działa, i proponujemy poprawki albo przebudowę.', actions: button(talk(S.topic), 'Umów bezpłatną konsultację') + button('#poprawki-czy-przebudowa', 'Sprawdź swoją stronę', 'line'), trail: [['Oferta', 'oferta.html'], ['Modernizacja stron', S.file]], sign: 'odswiez'})}

<section class="white edge" aria-labelledby="edit-title">
${edit('Najpierw skreślamy to, co nic nie mówi')}
</section>

<section class="band paper check" id="poprawki-czy-przebudowa" aria-labelledby="check-title">
<div class="head"><h2 id="check-title">Poprawki czy przebudowa?</h2><p>Zaznacz, co pasuje do Twojej strony. Odpowiedź pojawi się od razu i nigdzie nie jest wysyłana.</p></div>
<div class="check-row" data-check>
<fieldset><legend class="sr">Objawy</legend><ul>${signs.map(([t, w, k], i) => `<li><input type="checkbox" id="sign-${i}" data-weight="${w}" data-topic="${k}"><label for="sign-${i}">${t}</label></li>`).join('')}</ul></fieldset>
<div class="check-out" aria-live="polite"><p class="check-title" data-result>Zaznacz przynajmniej jedno zdanie</p><p data-why>Trudności z telefonem i przestarzała technologia zwykle przemawiają za przebudową. Nieaktualne treści i brak dostępów najczęściej da się naprawić bez niej.</p><div class="actions" data-next hidden>${button('kalkulator-wyceny.html?start=modernizacja', 'Policz orientacyjną cenę', 'dark')}${more('kontakt.html#formularz', 'Opisz swoją stronę')}</div></div>
</div>
<p class="note after">To wskazówka na podstawie kilku objawów, nie audyt. Pewną odpowiedź daje dopiero obejrzenie strony.</p>
</section>

<section class="band dark phones" aria-labelledby="phones-title">
<div class="phones-text"><h2 id="phones-title">Ten sam telefon, ta sama firma</h2><p class="lead">Strona sprzed lat na telefonie po prostu się zmniejsza. Zmodernizowana układa się od nowa: nagłówek, przycisk i zdjęcie mają swoje miejsce.</p><p class="note">Autorska koncepcja, nie realizacja dla klienta. Firma jest wymyślona.</p></div>
${phones}
</section>

<section class="band white keep-list" aria-labelledby="keep-title">
<div class="head"><h2 id="keep-title">Czego nie wolno zgubić przy przeprowadzce</h2><p>Nowa strona zastępuje starą pod tym samym adresem, więc najpierw spisujemy to, co już pracuje na firmę.</p></div>
<dl class="pairs">
<div><dt>Adresy podstron</dt><dd>Zostają takie same. Gdy adres musi się zmienić, ustawiamy przekierowanie, żeby stare linki dalej prowadziły do właściwej treści.</dd></div>
<div><dt>Dobre treści</dt><dd>Teksty, które odpowiadają na pytania klientów, poprawiamy i przenosimy. Nie zastępujemy ich krótszymi tylko dlatego, że wyglądają nowocześniej.</dd></div>
<div><dt>Dane firmy</dt><dd>Nazwa, adres i telefon muszą być takie same na stronie, w wizytówce Google i w katalogach.</dd></div>
<div><dt>Połączenia</dt><dd>Formularz, statystyki, kalendarz lub newsletter sprawdzamy przed zamianą i zaraz po niej.</dd></div>
</dl>
<p class="after">Szerzej opisujemy to w poradniku: ${more('poradnik/modernizacja-czy-nowa-strona.html', 'Modernizacja czy nowa strona?')}</p>
</section>

${faqBlock('Pytania o modernizację', faq)}
${closing({title: 'Wyślij adres strony. Zaczniemy od tego, co w niej działa', text: 'Podczas bezpłatnej rozmowy powiemy, co warto poprawić najpierw i czy przebudowa w ogóle ma sens.', preset: 'modernizacja', topic: S.topic, ask: 'Porozmawiajmy o tej stronie'})}`
};
