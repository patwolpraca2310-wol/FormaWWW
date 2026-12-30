// Wspólne części każdej podstrony: nagłówek dokumentu, menu, stopka, zgoda na cookies.
import {SITE, BRAND, SERVICES} from './config.mjs';
import {esc, mark, typo, spaced, urlOf, crumbsNode, plain, has} from './lib.mjs';

export const NAV = [['oferta.html', 'Oferta'], ['kalkulator-wyceny.html', 'Cennik i kalkulator'], ['o-formawww.html', 'O nas'], ['poradnik.html', 'Poradnik'], ['kontakt.html', 'Kontakt']];
const arrow = '<svg class="arrow" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 12h15M13 5l7 7-7 7"/></svg>';
export const more = (href, text) => `<a class="more" href="${href}">${text}${arrow}</a>`;
export const button = (href, text, kind = '') => `<a class="button${kind ? ' ' + kind : ''}" href="${href}">${text}</a>`;
export const phone = (kind = '') => `<a class="tel${kind ? ' ' + kind : ''}" href="tel:${BRAND.phone}">${BRAND.phoneText}</a>`;

// Pytania i odpowiedzi. Ta sama lista trafia do danych strukturalnych, więc zawsze jest widoczna na stronie.
export const faqBlock = (title, list, lead = '') => `<section class="faq" id="pytania" aria-labelledby="faq-title">
<div class="faq-head"><h2 id="faq-title">${title}</h2>${lead ? `<p>${lead}</p>` : ''}</div>
<div class="faq-list">
${list.map(([q, a], i) => `<details${i ? '' : ' open'}><summary>${q}</summary><div><p>${a}</p></div></details>`).join('\n')}
</div>
</section>`;

// Odnośnik do formularza, który od razu wybiera temat.
export const talk = (topic = '') => 'kontakt.html' + (topic ? '?temat=' + topic : '') + '#formularz';

// Pole na adres strony. Skrypt js/site.js przenosi go do formularza kontaktowego, bez wysyłania czegokolwiek. Bez skryptu zostaje zwykły przycisk.
const askAddress = (topic, label) => `<form class="ask" data-ask action="${talk(topic)}" hidden><div class="field"><label for="ask-address">Adres Twojej strony</label><input id="ask-address" type="text" inputmode="url" autocomplete="url" autocapitalize="none" spellcheck="false" maxlength="2048" placeholder="twojafirma.pl" required aria-describedby="ask-hint"></div><button class="button" type="submit">${label}</button><p class="note" id="ask-hint">Adres trafi do formularza na następnej stronie. Niczego jeszcze nie wysyłasz.</p></form>`;

// Zamknięcie podstrony: rozmowa albo kalkulator.
export const closing = ({title, text, preset = '', topic = '', extra = '', calculator = true, ask = ''}) => `<section class="closing edge" aria-labelledby="closing-title">
<div class="closing-text"><h2 id="closing-title">${title}</h2><p>${text}</p></div>
<div class="closing-act">${ask ? askAddress(topic, ask) : ''}${button(talk(topic), 'Umów bezpłatną konsultację')}${calculator ? button('kalkulator-wyceny.html' + (preset ? '?start=' + preset : ''), 'Policz orientacyjną cenę', 'line') : ''}<p class="closing-direct">${phone()}<a href="mailto:${BRAND.email}">${BRAND.email}</a></p>${extra}</div>
</section>`;

// Pierwszy ekran podstrony ze znakiem 3D.
// Obraz znaku pobiera się tylko wtedy, gdy przeglądarka nie obsługuje sceny 3D.
export const signBox = (name, attrs = '') => `<div class="sign" aria-hidden="true" data-still="assets/images/znak-${name}.webp"${attrs ? ' ' + attrs : ''}><canvas data-engine="${bare('js/pillars.js')}" data-signs="${bare('js/signs.js')}" data-signs-small="${bare('js/signs-small.js')}"${name === 'strona' ? ` data-extra="${bare('js/shapes.js')}"` : ''}></canvas></div>`;
const bare = file => mark(file).slice(3); // Skrypty ładują się względem folderu js.
export const top = ({title, lead, actions = '', trail = [], extra = '', sign, signAttrs = ''}) => `<section class="top" aria-labelledby="page-title">
<div class="top-text${title.replace(/<[^>]+>/g, '').length > 42 ? ' long' : ''}">
${trail.length ? `<nav class="crumbs" aria-label="Ścieżka"><ol>${[['FormaWWW', 'index.html'], ...trail].map(([n, f], i, a) => `<li>${i < a.length - 1 ? `<a href="${f}">${n}</a>` : `<span aria-current="page">${n}</span>`}</li>`).join('')}</ol></nav>` : ''}
<h1 id="page-title">${title}</h1>
<div class="top-copy"><p class="lead">${lead}</p>${actions ? `<div class="actions">${actions}</div>` : ''}${extra}<noscript><img class="still" src="assets/images/znak-${sign}.webp" alt="" width="760" height="622"></noscript></div>
</div>
${signBox(sign, signAttrs)}
</section>`;

