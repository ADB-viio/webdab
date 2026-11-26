/* Nacht van Zonnepit — script */
(function () {
  "use strict";

  /* ===== Instellingen voor de teller (hier pas je het bedrag aan) ===== */
  var TELLER_BEDRAG = 3234;                 // bedrag in euro
  var TELLER_BIJGEWERKT = "2026-10-29T12:00"; // wanneer het bedrag voor het laatst is aangepast

  /* ===== Mobiel menu ===== */
  var knop = document.querySelector(".nav-toggle");
  var menu = document.getElementById("hoofdmenu");
  if (knop && menu) {
    knop.addEventListener("click", function () {
      var open = menu.classList.toggle("open");
      knop.setAttribute("aria-expanded", String(open));
      knop.setAttribute("aria-label", open ? "Menu sluiten" : "Menu openen");
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && menu.classList.contains("open")) {
        menu.classList.remove("open");
        knop.setAttribute("aria-expanded", "false");
        knop.focus();
      }
    });
  }

  /* ===== Donatieteller ===== */
  var bedragEl = document.getElementById("teller-bedrag");
  var datumEl = document.getElementById("teller-bijgewerkt");
  if (bedragEl) {
    var kleinGeenAnimatie = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var toon = function (n) { bedragEl.textContent = "€ " + Math.round(n); };
    if (kleinGeenAnimatie) {
      toon(TELLER_BEDRAG);
    } else {
      var start = null, duur = 1400;
      var stap = function (t) {
        if (start === null) start = t;
        var p = Math.min((t - start) / duur, 1);
        toon(TELLER_BEDRAG * (1 - Math.pow(1 - p, 3)));
        if (p < 1) requestAnimationFrame(stap);
      };
      requestAnimationFrame(stap);
    }
  }
  if (datumEl) {
    var d = new Date(TELLER_BIJGEWERKT);
    if (!isNaN(d)) {
      datumEl.textContent = "Bijgewerkt op " +
        d.toLocaleDateString("nl-BE", { day: "numeric", month: "long", year: "numeric" }) +
        " om " + d.toLocaleTimeString("nl-BE", { hour: "2-digit", minute: "2-digit" }) + " uur.";
    }
  }

  /* ===== Inschrijfformulier ===== */
  var form = document.getElementById("inschrijfformulier");
  if (form) {
    var melding = document.getElementById("formulier-melding");
    var emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

    function zetFout(input, tekst) {
      var veld = input.closest(".veld");
      var p = veld.querySelector(".fout");
      if (tekst) {
        veld.classList.add("heeft-fout");
        input.setAttribute("aria-invalid", "true");
        p.textContent = tekst;
        p.hidden = false;
      } else {
        veld.classList.remove("heeft-fout");
        input.removeAttribute("aria-invalid");
        p.hidden = true;
      }
    }

    function controleer(input) {
      var waarde = input.value.trim();
      if (input.required && !waarde) { zetFout(input, "Dit veld is verplicht."); return false; }
      if (input.type === "email" && !emailRegex.test(waarde)) { zetFout(input, "Vul een geldig e-mailadres in."); return false; }
      if (input.type === "number" && (Number(waarde) < 1 || !Number.isInteger(Number(waarde)))) {
        zetFout(input, "Vul een aantal in van minstens 1."); return false;
      }
      zetFout(input, ""); return true;
    }

    form.querySelectorAll("input").forEach(function (i) {
      i.addEventListener("blur", function () { controleer(i); });
      i.addEventListener("input", function () { if (i.closest(".veld").classList.contains("heeft-fout")) controleer(i); });
    });

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      melding.hidden = true;
      var inputs = Array.prototype.slice.call(form.querySelectorAll("input"));
      var eerstFout = null;
      inputs.forEach(function (i) { if (!controleer(i) && !eerstFout) eerstFout = i; });
      if (eerstFout) { eerstFout.focus(); return; }

      var data = {
        ploegnaam: form.ploegnaam.value.trim(),
        contact: form.contact.value.trim(),
        email: form.email.value.trim(),
        aantal: Number(form.aantal.value)
      };

      /* TODO: vervang dit door een echte aanvraag naar je server / database, bv.
         fetch("/api/inschrijving", { method: "POST", headers: {"Content-Type":"application/json"}, body: JSON.stringify(data) }) */
      verstuur(data).then(function () {
        melding.className = "melding gelukt";
        melding.textContent = "Bedankt, jullie inschrijving is ontvangen. We sturen een bevestiging naar " + data.email + ".";
        melding.hidden = false;
        form.reset();
      }).catch(function () {
        melding.className = "melding mislukt";
        melding.textContent = "Er ging iets mis bij het versturen. Probeer het opnieuw. Lukt het nog niet, mail ons dan op info@nachtvanzonnepit.be.";
        melding.hidden = false;
      });
    });

    function verstuur(data) {           // simulatie, zodat je de meldingen kan testen
      return new Promise(function (resolve) { setTimeout(resolve, 400); });
    }
  }
})();
