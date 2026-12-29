# Formularz FormaWWW — Worker + Resend

Stan: wersja z trwałą kolejką zgłoszeń i kalkulatorem działa od 29 grudnia 2026. Obsługa kolejki i wycofanie: [DEPLOYMENT.md](DEPLOYMENT.md), sekcja 6.

## Architektura

GitHub Pages (`kontakt.html` i `kalkulator-wyceny.html`) → HTTPS POST `/contact` na Workerze → limity, walidacja, honeypot → zaszyfrowany zapis w D1 → HTTPS Resend API → skrzynka OVH `patryk.woloszyn@formawww.pl`.

Transport to natywny fetch do stałego `https://api.resend.com/emails`, bez SDK i bez bindingu EMAIL. Nie używamy Cloudflare Email Sending, SMTP ani płatnego planu Workers. Odbiorca jest stałą backendu i nie może być podany przez użytkownika.

- From: `FormaWWW <formularz@send.formawww.pl>`.
- Reply-To: zwalidowany adres autora formularza, pole REST `reply_to`.
- To: `patryk.woloszyn@formawww.pl`.
- Plain text, bez interpretowania HTML użytkownika; temat ze stałej listy usług.
- Zgłoszenie z kalkulatora ma dodatkowe pole `quote` (opis niżej).
- `RESEND_API_KEY`: wyłącznie Secret Workera, nagłówek Bearer do Resend. Przekierowania transportu są zabronione.
- Plik wejściowy: `src/entry.mjs`. Eksportuje tylko program obsługi, bo środowisko Cloudflare nie uruchamia Workera, którego główny plik eksportuje tekst lub liczbę.
- Kolejka: `src/queue.mjs` ponawia nieudane wysyłki, `src/crypto.mjs` szyfruje treść (AES-GCM, klucz wyprowadzony z `ABUSE_SECRET`).
- `Idempotency-Key`: prefiks `formawww-` i HMAC zgłoszenia, bez surowego e-maila i treści.

Nagłówek odpowiedzi `X-Contact-Stored: 1` oznacza: zgłoszenie jest zapisane i zostanie wysłane automatycznie, choć wysyłka nie jest jeszcze potwierdzona. Frontend pokazuje wtedy osobny komunikat, bez strony z podziękowaniem.

