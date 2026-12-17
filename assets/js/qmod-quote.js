/* Ticker badge and company name for the QuoteMedia Detailed Quote,
   read from the quote's own data each time it renders (from QuoteMedia's IMP-3574 code). */
(function () {
  document.querySelectorAll("[data-rx-dq]").forEach(function (tool) {
    var top = document.getElementById(tool.getAttribute("data-rx-dq"));
    if (!top) return;
    function read(sel) { var el = tool.querySelector(sel); return el ? el.textContent.trim() : ""; }
    tool.addEventListener("qmod-after-template-bind", function () {
      var symbol = read('[rv-html^="data.symbolstring"]').replace(/:CA$/i, "");
      var exchange = read(".qmod-quote-element-exShName .qmod-data-point");
      if (!symbol) return;
      top.querySelector(".rx-quote-exchange").textContent = exchange ? exchange + ": " : "";
      top.querySelector(".rx-quote-symbol").textContent = symbol;
      top.querySelector(".rx-quote-name").textContent = read('[rv-html="data.equityinfo.longname"]');
      top.hidden = false;
    });
  });
})();

/* Until RNTX trades, QuoteMedia answers "Invalid Symbol". Show the site's own
   message in place of that error; the module takes over by itself once data exists. */
(function () {
  document.querySelectorAll(".qtool[data-rx-fallback]").forEach(function (tool) {
    var box = document.createElement("div");
    tool.parentNode.insertBefore(box, tool);
    box.appendChild(tool);
    var note = document.createElement("p");
    note.className = tool.getAttribute("data-rx-fallback-class") || "ir-empty";
    note.innerHTML = tool.getAttribute("data-rx-fallback");
    note.hidden = true;
    box.parentNode.insertBefore(note, box.nextSibling);
    var n = 0;
    var timer = setInterval(function () {
      var txt = (box.textContent || "").trim();
      var bad = /invalid symbol/i.test(txt) ||
        (n > 16 && !box.querySelector(".highcharts-container, table, .qmod-newsitem") && txt.length < 40);
      box.hidden = bad; note.hidden = !bad;
      if (++n > 120) clearInterval(timer);
    }, 500);
  });
})();
