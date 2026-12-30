// Demonstracje. Firmy, teksty i zdjęcia są wymyślone: zdjęcia to własne obrazy wygenerowane komputerowo.
const img = (file, w, h, cls, alt = '') => `<img class="${cls}" src="assets/images/${file}" width="${w}" height="${h}" alt="${alt}" loading="lazy" decoding="async">`;
export const LABEL = 'Autorska koncepcja, nie realizacja dla klienta.';

// Strona pracowni ceramiki. Układ zależy od szerokości pojemnika, więc naprawdę się zmienia.
export const clay = `<div class="clay" aria-hidden="true" data-nosnippet>
<div class="clay-top"><b>pracownia</b><span class="clay-nav"><i>Naczynia</i><i>Warsztaty</i><i>O pracowni</i></span><span class="clay-bag">Koszyk</span><span class="clay-menu"></span></div>
${img('demo-ceramika.webp', 1120, 1120, 'clay-photo clay-wide')}${img('demo-ceramika-telefon.webp', 860, 616, 'clay-photo clay-tall')}
<p class="clay-title">Ręcznie toczone kubki, misy i wazony</p>
<div class="clay-say"><p>Wybierz gotowe naczynia albo zaprojektuj własny zestaw.</p><span class="clay-cta">Zobacz naczynia</span></div>
<ul class="clay-row"><li>${img('demo-kubek.webp', 480, 480, '')}<b>Kubki</b> do codziennej kawy</li><li>${img('demo-misa.webp', 480, 480, '')}<b>Misy</b> na wspólny stół</li><li>${img('demo-wazon.webp', 480, 480, '')}<b>Wazony</b> nie tylko na kwiaty</li></ul>
</div>`;

export const fit = `<div class="fit" data-fit>
<div class="fit-bar"><div class="switch" role="group" aria-label="Rozmiar ekranu w przykładzie"><button type="button" data-width="1240" aria-pressed="true">Komputer</button><button type="button" data-width="800" aria-pressed="false">Tablet</button><button type="button" data-width="375" aria-pressed="false">Telefon</button></div><p class="fit-why" aria-live="polite" data-why>Na komputerze zdjęcie stoi obok nagłówka, a całe menu jest widoczne.</p></div>
<div class="fit-stage">
<div class="fit-sheet" role="img" aria-label="Przykładowa strona pracowni ceramiki. Na komputerze zdjęcie naczyń stoi obok nagłówka, na telefonie pod nim, a przycisk zajmuje całą szerokość.">${clay}</div>
<button class="fit-grip" type="button" role="slider" aria-label="Szerokość przykładowej strony" aria-valuemin="340" aria-valuemax="1240" aria-valuenow="1240" aria-valuetext="1240 pikseli, komputer" hidden><i aria-hidden="true"></i></button>
<p class="fit-size" aria-hidden="true"><b>1240</b><span>komputer</span></p>
</div>
<p class="note">${LABEL} Pracownia jest wymyślona, a zdjęcia powstały komputerowo.</p>
</div>`;

const old = `<div class="old" aria-hidden="true" data-nosnippet><div class="old-banner"><b>OKNA-DRZWI</b><i>Witamy serdecznie na naszej stronie internetowej!!!</i></div><div class="old-body"><ul><li>Strona główna</li><li>O firmie</li><li>Aktualności</li><li>Oferta okna</li><li>Oferta drzwi</li><li>Oferta parapety</li><li>Galeria</li><li>Certyfikaty</li><li>Linki</li><li>Kontakt</li></ul><div><p class="old-title">O FIRMIE</p><p>Nasza dynamicznie rozwijająca się firma od wielu lat oferuje swoim Klientom profesjonalny montaż okien i drzwi najwyższej jakości, realizowany kompleksowo we Wrocławiu oraz okolicach, z indywidualnym podejściem do każdego zlecenia.</p><p>Serdecznie zapraszamy do kontaktu, ponieważ bezpłatna wycena to u nas standard, a zadowolenie Klienta jest zawsze na pierwszym miejscu. <u>Czytaj więcej...</u></p><p class="old-title">AKTUALNOŚCI</p><p>Informujemy, że nasza strona jest w przebudowie. Za utrudnienia przepraszamy.</p><p class="old-pics"><span></span><span></span><span></span></p></div><div class="old-side"><p class="old-title">KONTAKT</p><p>Formularz kontaktowy znajduje się w zakładce Kontakt.</p><p class="old-title">UWAGA</p><p>Strona najlepiej wygląda na monitorze komputera.</p></div></div></div>`;
const fresh = `<div class="fresh" aria-hidden="true" data-nosnippet>${img('demo-pokoj.webp', 1440, 867, 'fresh-photo')}<div class="fresh-top"><b>okna i drzwi</b><span>Okna</span><span>Drzwi</span><span>Kontakt</span></div><div class="fresh-say"><p class="fresh-title">Montaż okien i drzwi we Wrocławiu</p><span class="fresh-cta">Bezpłatna wycena</span></div><p class="fresh-steps"><span>Pomiar</span><span>Montaż</span><span>Odbiór</span></p></div>`;
export const compare = `<div class="compare" data-compare>
${old}
${fresh}
<span class="compare-tag" aria-hidden="true">Przed</span><span class="compare-tag" aria-hidden="true">Po</span>
<input type="range" min="0" max="100" value="42" step="1" aria-label="Porównanie strony przed modernizacją i po niej. Większa wartość odsłania więcej starej strony." hidden><i class="compare-line" aria-hidden="true"></i>
</div>`;

// Porządkowanie opisu oferty: skreślanie słów, które nic nie mówią.
export const edit = title => `<div class="edit"><div class="edit-frame">
<div class="edit-head"><h2 id="edit-title">${title}</h2><div class="switch" role="group" aria-label="Etap porządkowania tekstu" hidden><button type="button" aria-pressed="true">Przed</button><button type="button" aria-pressed="false">Skreślamy</button><button type="button" aria-pressed="false">Po</button></div></div>
<p class="edit-text" data-stage="0">Nasza dynamicznie rozwijająca się firma od wielu lat oferuje swoim Klientom profesjonalny <b class="keep">montaż okien i drzwi</b> najwyższej jakości, realizowany kompleksowo <b class="keep" data-end=".">we Wrocławiu</b> oraz okolicach, z indywidualnym podejściem do każdego zlecenia. Serdecznie zapraszamy do kontaktu, ponieważ <b class="act">bezpłatna wycena</b> to u nas standard, a zadowolenie Klienta jest zawsze na pierwszym miejscu.</p>
<p class="note"><span data-edit-note>Tak bywa opisana oferta: dużo słów, mało informacji.</span> Tekst i firma są wymyślone na potrzeby tej demonstracji.</p>
</div></div>`;

// Ten sam telefon: stara strona się zmniejsza, nowa układa się od nowa.
export const phones = `<div class="phone-pair" role="img" aria-label="Dwa telefony. Na pierwszym stara strona jest zmniejszona i nieczytelna, na drugim nowa ma duży nagłówek i przycisk."><figure><div class="phone">${old}</div><figcaption>Przed</figcaption></figure><figure><div class="phone">${fresh.replace('demo-pokoj.webp', 'demo-pokoj-telefon.webp').replace('width="1440" height="867"', 'width="760" height="760"')}</div><figcaption>Po</figcaption></figure></div>`;
