# FormaWWW 2.0

Statyczny serwis HTML, CSS i JavaScript bez bibliotek. Strony składa mały własny skrypt w Node, bez zależności z internetu. Serwis działa na GitHub Pages. Zgłoszenia z formularza i kalkulatora przyjmuje osobny Cloudflare Worker (katalog `worker`).

## Podgląd

Każdą stronę można otworzyć dwuklikiem. Wygodniej uruchomić mały serwer:

```powershell
python -m http.server 4197 --bind 127.0.0.1
```

Adres: http://127.0.0.1:4197/. Nie wysyłaj prawdziwego formularza z podglądu, bo adres Workera jest produkcyjny.

## Jak zmieniać treść

Pliki HTML w katalogu głównym i w `poradnik` są gotowym wynikiem. Nie edytuj ich ręcznie. Źródła są w `_src`, którego GitHub Pages nie publikuje.

| Co | Gdzie |
| --- | --- |
| Dane firmy, zdjęcie, doświadczenie, zatwierdzenia | `_src/config.mjs` |
| Cennik kalkulatora, wspólny dla strony i Workera | `js/pricing.js` |
| Treść podstron | `_src/pages` |
| Artykuły poradnika | `_src/articles.mjs` |
| Nagłówek, stopka, metadane, dane strukturalne | `_src/layout.mjs` |

```powershell
node _src/build.mjs            # zapisuje strony, sitemap.xml i site.webmanifest
node _src/build.mjs --check    # sprawdza, czy zapisane strony odpowiadają źródłom
node _src/build.mjs --release  # odmawia, dopóki właściciel nie zatwierdzi wszystkich treści, potem zapisuje strony do publikacji
```

Adresy plików CSS i JS zawierają skrót treści, więc po zmianie przeglądarka pobiera nową wersję.

## Zatwierdzenia przed publikacją

Wersja 2.0 jest zatwierdzona i opublikowana 29 grudnia 2026.

Przy większej zmianie treści ustaw odpowiednie pole `APPROVED` (`_src/config.mjs`) na `false`. Polityka, regulamin i artykuły dostaną wtedy widoczną etykietę wersji roboczej, a teksty podstron zostaną bez etykiety. Wersja do publikacji (`--release`) da się zbudować dopiero po zatwierdzeniu wszystkich pól i ustawieniu `tax` w `js/pricing.js`. Po zmianie dokumentów popraw też datę w `UPDATED`.

Stawki kalkulatora są przyjęte (`approved: true`). Pole `tax` opisuje status podatkowy firmy:

| Wartość | Co widzi klient |
| --- | --- |
| `'zwolnienie'` | te same kwoty z informacją, że VAT nie jest doliczany (stan obecny) |
| `'vat'` | kwoty brutto z doliczonym 23% VAT, a w wyniku kalkulatora także netto |
| `null` | nic o podatku, publikacja jest zablokowana |

Klauzula o orientacyjnym charakterze wyceny jest zapisana raz, w stałej `NOTICE`, i stoi przy każdej cenie na stronie.

Zdjęcie założyciela wskazuje `OWNER.photo` (wymiary w `width` i `height`), a potwierdzone doświadczenie `OWNER.experience`. Pusta lista ukrywa ten fragment.

## Zasady treści

- FormaWWW mówi jako firma („tworzymy”, „sprawdzamy”), nie w pierwszej osobie liczby pojedynczej. Nie dopisujemy zespołu ani pracowników, których nie ma.
- Ulica i miejscowość pojawiają się tylko tam, gdzie muszą: w kontakcie, polityce prywatności i regulaminie. Nie ma ich na mapie, w stopce ani w danych strukturalnych.
- Obie zasady sprawdzają testy w `tests/site.test.mjs`.

## IndexNow

Plik `9109da8aaf1170953c78f4f046f5e4f7.txt` to publiczny klucz protokołu IndexNow (Bing i inne wyszukiwarki, bez Google). Po większej zmianie można zgłosić adresy z `sitemap.xml` na `https://api.indexnow.org/indexnow` z tym kluczem.

## Testy

```powershell
node --test tests/*.test.mjs
cd worker
node --test test/*.test.mjs
node tools/check-setup.mjs --activation
```

Testy nie łączą się z siecią i nie wysyłają wiadomości. Sprawdzają między innymi zgodność stron ze źródłami, odnośniki, metadane, dane strukturalne, cennik i kalkulator, zgody, analitykę, formularz oraz kod Workera.

## Najważniejsze pliki

| Plik | Rola |
| --- | --- |
| `js/pillars.js` | silnik 3D (WebGL2) używany przez wszystkie strony |
| `js/home-scene.js`, `js/sign-scene.js`, `js/calculator-scene.js` | sceny strony głównej, podstron i kalkulatora |
| `js/demo.js`, `js/service.js` | demonstracje działające w przeglądarce |
| `js/calculator.js` | kroki kalkulatora, wynik i adres z odpowiedziami |
| `js/contact-form.js`, `js/contact-transport.js` | formularz i połączenie z Workerem |
| `js/consent.js`, `js/analytics.js`, `assets/analytics/frame.html` | zgody i analityka, która działa dopiero po zgodzie i tylko na formawww.pl |
| `css/print.css` | wersja do druku |

Bez WebGL, bez JavaScriptu i przy ograniczonych animacjach strony pokazują gotowe obrazy zamiast scen 3D. Kalkulator i wysyłka formularza wymagają JavaScriptu.

## Wdrożenie

Kolejność i wycofanie opisuje [worker/DEPLOYMENT.md](worker/DEPLOYMENT.md): sekcja 7 dotyczy publikacji wersji 2.0, a sekcja 6 bazy i kolejki zgłoszeń.

## Źródła i licencje

- Fonty Anybody i Manrope: licencja SIL Open Font License, treść w `assets/fonts`.
- Rzeźba terenu na mapie: Terrain Tiles (Mapzen) na podstawie danych programu Copernicus (EU-DEM) oraz SRTM i GMTED2010 (USGS). Granice: Natural Earth. Pełna informacja jest w stopce strony głównej.
- Grafiki i zdjęcia w demonstracjach powstały komputerowo na potrzeby tej strony. Nie pokazują realizacji dla klientów.
