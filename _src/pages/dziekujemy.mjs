import {top, button, phone} from '../layout.mjs';
export default {
  title: 'Dziękujemy za wiadomość | FormaWWW', description: 'Wiadomość dotarła. Odezwiemy się telefonicznie albo e-mailem, żeby umówić rozmowę.',
  noindex: true, sign: 'gotowe', css: ['css/contact.css'], withDock: false, bodyClass: 'only-top',
  body: top({title: 'Dziękujemy za wiadomość', lead: `Wiadomość dotarła. Przeczytamy ją i odezwiemy się telefonicznie albo e-mailem, żeby umówić rozmowę. W pilnej sprawie zadzwoń: ${phone()}.`, actions: button('index.html', 'Wróć na stronę główną') + button('poradnik.html', 'Zajrzyj do poradnika', 'line'), sign: 'gotowe', extra: '<p class="top-links">Czekając na rozmowę, możesz sprawdzić, <a href="poradnik/co-przygotowac-przed-strona.html">co warto przygotować</a>, albo <a href="kalkulator-wyceny.html">policzyć orientacyjną cenę</a>.</p>'})
};
