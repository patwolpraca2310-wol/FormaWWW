/* Contact form and the form at the end of the calculator. The public Worker URL comes from the page (_src/config.mjs).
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
  const fields = names.map(name => form.elements.namedItem(name)).filter(Boolean);
  const inline = form.dataset.inline !== undefined; // The calculator shows its own confirmation.
  const idleLabel = buttonLabel.textContent || "Wyślij wiadomość";
  const services = new Set(["new-website", "redesign", "maintenance", "seo", "content", "unsure"]);
  const labels = { service: "Temat", website: "Adres strony", name: "Imię", company: "Nazwa firmy", email: "Adres e-mail", phone: "Telefon", message: "Wiadomość" };
  let attempted = false;
  let inFlight = false;
  let accepted = false;
  let stored = false;

  // A field in a hidden part of this form, for example the address of a website when a new one is planned.
  // The remarks in the calculator are typed in an earlier step, outside this form, so they always count.
  const unused = field => { const box = field.closest?.("[hidden]"); return Boolean(box && form.contains(box)); };
  const validationMessage = field => {
    const value = field.value.trim();
    if (unused(field)) return "";
    const requiredMessages = {
      service: "Wybierz temat lub opcję „Jeszcze nie wiem”.",
      name: "Podaj swoje imię.",
      email: "Podaj adres e-mail, na który możemy odpowiedzieć.",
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
        return "Podaj adres strony, np. twojafirma.pl.";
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
    if (!hint) return; // The calculator sets the topic by itself, so that field has no place for an error.
    hint.textContent = message;
    hint.hidden = !message;
    if (message) field.setAttribute("aria-invalid", "true");
    else field.removeAttribute("aria-invalid");
  };

  const reveal = field => { const fold = field.closest?.("details"); if (fold) fold.open = true; }; // Optional fields may be folded.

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
        reveal(field);
        form.dispatchEvent(new CustomEvent("formawww:find", { detail: field.id })); // The calculator opens the step with this field.
        field.focus();
      });
      li.append(link);
      errorList.append(li);
    }
    summary.hidden = !errorList.childElementCount;
  };

  // Only the name of the event. Nobody listens to it unless the visitor agreed to statistics.
  const tellSent = () => {
    try { document.dispatchEvent(new CustomEvent("formawww:event", { detail: { name: "generate_lead", method: "form" } })); } catch { /* Statistics must not affect the form. */ }
  };

  const showStatus = (message, isError = false) => {
    status.textContent = message;
    status.dataset.error = String(isError);
  };

  const submitInquiry = async payload => {
    if (!transport) throw Object.assign(new Error("Missing transport"), { code: "not_configured" });
    const scope = window.FormaQuote?.(); // Set only by js/calculator.js.
    if (!scope) return transport.submit(payload, delivery);
    try { return await transport.submit({ ...payload, quote: scope.quote }, delivery); }
    catch (error) {
      // A Worker with an older price list still gets the whole scope, written out in the message.
      if (!["unexpected_fields", "invalid_quote"].includes(error?.code)) throw error;
      const message = scope.summary + (payload.message ? "\n\nUwagi:\n" + payload.message : "");
      return transport.submit({ ...payload, message: message.slice(0, 5000) }, delivery);
    }
  };

  form.addEventListener("submit", async event => {
    event.preventDefault(); // No native POST, URL query string, mailto or false success.
    if (inFlight || accepted) return;
    attempted = true;
    showStatus("");
    for (const field of fields) setError(field, validationMessage(field));
    renderSummary();
    if (!summary.hidden) {
      fields.filter(field => field.getAttribute("aria-invalid") === "true").forEach(reveal);
      summary.focus();
      return;
    }
    if (form.elements.namedItem("fax_number").value.trim()) {
      showStatus("Nie udało się zweryfikować formularza. Odśwież stronę i spróbuj ponownie.", true);
      status.focus();
      return;
    }

    const payload = Object.fromEntries(fields.map(field => [field.name, unused(field) ? "" : field.value.trim()]));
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
        if (inline) form.dispatchEvent(new CustomEvent("formawww:sent", { detail: "accepted" }));
        else window.location.assign(delivery.thankYouPage);
        return;
      } else if (result.mode === "stored") {
        // Safely stored, but the e-mail is not confirmed: say so instead of the thank-you page.
        accepted = stored = true;
        if (inline) { form.dispatchEvent(new CustomEvent("formawww:sent", { detail: "stored" })); return; }
        tellSent();
        showStatus("Twoje zgłoszenie zostało zapisane, ale potwierdzenie wysyłki się opóźnia. System ponowi ją automatycznie, więc nie musisz wysyłać formularza jeszcze raz. W pilnej sprawie zadzwoń lub napisz bezpośrednio.");
        status.focus();
      }
    } catch (error) {
      showStatus(transport ? transport.errorMessage(error) : "Formularz jest chwilowo wyłączony. Zadzwoń lub napisz na adres podany na stronie.", true);
      status.focus();
    } finally {
      inFlight = false;
      form.removeAttribute("aria-busy");
      button.disabled = accepted;
      buttonLabel.textContent = stored ? "Zgłoszenie zapisane" : accepted ? "Wiadomość przyjęta" : idleLabel;
    }
  });

  // People type "twojafirma.pl", so the missing beginning of the address is added for them.
  const site = form.elements.namedItem("website");
  const completeAddress = () => {
    const value = site.value.trim();
    if (/^(?!https?:)[^\s/:@]+\.[^\s/:@]{2,}(?:[/?#]\S*)?$/i.test(value)) site.value = "https://" + value;
  };
  site?.addEventListener("change", completeAddress);
  // A link from a service page may choose the topic: kontakt.html?temat=seo
  const topic = form.elements.namedItem("service");
  if (topic?.dataset?.fromAddress !== undefined) {
    const wanted = new URLSearchParams(window.location.search).get("temat");
    if (services.has(wanted)) topic.value = wanted;
    // These topics start from an existing website, so the field for its address is open at once.
    if (site && ["redesign", "seo", "maintenance"].includes(wanted)) reveal(site);
    // An address typed at the end of a service page comes after #, so no server has seen it. It leaves the address bar at once.
    const typed = /^#formularz=(.{1,6200})$/.exec(window.location.hash);
    if (typed) {
      try { site.value = decodeURIComponent(typed[1]).slice(0, 2048); } catch { /* A damaged address stays empty. */ }
      completeAddress();
      reveal(site);
      window.history.replaceState(window.history.state, "", window.location.pathname + window.location.search + "#formularz");
      document.getElementById("formularz")?.scrollIntoView();
    }
  }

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
