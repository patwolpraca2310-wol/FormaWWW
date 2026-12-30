/* Basic consent mode: no Google resources exist in the page before opt-in.
   The Google tag runs in a separate, form-free document. Only allowlisted page
   metadata, outbound hostnames and four named events are passed to it; never DOM
   fields, link text, chosen options, prices or hashes.
   Where a visit came from: of the address only campaign parameters and Google ad
   click identifiers, of the referring page only its host name. */
(() => {
  'use strict';
  const ID = 'G-095R4W93FR';
  const scriptURL = new URL(document.currentScript.src);
  const frameURL = new URL('../assets/analytics/frame.html', scriptURL);
  const validPaths = new Set(['/', '/oferta.html', '/tworzenie-stron-internetowych.html', '/modernizacja-stron-internetowych.html',
    '/seo-i-optymalizacja.html', '/opieka-nad-stronami.html', '/tresci-i-blog.html', '/kalkulator-wyceny.html', '/o-formawww.html',
    '/kontakt.html', '/poradnik.html', '/poradnik/od-czego-zalezy-cena-strony.html', '/poradnik/modernizacja-czy-nowa-strona.html',
    '/poradnik/co-przygotowac-przed-strona.html', '/polityka-prywatnosci.html', '/regulamin.html', '/dziekujemy.html', '/404.html']);
  const canonical = document.querySelector('link[rel="canonical"]')?.href;
  // Local previews and copies on other hosts never add visits to the statistics of formawww.pl.
  const live = /(?:^|\.)formawww\.pl$/.test(location.hostname);
  // A campaign label, never a place for personal data: no e-mail address, no web address, nothing like a phone number.
  const label = (key, value) => value.length <= 100 && /^[\p{L}\p{N} ._~+|-]+$/u.test(value) &&
    (!/(?:\d[ .+-]?){9}/.test(value) || /^\d{15,20}$/.test(value) || (key === 'utm_id' && /^\d{1,20}$/.test(value)));
  // The app on Android names itself instead of a website.
  const apps = {'com.google.android.googlequicksearchbox': 'www.google.com', 'com.linkedin.android': 'www.linkedin.com', 'com.facebook.katana': 'www.facebook.com'};
  // Only the host of an outside page: never its path or query, and nothing for moves within formawww.pl.
  function referrer(address) {
    try {
      const from = new URL(address);
      if (!['https:', 'http:', 'android-app:'].includes(from.protocol)) return '';
      let host = from.hostname.toLowerCase().replace(/\.$/, '');
      if (from.protocol === 'android-app:') host = Object.hasOwn(apps, host) ? apps[host] : '';
      if (!/^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+(?:[a-z]{2,63}|xn--[a-z0-9-]{2,59})$/.test(host) ||
          host === 'formawww.pl' || host.endsWith('.formawww.pl')) return '';
      return 'https://' + host + '/';
    } catch { return ''; }
  }
  // Read once, as the page opens (the calculator later rewrites the address). Kept in memory only, sent only after consent.
  function visit(url) {
    const query = new URLSearchParams(location.search);
    for (const key of ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'utm_id']) {
      const value = query.get(key);
      if (value && label(key, value)) url.searchParams.set(key, value);
    }
    for (const key of ['gclid', 'gbraid', 'wbraid']) {
      const value = query.get(key);
      if (value && /^[A-Za-z0-9_-]{10,512}$/.test(value)) url.searchParams.set(key, value);
    }
    // LinkedIn and Microsoft add these to paid clicks only. Their values identify a person's click, so they stay here.
    const paid = query.has('li_fat_id') ? 'linkedin' : query.has('msclkid') ? 'bing' : '';
    if (paid && !['utm_source', 'gclid', 'gbraid', 'wbraid'].some(key => url.searchParams.has(key))) {
      url.searchParams.set('utm_source', paid); url.searchParams.set('utm_medium', 'cpc');
    }
    let from = referrer(document.referrer);
    // Facebook's own apps often hide the referring page; the mark it adds to links still says where the visit began.
    if (!from && !document.referrer && query.has('fbclid')) from = 'https://www.facebook.com/';
    return Object.freeze({page_location: url.href, page_title: document.title.slice(0, 180), page_referrer: from});
  }
  let metadata = null;
  try {
    const url = new URL(canonical);
    if (live && url.origin === 'https://formawww.pl' && validPaths.has(url.pathname) && !url.search && !url.hash) {
      metadata = visit(url);
    }
  } catch { /* Invalid metadata fails closed. */ }
  let frame = null;
  let enabled = false;
  let pageViewSent = false;
  // The thank-you page counts one inquiry, only when it was opened by the contact form: not after a reload or "back".
  let leadPending = false;
  try {
    const from = new URL(document.referrer);
    leadPending = location.pathname === '/dziekujemy.html' && from.origin === location.origin && ['/kontakt.html', '/kontakt'].includes(from.pathname) &&
      performance.getEntriesByType('navigation')[0]?.type === 'navigate';
  } catch { /* No referrer: nothing to count. */ }
  window['ga-disable-' + ID] = true;

  function clearCookies() {
    const names = document.cookie.split(';').map(item => item.split('=')[0].trim())
      .filter(name => /^(_ga(?:_|$)|_gid$|_gat(?:_|$))/.test(name));
    const domains = new Set(['', location.hostname, '.' + location.hostname]);
    if (location.hostname === 'formawww.pl' || location.hostname.endsWith('.formawww.pl')) {
      domains.add('formawww.pl'); domains.add('.formawww.pl');
    }
    const paths = new Set(['/']);
    const parts = location.pathname.split('/').filter(Boolean);
    for (let i = 1; i <= parts.length; i++) {
      const path = '/' + parts.slice(0, i).join('/'); paths.add(path); paths.add(path + '/');
    }
    for (const name of names) for (const domain of domains) for (const path of paths) {
      document.cookie = name + '=; Max-Age=0; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=' + path +
        (domain ? '; domain=' + domain : '') + '; SameSite=Lax';
    }
  }

  function stop() {
    enabled = false;
    leadPending = false; // Sent before consent, like every other event: not counted afterwards.
    window['ga-disable-' + ID] = true;
    // Stop synchronously, then destroy Google's timers/listeners and DOM context.
    try { frame?.contentWindow?.FormaWWWStopAnalytics?.(); } catch { /* Loading frame. */ }
    frame?.remove(); frame = null;
    clearCookies();
  }

  function start() {
    if (enabled || !metadata) return;
    enabled = true;
    window['ga-disable-' + ID] = false;
    frame = document.createElement('iframe');
    frame.hidden = true;
    frame.title = 'Analityka po wyrażeniu zgody';
    frame.tabIndex = -1;
    frame.setAttribute('aria-hidden', 'true');
    frame.referrerPolicy = 'no-referrer';
    frame.src = frameURL.href;
    document.body.append(frame);
  }

  window.addEventListener('message', event => {
    if (!enabled || !frame || event.source !== frame.contentWindow || event.origin !== frameURL.origin) return;
    if (event.data?.type === 'formawww:analytics-started') {
      pageViewSent = true;
      if (leadPending) { leadPending = false; track('generate_lead', 'form'); }
      return;
    }
    if (event.data?.type !== 'formawww:analytics-ready') return;
    frame.contentWindow.postMessage({type:'formawww:analytics-start', metadata, sendPageView:!pageViewSent}, frameURL.origin);
  });
  // Without consent there is no frame, so an event is dropped, not queued.
  function track(name, method) {
    if (!enabled || !frame) return;
    try { frame.contentWindow.FormaWWWTrackEvent?.(name, method); } catch { /* Analytics must not affect the page. */ }
  }
  document.addEventListener('formawww:event', event => track(event.detail?.name, event.detail?.method));
  // One delegated listener; native navigation is never cancelled or delayed.
  // The tag's isolated document has no links, so automatic outbound measurement
  // cannot duplicate this explicit event. The synchronous bridge also handles
  // ordinary same-tab navigation without waiting for a postMessage round trip.
  document.addEventListener('click', event => {
    if (!enabled || !frame || event.defaultPrevented || !event.isTrusted || event.button !== 0) return;
    const link = event.target?.closest?.('a[href]');
    if (!link || link.closest('form') || link.hasAttribute('download')) return;
    let url;
    try { url = new URL(link.href); } catch { return; }
    // A tap on the phone number or the e-mail address: only the kind of contact is counted.
    if (url.protocol === 'tel:' || url.protocol === 'mailto:') { track('contact_click', url.protocol === 'tel:' ? 'phone' : 'email'); return; }
    if (!['https:', 'http:'].includes(url.protocol) || url.username || url.password) return;
    const host = url.hostname.toLowerCase().replace(/\.$/, '');
    if (host === location.hostname.toLowerCase() || host === 'formawww.pl' || host.endsWith('.formawww.pl')) return;
    try { frame.contentWindow.FormaWWWTrackOutbound?.(host); } catch { /* Analytics must not affect navigation. */ }
  });
  window.FormaWWWAnalytics = Object.freeze({start, stop});
})();
