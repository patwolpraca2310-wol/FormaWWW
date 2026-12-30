import {BRAND} from '../config.mjs';
import {top, faqBlock, button} from '../layout.mjs';
import {brandNode, faqNode, urlOf} from '../lib.mjs';
import {name, email, phone, company, website, trap, errors} from '../form.mjs';
const FILE = 'kontakt.html', topics = [['unsure', 'Jeszcze nie wiem'], ['new-website', 'Nowa strona internetowa'], ['redesign', 'Modernizacja strony'], ['seo', 'SEO i optymalizacja'], ['maintenance', 'Opieka i rozwój'], ['content', 'Treści i blog']];
const faq = [
  ['Czy konsultacja naprawdę jest bezpłatna?', 'Tak. Pierwsza rozmowa nic nie kosztuje i do niczego nie zobowiązuje. Ustalamy podczas niej, czego potrzebuje firma i czy możemy w tym pomóc.'],
  ['Co przygotować do rozmowy?', 'Wystarczy krótki opis firmy i tego, co chcesz zmienić. Jeżeli masz stronę, podaj jej adres. Pomocna będzie też <a href="poradnik/co-przygotowac-przed-strona.html">krótka lista pytań</a> z poradnika.'],
  ['Czy musimy się spotkać?', 'Nie. Ustalenia możemy prowadzić przez telefon i e-mail, a projekt oglądasz w swojej przeglądarce. Dzięki temu pracujemy z firmami z całej Polski.'],
  ['Co się stanie z moimi danymi?', 'Wykorzystamy je tylko do odpowiedzi na Twoje zgłoszenie. Szczegóły, w tym czas przechowywania i Twoje prawa, opisuje <a href="polityka-prywatnosci.html">polityka prywatności</a>.']
];
export default {
  title: 'Kontakt: porozmawiajmy o Twojej stronie | FormaWWW',
  description: 'Porozmawiajmy o nowej stronie, modernizacji lub dalszym rozwoju. Zadzwoń, napisz albo wyślij formularz. Pierwsza konsultacja jest bezpłatna.',
  sign: 'malpa', css: ['css/form.css', 'css/contact.css'], js: ['js/contact-transport.js', 'js/contact-form.js'], connect: true, withDock: false, trail: [['Kontakt', FILE]],
  schema: [{'@type': 'ContactPage', '@id': urlOf(FILE) + '#kontakt', url: urlOf(FILE), mainEntity: {'@id': 'https://formawww.pl/#brand'}}, brandNode(), faqNode(urlOf(FILE), faq)],
  body: `${top({title: 'Porozmawiajmy o Twojej stronie', lead: 'Zadzwoń, napisz albo zostaw wiadomość niżej. Pierwsza konsultacja jest bezpłatna. Pracujemy z firmami z całej Polski.', trail: [['Kontakt', FILE]], sign: 'malpa', small: true, extra: `<p class="direct"><a class="direct-tel" href="tel:${BRAND.phone}">${BRAND.phoneText}</a><span class="direct-mail"><a href="mailto:${BRAND.email}">${BRAND.email}</a><button class="copy" type="button" data-copy-text="${BRAND.email}" hidden>Kopiuj<span class="sr"> adres e-mail</span></button></span></p><div class="actions">${button('#formularz', 'Napisz wiadomość')}</div>`})}

<section class="band white edge contact" id="formularz" aria-labelledby="ct-form-title">
<div class="contact-form"><h2 id="ct-form-title">Umów bezpłatną konsultację</h2>
<form id="contact-form" data-contact-form data-contact-endpoint="${BRAND.endpoint}" action="kontakt.html" method="post" aria-describedby="ct-required-note">
<p class="form-note" id="ct-required-note">Pola bez dopisku „opcjonalnie” są wymagane.</p>
${errors('ct')}${trap('ct')}
<div class="fields">
<div class="field"><label for="ct-message">Wiadomość</label><textarea id="ct-message" name="message" rows="5" minlength="10" maxlength="5000" required aria-describedby="ct-message-hint ct-message-error"></textarea><p class="hint" id="ct-message-hint">Czym zajmuje się firma i co chcesz stworzyć lub zmienić? Dwa zdania wystarczą. Dopisz, kiedy najlepiej zadzwonić.</p><p class="field-error" id="ct-message-error" hidden></p></div>
<div class="field"><label for="ct-service">Temat</label><select id="ct-service" name="service" required data-from-address aria-describedby="ct-service-error">${topics.map(([v, t], i) => `<option value="${v}"${i ? '' : ' selected'}>${t}</option>`).join('')}</select><p class="field-error" id="ct-service-error" hidden></p></div>
<div class="fields fields-two">${name('ct')}${email('ct')}</div>
${phone('ct')}
<details class="more-fields"><summary>Dodaj firmę i adres strony <small>opcjonalnie</small></summary><div><div class="fields fields-two">${company('ct')}${website('ct')}</div></div></details>
</div>
<div class="form-end"><button class="button dark" type="submit" data-contact-submit disabled><span data-submit-label>Wyślij i umów rozmowę</span></button><p class="form-note">Dane będą wykorzystane do odpowiedzi na Twoje zgłoszenie. <a href="polityka-prywatnosci.html">Polityka prywatności</a></p></div>
<p class="form-status" data-form-status role="status" aria-live="polite" aria-atomic="true" tabindex="-1"></p>
<p class="form-note" id="ct-preview-note" hidden>Formularz jest chwilowo wyłączony. Zadzwoń lub napisz na adres podany na stronie.</p>
<noscript><p class="form-note"><strong>Wysyłka formularza wymaga JavaScript. Włącz go albo zadzwoń lub napisz na adres podany wyżej.</strong></p></noscript>
</form></div>
<aside class="contact-side" aria-labelledby="next-title"><h2 id="next-title">Co dalej</h2>
<ol><li><b>Czytamy wiadomość</b> i zaglądamy na obecną stronę, jeżeli podasz jej adres.</li><li><b>Odzywamy się,</b> żeby umówić rozmowę: przez telefon albo e-mail.</li><li><b>Po rozmowie</b> dostajesz propozycję zakresu i cenę. Decyzja należy do Ciebie.</li></ol>
<p class="contact-calc">Wolisz najpierw sprawdzić budżet? <a href="kalkulator-wyceny.html">Policz orientacyjną cenę</a>, a zakres wyślesz razem z zapytaniem.</p>
<address id="dane"><b>Dane firmy</b><br>FormaWWW, ${BRAND.owner}<br>${BRAND.street}, ${BRAND.zip} ${BRAND.city}<br>NIP ${BRAND.nip}<br>REGON ${BRAND.regon}</address></aside>
</section>
${faqBlock('Przed pierwszą rozmową', faq)}`
};
