(function () {
  "use strict";
  var cfg = window.RXR_CONFIG || {};

  // Mobile menu toggle
  var toggle = document.querySelector(".nav-toggle");
  var nav = document.getElementById("primary-nav");
  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      var open = nav.classList.toggle("open");
      toggle.setAttribute("aria-expanded", String(open));
    });
  }

  // Stock quote blocks: fill from config once a symbol and live feed are connected.
  document.querySelectorAll("[data-quote]").forEach(function (box) {
    function set(key, value) {
      var el = box.querySelector('[data-f="' + key + '"]');
      if (el && value !== null && value !== undefined) el.textContent = value;
    }
    if (cfg.ticker) set("symbol", cfg.ticker);
    if (cfg.exchange) set("exchange", cfg.exchange);
    if (cfg.quote) {
      Object.keys(cfg.quote).forEach(function (key) { set(key, cfg.quote[key]); });
    }
  });

  // Forms. Nothing is sent until cfg.formEndpoint is set.
  function showStatus(form, text, isError) {
    var s = form.querySelector(".form-status");
    if (!s) return;
    s.textContent = text;
    s.className = "form-status " + (isError ? "err" : "ok");
  }

  document.querySelectorAll("form[data-form]").forEach(function (form) {
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      if (!form.checkValidity()) {
        form.reportValidity();
        return;
      }
      if (!cfg.formEndpoint) {
        showStatus(form, "Staging only: this form is not connected yet, so nothing was sent.", true);
        return;
      }
      var payload = Object.fromEntries(new FormData(form).entries());
      payload.form = form.getAttribute("data-form");
      fetch(cfg.formEndpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      }).then(function (r) {
        if (!r.ok) throw new Error("status " + r.status);
        form.reset();
        showStatus(form, form.getAttribute("data-success") || "Thank you. Your message was received.", false);
      }).catch(function () {
        showStatus(form, "Sorry, your message did not go through. Please try again later.", true);
      });
    });
  });
})();

// News filters
(function () {
  var pills = document.querySelectorAll("[data-filter]");
  pills.forEach(function (p) {
    p.addEventListener("click", function () {
      var f = p.getAttribute("data-filter");
      pills.forEach(function (q) { q.classList.toggle("on", q === p); });
      document.querySelectorAll(".nitem[data-cat]").forEach(function (it) {
        it.hidden = !(f === "all" || it.getAttribute("data-cat") === f);
      });
    });
  });
})();

// Management bios: expand / collapse
window.addEventListener("load", function () {
  document.querySelectorAll(".tm-card").forEach(function (c) {
    var b = c.querySelector(".tm-more"), p = c.querySelector(".tm-bio");
    if (!b || !p) return;
    if (p.scrollHeight <= p.clientHeight + 2) { b.hidden = true; return; }
    b.addEventListener("click", function () {
      var o = c.classList.toggle("open");
      b.setAttribute("aria-expanded", o ? "true" : "false");
      b.querySelector("span").textContent = o ? "Show less" : "Read full bio";
    });
  });
});
