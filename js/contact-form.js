/* Contact form. The public Worker URL is configured in kontakt.html.
   No secrets in this file. Transport and CORS contract: worker/README.md.
   Client checks are UX; the Worker independently validates every request. */
(() => {
  "use strict";
  const form = document.querySelector("[data-contact-form]");
  if (!form) return;

  const delivery = Object.freeze({ endpoint: form.dataset.contactEndpoint || "", timeoutMs: 20000, thankYouPage: "dziekujemy.html" });
  const transport = window.FormaWWWContactTransport;
  const button = form.querySelector("[data-contact-submit]");
  const buttonLabel = form.querySelector("[data-submit-label]");
  const status = form.querySelector("[data-form-status]");
  const summary = form.querySelector("[data-error-summary]");
  const errorList = form.querySelector("[data-error-list]");
  const names = ["service", "website", "name", "company", "email", "phone", "message"];
  const fields = names.map(name => form.elements.namedItem(name));
  const services = new Set(["new-website", "redesign", "maintenance", "seo", "content", "unsure"]);
  const labels = { service: "Rodzaj usługi", website: "Adres strony", name: "Imię", company: "Nazwa firmy", email: "Adres e-mail", phone: "Telefon", message: "Wiadomość" };
  let attempted = false;
  let inFlight = false;
  let accepted = false;
  let stored = false;

  const validationMessage = field => {
    const value = field.value.trim();
    const requiredMessages = {
      service: "Wybierz usługę lub opcję „Nie wiem jeszcze czego potrzebuję”.",
      name: "Podaj swoje imię.",
      email: "Podaj adres e-mail, na który mogę odpowiedzieć.",
      message: "Napisz kilka słów o tym, czego potrzebuje Twoja firma."
    };
    if (field.required && !value) return requiredMessages[field.name];
    if (!value) return "";
    if (field.maxLength > 0 && value.length > field.maxLength) return "Skróć treść do maksymalnie " + field.maxLength + " znaków.";
    if (field.minLength > 0 && value.length < field.minLength) return "Wpisz co najmniej " + field.minLength + " znaków.";
    if (field.name === "service" && !services.has(value)) return requiredMessages.service;
    if (field.name === "email" && field.validity.typeMismatch) return "Podaj poprawny adres e-mail, np. kontakt@twojafirma.pl.";
    if (field.name === "website") {
      try {
        const url = new URL(value);
        if (!["https:", "http:"].includes(url.protocol) || !url.hostname || url.username || url.password) throw new Error("Invalid URL");
      } catch {
        return "Podaj pełny adres strony, np. https://twojafirma.pl.";
      }
    }
    if (field.name === "phone") {
      const digits = value.replace(/\D/g, "");
      if (!/^[+()\d\s.-]+$/.test(value) || digits.length < 7 || digits.length > 20) return "Sprawdź numer telefonu. Możesz użyć prefiksu kraju, spacji i myślników.";
    }
    return "";
  };

  const setError = (field, message) => {
    const hint = document.getElementById(field.id + "-error");
    hint.textContent = message;
    hint.hidden = !message;
    if (message) field.setAttribute("aria-invalid", "true");
    else field.removeAttribute("aria-invalid");
  };

  const renderSummary = () => {
    errorList.replaceChildren();
    for (const field of fields) {
      if (field.getAttribute("aria-invalid") !== "true") continue;
      const li = document.createElement("li");
      const link = document.createElement("a");
      link.href = "#" + field.id;
      link.textContent = labels[field.name] + ": " + document.getElementById(field.id + "-error").textContent;
      link.addEventListener("click", event => {
        event.preventDefault();
        field.focus();
      });
      li.append(link);
      errorList.append(li);
    }
    summary.hidden = !errorList.childElementCount;
  };

  const showStatus = (message, isError = false) => {
    status.textContent = message;
    status.dataset.error = String(isError);
  };

  const submitInquiry = payload => {
    if (!transport) throw Object.assign(new Error("Missing transport"), { code: "not_configured" });
    return transport.submit(payload, delivery);
  };

  form.addEventListener("submit", async event => {
    event.preventDefault(); // No native POST, URL query string, mailto or false success.
    if (inFlight || accepted) return;
    attempted = true;
    showStatus("");
    for (const field of fields) setError(field, validationMessage(field));
    renderSummary();
    if (!summary.hidden) {
      summary.focus();
      return;
    }
    if (form.elements.namedItem("fax_number").value.trim()) {
      showStatus("Nie udało się zweryfikować formularza. Odśwież stronę i spróbuj ponownie.", true);
      status.focus();
      return;
    }

    const payload = Object.fromEntries(fields.map(field => [field.name, field.value.trim()]));
    payload.fax_number = form.elements.namedItem("fax_number").value;
    inFlight = true;
    button.disabled = true;
    buttonLabel.textContent = "Wysyłanie…";
    form.setAttribute("aria-busy", "true");
    try {
      const result = await submitInquiry(payload);
      if (result.mode === "invalid") {
        for (const field of fields) {
          const message = result.errors[field.name];
          if (typeof message === "string") setError(field, message.slice(0,300));
        }
        renderSummary();
        if (!summary.hidden) summary.focus();
        else {
          showStatus("Nie udało się przyjąć wiadomości. Sprawdź dane i spróbuj ponownie.", true);
          status.focus();
        }
      } else if (result.mode === "accepted") {
        accepted = true;
        window.location.assign(delivery.thankYouPage);
        return;
      } else if (result.mode === "stored") {
        // Safely stored, but the e-mail is not confirmed: say so instead of the thank-you page.
        accepted = stored = true;
        showStatus("Twoje zgłoszenie zostało zapisane, ale potwierdzenie wysyłki się opóźnia. System ponowi ją automatycznie, więc nie musisz wysyłać formularza jeszcze raz. W pilnej sprawie zadzwoń lub napisz bezpośrednio.");
        status.focus();
      }
    } catch (error) {
      showStatus(transport ? transport.errorMessage(error) : "Wysyłka formularza wymaga dokończenia konfiguracji. Skorzystaj z danych kontaktowych powyżej.", true);
      status.focus();
    } finally {
      inFlight = false;
      form.removeAttribute("aria-busy");
      button.disabled = accepted;
      buttonLabel.textContent = stored ? "Zgłoszenie zapisane" : accepted ? "Wiadomość przyjęta" : "Wyślij wiadomość";
    }
  });

  for (const field of fields) {
    field.addEventListener("input", () => {
      if (!inFlight && !stored) showStatus("");
      // Only clear a previously reported error when the corrected value is valid.
      if (attempted && field.getAttribute("aria-invalid") === "true" && !validationMessage(field)) {
        setError(field, "");
        renderSummary();
      }
    });
    field.addEventListener("blur", () => {
      if (!attempted) return;
      setError(field, validationMessage(field));
      renderSummary();
    });
  }

  // Enhance only after listeners exist. Without JS, the disabled button fails closed.
  const configurationNote = document.getElementById("ct-preview-note");
  if (configurationNote && transport?.isConfigured(delivery.endpoint)) {
    configurationNote.hidden = true;
    form.setAttribute("aria-describedby", "ct-required-note");
  }
  form.noValidate = true;
  button.disabled = false;
})();
