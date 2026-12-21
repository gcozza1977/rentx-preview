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
    // Phone: tap a section with a submenu to open or close it
    nav.querySelectorAll(".has-sub > a").forEach(function (a) {
      a.addEventListener("click", function (e) {
        if (!window.matchMedia("(max-width:1040px)").matches) return;
        e.preventDefault();
        var li = a.parentNode, o = li.classList.toggle("sub-open");
        a.setAttribute("aria-expanded", String(o));
      });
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
        // No form service yet: open the visitor's email program with the message
        // addressed to Investor Relations, ready to send (Dec 21, 2026).
        var kind = form.getAttribute("data-form");
        var lines = [];
        Array.prototype.forEach.call(form.elements, function (el) {
          if (!el.name || el.type === "submit" || el.type === "hidden" || el.closest("[aria-hidden='true']")) return;
          if ((el.type === "checkbox" || el.type === "radio") && !el.checked) return;
          var v = (el.type === "checkbox") ? "Yes" : String(el.value || "").trim();
          if (!v) return;
          var lab = el.closest("label"), span = lab && (lab.querySelector(".sr-only") || lab.querySelector("span"));
          var t = el.type === "radio" ? "Topic" : el.type === "checkbox" ? "Consent to email alerts" : (span ? span.textContent : el.name);
          t = String(t).replace(/Optional/g, "").replace(/\(optional\)/gi, "").replace(/\s+/g, " ").trim().slice(0, 120);
          lines.push((el.type === "textarea" || el.tagName === "TEXTAREA") ? "\n" + v : t + ": " + v);
        });
        var subject = kind === "alerts" ? "Email alert sign-up" : "Website inquiry";
        var href = "mailto:" + (cfg.irEmail || "IR@rentxresidential.com") +
          "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(lines.join("\n").slice(0, 1800));
        window.location.href = href;
        showStatus(form, "Your email program should open with your message ready to send. If it doesn't, please write to IR@rentxresidential.com.", false);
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

// News: category + year filters together
(function () {
  var list = document.querySelector(".nlist");
  if (!list) return;
  var yearSel = document.querySelector("[data-year-filter]");
  var empty = document.querySelector(".nw-empty");
  function apply() {
    var on = document.querySelector("[data-filter].on");
    var cat = on ? on.getAttribute("data-filter") : "all";
    var yr = yearSel ? yearSel.value : null;
    var shown = 0;
    list.querySelectorAll(".nitem").forEach(function (it) {
      var ok = (cat === "all" || it.getAttribute("data-cat") === cat) && (!yr || it.getAttribute("data-year") === yr);
      it.hidden = !ok; if (ok) shown++;
    });
    if (empty) empty.hidden = shown > 0;
  }
  document.querySelectorAll("[data-filter]").forEach(function (p) { p.addEventListener("click", function () { setTimeout(apply, 0); }); });
  if (yearSel) yearSel.addEventListener("change", apply);
})();

// Portfolio gallery lightbox
(function () {
  var box = document.querySelector(".lightbox");
  if (!box || typeof box.showModal !== "function") return;
  var img = box.querySelector("img");
  document.querySelectorAll(".g-item").forEach(function (b) {
    b.addEventListener("click", function () {
      img.src = b.getAttribute("data-full");
      img.alt = b.querySelector("img").alt;
      box.showModal();
    });
  });
  box.querySelector(".lb-close").addEventListener("click", function () { box.close(); });
  box.addEventListener("click", function (e) { if (e.target === box) box.close(); });
})();

// Contact: route cards and ?topic= pick the form topic
(function () {
  var form = document.querySelector(".ct-form");
  if (!form) return;
  function pick(key) {
    var r = form.querySelector('input[data-topic="' + key + '"]');
    if (r) r.checked = true;
  }
  var t = new URLSearchParams(location.search).get("topic");
  if (t) pick(t);
  document.querySelectorAll(".route-go[data-topic]").forEach(function (a) {
    a.addEventListener("click", function () { pick(a.getAttribute("data-topic")); });
  });
})();
