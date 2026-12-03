/*
  Hand hilft Pfote – kleines Skript ohne externe Abhängigkeiten.
  - Mobiles Menü auf- und zuklappen
  - Filter für die Wunschzettel (alle / noch offen / erfüllt)
  - Großansicht für Galeriebilder
  Es werden keine Cookies, kein Browser-Speicher und keine Netzwerkanfragen an Dritte verwendet.
  Ohne JavaScript funktioniert die Seite weiterhin: Das Menü ist dann immer sichtbar,
  und Galeriebilder öffnen sich direkt als Datei.
*/
(function () {
  "use strict";
  document.documentElement.classList.add("js");

  /* ---------- Mobiles Menü ---------- */
  var toggle = document.querySelector(".nav-toggle");
  var nav = document.getElementById("hauptmenue");
  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      var offen = nav.classList.toggle("offen");
      toggle.setAttribute("aria-expanded", offen ? "true" : "false");
    });
  }

  /* ---------- Wunschzettel-Filter ---------- */
  var filter = document.querySelector(".wunschfilter");
  if (filter) {
    var knoepfe = Array.prototype.slice.call(filter.querySelectorAll("button"));
    var eintraege = Array.prototype.slice.call(document.querySelectorAll(".galerie li[data-erfuellt]"));
    var leer = document.querySelector(".wunschfilter-leer");
    filter.hidden = false;
    filter.addEventListener("click", function (e) {
      var knopf = e.target.closest ? e.target.closest("button[data-filter]") : null;
      if (!knopf) return;
      var wahl = knopf.getAttribute("data-filter");
      var treffer = 0;
      knoepfe.forEach(function (k) { k.setAttribute("aria-pressed", k === knopf ? "true" : "false"); });
      eintraege.forEach(function (li) {
        li.hidden = wahl !== "alle" && li.getAttribute("data-erfuellt") !== wahl;
        if (!li.hidden) treffer++;
      });
      if (leer) leer.hidden = treffer > 0;
    });
  }

  /* ---------- Galerie-Großansicht ---------- */
  var links = Array.prototype.slice.call(document.querySelectorAll(".galerie a, .chronik a.grossbild"));
  if (!links.length || typeof HTMLDialogElement === "undefined") return;

  var dialog = document.createElement("dialog");
  dialog.className = "lightbox";
  dialog.setAttribute("aria-label", "Bild in Großansicht");
  dialog.innerHTML =
    '<button type="button" class="lightbox-x" data-aktion="schliessen" aria-label="Schließen">&#215;</button>' +
    '<img alt="">' +
    '<div class="lightbox-leiste">' +
    '<button type="button" data-aktion="zurueck">&#8592; Zurück</button>' +
    '<button type="button" data-aktion="schliessen">Schließen</button>' +
    '<button type="button" data-aktion="weiter">Weiter &#8594;</button>' +
    "</div>";
  document.body.appendChild(dialog);
  var bild = dialog.querySelector("img");
  var aktuell = 0;

  // Blättern nur durch die Bilder, die der Filter gerade zeigt
  function sichtbar() {
    return links.filter(function (a) { return !(a.parentNode && a.parentNode.hidden); });
  }

  function zeige(i) {
    var liste = sichtbar();
    if (!liste.length) return;
    aktuell = (i + liste.length) % liste.length;
    var a = liste[aktuell];
    var vorschau = a.querySelector("img");
    bild.src = a.getAttribute("href");
    bild.alt = vorschau ? vorschau.alt : "";
  }

  links.forEach(function (a) {
    a.addEventListener("click", function (e) {
      e.preventDefault();
      zeige(sichtbar().indexOf(a));
      dialog.showModal();
    });
  });

  dialog.addEventListener("click", function (e) {
    var aktion = e.target.getAttribute && e.target.getAttribute("data-aktion");
    if (aktion === "weiter") zeige(aktuell + 1);
    else if (aktion === "zurueck") zeige(aktuell - 1);
    else if (aktion === "schliessen" || e.target === dialog) dialog.close();
  });

  dialog.addEventListener("keydown", function (e) {
    if (e.key === "ArrowRight") zeige(aktuell + 1);
    if (e.key === "ArrowLeft") zeige(aktuell - 1);
  });

  dialog.addEventListener("close", function () {
    var liste = sichtbar();
    if (liste[aktuell]) liste[aktuell].focus();
  });
})();
