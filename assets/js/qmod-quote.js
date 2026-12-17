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
