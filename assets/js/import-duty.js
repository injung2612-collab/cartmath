/* US import duty + dimensional (billable) shipping weight estimator. */
(function () {
  "use strict";

  var CM = window.CM;
  var itemEl = document.getElementById("itemPrice");
  if (!itemEl) return;

  var shipEl = document.getElementById("shipCost");
  var dutyRateEl = document.getElementById("dutyRate");
  var extraRateEl = document.getElementById("extraRate");
  var mpfEl = document.getElementById("includeMpf");
  var lenEl = document.getElementById("len");
  var widEl = document.getElementById("wid");
  var hgtEl = document.getElementById("hgt");
  var wtEl = document.getElementById("actualWeight");
  var carrierEl = document.getElementById("carrier");

  var outLanded = document.getElementById("outLanded");
  var outDutyBadge = document.getElementById("outDutyBadge");
  var outDutyNote = document.getElementById("outDutyNote");
  var dutyBreakdown = document.getElementById("dutyBreakdown");
  var dutyNote = document.getElementById("dutyNote");

  var outWeight = document.getElementById("outWeight");
  var weightBreakdown = document.getElementById("weightBreakdown");
  var weightNote = document.getElementById("weightNote");

  /* CBP customs user fees, fiscal year 2026 (effective 1 Oct 2025). */
  var MPF_RATE = 0.003464;
  var MPF_MIN = 33.58;
  var MPF_MAX = 651.50;

  /* USPS applies dimensional weight only above one cubic foot. */
  var USPS_THRESHOLD = 1728;

  function num(el) {
    var v = CM.num(el.value);
    return isFinite(v) ? v : null;
  }

  function calcDuty() {
    var item = num(itemEl);
    if (item === null || item < 0) {
      outLanded.textContent = "—";
      outDutyBadge.className = "savings-badge warn";
      outDutyBadge.textContent = "Enter an item price";
      outDutyNote.textContent = "";
      dutyBreakdown.innerHTML = "";
      dutyNote.textContent = "";
      return;
    }

    var ship = num(shipEl);
    if (ship === null || ship < 0) ship = 0;
    var rate = num(dutyRateEl);
    if (rate === null || rate < 0) rate = 0;
    var extra = num(extraRateEl);
    if (extra === null || extra < 0) extra = 0;

    var duty = item * rate / 100;
    var extraAmt = item * extra / 100;
    var mpf = mpfEl.checked ? Math.min(MPF_MAX, Math.max(MPF_MIN, item * MPF_RATE)) : 0;
    var landed = item + ship + duty + extraAmt + mpf;
    var tariffPct = item > 0 ? ((duty + extraAmt) / item) * 100 : 0;

    outLanded.textContent = CM.money(landed);
    outDutyBadge.className = "savings-badge" + (tariffPct === 0 ? " warn" : "");
    outDutyBadge.textContent = tariffPct === 0 ? "No duty entered" : "Duty & tariff " + CM.pct(tariffPct, 1) + " of item price";
    outDutyNote.textContent = "Item + shipping + duty" + (mpf > 0 ? " + MPF" : "");

    var html = "";
    function line(label, value, cls) {
      html += '<dt class="' + (cls || "") + '">' + label + '</dt><dd class="' + (cls || "") + '">' + value + '</dd>';
    }

    line("Item price (customs value)", CM.money(item));
    line("Shipping &amp; insurance", "+" + CM.money(ship));
    line("Duty (" + trim(rate) + "% × " + CM.money(item) + ")", "+" + CM.money(duty), duty > 0 ? "" : "muted");
    if (extra > 0) {
      line("Extra tariff (" + trim(extra) + "% × " + CM.money(item) + ")", "+" + CM.money(extraAmt));
    } else {
      line("Extra tariff", "$0.00", "muted");
    }
    if (mpf > 0) {
      line("Merchandise processing fee", "+" + CM.money(mpf));
    }
    html += '<div class="divider"></div>';
    line("<strong>Estimated landed cost</strong>", "<span class=\"total\">" + CM.money(landed) + "</span>");

    dutyBreakdown.innerHTML = html;

    if (item > 0) {
      dutyNote.textContent = "Landed cost is " + (landed / item).toFixed(2).replace(/\.00$/, "") + "× the item price. Excludes carrier brokerage, the harbor maintenance fee on ocean freight and any state use tax.";
    } else {
      dutyNote.textContent = "";
    }
  }

  function trim(n) {
    return n % 1 === 0 ? n.toFixed(0) : n.toFixed(2).replace(/0+$/, "").replace(/\.$/, "");
  }

  function calcWeight() {
    var L = num(lenEl), W = num(widEl), H = num(hgtEl), wt = num(wtEl);

    if (L === null || W === null || H === null || wt === null || L <= 0 || W <= 0 || H <= 0 || wt <= 0) {
      outWeight.textContent = "—";
      weightBreakdown.innerHTML = "";
      weightNote.textContent = "Enter the box dimensions and actual weight to see the billable weight.";
      return;
    }

    var rl = Math.ceil(L), rw = Math.ceil(W), rh = Math.ceil(H);
    var vol = rl * rw * rh;
    var mode = carrierEl.value;
    var divisor = mode === "166" ? 166 : 139;
    var dimRaw = vol / divisor;
    var dimWt = Math.ceil(dimRaw);
    var actual = Math.ceil(wt);
    var uspsExempt = mode === "usps" && vol <= USPS_THRESHOLD;
    var billable = uspsExempt ? actual : Math.max(actual, dimWt);

    outWeight.textContent = billable + " lb";

    var html = "";
    function line(label, value, cls) {
      html += '<dt class="' + (cls || "") + '">' + label + '</dt><dd class="' + (cls || "") + '">' + value + '</dd>';
    }

    line("Rounded box (each side up)", rl + " × " + rw + " × " + rh + " in");
    line("Volume", vol.toLocaleString("en-US") + " in³");
    if (uspsExempt) {
      line("Dimensional weight (" + vol.toLocaleString("en-US") + " ÷ " + divisor + ")", "not applied", "muted");
    } else {
      line("Dimensional weight (" + vol.toLocaleString("en-US") + " ÷ " + divisor + ")", dimRaw.toFixed(2) + " → " + dimWt + " lb");
    }
    line("Actual weight", trim(wt) + " lb" + (actual !== wt ? " → " + actual + " lb" : ""));
    html += '<div class="divider"></div>';
    line("<strong>Billable weight</strong>", "<span class=\"total\">" + billable + " lb</span>");

    weightBreakdown.innerHTML = html;

    if (uspsExempt) {
      weightNote.textContent = "USPS applies dimensional weight only when the rounded box is over 1,728 in³ (1 cubic foot). At " + vol.toLocaleString("en-US") + " in³ it bills the actual weight.";
    } else if (dimWt > actual) {
      weightNote.textContent = "The carrier bills the dimensional weight (" + dimWt + " lb) instead of the actual weight (" + actual + " lb) — " + (dimWt - actual) + " lb more, because the box takes up more space than its weight suggests.";
    } else {
      weightNote.textContent = "The actual weight (" + actual + " lb) is at least as high as the dimensional weight (" + dimWt + " lb), so the carrier bills the actual weight.";
    }
  }

  function calc() {
    calcDuty();
    calcWeight();
  }

  [itemEl, shipEl, dutyRateEl, extraRateEl, lenEl, widEl, hgtEl, wtEl].forEach(function (el) {
    el.addEventListener("input", calc);
  });
  [mpfEl, carrierEl].forEach(function (el) {
    el.addEventListener("change", calc);
  });

  calc();
})();
