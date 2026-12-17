/* Stackable discount + US sales tax calculator. */
(function () {
  "use strict";

  var CM = window.CM;
  var priceEl = document.getElementById("price");
  if (!priceEl) return;

  var saleTypeEl = document.getElementById("saleType");
  var saleValEl = document.getElementById("saleVal");
  var couponList = document.getElementById("coupons");
  var addCouponBtn = document.getElementById("addCoupon");
  var stateEl = document.getElementById("state");
  var customRateEl = document.getElementById("customRate");
  var localRateEl = document.getElementById("localRate");
  var shipEl = document.getElementById("ship");
  var shipTaxedEl = document.getElementById("shipTaxed");
  var stackBasisEl = document.getElementById("stackBasis");

  var outTotal = document.getElementById("outTotal");
  var outSaved = document.getElementById("outSaved");
  var breakdown = document.getElementById("breakdown");
  var outEff = document.getElementById("outEff");
  var outNote = document.getElementById("outNote");

  /* Statutory state-level sales tax (%). Local districts add on top — use the
     "Local add-on" field for the county/city portion. */
  var STATES = [
    ["AL", "Alabama", 4.0], ["AK", "Alaska", 0], ["AZ", "Arizona", 5.6], ["AR", "Arkansas", 6.5],
    ["CA", "California", 7.25], ["CO", "Colorado", 2.9], ["CT", "Connecticut", 6.35], ["DE", "Delaware", 0],
    ["DC", "District of Columbia", 6.0], ["FL", "Florida", 6.0], ["GA", "Georgia", 4.0], ["HI", "Hawaii", 4.0],
    ["ID", "Idaho", 6.0], ["IL", "Illinois", 6.25], ["IN", "Indiana", 7.0], ["IA", "Iowa", 6.0],
    ["KS", "Kansas", 6.5], ["KY", "Kentucky", 6.0], ["LA", "Louisiana", 4.45], ["ME", "Maine", 5.5],
    ["MD", "Maryland", 6.0], ["MA", "Massachusetts", 6.25], ["MI", "Michigan", 6.0], ["MN", "Minnesota", 6.875],
    ["MS", "Mississippi", 7.0], ["MO", "Missouri", 4.225], ["MT", "Montana", 0], ["NE", "Nebraska", 5.5],
    ["NV", "Nevada", 6.85], ["NH", "New Hampshire", 0], ["NJ", "New Jersey", 6.625], ["NM", "New Mexico", 4.875],
    ["NY", "New York", 4.0], ["NC", "North Carolina", 4.75], ["ND", "North Dakota", 5.0], ["OH", "Ohio", 5.75],
    ["OK", "Oklahoma", 4.5], ["OR", "Oregon", 0], ["PA", "Pennsylvania", 6.0], ["RI", "Rhode Island", 7.0],
    ["SC", "South Carolina", 6.0], ["SD", "South Dakota", 4.2], ["TN", "Tennessee", 7.0], ["TX", "Texas", 6.25],
    ["UT", "Utah", 4.85], ["VT", "Vermont", 6.0], ["VA", "Virginia", 4.3], ["WA", "Washington", 6.5],
    ["WV", "West Virginia", 6.0], ["WI", "Wisconsin", 5.0], ["WY", "Wyoming", 4.0]
  ];

  /* ---- build state dropdown ---- */
  (function buildStates() {
    var frag = document.createDocumentFragment();
    var opt0 = document.createElement("option");
    opt0.value = "none";
    opt0.textContent = "No US sales tax (or outside the US)";
    frag.appendChild(opt0);
    STATES.forEach(function (s) {
      var o = document.createElement("option");
      o.value = s[0];
      o.textContent = s[1] + " (" + s[2].toFixed(s[2] % 1 === 0 ? 0 : 3).replace(/0+$/, "").replace(/\.$/, "") + "%)";
      o.setAttribute("data-rate", String(s[2]));
      frag.appendChild(o);
    });
    var cust = document.createElement("option");
    cust.value = "custom";
    cust.textContent = "Custom rate…";
    frag.appendChild(cust);
    stateEl.innerHTML = "";
    stateEl.appendChild(frag);
    stateEl.value = "CA";
  })();

  function stateRate() {
    if (stateEl.value === "custom") return CM.num(customRateEl.value) || 0;
    if (stateEl.value === "none") return 0;
    var opt = stateEl.querySelector('option[value="' + stateEl.value + '"]');
    return opt ? parseFloat(opt.getAttribute("data-rate")) || 0 : 0;
  }

  /* ---- coupon rows ---- */
  function addCouponRow(pct, kind) {
    var row = document.createElement("div");
    row.className = "coupon-row";
    row.innerHTML =
      '<input type="text" inputmode="decimal" class="c-val" aria-label="Coupon discount" value="' +
      (pct === undefined ? "" : pct) + '" placeholder="0">' +
      '<select class="c-type" aria-label="Coupon discount type">' +
      '<option value="pct">% off</option><option value="amt">$ off</option></select>' +
      '<button type="button" class="btn-quiet c-del" aria-label="Remove coupon">Remove</button>';
    row.querySelector(".c-type").value = kind || "pct";
    row.querySelector(".c-del").addEventListener("click", function () {
      row.remove();
      calculate();
    });
    row.querySelectorAll("input,select").forEach(function (el) {
      el.addEventListener("input", calculate);
      el.addEventListener("change", calculate);
    });
    couponList.appendChild(row);
    return row;
  }

  addCouponBtn.addEventListener("click", function () {
    var row = addCouponRow("", "pct");
    row.querySelector(".c-val").focus();
    calculate();
  });

  function readCoupons() {
    return Array.prototype.map.call(couponList.querySelectorAll(".coupon-row"), function (row) {
      return {
        val: CM.num(row.querySelector(".c-val").value),
        kind: row.querySelector(".c-type").value
      };
    }).filter(function (c) { return isFinite(c.val) && c.val > 0; });
  }

  /* ---- the calculation ---- */
  function calculate() {
    var P = CM.num(priceEl.value);
    if (!isFinite(P) || P < 0) {
      outTotal.textContent = "—";
      outSaved.textContent = "Enter a price to see the total.";
      outSaved.className = "savings-badge warn";
      breakdown.innerHTML = "";
      if (outEff) outEff.textContent = "—";
      if (outNote) outNote.textContent = "";
      return;
    }

    var saleVal = CM.num(saleValEl.value);
    if (!isFinite(saleVal) || saleVal < 0) saleVal = 0;

    var saleOff = saleTypeEl.value === "pct"
      ? P * Math.min(saleVal, 100) / 100
      : Math.min(saleVal, P);
    var afterSale = Math.max(0, P - saleOff);

    var coupons = readCoupons();
    var originalBasis = stackBasisEl.value === "original";
    var running = afterSale;
    var couponLines = [];
    var couponTotal = 0;

    coupons.forEach(function (c, i) {
      var base = originalBasis ? P : running;
      var off = c.kind === "pct" ? base * Math.min(c.val, 100) / 100 : c.val;
      off = Math.min(off, running);
      running = Math.max(0, running - off);
      couponTotal += off;
      couponLines.push({ index: i + 1, off: off, kind: c.kind, val: c.val });
    });

    var subtotal = running;

    var ship = CM.num(shipEl.value);
    if (!isFinite(ship) || ship < 0) ship = 0;

    var rate = stateRate() + (CM.num(localRateEl.value) || 0);
    var taxable = subtotal + (shipTaxedEl.checked ? ship : 0);
    var tax = taxable * rate / 100;
    var total = subtotal + ship + tax;

    var merchSaved = P - subtotal;
    var effPct = P > 0 ? (merchSaved / P) * 100 : 0;

    outTotal.textContent = CM.money(total);
    outSaved.className = "savings-badge";
    outSaved.textContent = "You save " + CM.money(merchSaved);

    var html = "";
    function line(label, value, cls) {
      html += '<dt class="' + (cls || "") + '">' + label + '</dt><dd class="' + (cls || "") + '">' + value + '</dd>';
    }

    line("Original price", CM.money(P));
    line("Sale discount" + (saleTypeEl.value === "pct" ? " (" + Math.min(saleVal, 100) + "%)" : ""), saleOff > 0 ? "−" + CM.money(saleOff) : "$0.00", "neg");
    couponLines.forEach(function (c) {
      var lbl = "Coupon " + c.index + " (" + (c.kind === "pct" ? Math.min(c.val, 100) + "%" : CM.money(c.val)) + ")";
      line(lbl, "−" + CM.money(c.off), "neg");
    });
    if (coupons.length > 1) {
      line("<strong>Total coupon savings</strong>", "−" + CM.money(couponTotal), "neg");
    }
    html += '<div class="divider"></div>';
    line("<strong>Discounted subtotal</strong>", CM.money(subtotal));
    if (ship > 0) line("Shipping", "+" + CM.money(ship));
    if (rate > 0) {
      line("Sales tax (" + (rate % 1 === 0 ? rate.toFixed(0) : rate.toFixed(3).replace(/0+$/, "").replace(/\.$/, "")) + "% on " + CM.money(taxable) + ")", "+" + CM.money(tax));
    } else {
      line("Sales tax", "$0.00", "muted");
    }
    html += '<div class="divider"></div>';
    line("<strong>Total you pay</strong>", "<span class=\"total\">" + CM.money(total) + "</span>");

    breakdown.innerHTML = html;

    if (outEff) outEff.textContent = CM.pct(effPct, 1);

    if (outNote) {
      if (coupons.length >= 2) {
        outNote.textContent = "Stacked coupons are applied one after another, so two 20% coupons take 36% off — not 40%.";
      } else if (rate > 0) {
        outNote.textContent = "Sales tax is charged on the price after discounts" + (shipTaxedEl.checked ? " and shipping" : "") + ".";
      } else {
        outNote.textContent = "";
      }
    }
  }

  [priceEl, saleValEl, customRateEl, localRateEl, shipEl].forEach(function (el) {
    el.addEventListener("input", calculate);
  });
  [saleTypeEl, stateEl, stackBasisEl, shipTaxedEl].forEach(function (el) {
    el.addEventListener("change", function () {
      syncCustomRate();
      calculate();
    });
  });

  function syncCustomRate() {
    var isCustom = stateEl.value === "custom";
    customRateEl.disabled = !isCustom;
    customRateEl.closest(".field").classList.toggle("hidden", !isCustom);
  }

  /* default coupon so the widget shows something useful on load */
  addCouponRow("10", "pct");
  syncCustomRate();
  calculate();
})();
