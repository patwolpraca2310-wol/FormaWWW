// Zdjęcie i potwierdzone doświadczenie właściciela. Dopóki w config.mjs nie ma pliku, widać znak F z podpisem.
import {OWNER, BRAND} from './config.mjs';
import {mark} from './lib.mjs';
export const portrait = OWNER.photo
  ? `<figure class="portrait"><img src="${mark('assets/images/' + OWNER.photo)}" width="960" height="1200" loading="lazy" decoding="async" alt="${BRAND.owner}, FormaWWW"></figure>`
  : `<figure class="portrait portrait-empty"><img src="assets/images/znak-F.webp" width="760" height="622" loading="lazy" decoding="async" alt=""><figcaption>${BRAND.owner}, FormaWWW</figcaption></figure>`;
export const experience = OWNER.experience.length
  ? `<section class="band white experience" aria-labelledby="experience-title"><div class="head"><h2 id="experience-title">Doświadczenie</h2></div><dl>${OWNER.experience.map(x => `<div><dt>${x.when}</dt><dd>${x.what}</dd></div>`).join('')}</dl></section>`
  : '';