HTTP 2xx z niepustym `id` od Resend oraz zapis statusu D1 dają `{accepted:true}`. Dopiero wtedy frontend przechodzi na `dziekujemy.html`. To potwierdzenie przyjęcia, nie gwarancja dostarczenia do Odebranych; należy sprawdzić Resend i OVH/Spam. [API wysyłki](https://resend.com/docs/api-reference/emails/send-email).

## Zgłoszenie z kalkulatora

Pole `quote` zawiera wersję cennika, wybrane odpowiedzi i kwoty pokazane klientowi. Worker przyjmuje tylko odpowiedzi znane z `js/pricing.js`, więc nie da się tam wpisać dowolnego tekstu. Cenę liczy ponownie z tego samego cennika. Jeżeli klient widział inne kwoty, wiadomość zawiera taką uwagę. Przy poprawnym `quote` pole `message` jest opcjonalne.

Wiadomość do właściciela zawiera kontakt, orientacyjną wycenę, zakres, składniki ceny i uwagi klienta. Kolejka, szyfrowanie, limity i ochrona przed powtórzeniem działają tak samo jak dla formularza. Zmiana cennika wymaga ponownego wdrożenia Workera, bo `wrangler` dołącza `js/pricing.js` do kodu.

Starszy Worker odrzuca pole `quote` jako nieznane. Strona wysyła wtedy ten sam zakres jako zwykłą treść wiadomości, więc zgłoszenie nie ginie.

## Ustawienia

| Element | Wartość / miejsce |
| --- | --- |
| `FORM_ENABLED` | Jawna zmienna. `"false"` wyłącza przyjmowanie zgłoszeń, ale nie wysyłkę zapisanych. |
| `FROM_EMAIL` | `formularz@send.formawww.pl`; przed wysyłką wymaga zweryfikowanej domeny Resend. |
| `ALLOWED_ORIGINS` | `https://formawww.pl`, bez końcowego `/` i wildcard. |
| `RESEND_API_KEY` | Secret Cloudflare; klucz Resend Sending access ograniczony do subdomeny. |
| `ABUSE_SECRET` | Secret Cloudflare, minimum 32 losowe znaki; zachowaj istniejącą wartość między wdrożeniami. Zmiana uniemożliwia odczyt zgłoszeń z kolejki. |
| `CONTACT_DB` | D1 `formawww-contact`. |
| `REQUEST_LIMITER` | 5 prób/60 s, osobne klucze IP i e-mail. Dla IPv6 liczy się cała sieć /64 oraz szersza /48. |
| `SITE_LIMITER` | 30 prawidłowych zgłoszeń/60 s w lokalizacji Cloudflare. Liczony na końcu; po przekroczeniu zgłoszenie jest zapisywane i wysyłane później. |
| Limit dzienny | 10 różnych zgłoszeń na dobę z jednej sieci, a dla IPv6 także 40 z całej sieci /48 (D1). Odpowiedź 429 `daily_limit`. |
| Limit kolejki | 500 niedostarczonych zgłoszeń; powyżej wysyłka działa bez zapisanej kopii. |
| Cron | `17 * * * *`: czyszczenie, ponowienia, ostrzeżenie. `*/10 * * * *`: ponowienia. |
| Endpoint frontendu | `data-contact-endpoint` w `kontakt.html` i `kalkulator-wyceny.html`; źródło: `_src/config.mjs`. `check` porównuje obie strony. |

Brak sekretu lub niepoprawny format klucza zamyka wysyłkę (503). Format nie potwierdza uprawnień ani ważności klucza — sprawdzi je API. Klucza nie zapisujemy nawet w ignorowanym pliku `.dev.vars`; wzór `.dev.vars.example` zawiera wyłącznie placeholdery. Nie ma klucza SMTP OVH.

## Zabezpieczenia zachowane

- JSON POST, limit 32 KiB i 5 s na body, dozwolone pola/usługi, typy, długości, wymagane dane, e-mail, URL HTTP(S), telefon, znaki sterujące, honeypot `fax_number`. Minimum wiadomości: 10 znaków. Niewidoczne znaki z wklejonego tekstu są usuwane, a nie odrzucane.
- Zgłoszenie z kalkulatora czekające w kolejce wychodzi także po zmianie cennika: z danymi klienta, zapisanym zakresem i kwotami, które klient widział.
- Parametry SQL wiązane; URL użytkownika nie jest pobierany. CORS dopuszcza dokładne originy, ale nie jest uwierzytelnieniem ani kompletnym antybotem. Nie ma cookies ani CAPTCHA.
- IP z platformowego `CF-Connecting-IP`. Klucze limitów są HMAC. Limity lokalne i przybliżone, nie globalny limit kosztu; wspólne IP może ograniczyć kilku użytkowników.
- D1 zawiera HMAC zgłoszenia i sieci nadawcy, status, liczbę prób i daty. Do potwierdzenia wysyłki przechowuje też zaszyfrowaną treść zgłoszenia; potem kasuje ją od razu. Metadane dostarczonych zgłoszeń wygasają po 24 h, niedostarczone zgłoszenia po 30 dniach. Godzinowy Cron usuwa wygasłe rekordy. Retencja kopii bazy i dostawców jest odrębna.
- Atomowa rezerwacja: `sent` zwraca sukces bez nowego maila; `pending`/`uncertain` blokuje ponowienie przez użytkownika; `failed` dopuszcza je po jednoznacznym odrzuceniu. Kolejka ponawia oba stany z tym samym kluczem i identyczną treścią. Zmiana treści, sekretu, usunięcie rezerwacji lub upływ okresu ochrony dopuszcza nowe zgłoszenie. Nie jest to bezwarunkowe exactly-once SMTP.

Resend dodatkowo rozpoznaje identyczny klucz przez 24 h. D1 pozostaje podstawową blokadą. [Idempotencja Resend](https://resend.com/docs/dashboard/emails/idempotency-keys).

## Błędy i timeouty

| Wynik API | Zachowanie |
| --- | --- |
| 2xx i niepusty `id` | Zapis `sent`, następnie sukces. |
| 400/401/403/404/405/413/422/429 | `failed`, komunikat `delivery_failed`, ponowienie z kolejki. |
| 408/409/5xx, błąd sieci, zły JSON, brak `id` | `uncertain`, `delivery_unknown`, ponowienie z kolejki z tym samym kluczem. |
| Błąd D1 po przyjęciu przez Resend | Brak fałszywego sukcesu; zgłoszenie pozostaje w kolejce. |

429 Resend może oznaczać limit dzienny/miesięczny — nie obiecujemy, że próba za minutę się powiedzie. Osobne limity formularza nadal zwracają 429 i `Retry-After: 60`. Szczegółów błędów API nie zwracamy ani nie logujemy. [Błędy API](https://resend.com/docs/api-reference/errors).

Timeout odpowiedzi Workera pozostaje 10 s, przeglądarki 20 s. Transport HTTP ma dodatkowy limit 15 s obejmujący też odczyt odpowiedzi, po którym następuje abort. Późne potwierdzenie pomiędzy 10 a 15 s może zapisać się przez `waitUntil`; użytkownik wcześniej dostaje informację o niepewności. Nie kasuj rezerwacji po timeoutach bez sprawdzenia Resend i OVH.

Po błędzie dane zostają w otwartym formularzu, ale nie są utrwalane po zamknięciu/odświeżeniu strony. Nie używamy mailto jako transportu.

## Testy

Node 22.13+, z katalogu worker:

```powershell
npm.cmd test
npm.cmd run check
```

SQLite działa w pamięci, sieć Resend i usługi Cloudflare są atrapami. Testy nie wysyłają maili. Obejmują transport REST, sekrety, idempotencję, błędy, abort, opóźnione wyniki, D1, CORS, walidację, honeypot, zachowanie danych i przekierowanie.

`check:deployment` wymaga prawdziwego ID D1. `check:activation` dodatkowo wymaga FORM_ENABLED=true i końcowego endpointu. Kontrole nie odczytują sekretów ani konta. Ręczny `check:endpoint` wysyła wyłącznie OPTIONS i `{}` — nie jest testem dostarczalności.

## Eksploatacja

Pozostajemy na Workers Free. Sprawdź limity darmowych usług Workers/D1 i wybranego planu Resend; ich przekroczenie może zatrzymać formularz. Nie jest to zgoda na upgrade.

Przed aktywacją zaktualizuj informacje o przetwarzaniu przez Cloudflare, Resend i OVH, retencji i ewentualnych transferach danych. Wersja z kolejką wymaga zmiany polityki prywatności przed wdrożeniem. Wyłącz tracking otwarć i kliknięć w Resend.

Nie loguj body, nagłówka Authorization, sekretów i treści błędów dostawcy. Logi platformy mogą zawierać metadane. Przy braku wiadomości sprawdź domenę, ważność klucza, limity, Resend Emails/Logs, bounce/suppression i Spam OVH. Przyjęcie przez API nie wyklucza późniejszego odbicia.

Nie publikuj lokalnych sekretów ani kopii bezpieczeństwa. Katalog `worker` jest w publicznym repozytorium, a GitHub Pages może podawać jego pliki pod adresem strony, dlatego nie wolno w nim trzymać niczego poufnego. DNS, komendy i kroki wymagające zgody: [DEPLOYMENT.md](DEPLOYMENT.md).
