// Założyciel marki: zdjęcie z podpisem i potwierdzone doświadczenie.
import {OWNER, BRAND} from './config.mjs';
import {mark} from './lib.mjs';
export const founder = (caption = false) => `<figure class="founder"><img src="${mark('assets/images/' + OWNER.photo)}" width="${OWNER.width}" height="${OWNER.height}" loading="lazy" decoding="async" alt="${BRAND.owner}, założyciel FormaWWW">${caption ? `<figcaption><b>${BRAND.owner}</b> <span>Założyciel FormaWWW</span></figcaption>` : ''}</figure>`;
export const experience = OWNER.experience.length
  ? `<section class="band white experience" aria-labelledby="experience-title"><div class="head"><h2 id="experience-title">Doświadczenie</h2></div><dl>${OWNER.experience.map(x => `<div><dt>${x.when}</dt><dd>${x.what}</dd></div>`).join('')}</dl></section>`
  : '';
