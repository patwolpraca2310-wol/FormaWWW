/* Cennik kalkulatora FormaWWW. Jedyne miejsce ze stawkami: korzysta z niego strona, Worker i testy.
   Każda stawka to [od, do] w złotych bez VAT: „od” za prosty zakres, „do” za bardziej rozbudowany.
   Zmiana: 1. popraw stawki, 2. zmień version na datę zmiany, 3. uruchom testy (README), 4. opublikuj Workera i stronę. */
globalThis.FormaPricing = (() => {
  'use strict';
  const CONFIG = {
    version: '2026-12-29',
    approved: true,
    tax: 'zwolnienie', // Status podatkowy: 'zwolnienie' (VAT nie jest doliczany) albo 'vat' (strona doliczy 23% i pokaże kwoty brutto). Bez niego publikacja jest zablokowana.
    round: 100, small: [1000, 10], // Sumy do 100 zł, a poniżej 1000 zł do 10 zł, żeby mała usługa nie zaczynała się od zera.
    maxPages: 30, // Powyżej tej liczby podstron wycena jest indywidualna.
    // Podstawa obejmuje rozmowę, układ treści, wygląd dopasowany do marki, wersję na komputer, tablet i telefon,
    // techniczne podstawy SEO, prosty formularz lub dane kontaktowe, testy i publikację. W cenie jest strona główna.
    base: {
      nowa: {firma: [1600, 2700], landing: [1400, 2300], portfolio: [1300, 2200], blog: [2200, 3600]},
      modernizacja: {firma: [1300, 2500], landing: [1100, 2100], portfolio: [1000, 2000], blog: [1800, 3300]}
    },
    // Każda kolejna podstrona. Od jedenastej stawka jest niższa, bo układy zaczynają się powtarzać.
    page: {nowa: [280, 400], modernizacja: [180, 300]}, pageMore: {nowa: [130, 230], modernizacja: [100, 190]}, pageLimit: 10,
    design: {marka: [0, 0], indywidualny: [2500, 4000], efekty: [4000, 7000]},
    content: {mam: [0, 0], redakcja: [80, 150], teksty: [120, 250]}, // Za podstronę.
    extras: {
      cms: [700, 1400], blog: [450, 900], jezyk: [650, 1300], formularz: [450, 900], kalkulator: [900, 2000], galeria: [220, 450], zdjecia: [200, 400], wyszukiwarka: [300, 600]
    },
    links: {
      analityka: [300, 600], rezerwacje: [550, 1000], newsletter: [450, 700], mapa: [110, 200], czat: [270, 450], social: [450, 700], crm: [900, 1600]
    },
    seo: {podstawy: [0, 0], lokalne: [1100, 1700], rozszerzone: [1300, 2200]}, seoPage: {rozszerzone: [80, 130]}, // Zakres rozszerzony także za każdą podstronę.
    care: {brak: [0, 0], techniczna: [180, 300], rozwojowa: [360, 650]}, // Miesięcznie.
    term: {spokojnie: [1, 1], szybko: [1.2, 1.3]} // Mnożnik prac jednorazowych.
  };
  // Stoi przy każdej cenie na stronie.
  const NOTICE = 'Podana wycena ma charakter orientacyjny. Ostateczna cena zostanie ustalona indywidualnie po zapoznaniu się z zakresem projektu.';
  const TAX = {zwolnienie: 'Do podanych kwot nie jest doliczany VAT. FormaWWW korzysta ze zwolnienia z tego podatku.', vat: 'Kwoty są brutto, z 23% VAT.'}[CONFIG.tax] || '';
  // Czynny podatnik pokazuje cenę, którą klient naprawdę zapłaci, więc każda stawka rośnie o podatek i zaokrągla się do 10 zł.
  if (CONFIG.tax === 'vat') for (const key of ['base', 'page', 'pageMore', 'design', 'content', 'extras', 'links', 'seo', 'seoPage', 'care'])
    CONFIG[key] = JSON.parse(JSON.stringify(CONFIG[key]), (_, x) => typeof x === 'number' ? Math.round(x * .123) * 10 : x);

  // Teksty opcji. Kolejność jest kolejnością na stronie.
  const TEXT = {
    mode: {label: 'Zakres', options: {nowa: ['Nowa strona', 'Zaczynamy od zera.'], modernizacja: ['Modernizacja obecnej', 'Strona już działa, ale wymaga zmian.'], usluga: ['Tylko wybrana usługa', 'SEO, treści albo opieka nad gotową stroną.']}},
    kind: {label: 'Rodzaj strony', options: {firma: ['Strona firmowa', 'Oferta, informacje o firmie, kontakt.'], landing: ['Strona jednej usługi', 'Jeden temat i jeden cel, na przykład kampania.'], portfolio: ['Portfolio', 'Prace, projekty, realizacje.'], blog: ['Serwis z artykułami', 'Blog, poradnik, baza wiedzy.'], inny: ['Sklep lub coś innego', 'Wymaga osobnej rozmowy.']}},
    pages: {label: 'Liczba podstron'},
    design: {label: 'Wygląd', options: {marka: ['Dopasowany do marki', 'Twoje logo, kolory i zdjęcia w sprawdzonym układzie.'], indywidualny: ['Projekt indywidualny', 'Układ każdej ważnej podstrony projektowany od zera.'], efekty: ['Indywidualny z animacją', 'Do tego ruch, elementy 3D albo interaktywne demonstracje.']}},
    content: {label: 'Teksty', options: {mam: ['Mam gotowe', 'Dostarczasz komplet tekstów.'], redakcja: ['Mam, ale do poprawy', 'Skracamy, porządkujemy i poprawiamy to, co jest.'], teksty: ['Potrzebuję tekstów', 'Piszemy je na podstawie rozmowy i materiałów.']}},
    extras: {label: 'Funkcje', options: {cms: ['Samodzielna edycja treści', 'Panel do zmiany tekstów i zdjęć.'], blog: ['Blog lub aktualności', 'Miejsce na regularne wpisy.'], jezyk: ['Druga wersja językowa', 'Układ i wdrożenie, bez tłumaczenia.'], formularz: ['Rozbudowany formularz', 'Kilka kroków, załączniki, warunki.'], kalkulator: ['Kalkulator lub konfigurator', 'Klient sam sprawdza koszt albo wariant.'], galeria: ['Galeria', 'Zdjęcia realizacji z podziałem na grupy.'], zdjecia: ['Dobór i obróbka zdjęć', 'Porządek w Twoich zdjęciach albo legalne zdjęcia z banków.'], wyszukiwarka: ['Wyszukiwarka na stronie', 'Przydatna przy wielu podstronach.']}},
    links: {label: 'Połączenia', options: {analityka: ['Statystyki odwiedzin', 'Google Analytics ze zgodą na cookies.'], rezerwacje: ['Rezerwacja terminów', 'Kalendarz zewnętrznej usługi.'], newsletter: ['Newsletter', 'Zapis do wybranej usługi mailingowej.'], mapa: ['Mapa dojazdu', 'Interaktywna mapa.'], czat: ['Czat', 'Okno rozmowy zewnętrznej usługi.'], social: ['Media społecznościowe', 'Najnowsze wpisy lub zdjęcia na stronie.'], crm: ['System CRM', 'Zapytania trafiają prosto do Twojego systemu.']}},
    seo: {label: 'SEO', options: {podstawy: ['Techniczne podstawy', 'W cenie strony: nagłówki, opisy, szybkość, mapa strony.'], lokalne: ['Widoczność lokalna', 'Spójne dane firmy, wizytówka Google, treści o obszarze działania.'], rozszerzone: ['Zakres rozszerzony', 'Analiza zapytań, plan treści i optymalizacja każdej podstrony.']}},
    care: {label: 'Opieka po publikacji', options: {brak: ['Bez opieki', 'Wrócisz, gdy będzie potrzebna.'], techniczna: ['Techniczna', 'Kontrola działania, aktualizacje, kopie zapasowe.'], rozwojowa: ['Techniczna i rozwój', 'Do tego regularne zmiany treści i nowe sekcje.']}},
    term: {label: 'Termin', options: {spokojnie: ['Bez pośpiechu', 'Harmonogram ustalimy po rozmowie.'], szybko: ['Zależy mi na czasie', 'Praca poza kolejnością, jeżeli termin jest realny.']}}
  };
  const KEYS = ['mode', 'kind', 'pages', 'design', 'content', 'extras', 'links', 'seo', 'care', 'term'];
  const DEFAULT = {mode: 'nowa', kind: 'firma', pages: 5, design: 'marka', content: 'redakcja', extras: [], links: [], seo: 'podstawy', care: 'brak', term: 'spokojnie'};
  // Gotowe punkty startu dla podstron usługowych: kalkulator-wyceny.html?start=...
  const PRESETS = {
    nowa: {}, modernizacja: {mode: 'modernizacja'}, landing: {kind: 'landing', pages: 1}, portfolio: {kind: 'portfolio', pages: 4}, blog: {kind: 'blog', pages: 8},
    seo: {mode: 'usluga', content: 'mam', seo: 'rozszerzone'}, opieka: {mode: 'usluga', content: 'mam', care: 'techniczna'}, tresci: {mode: 'usluga', content: 'teksty'}
  };
  const has = (o, k) => typeof k === 'string' && Object.hasOwn(o, k);

  // Zwraca czysty zestaw odpowiedzi albo null. Worker odrzuca wszystko, czego nie ma w cenniku.
  function check(input) {
    if (!input || typeof input !== 'object' || Array.isArray(input) || Object.keys(input).length !== KEYS.length || !KEYS.every(k => Object.hasOwn(input, k))) return null;
    const out = {};
    for (const k of KEYS) {
      const v = input[k];
      if (k === 'pages') { if (!Number.isInteger(v) || v < 1 || v > CONFIG.maxPages + 1) return null; out.pages = v; }
      else if (k === 'extras' || k === 'links') { if (!Array.isArray(v) || v.length > 20 || new Set(v).size !== v.length || !v.every(x => has(TEXT[k].options, x))) return null; out[k] = Object.keys(TEXT[k].options).filter(x => v.includes(x)); }
      else { if (!has(TEXT[k].options, v)) return null; out[k] = v; }
    }
    return out;
  }

  // Czy liczba podstron ma znaczenie. Przy samej opiece albo lokalnym SEO strona o nią nie pyta.
  const counted = s => s.mode !== 'usluga' || s.content !== 'mam' || Boolean(CONFIG.seoPage[s.seo]);

  // Lista pozycji: [nazwa, od, do, czy miesięcznie].
  function items(s) {
    const c = CONFIG, o = [], add = (name, [a, b], times = 1, monthly = false) => { if (a || b) o.push([name, a * times, b * times, monthly]); }, name = k => TEXT[k].options[s[k]][0], only = s.mode === 'usluga';
    const pages = n => n + (n === 1 ? ' podstrona' : n % 10 > 1 && n % 10 < 5 && (n < 10 || n > 20) ? ' podstrony' : ' podstron');
    if (!only) {
      if (s.kind !== 'inny') add(name('kind') + ', ' + (s.mode === 'nowa' ? 'nowa' : 'modernizacja'), c.base[s.mode][s.kind]);
      const more = s.pages - 1, first = Math.min(more, c.pageLimit - 1), rest = more - first;
      if (more) { const a = c.page[s.mode], b = c.pageMore[s.mode]; add('Dodatkowe: ' + pages(more), [a[0] * first + b[0] * rest, a[1] * first + b[1] * rest]); }
      add(name('design'), c.design[s.design]);
    }
    add('Teksty: ' + (s.content === 'redakcja' ? 'redakcja, ' : 'przygotowanie, ') + pages(s.pages), c.content[s.content], s.pages);
    if (!only) for (const k of ['extras', 'links']) for (const x of s[k]) if (!(x === 'blog' && s.kind === 'blog')) add(TEXT[k].options[x][0], c[k][x]);
    const p = c.seoPage[s.seo]; add('SEO: ' + name('seo').toLowerCase(), p ? c.seo[s.seo].map((x, i) => x + p[i] * s.pages) : c.seo[s.seo]);
    add('Opieka: ' + name('care').toLowerCase(), c.care[s.care], 1, true);
    return o;
  }
  // Wynik: widełki jednorazowe, miesięczne i informacja, czy potrzebna jest wycena indywidualna.
  function estimate(selection) {
    const s = check(selection); if (!s) return null;
    const list = items(s), sum = (i, monthly) => list.reduce((n, x) => n + (x[3] === monthly ? x[i] : 0), 0), site = s.mode !== 'usluga', rush = site ? CONFIG.term[s.term] : [1, 1]; // O termin pytam tylko przy całej stronie.
    const individual = site && s.kind === 'inny' || counted(s) && s.pages > CONFIG.maxPages;
    const low = sum(1, false) * rush[0], high = sum(2, false) * rush[1], r = high < CONFIG.small[0] ? CONFIG.small[1] : CONFIG.round, once = [Math.floor(low / r) * r, Math.ceil(high / r) * r];
    return {once, monthly: [sum(1, true), sum(2, true)], individual, items: list, rush: rush[1] > 1 && once[1] > 0, version: CONFIG.version};
  }
  const money = n => String(n).replace(/\B(?=(\d{3})+$)/g, '\u00a0') + '\u00a0zł';
  const range = ([a, b]) => a === b ? money(a) : String(money(a)).replace('\u00a0zł', '') + ' do ' + money(b);
  // Kwoty netto dla firm. Puste, gdy ceny są końcowe albo wycena jest indywidualna.
  const netto = e => CONFIG.tax !== 'vat' || e.individual ? '' : [[e.once, ''], [e.monthly, ' miesięcznie']].filter(([x]) => x[1]).map(([x, month]) => range(x.map(n => Math.round(n / 1.23))) + month).join(' oraz ');
  // Słowny zakres, taki sam na stronie, w wiadomości do właściciela i w potwierdzeniu.
  function describe(selection) {
    const s = check(selection); if (!s) return null; const only = s.mode === 'usluga', o = [];
    for (const k of KEYS) {
      if (only && ['kind', 'design', 'extras', 'links', 'term'].includes(k) || k === 'pages' && !counted(s)) continue;
      const t = TEXT[k]; o.push([t.label, k === 'pages' ? s.pages > CONFIG.maxPages ? 'ponad ' + CONFIG.maxPages : String(s.pages) : Array.isArray(s[k]) ? s[k].map(x => t.options[x][0]).join(', ') || 'bez dodatków' : only && k === 'seo' && s.seo === 'podstawy' ? 'nie' : t.options[s[k]][0]]);
    }
    return o;
  }
  return {CONFIG, NOTICE, TAX, TEXT, KEYS, DEFAULT, PRESETS, check, counted, estimate, describe, money, range, netto};
})();
