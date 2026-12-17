/* CartMath — size reference data (approximate, cross-brand averages).
   Sources: published size charts from major US/UK/EU retailers (Nike, adidas,
   Uniqlo, H&M) cross-checked against Korean 5mm shoe sizing (KR = foot length in mm).
   Brand charts vary by up to one size — always check the product page chart. */

window.SIZE_DATA = (function () {
  "use strict";

  var shoes = {
    men: [
      { us: "6",    uk: "5",    eu: "38.5", kr: "240" },
      { us: "6.5",  uk: "5.5",  eu: "39",   kr: "245" },
      { us: "7",    uk: "6",    eu: "40",   kr: "250" },
      { us: "7.5",  uk: "6.5",  eu: "40.5", kr: "255" },
      { us: "8",    uk: "7",    eu: "41",   kr: "260" },
      { us: "8.5",  uk: "7.5",  eu: "42",   kr: "265" },
      { us: "9",    uk: "8",    eu: "42.5", kr: "270" },
      { us: "9.5",  uk: "8.5",  eu: "43",   kr: "275" },
      { us: "10",   uk: "9",    eu: "44",   kr: "280" },
      { us: "10.5", uk: "9.5",  eu: "44.5", kr: "285" },
      { us: "11",   uk: "10",   eu: "45",   kr: "290" },
      { us: "11.5", uk: "10.5", eu: "45.5", kr: "295" },
      { us: "12",   uk: "11",   eu: "46",   kr: "300" },
      { us: "12.5", uk: "11.5", eu: "47",   kr: "305" },
      { us: "13",   uk: "12",   eu: "47.5", kr: "310" },
      { us: "14",   uk: "13",   eu: "48.5", kr: "320" }
    ],
    women: [
      { us: "4",    uk: "2",    eu: "34.5", kr: "210" },
      { us: "4.5",  uk: "2.5",  eu: "35",   kr: "215" },
      { us: "5",    uk: "3",    eu: "35.5", kr: "220" },
      { us: "5.5",  uk: "3.5",  eu: "36",   kr: "225" },
      { us: "6",    uk: "4",    eu: "36.5", kr: "230" },
      { us: "6.5",  uk: "4.5",  eu: "37.5", kr: "235" },
      { us: "7",    uk: "5",    eu: "38",   kr: "240" },
      { us: "7.5",  uk: "5.5",  eu: "38.5", kr: "245" },
      { us: "8",    uk: "6",    eu: "39",   kr: "250" },
      { us: "8.5",  uk: "6.5",  eu: "40",   kr: "255" },
      { us: "9",    uk: "7",    eu: "40.5", kr: "260" },
      { us: "9.5",  uk: "7.5",  eu: "41",   kr: "265" },
      { us: "10",   uk: "8",    eu: "42",   kr: "270" },
      { us: "10.5", uk: "8.5",  eu: "42.5", kr: "275" },
      { us: "11",   uk: "9",    eu: "43",   kr: "280" },
      { us: "12",   uk: "10",   eu: "44",   kr: "290" }
    ],
    kids: [
      { us: "10C", uk: "9.5",  eu: "27",   kr: "165" },
      { us: "11C", uk: "10.5", eu: "28",   kr: "175" },
      { us: "12C", uk: "11.5", eu: "29.5", kr: "185" },
      { us: "13C", uk: "12.5", eu: "31",   kr: "195" },
      { us: "1Y",  uk: "13.5", eu: "32",   kr: "200" },
      { us: "2Y",  uk: "1.5",  eu: "33.5", kr: "210" },
      { us: "3Y",  uk: "2.5",  eu: "35",   kr: "220" },
      { us: "4Y",  uk: "3.5",  eu: "36",   kr: "230" },
      { us: "5Y",  uk: "4.5",  eu: "37.5", kr: "235" },
      { us: "6Y",  uk: "5.5",  eu: "38.5", kr: "240" },
      { us: "7Y",  uk: "6.5",  eu: "40",   kr: "245" }
    ]
  };

  var apparel = {
    men: [
      { us: "XS",  uk: "XS",    eu: "44",    kr: "85",  fits: "Chest 33–35 in / 84–89 cm" },
      { us: "S",   uk: "S",     eu: "46",    kr: "90",  fits: "Chest 35–37 in / 89–94 cm" },
      { us: "M",   uk: "M",     eu: "48–50", kr: "95",  fits: "Chest 38–40 in / 97–102 cm" },
      { us: "L",   uk: "L",     eu: "52",    kr: "100", fits: "Chest 41–43 in / 104–109 cm" },
      { us: "XL",  uk: "XL",    eu: "54–56", kr: "105", fits: "Chest 44–46 in / 112–117 cm" },
      { us: "XXL", uk: "XXL",   eu: "58",    kr: "110", fits: "Chest 47–49 in / 119–124 cm" },
      { us: "3XL", uk: "3XL",   eu: "60",    kr: "115", fits: "Chest 50–52 in / 127–132 cm" }
    ],
    women: [
      { us: "0",  uk: "4",   eu: "32",    kr: "44",      fits: "Bust 30–31 in / 76–79 cm" },
      { us: "2",  uk: "6",   eu: "34",    kr: "44–55",   fits: "Bust 32–33 in / 81–84 cm" },
      { us: "4",  uk: "8",   eu: "36",    kr: "55",      fits: "Bust 34 in / 86 cm" },
      { us: "6",  uk: "10",  eu: "38",    kr: "55–66",   fits: "Bust 35 in / 89 cm" },
      { us: "8",  uk: "12",  eu: "40",    kr: "66–77",   fits: "Bust 36 in / 91 cm" },
      { us: "10", uk: "14",  eu: "42",    kr: "77",      fits: "Bust 37 in / 94 cm" },
      { us: "12", uk: "16",  eu: "44",    kr: "88",      fits: "Bust 38.5 in / 98 cm" },
      { us: "14", uk: "18",  eu: "46",    kr: "88–99",   fits: "Bust 40 in / 102 cm" },
      { us: "16", uk: "20",  eu: "48",    kr: "99",      fits: "Bust 42 in / 107 cm" },
      { us: "18", uk: "22",  eu: "50",    kr: "100",     fits: "Bust 44 in / 112 cm" },
      { us: "20", uk: "24",  eu: "52",    kr: "110",     fits: "Bust 46 in / 117 cm" }
    ],
    kids: [
      { us: "2T", uk: "2–3Y",  eu: "92",  kr: "90–95",   fits: "Height 33–36 in / 84–91 cm" },
      { us: "3T", uk: "3–4Y",  eu: "98",  kr: "95–100",  fits: "Height 36–39 in / 91–99 cm" },
      { us: "4T", uk: "4–5Y",  eu: "104", kr: "100–105", fits: "Height 39–42 in / 99–107 cm" },
      { us: "5",  uk: "5–6Y",  eu: "110", kr: "105–110", fits: "Height 42–45 in / 107–114 cm" },
      { us: "6",  uk: "6–7Y",  eu: "116", kr: "110–115", fits: "Height 45–47 in / 114–120 cm" },
      { us: "7",  uk: "7–8Y",  eu: "122", kr: "120–125", fits: "Height 47–50 in / 120–127 cm" },
      { us: "8",  uk: "8–9Y",  eu: "128", kr: "125–130", fits: "Height 50–53 in / 127–135 cm" },
      { us: "10", uk: "9–10Y", eu: "140", kr: "135–140", fits: "Height 53–57 in / 135–145 cm" },
      { us: "12", uk: "11–12Y",eu: "152", kr: "145–150", fits: "Height 57–60 in / 145–152 cm" }
    ]
  };

  /* Letter sizing is the same across US / UK for adult apparel, so a letter typed
     into any system should still resolve. */
  var letterEquiv = {
    "2T": "2T", "3T": "3T", "4T": "4T",
    XS: "XS", S: "S", M: "M", L: "L", XL: "XL", XXL: "XXL", "2XL": "XXL", "3XL": "3XL"
  };

  function options(kind, gender, system) {
    var rows = (kind === "shoes" ? shoes : apparel)[gender] || [];
    var seen = {};
    var out = [];
    rows.forEach(function (r) {
      var v = r[system];
      if (v === undefined || v === null) return;
      if (seen[v]) return;
      seen[v] = 1;
      out.push(v);
    });
    return out;
  }

  return { shoes: shoes, apparel: apparel, letterEquiv: letterEquiv, options: options };
})();
