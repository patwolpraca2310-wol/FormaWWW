import {top, button, NAV} from '../layout.mjs';
export default {
  title: 'Ta strona wypadła z formy: błąd 404 | FormaWWW', description: 'Nie znaleziono strony pod tym adresem. Wróć na stronę główną FormaWWW lub poznaj ofertę.',
  noindex: true, sign: '404', css: ['css/contact.css'], withDock: false, bodyClass: 'only-top',
  body: top({title: 'Ta strona wypadła z formy', lead: 'Pod tym adresem nic nie ma. Wróć na stronę główną albo zajrzyj do oferty.', actions: button('index.html', 'Wróć na stronę główną') + button('oferta.html', 'Poznaj ofertę', 'line'), sign: '404', extra: `<p class="top-links">Możesz też przejść dalej: ${NAV.slice(1).map(([f, n]) => `<a href="${f}">${n}</a>`).join(', ')}.</p>`})
};