const consent = `<section class="consent-banner" data-consent-banner aria-label="Zgoda na cookies" hidden>
<p class="consent-title">Czy możemy liczyć odwiedziny?</p>
<p>Za Twoją zgodą liczymy odwiedziny w Google Analytics. Odmowa niczego nie ogranicza. <a href="polityka-prywatnosci.html#cookies">Więcej o prywatności</a></p>
<div class="consent-actions"><button class="consent-button" type="button" data-consent-accept>Akceptuję analitykę</button><button class="consent-button" type="button" data-consent-reject>Odrzucam</button><button class="consent-button secondary" type="button" data-consent-open>Ustawienia</button></div>
</section>
<dialog class="consent-dialog" data-consent-dialog aria-labelledby="consent-title" aria-describedby="consent-description">
<div class="consent-dialog-head"><p class="consent-title" id="consent-title">Ustawienia cookies</p><button class="consent-close" type="button" data-consent-close aria-label="Zamknij ustawienia cookies"></button></div>
<p id="consent-description">Ty decydujesz o analityce. Zgodę możesz zmienić w każdej chwili. Formularz, kalkulator i cała strona działają również po odmowie.</p>
<label class="consent-choice"><input type="checkbox" checked disabled><span><strong>Niezbędne, zawsze aktywne</strong><small>Pamięć przeglądarki zapamiętuje Twoją decyzję o cookies. Nie służy do śledzenia.</small></span></label>
<label class="consent-choice"><input type="checkbox" data-consent-analytics><span><strong>Analityczne, opcjonalne</strong><small>Google Analytics 4 pokazuje, które podstrony są odwiedzane, skąd przychodzą odwiedzający i czy ktoś wysłał zapytanie. Uruchamia się dopiero po zgodzie. Danych wpisanych w formularzu nie otrzymuje.</small></span></label>
<p><a href="polityka-prywatnosci.html#cookies">Polityka prywatności i szczegóły cookies</a></p>
<div class="consent-actions"><button class="consent-button" type="button" data-consent-save>Zapisz wybór</button><button class="consent-button" type="button" data-consent-reject>Odrzucam analitykę</button></div>
</dialog>
<p class="consent-status" data-consent-status role="status" aria-live="polite"></p>`;

const header = file => {
  const here = f => f === file ? ' aria-current="page"' : '', inOffer = SERVICES.some(s => s.file === file);
  return `<a class="skip" href="#main">Przejdź do treści</a>
<header class="header">
<a class="brand" href="index.html" aria-label="FormaWWW, strona główna"${here('index.html')}>Forma<span>WWW</span></a>
<button class="menu-toggle" type="button" aria-controls="navigation" aria-expanded="false" hidden><span>Menu</span><i aria-hidden="true"></i></button>
<nav id="navigation" aria-label="Nawigacja główna"><ul>
${NAV.map(([f, n]) => f === 'oferta.html' ? `<li class="with-panel"><a href="${f}"${here(f)}${inOffer ? ' data-inside' : ''}>${n}</a><button class="panel-toggle" type="button" aria-expanded="false" aria-controls="services" aria-label="Pokaż usługi" hidden></button>
<div class="panel" id="services"><ul>${SERVICES.map(s => `<li><a href="${s.file}"${here(s.file)}><b>${s.short}</b><span>${s.need}</span></a></li>`).join('')}<li><a href="oferta.html"><b>Cała oferta</b><span>Nie wiem, od czego zacząć</span></a></li></ul></div></li>` : `<li><a href="${f}"${here(f)}>${n}</a></li>`).join('\n')}
</ul>
<div class="header-act">${phone('header-tel')}<a class="button small" href="kontakt.html#formularz">Bezpłatna konsultacja</a></div>
</nav>
</header>`;
};

const footer = (file, credits) => `<footer class="footer">
<a href="index.html" class="footer-brand" aria-label="FormaWWW, strona główna">Forma<span>WWW</span></a>
<div class="footer-grid">
<address><b>FormaWWW</b><br>Strony internetowe dla firm z całej Polski<br><a href="tel:${BRAND.phone}">${BRAND.phoneText}</a><br><a href="mailto:${BRAND.email}">${BRAND.email}</a><br><a href="kontakt.html#dane">Dane firmy</a></address>
<nav aria-label="Usługi"><ul>${SERVICES.map(s => `<li><a href="${s.file}">${s.name}</a></li>`).join('')}</ul></nav>
<nav aria-label="Strony serwisu"><ul>${NAV.map(([f, n]) => `<li><a href="${f}">${n}</a></li>`).join('')}</ul></nav>
<nav aria-label="Informacje prawne"><ul><li><a href="polityka-prywatnosci.html">Polityka prywatności</a></li><li><a href="regulamin.html">Regulamin</a></li><li><a href="polityka-prywatnosci.html#cookies" data-consent-open>Ustawienia cookies</a></li><li><a href="#top">Wróć na początek</a></li></ul></nav>
</div>
<p class="credits">© 2026 FormaWWW${credits ? '. ' + credits : ''}</p>
</footer>`;

