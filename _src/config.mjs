// Dane marki, spis podstron i zgody właściciela. Jedno miejsce dla całego serwisu.
export const SITE = 'https://formawww.pl/';

export const BRAND = {
  name: 'FormaWWW', owner: 'Patryk Wołoszyn',
  phone: '+48882620056', phoneText: '+48 882 620 056', email: 'patryk.woloszyn@formawww.pl',
  street: 'Spółdzielcza 4', zip: '58-230', city: 'Niemcza', region: 'dolnośląskie', nip: '8822155796', regon: '545101495',
  endpoint: 'https://formawww-contact.kontakt-patrykwoloszyn.workers.dev/contact'
};

// Właściciel zmienia wartość na true dopiero po zatwierdzeniu. `node _src/build.mjs --release` odmawia, dopóki czegoś brakuje.
// Zgoda na stawki znajduje się w js/pricing.js (pole approved), bo z tego pliku korzysta także Worker.
export const APPROVED = {
  privacy: true,  // zmiany w polityce prywatności; część o analityce (30.12.2026) opublikowana na polecenie właściciela, do jego weryfikacji
  terms: true,    // zmiany w regulaminie
  articles: true, // trzy artykuły w poradniku
  texts: true     // treści podstron usługowych i strony O nas
};

// Założyciel. Zdjęcie leży w assets/images, a wymiary muszą zgadzać się z plikiem.
// Doświadczenie: wyłącznie potwierdzone fakty, np. {when: '2024', what: 'opis'}. Pusta lista ukrywa ten fragment.
export const OWNER = {photo: 'patryk-woloszyn.webp', width: 345, height: 431, experience: []};

// Data widoczna w dokumentach i mapie strony. PUBLISHED to dzień pierwszej publikacji artykułów.
export const UPDATED = {iso: '2026-12-30', text: '30 grudnia 2026'};
export const PUBLISHED = '2026-12-29';

export const SERVICES = [
  {file: 'tworzenie-stron-internetowych.html', name: 'Tworzenie stron internetowych', short: 'Tworzenie stron', id: 'nowa-strona', topic: 'new-website', preset: 'nowa',
    need: 'Nie mam jeszcze strony', text: 'Struktura, projekt, treści i wdrożenie od zera.', service: 'Układ treści, projekt wizualny, wdrożenie na komputer, tablet i telefon oraz techniczne podstawy SEO.'},
  {file: 'modernizacja-stron-internetowych.html', name: 'Modernizacja stron internetowych', short: 'Modernizacja stron', id: 'modernizacja', topic: 'redesign', preset: 'modernizacja',
    need: 'Moja strona się zestarzała', text: 'Sprawdzamy, co zostawić, a co zmienić. Potem poprawki albo przebudowa.', service: 'Analiza obecnej strony, a potem wybrane poprawki albo pełna przebudowa z zachowaniem ważnych adresów.'},
  {file: 'seo-i-optymalizacja.html', name: 'SEO i optymalizacja stron', short: 'SEO i optymalizacja', id: 'seo', topic: 'seo', preset: 'seo',
    need: 'Klienci nie znajdują mnie w Google', text: 'Porządek techniczny, treści i widoczność lokalna. Bez obietnic pozycji.', service: 'Porządek techniczny, treści odpowiadające na pytania klientów i widoczność lokalna w wyszukiwarkach.'},
  {file: 'opieka-nad-stronami.html', name: 'Opieka nad stroną internetową', short: 'Opieka nad stroną', id: 'opieka', topic: 'maintenance', preset: 'opieka',
    need: 'Nie mam czasu zajmować się stroną', text: 'Aktualizacje, nowe sekcje i opieka techniczna w uzgodnionym zakresie.', service: 'Aktualizacje treści, nowe sekcje, poprawki i opieka techniczna w uzgodnionym zakresie.'},
  {file: 'tresci-i-blog.html', name: 'Treści na stronę i blog firmowy', short: 'Treści i blog', id: 'tresci', topic: 'content', preset: 'tresci',
    need: 'Nie wiem, co na niej napisać', text: 'Teksty o usługach i artykuły, które odpowiadają na pytania klientów.', service: 'Teksty o firmie i usługach oraz artykuły, które odpowiadają na pytania klientów.'}
];

// Kolejność na mapie strony i w testach.
export const ORDER = ['index', 'oferta', 'tworzenie-stron-internetowych', 'modernizacja-stron-internetowych', 'seo-i-optymalizacja', 'opieka-nad-stronami', 'tresci-i-blog',
  'kalkulator-wyceny', 'o-formawww', 'kontakt', 'poradnik', 'poradnik/od-czego-zalezy-cena-strony', 'poradnik/modernizacja-czy-nowa-strona', 'poradnik/co-przygotowac-przed-strona',
  'polityka-prywatnosci', 'regulamin', 'dziekujemy', '404'];
