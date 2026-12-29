// Długie teksty: artykuły poradnika i dokumenty. Spis treści powstaje z listy części, więc zawsze się z nią zgadza.
import {plain} from './lib.mjs';
import {BRAND} from './config.mjs';
export const reading = parts => Math.max(1, Math.round(parts.map(p => plain(p[2])).join(' ').split(/\s+/).length / 200));
// Przybliżona długość części, od 1 do 16. Dzięki niej pasek przewijania ma właściwą długość, zanim przeglądarka złoży tekst.
const size = html => Math.min(16, Math.max(1, Math.round((plain(html).length / 38 * 29 + (html.match(/<(p|li|h3|tr|dt|dd|div)[\s>]/g) || []).length * 22 + 60) / 200)));
export const textPage = (parts, {label = 'W tym tekście', before = '', after = '', kind = ''} = {}) => `<div class="band white edge text-page${kind ? ' ' + kind : ''}">
<aside class="toc-side"><details class="toc" data-toc><summary>${label}</summary><nav aria-label="Spis treści"><ol>${parts.map(([id, title]) => `<li><a href="#${id}">${title}</a></li>`).join('')}</ol></nav></details></aside>
<article class="text">${before}
${parts.map(([id, title, html]) => `<section id="${id}" class="l${size(html)}" aria-labelledby="${id}-title"><h2 id="${id}-title">${title}</h2>
${html.trim()}</section>`).join('\n')}
${after}</article>
</div>`;
// Krótka odpowiedź na początku artykułu.
export const short = text => `<div class="short"><p class="short-title">Najkrócej</p><p>${text}</p></div>`;
export const draft = text => `<p class="draft">${text}</p>`;
export const identity = `<address class="identity"><strong>${BRAND.owner}</strong><span>FormaWWW</span><span>${BRAND.street}, ${BRAND.zip} ${BRAND.city}</span><span>NIP: ${BRAND.nip}, REGON: ${BRAND.regon}</span><a href="mailto:${BRAND.email}">${BRAND.email}</a><a href="tel:${BRAND.phone}">${BRAND.phoneText}</a></address>`;
