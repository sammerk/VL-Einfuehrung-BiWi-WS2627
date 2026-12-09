// Glossar-Popups für Reveal.js-Folien
// Zeigt die Definition in einer schwebenden Sprechblase, die direkt im
// Folien-Container (.reveal .slides) liegt. Dadurch wird sie nicht von
// scrollbaren Folien (overflow) abgeschnitten und kann so positioniert
// werden, dass sie immer vollständig innerhalb der Folie bleibt.
// Außerhalb von Reveal.js (normale HTML-Seiten) greift weiterhin das CSS.
(function () {
  "use strict";

  var MARGIN = 12;     // Mindestabstand zum Folienrand (Folienkoordinaten)
  var GAP = 10;        // Abstand zwischen Begriff und Blase
  var MAX_WIDTH = 480; // maximale Breite der Blase

  var tip = null;
  var current = null;

  function slidesEl() {
    return document.querySelector(".reveal .slides");
  }

  function isReveal() {
    return !!(window.Reveal && slidesEl());
  }

  function ensureTip() {
    if (tip && tip.isConnected) return tip;
    tip = document.createElement("div");
    tip.className = "glossary-tip";
    tip.setAttribute("role", "tooltip");
    tip.id = "glossary-tip";
    slidesEl().appendChild(tip);
    return tip;
  }

  function slideSize(container, scale) {
    if (window.Reveal && typeof Reveal.getComputedSlideSize === "function") {
      return Reveal.getComputedSlideSize();
    }
    var r = container.getBoundingClientRect();
    return { width: r.width / scale, height: r.height / scale };
  }

  function show(btn) {
    var def = btn.querySelector(".def");
    if (!def) return;
    var container = slidesEl();
    var t = ensureTip();
    current = btn;
    btn.setAttribute("aria-expanded", "true");
    btn.setAttribute("aria-describedby", "glossary-tip");

    // Skalierung der Folie ermitteln (Reveal skaliert per transform/zoom)
    var cRect = container.getBoundingClientRect();
    var baseWidth = container.offsetWidth || 1;
    var scale = cRect.width / baseWidth || 1;
    var size = slideSize(container, scale);

    // Position des Begriffs in Folienkoordinaten
    var b = btn.getBoundingClientRect();
    var bx = (b.left - cRect.left) / scale;
    var by = (b.top - cRect.top) / scale;
    var bw = b.width / scale;
    var bh = b.height / scale;

    // Inhalt und Schriftgröße (wie bisher 0.8em relativ zum Begriff)
    t.innerHTML = def.innerHTML;
    var fs = parseFloat(window.getComputedStyle(btn).fontSize) || 20;
    t.style.fontSize = (fs * 0.8) + "px";
    t.style.maxWidth = Math.min(MAX_WIDTH, size.width - 2 * MARGIN) + "px";
    t.style.maxHeight = (size.height - 2 * MARGIN) + "px";
    t.style.left = "0px";
    t.style.top = "0px";
    t.classList.remove("below");
    t.style.visibility = "hidden";
    t.style.display = "block";

    var tw = t.offsetWidth;
    var th = t.offsetHeight;

    // horizontal zentriert über dem Begriff, aber innerhalb der Folie
    var left = bx + bw / 2 - tw / 2;
    left = Math.max(MARGIN, Math.min(left, size.width - MARGIN - tw));

    // bevorzugt oberhalb; wenn kein Platz, unterhalb; sonst so weit wie möglich
    var spaceAbove = by - GAP - MARGIN;
    var spaceBelow = size.height - (by + bh) - GAP - MARGIN;
    var top;
    var below = false;
    if (th <= spaceAbove) {
      top = by - GAP - th;
    } else if (th <= spaceBelow) {
      top = by + bh + GAP;
      below = true;
    } else {
      below = spaceBelow > spaceAbove;
      top = below ? by + bh + GAP : by - GAP - th;
      top = Math.max(MARGIN, Math.min(top, size.height - MARGIN - th));
    }

    // Pfeil zeigt auf die Mitte des Begriffs
    var arrowX = Math.max(12, Math.min(bx + bw / 2 - left, tw - 12));
    t.style.setProperty("--glossary-arrow-x", arrowX + "px");
    t.classList.toggle("below", below);
    t.style.left = left + "px";
    t.style.top = top + "px";
    t.style.visibility = "visible";
  }

  function hide() {
    if (tip) tip.style.display = "none";
    if (current) {
      current.setAttribute("aria-expanded", "false");
      current.removeAttribute("aria-describedby");
    }
    current = null;
  }

  function init() {
    if (!isReveal()) return; // CSS-Verhalten auf normalen Seiten beibehalten
    document.documentElement.classList.add("glossary-js");

    // Klick auf einen Begriff blendet die Definition ein/aus
    document.addEventListener("click", function (e) {
      var btn = e.target.closest && e.target.closest("button.glossary");
      if (btn && btn.querySelector(".def")) {
        e.preventDefault();
        e.stopPropagation();
        if (current === btn) hide(); else show(btn);
        return;
      }
      if (tip && tip.contains(e.target)) return;
      hide();
    }, true);

    // Tastatur: Esc schließt, Enter/Leertaste funktionieren über click
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && current) { hide(); e.stopPropagation(); }
    }, true);

    // Bei Folienwechsel, Scrollen, Größenänderung schließen
    if (typeof Reveal.on === "function") {
      Reveal.on("slidechanged", hide);
      Reveal.on("fragmentshown", function () { if (current) show(current); });
      Reveal.on("resize", hide);
      Reveal.on("overviewshown", hide);
    }
    document.addEventListener("scroll", function () { if (current) show(current); }, true);
    window.addEventListener("resize", hide);
  }

  function boot() {
    if (!window.Reveal || typeof Reveal.on !== "function") return;
    if (typeof Reveal.isReady === "function" && Reveal.isReady()) init();
    else Reveal.on("ready", init);
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", boot);
  } else {
    boot();
  }
})();
