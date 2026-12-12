// Story vignette illustrations for the Peri demo. Flat SVG, one consistent style.
// Each function returns an SVG string sized by viewBox; CSS sets the display size.
window.SCENES = (() => {
  const C = {
    floor: "#E9E2D8", wall: "#F6F1EA", shelf: "#C9B8A3", shelfDark: "#A89580",
    red: "#E4472B", blue: "#3D7CE0", water: "#7CC4F2", waterDark: "#3E8FCB",
    ink: "#2A2420", dock: "#5E6670", dockDark: "#3E444C", night: "#1D2430",
    skins: ["#F2C9A5", "#C98B5E", "#8D5A3B", "#5C3A26", "#E8B48E"]
  };
  const person = (x, y, s, skin, shirt, opts = {}) => {
    const h = opts.hair || C.ink;
    return `<g transform="translate(${x} ${y}) scale(${s})">
      <rect x="-14" y="18" width="28" height="44" rx="12" fill="${shirt}"/>
      <rect x="-12" y="58" width="10" height="34" rx="5" fill="${opts.pants || "#3B3F4A"}"/>
      <rect x="2" y="58" width="10" height="34" rx="5" fill="${opts.pants || "#3B3F4A"}"/>
      <circle cx="0" cy="4" r="13" fill="${skin}"/>
      ${opts.gray ? `<path d="M-13 1a13 13 0 0 1 26 0c-4-6-22-6-26 0z" fill="#D9D6D2"/>` : `<path d="M-13 1a13 13 0 0 1 26 0c-6-5-20-5-26 0z" fill="${h}"/>`}
      ${opts.vest ? `<rect x="-14" y="22" width="28" height="22" rx="4" fill="${C.red}"/><rect x="-5" y="26" width="10" height="6" rx="2" fill="#fff"/>` : ""}
      ${opts.phone ? `<rect x="10" y="30" width="9" height="15" rx="2" fill="#20242C" transform="rotate(-12 14 37)"/>` : ""}
    </g>`;
  };
  const cart = (x, y) => `<g transform="translate(${x} ${y})"><path d="M0 0h10l8 34h44l8-26H16" fill="none" stroke="#8A8F98" stroke-width="4" stroke-linejoin="round"/><circle cx="24" cy="44" r="5" fill="#5A5F68"/><circle cx="58" cy="44" r="5" fill="#5A5F68"/></g>`;
  const waterCase = (x, y, w = 34) => `<g transform="translate(${x} ${y})"><rect width="${w}" height="22" rx="3" fill="${C.water}"/><rect y="7" width="${w}" height="6" fill="${C.waterDark}" opacity=".55"/>${[6, 15, 24].filter(i => i < w - 4).map(i => `<rect x="${i}" y="-6" width="5" height="7" rx="1.5" fill="#BFE3F8"/>`).join("")}</g>`;
  const shelfRow = (x, y, w, items) => `<rect x="${x}" y="${y}" width="${w}" height="6" fill="${C.shelfDark}"/>${items}`;
  const products = (x, y, w, palette) => { let s = "", px = x + 4; let i = 0; while (px < x + w - 18) { const pw = 14 + (i * 7) % 12, ph = 26 + (i * 11) % 22; s += `<rect x="${px}" y="${y - ph}" width="${pw}" height="${ph}" rx="2" fill="${palette[i % palette.length]}"/>`; px += pw + 4; i++; } return s; };
  const pal = ["#F2B544", "#E4472B", "#5BA67A", "#3D7CE0", "#F28C38", "#9B6FD1", "#E96F9B"];

  function aisle({ empty = true, sign = false } = {}) {
    const shelvesL = [90, 160, 230].map(y => shelfRow(40, y, 250, products(40, y, 250, pal))).join("");
    let water = "";
    [90, 160, 230].forEach(y => {
      water += shelfRow(320, y, 240, empty ? "" : [0, 1, 2, 3, 4, 5].map(i => waterCase(326 + i * 38, y - 22)).join(""));
    });
    return `<svg viewBox="0 0 900 380" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${empty ? "A MegaStore aisle with an empty water shelf and customers waiting" : "A fully stocked water shelf with a purchase limit sign"}">
      <rect width="900" height="380" fill="${C.wall}"/>
      <rect y="300" width="900" height="80" fill="${C.floor}"/>
      <rect x="20" y="22" width="560" height="282" rx="6" fill="#EFE6DA"/>
      <rect x="300" y="30" width="270" height="30" rx="4" fill="${C.blue}"/><text x="435" y="51" font-family="Inter,system-ui" font-size="16" font-weight="700" fill="#fff" text-anchor="middle">AISLE 12 · WATER</text>
      ${shelvesL}${water}
      ${empty ? `<rect x="360" y="110" width="160" height="34" rx="6" fill="#fff" stroke="${C.red}" stroke-width="3"/><text x="440" y="133" font-family="Inter,system-ui" font-size="15" font-weight="700" fill="${C.red}" text-anchor="middle">OUT OF STOCK</text>` : ""}
      ${sign ? `<rect x="372" y="250" width="136" height="44" rx="6" fill="#fff" stroke="${C.red}" stroke-width="3"/><text x="440" y="270" font-family="Inter,system-ui" font-size="13" font-weight="700" fill="${C.red}" text-anchor="middle">LIMIT 4</text><text x="440" y="287" font-family="Inter,system-ui" font-size="11" fill="${C.ink}" text-anchor="middle">per customer</text>` : ""}
      <rect x="610" y="40" width="250" height="60" rx="8" fill="${C.red}"/><text x="735" y="79" font-family="Inter,system-ui" font-size="26" font-weight="800" fill="#fff" text-anchor="middle">MegaStore</text>
      ${cart(620, 290)}
      ${person(700, 200, 1.15, C.skins[0], "#7E5BA6", { gray: true, pants: "#5B5560" })}
      ${person(800, 196, 1.2, C.skins[3], "#2F8F6B")}
      ${person(830, 236, 0.75, C.skins[3], "#F2B544")}
      ${person(250, 196, 1.2, C.skins[2], "#3A3F4A", { vest: true, phone: true })}
    </svg>`;
  }

  function dock({ scanned = 0, total = 20 } = {}) {
    let cases = "";
    for (let r = 0; r < 5; r++) for (let c = 0; c < 4; c++) cases += waterCase(380 + c * 40, 300 - r * 26, 36);
    return `<svg viewBox="0 0 900 420" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="A warehouse loading dock with a pallet of bottled water">
      <rect width="900" height="420" fill="${C.night}"/>
      <rect x="0" y="0" width="900" height="300" fill="#2C3542"/>
      ${[0, 1, 2, 3, 4].map(i => `<rect x="${30 + i * 180}" y="40" width="150" height="230" fill="#384353"/><rect x="${30 + i * 180}" y="40" width="150" height="10" fill="#F2B544" opacity=".8"/>`).join("")}
      <rect y="330" width="900" height="90" fill="#4A5260"/>
      <rect x="360" y="326" width="200" height="16" rx="2" fill="#9C7B52"/>
      ${cases}
      <rect x="600" y="210" width="90" height="70" rx="6" fill="#F2B544"/><rect x="650" y="150" width="10" height="130" fill="#F2B544"/><circle cx="615" cy="290" r="16" fill="#20242C"/><circle cx="680" cy="290" r="16" fill="#20242C"/>
      <text x="100" y="100" font-family="Inter,system-ui" font-size="22" font-weight="700" fill="#F2B544">DOCK B</text>
      <text x="100" y="124" font-family="Inter,system-ui" font-size="13" fill="#C8D0DA">MegaStore · Carlsbad</text>
    </svg>`;
  }

  function road() {
    return `<svg viewBox="0 0 900 420" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="View through a delivery truck windshield on a coastal road">
      <defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#9FD0F2"/><stop offset="1" stop-color="#EAF4FB"/></linearGradient></defs>
      <rect width="900" height="420" fill="url(#sky)"/>
      <path d="M0 230 Q 200 180 420 220 T 900 210 V 420 H0z" fill="#9CC08A"/>
      <path d="M380 420 L455 222 L475 222 L620 420z" fill="#5E6670"/>
      <path d="M463 230 L462 250 M461 270 L459 300 M456 330 L452 380" stroke="#F6E6A8" stroke-width="4"/>
      <rect x="690" y="150" width="120" height="70" rx="6" fill="#3E8E5B"/><text x="750" y="182" font-family="Inter,system-ui" font-size="13" font-weight="700" fill="#fff" text-anchor="middle">CARLSBAD</text><text x="750" y="202" font-family="Inter,system-ui" font-size="12" fill="#fff" text-anchor="middle">Exit 48 · 1 mi</text>
      <rect x="0" y="330" width="900" height="90" fill="#22262E"/>
      <circle cx="210" cy="430" r="120" fill="none" stroke="#14171C" stroke-width="22"/>
    </svg>`;
  }

  function backdoor() {
    return `<svg viewBox="0 0 900 420" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Store 214 receiving door with water cases being delivered">
      <rect width="900" height="420" fill="#D9D2C7"/>
      <rect x="250" y="60" width="400" height="280" fill="#8D97A3"/>
      ${[0, 1, 2, 3, 4, 5, 6, 7].map(i => `<rect x="250" y="${60 + i * 35}" width="400" height="3" fill="#7A8490"/>`).join("")}
      <rect x="260" y="20" width="380" height="34" rx="4" fill="${C.red}"/><text x="450" y="44" font-family="Inter,system-ui" font-size="17" font-weight="800" fill="#fff" text-anchor="middle">MegaStore 214 · RECEIVING</text>
      <rect y="340" width="900" height="80" fill="#BEB5A8"/>
      ${[0, 1, 2, 3].map(r => [0, 1, 2].map(c => waterCase(330 + c * 40, 312 - r * 26, 36)).join("")).join("")}
      ${person(600, 230, 1.25, C.skins[1], "#2C5F9E")}
    </svg>`;
  }

  function hq() {
    return `<svg viewBox="0 0 900 380" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="MegaStore headquarters office with a large window">
      <rect width="900" height="380" fill="#EEF1F5"/>
      <rect x="40" y="30" width="820" height="230" rx="8" fill="#CFE2F3"/>
      ${[0, 1, 2, 3, 4, 5].map(i => `<rect x="${80 + i * 130}" y="${120 - (i % 3) * 30}" width="70" height="${140 + (i % 3) * 30}" fill="#A9C3DC"/>`).join("")}
      <rect x="40" y="255" width="820" height="10" fill="#B7C2CF"/>
      <rect y="300" width="900" height="80" fill="#DDE3EA"/>
      <rect x="300" y="250" width="300" height="12" rx="3" fill="#8A6E52"/>
    </svg>`;
  }

  function storeMap({ rerouted = false } = {}) {
    return `<svg viewBox="0 0 400 300" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${rerouted ? "Route map with a new stop at Carlsbad" : "Route map"}">
      <rect width="400" height="300" fill="#1E2632"/>
      ${[40, 100, 160, 220, 280].map(y => `<path d="M0 ${y} H400" stroke="#2A3443" stroke-width="10"/>`).join("")}
      ${[60, 150, 240, 330].map(x => `<path d="M${x} 0 V300" stroke="#2A3443" stroke-width="10"/>`).join("")}
      <path d="M0 250 C 80 230 60 120 150 100 S 300 60 400 40" stroke="#2D4A3A" stroke-width="26" fill="none" opacity=".7"/>
      <path d="M60 260 L60 160 L150 160 L150 100 L240 100 L240 40" stroke="#6EA8FF" stroke-width="6" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
      ${rerouted ? `<path d="M150 160 L330 160 L330 220" stroke="#FFB443" stroke-width="6" fill="none" stroke-dasharray="2 10" stroke-linecap="round"/><circle cx="330" cy="220" r="10" fill="#FFB443"/><text x="330" y="250" font-family="Inter,system-ui" font-size="13" font-weight="700" fill="#FFB443" text-anchor="middle">Carlsbad</text>` : ""}
      <circle cx="240" cy="40" r="9" fill="#E4472B"/><text x="240" y="24" font-family="Inter,system-ui" font-size="12" font-weight="700" fill="#fff" text-anchor="middle">Store 214</text>
      <circle cx="60" cy="260" r="11" fill="#6EA8FF"/><circle cx="60" cy="260" r="5" fill="#fff"/>
    </svg>`;
  }

  // Painted scene art (generated in Figma). The flat SVG versions above stay as a fallback for the map.
  const img = (file, alt) => `<img src="img/scenes/${file}.jpg" alt="${alt}" class="sc-${file}" loading="lazy" decoding="async">`;
  return {
    aisle: (o = {}) => o.empty === false
      ? img("aisle-stocked", "Aisle 12 restocked with water, a shopper filling her cart while Lee stands by the store kiosk")
      : img("aisle-empty", "Empty water shelves in Aisle 12 as Lee checks his handheld and shoppers wait"),
    dock: () => img("dock", "A pallet of 20 cases of bottled water at the Carlsbad loading dock"),
    road: () => img("truck", "Roni driving the delivery truck along the coast with the route on the dashboard screen"),
    backdoor: (o = {}) => img(o.left ? "backdoor-left" : "backdoor", "Roni in smart glasses delivering water to the back door of Store 214"),
    hq: () => img("hq-desk", "Shakira at her desk at MegaStore HQ"),
    leePhoto: () => img("lee-photo", "Lee's photo of the empty water shelf with an out of stock sign"),
    storeMap, C
  };
})();
