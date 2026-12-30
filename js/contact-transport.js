/* Public endpoint only. Authentication to the mail service stays inside the Worker. */
(() => {
  "use strict";
  const failure = code => Object.assign(new Error(code), { code });
  const endpointURL = endpoint => {
    if (!endpoint) throw failure("not_configured");
    let url;
    try { url = new URL(endpoint); } catch { throw failure("not_configured"); }
    const local = ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname);
    if ((url.protocol !== "https:" && !(local && url.protocol === "http:")) ||
        url.hostname.endsWith(".invalid") || /replace|placeholder/i.test(url.hostname) ||
        url.username || url.password || url.search || url.hash || url.pathname !== "/contact") throw failure("not_configured");
    return url;
  };
  const isConfigured = endpoint => { try { endpointURL(endpoint); return true; } catch { return false; } };
  const messages = {
    not_configured: "Formularz jest chwilowo wyłączony. Zadzwoń lub napisz na adres podany na stronie.",
    rate_limited: "Za dużo prób w krótkim czasie. Odczekaj minutę i wyślij jeszcze raz. Wpisane dane są nadal w formularzu.",
    daily_limit: "Z tej sieci wysłano dziś już kilka zgłoszeń, więc formularz przyjmie następne jutro. Zadzwoń albo napisz na adres podany na stronie. Wpisane dane są nadal w formularzu.",
    pending: "To samo zgłoszenie jest już przetwarzane, więc nie wysyłaj go drugi raz. W pilnej sprawie zadzwoń lub napisz na adres podany na stronie.",
    delivery_unknown: "Nie mamy pewności, czy wiadomość dotarła. Możesz bezpiecznie wysłać ją jeszcze raz bez zmian: ta sama treść nie przyjdzie drugi raz w ciągu doby. Wpisane dane są nadal w formularzu.",
    delivery_failed: "Wiadomość nie została wysłana, bo nie przyjęła jej usługa pocztowa. Spróbuj później albo zadzwoń. Wpisane dane są nadal w formularzu.",
    server_error: "Formularz chwilowo nie działa. Spróbuj później albo zadzwoń. Wpisane dane są nadal w formularzu.",
    request_timeout: "Serwer nie odpowiedział na czas, więc nie wiadomo, czy wiadomość dotarła. Wyślij ją jeszcze raz bez zmian. Wpisane dane są nadal w formularzu.",
    network_error: "Nie udało się połączyć z serwerem. Sprawdź internet i wyślij jeszcze raz. Wpisane dane są nadal w formularzu.",
    invalid_request: "Nie udało się przyjąć zgłoszenia. Sprawdź dane i spróbuj ponownie. Wpisane dane są nadal w formularzu.",
    unexpected_fields: "Nie udało się przyjąć zgłoszenia. Sprawdź dane i spróbuj ponownie. Wpisane dane są nadal w formularzu.",
    invalid_quote: "Nie udało się przyjąć zgłoszenia. Sprawdź dane i spróbuj ponownie. Wpisane dane są nadal w formularzu.",
  };
  async function submit(payload, { endpoint, timeoutMs = 20000 }) {
    const url = endpointURL(endpoint);
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), timeoutMs);
    try {
      const response = await fetch(url.href, {
        method: "POST", mode: "cors", credentials: "omit", redirect: "error",
        headers: { "Content-Type": "application/json", "Accept": "application/json" },
        cache: "no-store", referrerPolicy: "no-referrer", signal: controller.signal,
        body: JSON.stringify(payload),
      });
      // The Worker confirms with a header that the inquiry is stored and will be re-sent.
      const stored = response.headers.get("X-Contact-Stored") === "1";
      let result;
      try { result = await response.json(); }
      catch (error) {
        if (error.name === "AbortError") throw error;
        throw failure("server_error");
      }
      if (response.status === 422 && result?.errors && typeof result.errors === "object" && !Array.isArray(result.errors)) return { mode: "invalid", errors: result.errors };
      if (response.ok && result?.accepted === true) return { mode: "accepted" };
      if (stored) return { mode: "stored" };
      if (response.status === 429) throw failure(result?.code === "daily_limit" ? "daily_limit" : "rate_limited");
      if (["pending", "delivery_unknown", "delivery_failed", "not_configured", "unexpected_fields", "invalid_quote"].includes(result?.code)) throw failure(result.code);
      if (response.status === 408 || response.status === 504) throw failure("request_timeout");
      throw failure(response.status >= 500 ? "server_error" : "invalid_request");
    } catch (error) {
      if (error.name === "AbortError") throw failure("request_timeout");
      if (error.code && Object.hasOwn(messages, error.code)) throw error;
      throw failure("network_error");
    } finally { window.clearTimeout(timeout); }
  }
  window.FormaWWWContactTransport = Object.freeze({
    submit, isConfigured,
    errorMessage: error => messages[error?.code] || messages.server_error,
  });
})();
