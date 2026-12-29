// Kwoty na podstronach liczy ten sam cennik co kalkulator (js/pricing.js), więc wszędzie są takie same.
await import('../js/pricing.js');
const P = globalThis.FormaPricing;
export const {CONFIG, range, money} = P;
export const notice = [P.NOTICE, P.TAX].filter(Boolean).join(' ');
export const estimate = (preset, change = {}) => P.estimate({...P.DEFAULT, ...P.PRESETS[preset], ...change});
export const from = (preset, change) => 'od ' + money(estimate(preset, change).once[0]);
export const priceNote = `<p class="note price-note">${notice}</p>` + (CONFIG.approved ? '' : '<p class="draft">Stawki robocze, przed zatwierdzeniem przez właściciela.</p>');
// Najniższa kwota dla każdej usługi, do tabeli „Co wybrać na początek?”.
const low = list => Math.min(...list.map(x => x[0]).filter(Boolean));
export const lowest = {
  'nowa-strona': 'od ' + money(low(Object.values(CONFIG.base.nowa))),
  modernizacja: 'od ' + money(low(Object.values(CONFIG.base.modernizacja))),
  seo: 'od ' + money(low(Object.values(CONFIG.seo))),
  opieka: 'od ' + money(low(Object.values(CONFIG.care))) + ' miesięcznie',
  tresci: 'od ' + money(low(Object.values(CONFIG.content))) + ' za podstronę'
};
