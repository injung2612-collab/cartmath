/* BOGO & multi-buy real discount calculator. */
(function () {
  "use strict";

  var CM = window.CM;
  var priceEl = document.getElementById("price");
  if (!priceEl) return;

  var qtyEl = document.getElementById("qty");
  var offerEls = document.querySelectorAll('input[name="offer"]');
  var secondOffEl = document.getElementById("secondOff");
  var buyXEl = document.getElementById("buyX");
  var getYEl = document.getElementById("getY");
  var bundleQtyEl = document.getElementById("bundleQty");
  var bundlePriceEl = document.getElementById("bundlePrice");
  var fSecond = document.getElementById("fSecond");
  var fBuy = document.getElementById("fBuy");
  var fBundle = document.getElementById("fBundle");

  var outPerItem = document.getElementById("outPerItem");
  var outSaved = document.getElementById("outSaved");
  var outOffer = document.getElementById("outOffer");
  var breakdown = document.getElementById("breakdown");
  var outNote = document.getElementById("outNote");
  var cmpTable = document.getElementById("cmpTable");
  var cmpSub = document.getElementById("cmpSub");
  var cmpNote = document.getElementById("cmpNote");

  function trimNum(n) {
    return n % 1 === 0 ? n.toFixed(0) : n.toFixed(1).replace(/\.0$/, "");
  }

  function checkedOffer() {
    for (var i = 0; i < offerEls.length; i++) {
      if (offerEls[i].checked) return offerEls[i].value;
    }
    return "bogoFree";
  }

  function showFields() {
    var o = checkedOffer();
    fSecond.classList.toggle("hidden", o !== "bogoPct");
    fBuy.classList.toggle("hidden", o !== "buyXGetY");
    fBundle.classList.toggle("hidden", o !== "bundle");
  }

  /* Returns the offer as { id, label, groupSize, groupCost, match } */
  function readOffer(P) {
    var o = checkedOffer();
    if (o === "bogoFree") {
      return { id: "bogoFree", label: "Buy 1, get 1 free", groupSize: 2, groupCost: P, match: "bogoFree" };
    }
    if (o === "bogoPct") {
      var pct = CM.num(secondOffEl.value);
      if (!isFinite(pct) || pct < 0) pct = 0;
      pct = Math.min(pct, 100);
      return {
        id: "bogoPct",
        label: "Buy 1, get 1 " + trimNum(pct) + "% off",
        groupSize: 2,
        groupCost: P + P * (1 - pct / 100),
        match: pct === 50 ? "bogoPct50" : (pct === 60 ? "bogoPct60" : null)
      };
    }
    if (o === "buyXGetY") {
      var x = Math.floor(CM.num(buyXEl.value));
      if (!isFinite(x) || x < 1) x = 1;
      var y = Math.floor(CM.num(getYEl.value));
      if (!isFinite(y) || y < 0) y = 0;
      return {
        id: "buyXGetY",
        label: y > 0 ? "Buy " + x + ", get " + y + " free" : "Buy " + x,
        groupSize: x + y,
        groupCost: x * P,
        match: (x === 2 && y === 1) ? "buy2get1" : (x === 3 && y === 1) ? "buy3get1" : null
      };
    }
    var bx = Math.floor(CM.num(bundleQtyEl.value));
    if (!isFinite(bx) || bx < 1) bx = 1;
    var bp = CM.num(bundlePriceEl.value);
    if (!isFinite(bp) || bp < 0) bp = 0;
    return {
      id: "bundle",
      label: bx + " for " + CM.money(bp),
      groupSize: bx,
      groupCost: bp,
      match: null
    };
  }

  /* Fixed reference offers for the comparison table. pay = fraction of the
     regular group total you pay (1 = no discount). */
  var STANDARD = [
    { id: "bogoFree", name: "Buy 1, get 1 free", gs: 2, pay: 1 / 2 },
    { id: "bogoPct50", name: "Buy 1, get 1 50% off", gs: 2, pay: 1.5 / 2 },
    { id: "bogoPct60", name: "Buy 1, get 1 60% off", gs: 2, pay: 1.4 / 2 },
    { id: "buy2get1", name: "Buy 2, get 1 free", gs: 3, pay: 2 / 3 },
    { id: "buy2get1_50", name: "Buy 2, get 1 50% off", gs: 3, pay: 2.5 / 3 },
    { id: "buy3get1", name: "Buy 3, get 1 free", gs: 4, pay: 3 / 4 },
    { id: "buy3get2", name: "Buy 3, get 2 free", gs: 5, pay: 3 / 5 },
    { id: "pct40", name: "40% off everything", gs: 1, pay: 0.6 },
    { id: "pct30", name: "30% off everything", gs: 1, pay: 0.7 },
    { id: "pct25", name: "25% off everything", gs: 1, pay: 0.75 },
    { id: "pct20", name: "20% off everything", gs: 1, pay: 0.8 },
    { id: "pct15", name: "15% off everything", gs: 1, pay: 0.85 },
    { id: "pct10", name: "10% off everything", gs: 1, pay: 0.9 }
  ];

  function renderCompare(P, offer) {
    if (!isFinite(P) || P <= 0) {
      cmpTable.innerHTML = '<p class="small" style="margin:14px">Enter a price to see how the offers compare.</p>';
      cmpSub.textContent = "Same item, same regular price — real discount per item.";
      cmpNote.textContent = "";
      return;
    }

    var rows = STANDARD.map(function (s) {
      return {
        id: s.id,
        name: s.name,
        perItem: P * s.pay,
        discount: (1 - s.pay) * 100,
        mine: offer && offer.match === s.id
      };
    });

    if (offer && !offer.match) {
      var payFrac = offer.groupCost / (offer.groupSize * P);
      rows.push({
        id: offer.id,
        name: offer.label,
        perItem: offer.groupCost / offer.groupSize,
        discount: (1 - payFrac) * 100,
        mine: true
      });
    } else if (offer && offer.match && !rows.some(function (r) { return r.id === offer.match; })) {
      var pf = offer.groupCost / (offer.groupSize * P);
      rows.push({ id: offer.id, name: offer.label, perItem: offer.groupCost / offer.groupSize, discount: (1 - pf) * 100, mine: true });
    }

    rows.sort(function (a, b) { return b.discount - a.discount; });

    var html = '<table class="data"><caption>Offer ranking for a ' + CM.money(P) + ' item</caption>' +
      '<thead><tr><th>Offer</th><th class="num">Price per item</th><th class="num">Real discount</th></tr></thead><tbody>';
    rows.forEach(function (r) {
      html += '<tr' + (r.mine ? ' class="hit"' : '') + '><td>' + r.name +
        (r.mine ? ' <span class="best">Your offer</span>' : '') + '</td>' +
        '<td class="num">' + CM.money(r.perItem) + '</td>' +
        '<td class="num">' + CM.pct(r.discount, 1) + '</td></tr>';
    });
    html += '</tbody></table>';
    cmpTable.innerHTML = html;

    cmpSub.textContent = "Same " + CM.money(P) + " item — what each offer works out to per item.";
    cmpNote.textContent = "Flat discounts apply to any quantity; BOGO and multi-buy offers only pay off in groups of the offer size. Bundles and mixed prices are not in this list — enter them in the calculator above.";
  }

  function calculate() {
    var P = CM.num(priceEl.value);
    var qty = Math.floor(CM.num(qtyEl.value));
    var valid = isFinite(P) && P > 0 && isFinite(qty) && qty >= 1;

    showFields();

    if (!valid) {
      outPerItem.textContent = "—";
      outSaved.className = "savings-badge warn";
      outSaved.textContent = "Enter a price and a quantity to see the deal.";
      outOffer.textContent = "";
      breakdown.innerHTML = "";
      outNote.textContent = "";
      renderCompare(isFinite(P) && P > 0 ? P : NaN, null);
      return;
    }

    var offer = readOffer(P);
    var groups = Math.floor(qty / offer.groupSize);
    var rem = qty % offer.groupSize;
    var total = groups * offer.groupCost + rem * P;
    var regular = qty * P;
    var saved = regular - total;
    var discountPct = regular > 0 ? (saved / regular) * 100 : 0;
    var perItem = total / qty;

    outPerItem.textContent = CM.money(perItem);
    outOffer.textContent = offer.label + " · " + qty + (qty === 1 ? " item" : " items");

    if (saved > 0.0001) {
      outSaved.className = "savings-badge";
      outSaved.textContent = "You save " + CM.money(saved) + " (" + CM.pct(discountPct, 1) + " off)";
    } else if (saved < -0.0001) {
      outSaved.className = "savings-badge warn";
      outSaved.textContent = "This deal costs " + CM.money(-saved) + " more than buying singles";
    } else {
      outSaved.className = "savings-badge warn";
      outSaved.textContent = "No saving on this offer";
    }

    var html = "";
    function line(label, value, cls) {
      html += '<dt class="' + (cls || "") + '">' + label + '</dt><dd class="' + (cls || "") + '">' + value + '</dd>';
    }

    line("Regular price per item", CM.money(P));
    line("Items you take home", String(qty));
    line("Regular total (" + qty + " × " + CM.money(P) + ")", CM.money(regular));

    if (groups > 0) {
      line("Deal applied (" + offer.label + " × " + groups + ")", "−" + CM.money(groups * (offer.groupSize * P - offer.groupCost)), "neg");
    }
    if (rem > 0) {
      line("Items outside the deal (" + rem + " × full price)", "+" + CM.money(rem * P));
    }
    html += '<div class="divider"></div>';
    line("<strong>Total you pay</strong>", "<span class=\"total\">" + CM.money(total) + "</span>");
    line("Effective price per item", CM.money(perItem));
    line("Effective discount", CM.pct(discountPct, 1));

    breakdown.innerHTML = html;

    var note = "";
    if (saved < -0.0001) {
      note = "This bundle price is higher than paying the single-item price for the same number of items.";
    } else if (rem > 0) {
      var nextQty = Math.ceil(qty / offer.groupSize) * offer.groupSize;
      var nextTotal = (nextQty / offer.groupSize) * offer.groupCost;
      note = rem + " of your " + qty + " item" + (qty === 1 ? "" : "s") + " does not complete the deal and is charged at full price. " +
        "Add " + (nextQty - qty) + " more to complete the next group: " + nextQty + " items for " + CM.money(nextTotal) +
        " — " + CM.money(nextTotal / nextQty) + " each.";
    } else if (groups > 0) {
      note = "The deal covers every item in groups of " + offer.groupSize + ". " +
        "You pay " + CM.money(groups * offer.groupCost) + " for " + qty + " items that would cost " + CM.money(regular) + " at the regular price.";
    } else {
      note = "";
    }
    outNote.textContent = note;

    renderCompare(P, offer);
  }

  [priceEl, qtyEl, secondOffEl, buyXEl, getYEl, bundleQtyEl, bundlePriceEl].forEach(function (el) {
    el.addEventListener("input", calculate);
  });
  Array.prototype.forEach.call(offerEls, function (el) {
    el.addEventListener("change", calculate);
  });

  calculate();
})();
