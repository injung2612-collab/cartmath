/* Shared behaviour: mobile nav, footer year, partner links, formatting helpers. */
(function () {
  "use strict";

  var cfg = window.CARTMATH_CONFIG || { affiliates: {} };

  /* ---- mobile nav ---- */
  var toggle = document.querySelector(".nav-toggle");
  var nav = document.getElementById("site-nav");
  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      var open = nav.classList.toggle("open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
    nav.addEventListener("click", function (e) {
      if (e.target.closest("a")) {
        nav.classList.remove("open");
        toggle.setAttribute("aria-expanded", "false");
      }
    });
  }

  /* ---- footer year ---- */
  document.querySelectorAll("[data-year]").forEach(function (el) {
    el.textContent = String(new Date().getFullYear());
  });

  /* ---- affiliate placeholders ---- */
  document.querySelectorAll("[data-affiliate]").forEach(function (a) {
    var key = a.getAttribute("data-affiliate");
    var url = cfg.affiliates && cfg.affiliates[key];
    if (url) {
      a.setAttribute("href", url);
      a.removeAttribute("data-placeholder");
    } else {
      a.setAttribute("href", "#");
      a.setAttribute("data-placeholder", "true");
      a.setAttribute("title", "Partner link — replace in assets/js/config.js");
    }
  });

  /* ---- contact email ---- */
  document.querySelectorAll("[data-email]").forEach(function (el) {
    if (cfg.contactEmail) {
      if (el.tagName === "A") el.setAttribute("href", "mailto:" + cfg.contactEmail);
      el.textContent = cfg.contactEmail;
    }
  });

  /* ---- formatting helpers, used by the calculators ---- */
  window.CM = {
    money: function (n) {
      if (!isFinite(n)) return "—";
      return n.toLocaleString("en-US", { style: "currency", currency: "USD", minimumFractionDigits: 2, maximumFractionDigits: 2 });
    },
    /** Currency for sub-cent unit prices (e.g. $0.2496) */
    money4: function (n) {
      if (!isFinite(n)) return "—";
      return "$" + n.toFixed(4);
    },
    pct: function (n, d) {
      if (!isFinite(n)) return "—";
      return n.toFixed(d === undefined ? 1 : d) + "%";
    },
    num: function (v) {
      if (v === null || v === undefined) return NaN;
      var s = String(v).replace(/[^0-9.\-]/g, "");
      if (!s || s === "." || s === "-") return NaN;
      return parseFloat(s);
    }
  };
})();
