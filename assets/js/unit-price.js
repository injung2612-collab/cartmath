/* Unit price & bundle value comparator. */
(function () {
  "use strict";

  var CM = window.CM;
  var listEl = document.getElementById("items");
  if (!listEl) return;

  var addBtn = document.getElementById("addItem");
  var tableEl = document.getElementById("cmpTable");
  var bestName = document.getElementById("bestName");
  var bestPrice = document.getElementById("bestPrice");
  var bestNote = document.getElementById("bestNote");
  var cmpNote = document.getElementById("cmpNote");

  /* group = family of units that can be compared fairly */
  var UNITS = [
    { id: "oz", label: "oz", group: "weight", factor: 1, base: "oz" },
    { id: "lb", label: "lb", group: "weight", factor: 16, base: "oz" },
    { id: "g", label: "g", group: "weight", factor: 0.035274, base: "oz" },
    { id: "kg", label: "kg", group: "weight", factor: 35.274, base: "oz" },
    { id: "floz", label: "fl oz", group: "volume", factor: 1, base: "fl oz" },
    { id: "ml", label: "mL", group: "volume", factor: 0.033814, base: "fl oz" },
    { id: "l", label: "L", group: "volume", factor: 33.814, base: "fl oz" },
    { id: "gal", label: "gallon", group: "volume", factor: 128, base: "fl oz" },
    { id: "qt", label: "quart", group: "volume", factor: 32, base: "fl oz" },
    { id: "pt", label: "pint", group: "volume", factor: 16, base: "fl oz" },
    { id: "ct", label: "count", group: "count", factor: 1, base: "item" },
    { id: "sheets", label: "sheets", group: "count", factor: 1, base: "sheet" },
    { id: "caps", label: "capsules", group: "count", factor: 1, base: "capsule" },
    { id: "serv", label: "servings", group: "count", factor: 1, base: "serving" },
    { id: "sqft", label: "sq ft", group: "area", factor: 1, base: "sq ft" },
    { id: "sqm", label: "sq m", group: "area", factor: 10.7639, base: "sq ft" },
    { id: "ft", label: "ft", group: "length", factor: 1, base: "ft" },
    { id: "m", label: "m", group: "length", factor: 3.28084, base: "ft" }
  ];

  var UNIT_BY_ID = {};
  UNITS.forEach(function (u) { UNIT_BY_ID[u.id] = u; });

  var GROUP_LABEL = {
    weight: "per ounce",
    volume: "per fl oz",
    count: "per item",
    area: "per sq ft",
    length: "per ft"
  };

  var counter = 0;

  function unitOptions(selected) {
    var html = "";
    // group headers keep the list short and readable
    ["weight", "volume", "count", "area", "length"].forEach(function (g) {
      var opts = UNITS.filter(function (u) { return u.group === g; });
      html += '<optgroup label="' + g.charAt(0).toUpperCase() + g.slice(1) + '">';
      opts.forEach(function (u) {
        html += '<option value="' + u.id + '"' + (u.id === selected ? " selected" : "") + ">" + u.label + "</option>";
      });
      html += "</optgroup>";
    });
    return html;
  }

  function addRow(data, focus) {
    counter += 1;
    var id = "item" + counter;
    var row = document.createElement("div");
    row.className = "cmp-row";
    row.innerHTML =
      '<input class="name" type="text" id="' + id + '" aria-label="Item name" placeholder="Item name" value="' + (data && data.name ? data.name.replace(/"/g, "&quot;") : "") + '">' +
      '<input class="price" type="text" inputmode="decimal" aria-label="Total price" placeholder="$" value="' + (data && data.price !== undefined ? data.price : "") + '">' +
      '<input class="qty" type="text" inputmode="decimal" aria-label="Package size" placeholder="Size" value="' + (data && data.qty !== undefined ? data.qty : "") + '">' +
      '<select class="unit" aria-label="Unit">' + unitOptions(data && data.unit ? data.unit : "oz") + "</select>" +
      '<button type="button" class="btn-quiet del" aria-label="Remove item" title="Remove item">✕</button>';

    row.querySelector(".del").addEventListener("click", function () {
      var rows = listEl.querySelectorAll(".cmp-row");
      if (rows.length <= 2) {
        // always keep two slots, just clear the contents
        row.querySelector(".name").value = "";
        row.querySelector(".price").value = "";
        row.querySelector(".qty").value = "";
      } else {
        row.remove();
      }
      calculate();
    });

    row.querySelectorAll("input,select").forEach(function (el) {
      el.addEventListener("input", calculate);
      el.addEventListener("change", calculate);
    });

    listEl.appendChild(row);
    if (focus) row.querySelector(".name").focus();
    return row;
  }

  addBtn.addEventListener("click", function () {
    if (listEl.querySelectorAll(".cmp-row").length >= 6) return;
    addRow({ name: "", price: "", qty: "", unit: "oz" }, true);
    calculate();
  });

  function readItems() {
    return Array.prototype.map.call(listEl.querySelectorAll(".cmp-row"), function (row) {
      var price = CM.num(row.querySelector(".price").value);
      var qty = CM.num(row.querySelector(".qty").value);
      var unitId = row.querySelector(".unit").value;
      var unit = UNIT_BY_ID[unitId] || UNIT_BY_ID.oz;
      var name = row.querySelector(".name").value.trim();
      var qtyInBase = qty * unit.factor;
      var unitPrice = (isFinite(price) && price > 0 && qtyInBase > 0) ? price / qtyInBase : NaN;
      return {
        name: name,
        price: price,
        qty: qty,
        unit: unit,
        qtyInBase: qtyInBase,
        unitPrice: unitPrice
      };
    }).filter(function (it) { return isFinite(it.unitPrice); });
  }

  function fmtQty(it) {
    var n = it.qty;
    var s = (Math.round(n * 1000) / 1000).toString();
    var label = it.unit.label.replace(/\s*\(.*\)$/, "");
    return s + " " + label;
  }

  function calculate() {
    var items = readItems();

    if (items.length === 0) {
      tableEl.innerHTML = "";
      bestName.textContent = "—";
      bestPrice.textContent = "—";
      bestNote.textContent = "Add a price and a package size for at least two options.";
      cmpNote.textContent = "";
      return;
    }

    var groups = {};
    items.forEach(function (it) {
      (groups[it.unit.group] = groups[it.unit.group] || []).push(it);
    });

    var groupKeys = Object.keys(groups);
    var mixed = groupKeys.length > 1;

    var html = '<table class="data"><thead><tr>' +
      '<th>Item</th><th class="num">Price</th><th class="num">Size</th>' +
      '<th class="num">Unit price</th><th class="num">vs. best</th></tr></thead><tbody>';

    var globalBest = null;
    var leadGroup = groupKeys[0];

    groupKeys.forEach(function (g) {
      var arr = groups[g].slice().sort(function (a, b) { return a.unitPrice - b.unitPrice; });
      var groupBest = arr[0];
      if (g === leadGroup) globalBest = groupBest;
      if (mixed && arr.length === 0) return;

      arr.forEach(function (it, i) {
        var diffPct = groupBest.unitPrice > 0 ? ((it.unitPrice - groupBest.unitPrice) / groupBest.unitPrice) * 100 : 0;
        var isBest = i === 0;
        var name = it.name || "Item " + (items.indexOf(it) + 1);
        html += "<tr" + (isBest && arr.length > 1 ? ' class="hit"' : "") + ">" +
          "<td>" + escapeHtml(name) + "</td>" +
          '<td class="num">' + CM.money(it.price) + "</td>" +
          '<td class="num">' + fmtQty(it) + "</td>" +
          '<td class="num">' + CM.money4(it.unitPrice) + "/" + it.unit.base + "</td>" +
          '<td class="num">' + (isBest && arr.length > 1 ? '<span class="best-tag">best</span>' : (isBest ? "—" : "+" + CM.pct(diffPct, 1))) + "</td>" +
          "</tr>";
      });
      if (mixed) {
        html += '<tr><td colspan="5" class="small">Compared within ' + g + " (" + GROUP_LABEL[g] + ")</td></tr>";
      }
    });

    html += "</tbody></table>";
    tableEl.innerHTML = html;

    if (globalBest) {
      var gb = globalBest;
      bestName.textContent = gb.name || "Best option";
      bestPrice.textContent = CM.money4(gb.unitPrice) + " / " + gb.unit.base;
      var others = items.filter(function (it) { return it !== gb && it.unit.group === gb.unit.group; })
        .sort(function (a, b) { return a.unitPrice - b.unitPrice; });
      if (others.length) {
        var second = others[0];
        var pctMore = ((second.unitPrice - gb.unitPrice) / gb.unitPrice) * 100;
        var saveOnOne = second.unitPrice * gb.qtyInBase - gb.price;
        bestNote.textContent = "That's " + CM.pct(pctMore, 1) + " less per " + gb.unit.base +
          " than the next best option" + (isFinite(saveOnOne) && saveOnOne > 0 ? " — about " + CM.money(saveOnOne) + " saved at this package size." : ".");
      } else {
        bestNote.textContent = "Add a second option in the same unit to see the difference.";
      }
    }

    if (mixed) {
      cmpNote.textContent = "Items using different unit types (weight, volume, count…) can't be ranked against each other, so they are grouped.";
    } else if (items.length === 2) {
      var a = items[0], b = items[1];
      var cheap = a.unitPrice <= b.unitPrice ? a : b;
      var dear = cheap === a ? b : a;
      var perPct = ((dear.unitPrice - cheap.unitPrice) / cheap.unitPrice) * 100;
      cmpNote.textContent = "The larger pack isn't automatically cheaper: at these prices the " +
        (cheap === a ? "first" : "second") + " option wins by " + CM.pct(perPct, 1) + " per " + cheap.unit.base + ".";
    } else {
      cmpNote.textContent = "";
    }
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  /* seed with a realistic comparison */
  addRow({ name: "Store brand 12 oz", price: "3.49", qty: "12", unit: "oz" });
  addRow({ name: "Family pack 24 oz", price: "5.99", qty: "24", unit: "oz" });
  calculate();
})();