const dock = `<nav class="dock" data-dock aria-label="Szybki kontakt" hidden><a class="dock-tel" href="tel:${BRAND.phone}">Zadzwoń</a><a class="dock-write" href="kontakt.html#formularz">Napisz</a><a class="dock-price" href="kalkulator-wyceny.html">Wyceń stronę</a></nav>`;

export function render(page) {
  const {file, title, description, body, sign = null, css = [], js: own = [], schema = [], trail = [], noindex = false, type = 'website', scene = true, connect = false, bodyClass = '', image = null, head = '', credits = '', withDock = true} = page;
  const js = sign && scene ? ['js/sign-scene.js', ...own] : own, service = SERVICES.find(s => s.file === file);
  const url = urlOf(file), ogOwn = `assets/images/og/${file === 'index.html' ? 'formawww' : file.replace(/^.*\//, '').replace('.html', '')}.jpg`, ogFile = image || (has(ogOwn) ? ogOwn : 'assets/images/formawww-og.png'), ogAlt = page.imageAlt || 'FormaWWW: ' + title.replace(/ \| FormaWWW$/, ''), deep = file.split('/').length - 1, rootAbsolute = file === '404.html';
  const graph = [{'@type': 'WebPage', '@id': url + '#page', url, name: title, description, inLanguage: 'pl-PL', isPartOf: {'@id': SITE + '#website'}, about: {'@id': SITE + (service ? '#usluga-' + service.id : '#brand')}, ...(trail.length ? {breadcrumb: {'@id': url + '#sciezka'}} : {})}, ...schema];
  if (trail.length) graph.push(crumbsNode(url, [['FormaWWW', 'index.html'], ...trail]));
  const html = `<!doctype html>
<html lang="pl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(description)}">
<meta name="robots" content="${noindex ? 'noindex, follow' : 'index, follow, max-image-preview:large'}">
<meta name="theme-color" content="#2438c4">
<meta http-equiv="Content-Security-Policy" content="default-src 'self'; connect-src 'self'${connect ? ' ' + new URL(BRAND.endpoint).origin : ''}; form-action 'none'; script-src 'self'; style-src 'self'; font-src 'self'; img-src 'self' data:; object-src 'none'; base-uri 'self'; frame-src 'self'">
<meta name="referrer" content="strict-origin-when-cross-origin">
<link rel="canonical" href="${url}">
<meta property="og:type" content="${type}">
<meta property="og:locale" content="pl_PL">
<meta property="og:site_name" content="FormaWWW">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${SITE + ogFile}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:type" content="image/${ogFile.endsWith('.jpg') ? 'jpeg' : 'png'}">
<meta property="og:image:alt" content="${esc(ogAlt)}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(title)}">
<meta name="twitter:description" content="${esc(description)}">
<meta name="twitter:image" content="${SITE + ogFile}">
<meta name="twitter:image:alt" content="${esc(ogAlt)}">
<link rel="icon" href="assets/icons/favicon.ico" sizes="16x16 32x32 48x48 64x64">
<link rel="icon" href="assets/icons/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="assets/icons/apple-touch-icon.png" sizes="180x180">
<link rel="manifest" href="site.webmanifest">
<link rel="preload" href="assets/fonts/Anybody-latin.woff2" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="assets/fonts/Manrope-latin.woff2" as="font" type="font/woff2" crossorigin>
${['css/site.css', ...css].map(f => `<link rel="stylesheet" href="${mark(f)}">`).join('\n')}
<link rel="stylesheet" href="${mark('css/print.css')}" media="print">
${head}${['js/site.js', ...js, 'js/analytics.js', 'js/consent.js'].map(f => `<script src="${mark(f)}" defer></script>`).join('\n')}
${noindex ? '' : `<script type="application/ld+json">${JSON.stringify({'@context': 'https://schema.org', '@graph': graph}).replace(/</g, '\\u003c')}</script>\n`}</head>
<body id="top"${bodyClass ? ` class="${bodyClass}"` : ''}${sign ? ` data-sign="${sign}"` : ''}>
${header(file)}
<main id="main" tabindex="-1">
${body.trim()}
</main>
${footer(file, credits)}
${withDock ? dock + '\n' : ''}${consent}
</body>
</html>
`;
  // Podstrony w folderze dostają ścieżki względne, a 404 ścieżki od katalogu głównego, bo może się wyświetlić pod każdym adresem.
  const base = rootAbsolute ? '/' : '../'.repeat(deep);
  const linked = base ? html.replace(/(\s(?:href|src|action|data-still)=")(?!#|\/|[a-z]+:)([^"]*")/g, `$1${base}$2`) : html;
  return typo(spaced(linked));
}
export {typo, plain};
