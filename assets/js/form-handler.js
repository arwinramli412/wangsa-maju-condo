(function () {
  "use strict";

  const config = window.WANGSA_SITE_CONFIG || {};
  const endpoint = String(config.formEndpoint || "").trim();
  const method = String(config.formMethod || "POST").toUpperCase();

  function setStatus(form, message, state) {
    const status = form.querySelector("[data-form-status]");
    if (!status) return;
    status.textContent = message;
    status.dataset.state = state;
  }

  async function submitForm(form) {
    if (!form.reportValidity()) return;

    if (!endpoint) {
      setStatus(
        form,
        "Online registration is not connected yet. Please contact the project administrator.",
        "error"
      );
      return;
    }

    const button = form.querySelector('button[type="submit"]');
    const originalLabel = button ? button.textContent : "Submit";
    const payload = new FormData(form);
    payload.set("page_url", window.location.href);
    if (typeof code === "string" && code) payload.set("source_code", code);

    if (button) {
      button.disabled = true;
      button.textContent = "Sending...";
    }
    setStatus(form, "Sending your registration...", "pending");

    try {
      const response = await fetch(endpoint, {
        method,
        headers: { Accept: "application/json" },
        body: payload
      });

      if (!response.ok) throw new Error(`Submission failed with status ${response.status}`);

      form.reset();
      setStatus(
        form,
        "Thank you. Your registration has been received.",
        "success"
      );
    } catch (error) {
      console.error("Registration submission failed", error);
      setStatus(
        form,
        "We could not send your registration. Please try again in a moment.",
        "error"
      );
    } finally {
      if (button) {
        button.disabled = false;
        button.textContent = originalLabel;
      }
    }
  }

  document.addEventListener("DOMContentLoaded", function () {
    document
      .querySelectorAll("#registration-form, #registration-form-popup")
      .forEach(function (form) {
        form.addEventListener("submit", function (event) {
          event.preventDefault();
          submitForm(form);
        });
      });
  });
})();
