/* Size converter — Men's / Women's / Kids' shoes & apparel across US, UK, EU, KR. */
(function () {
  "use strict";

  var DATA = window.SIZE_DATA;
  var CM = window.CM;

  var form = document.getElementById("conv");
  if (!form || !DATA) return;

  var elSystem = document.getElementById("system");
  var elValue = document.getElementById("sizeValue");
  var elOptions = document.getElementById("sizeOptions");
  var outLabel = document.getElementById("resLabel");
  var outValue = document.getElementById("resValue");
  var outGrid = document.getElementById("sizeOut");
  var outFoot = document.getElementById("footline");
  var outNote = document.getElementById("convNote");
  var chartEl = document.getElementById("chartArea");
  var chartCaption = document.getElementById("chartCaption");

  var state = { kind: "shoes", gender: "men", system: "US" };

  var LABEL = {
    men: "Men's", women: "Women's", kids: "Kids'",
    shoes: "shoes", apparel: "clothing"
  };

  function rows() {
    return (state.kind === "shoes" ? DATA.shoes : DATA.apparel)[state.gender] || [];
  }

  function systems() {
    return state.kind === "shoes"
      ? [["US", "US"], ["UK", "UK"], ["EU", "EU"], ["KR", "KR (mm)"], ["CM", "Foot length (cm)"]]
      : [["US", "US"], ["UK", "UK"], ["EU", "EU"], ["KR", "KR"]];
  }

  function parseNum(s) {
    var m = String(s).match(/\d+(\.\d+)?/);
    return m ? parseFloat(m[0]) : null;
  }

  /** Data keys are lowercase (us/uk/eu/kr); the UI values are uppercase. */
  function sysKey() {
    return state.system === "CM" ? "kr" : state.system.toLowerCase();
  }

  /** Resolve the typed value to a chart row. */
  function findRow(raw) {
    var v = String(raw == null ? "" : raw).trim();
    if (!v) return null;
    var list = rows();
    var num = parseNum(v);
    var i, r;

    if (num === null) {
      var up = v.toUpperCase().replace(/\s+/g, "");
      var eq = DATA.letterEquiv[up] || up;
      for (i = 0; i < list.length; i++) {
        r = list[i];
        if (String(r.us).toUpperCase() === eq || String(r.uk).toUpperCase() === eq || String(r.eu).toUpperCase() === eq) {
          return { row: r, exact: true };
        }
      }
      return null;
    }

    if (state.system === "CM") {
      var best = null;
      for (i = 0; i < list.length; i++) {
        var cm = parseNum(list[i].kr) / 10;
        var d = Math.abs(cm - num);
        if (!best || d < best.d) best = { row: list[i], d: d };
      }
      return best ? { row: best.row, exact: best.d <= 0.05, d: best.d } : null;
    }

    var best2 = null;
    var key = sysKey();
    for (i = 0; i < list.length; i++) {
      var rn = parseNum(list[i][key]);
      if (rn === null) continue;
      var dd = Math.abs(rn - num);
      if (!best2 || dd < best2.d) best2 = { row: list[i], d: dd };
    }
    if (!best2) return null;
    return { row: best2.row, exact: best2.d <= 0.06, d: best2.d };
  }

  function rebuildSystemSelect() {
    var list = systems();
    elSystem.innerHTML = "";
    list.forEach(function (pair) {
      var o = document.createElement("option");
      o.value = pair[0];
      o.textContent = pair[1];
      elSystem.appendChild(o);
    });
    if (!list.some(function (p) { return p[0] === state.system; })) state.system = "US";
    elSystem.value = state.system;
  }

  function rebuildDatalist() {
    elOptions.innerHTML = "";
    var sys = sysKey();
    var opts = DATA.options(state.kind, state.gender, sys);
    if (state.system === "CM") {
      opts = opts.map(function (v) { return (parseNum(v) / 10).toFixed(1); });
    }
    opts.forEach(function (v) {
      var o = document.createElement("option");
      o.value = v;
      elOptions.appendChild(o);
    });
  }

  function shoeFoot(r) {
    var mm = parseNum(r.kr);
    if (mm === null) return "";
    var cm = mm / 10;
    var inch = cm / 2.54;
    return "Foot length " + cm.toFixed(1) + " cm (" + inch.toFixed(2) + " in)";
  }

  function cell(region, value, matched) {
    var d = document.createElement("div");
    d.className = "size-cell" + (matched ? " matched" : "");
    var r = document.createElement("div");
    r.className = "r";
    r.textContent = region;
    var s = document.createElement("div");
    s.className = "s";
    s.textContent = value === undefined || value === "" ? "—" : value;
    d.appendChild(r);
    d.appendChild(s);
    return d;
  }

  function renderChart(match) {
    var list = rows();
    var isShoes = state.kind === "shoes";
    var head = isShoes ? ["US", "UK", "EU", "KR (mm)", "Foot length"] : ["US", "UK", "EU", "KR", "Fits"];
    var html = "<table class=\"data\"><thead><tr>";
    head.forEach(function (h) { html += "<th>" + h + "</th>"; });
    html += "</tr></thead><tbody>";
    list.forEach(function (r) {
      var hit = match && match.row === r;
      var last = isShoes ? shoeFoot(r).replace("Foot length ", "") : (r.fits || "");
      html += "<tr" + (hit ? " class=\"hit\"" : "") + ">" +
        "<td>" + r.us + "</td><td>" + r.uk + "</td><td>" + r.eu + "</td><td>" + r.kr + "</td><td>" + last + "</td></tr>";
    });
    html += "</tbody></table>";
    chartEl.innerHTML = html;
    chartCaption.textContent = LABEL[state.gender] + " " + LABEL[state.kind] + " — full chart";
  }

  function render() {
    var match = findRow(elValue.value);
    var r = match ? match.row : null;

    outLabel.textContent = LABEL[state.gender] + " " + LABEL[state.kind] + " · " +
      (state.system === "CM" ? "foot length" : state.system + " size");
    outValue.textContent = elValue.value.trim() ? (state.system === "CM" ? elValue.value.trim() + " cm" : elValue.value.trim()) : "—";

    outGrid.innerHTML = "";
    var src = state.system;
    outGrid.appendChild(cell("US", r ? r.us : "", !!r && src === "US"));
    outGrid.appendChild(cell("UK", r ? r.uk : "", !!r && src === "UK"));
    outGrid.appendChild(cell("EU", r ? r.eu : "", !!r && src === "EU"));
    outGrid.appendChild(cell(state.kind === "shoes" ? "KR (mm)" : "KR", r ? r.kr : "", !!r && src === "KR"));

    if (r && state.kind === "shoes") {
      outFoot.textContent = shoeFoot(r) + " — the same measurement most Korean size charts use.";
      outFoot.classList.remove("hidden");
    } else if (r && r.fits) {
      outFoot.textContent = "Fits " + r.fits.replace(/^(Chest|Bust|Height)/, function (m) { return m.toLowerCase(); }) + ".";
      outFoot.classList.remove("hidden");
    } else {
      outFoot.textContent = "";
      outFoot.classList.add("hidden");
    }

    if (!elValue.value.trim()) {
      outNote.textContent = "Enter a size — for example 9, 9.5 or 42 — to see the equivalent in every region.";
    } else if (!r) {
      outNote.textContent = "That size isn't on the chart. Try a number such as 9 or 260, or a letter such as M.";
    } else if (!match.exact) {
      outNote.textContent = "Closest match shown — sizes step in 5 mm / half sizes, so your measurement falls between two rows.";
    } else {
      outNote.textContent = "";
    }

    renderChart(match);
  }

  /* ---- events ---- */
  form.addEventListener("change", function (e) {
    if (e.target.name === "kind") {
      state.kind = e.target.value;
      elValue.value = state.kind === "shoes" ? "9" : "M";
      rebuildSystemSelect();
      if (state.system === "CM" && state.kind === "apparel") state.system = "US";
      rebuildDatalist();
      render();
    }
    if (e.target.name === "gender") {
      state.gender = e.target.value;
      rebuildDatalist();
      render();
    }
    if (e.target === elSystem) {
      state.system = elSystem.value;
      rebuildDatalist();
      render();
    }
  });

  elValue.addEventListener("input", render);

  /* ---- boot ---- */
  rebuildSystemSelect();
  elValue.value = "9";
  rebuildDatalist();
  render();

  /* ---- standalone cm <-> inch ---- */
  var lenIn = document.getElementById("lenVal");
  var lenUnit = document.getElementById("lenUnit");
  var lenOut = document.getElementById("lenOut");
  function renderLen() {
    if (!lenIn || !lenOut) return;
    var v = CM.num(lenIn.value);
    if (!isFinite(v)) { lenOut.textContent = "—"; return; }
    if (lenUnit.value === "cm") {
      lenOut.textContent = (v / 2.54).toFixed(2) + " in";
    } else {
      lenOut.textContent = (v * 2.54).toFixed(2) + " cm";
    }
  }
  if (lenIn) {
    lenIn.addEventListener("input", renderLen);
    lenUnit.addEventListener("change", renderLen);
    renderLen();
  }
})();
