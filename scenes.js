/* ===== Home and Research pages: animated research figures (SVG) =====
 * Schematic drawings, not measured data. Each figure plays only while it is on screen;
 * with "reduce motion" switched on, it shows one still frame. */
(() => {
  const loop = 'repeatCount="indefinite"';
  const C = { ion: "#f05a01", other: "#5b8fc4", gold: "#e9a820", kapton: "#d98a1f", ink: "#1c1d21", leaf: "#3f9a5f", stem: "#5aa86a" };
  const range = n => Array.from({ length: n }, (_, i) => i);

  // A "+" ion travelling along a path. at = [start, end] as fractions of the loop: it waits, travels, then stays.
  const ion = (path, dur, { color = C.ion, r = 11, begin = 0, at = [0, 1], ease = "0 0 1 1" } = {}) => `<g opacity="0">
    <circle r="${r}" fill="${color}"/><path d="M${-r / 2} 0H${r / 2}M0 ${-r / 2}V${r / 2}" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/>
    <animateMotion dur="${dur}s" begin="${begin}s" ${loop} path="${path}" calcMode="spline" keyTimes="0;${at[0]};${at[1]};1" keyPoints="0;0;1;1" keySplines="0 0 1 1;${ease};0 0 1 1"/>
    <animate attributeName="opacity" dur="${dur}s" begin="${begin}s" ${loop} values="0;1;1;0" keyTimes="0;.08;.92;1"/></g>`;
  // A short bright pulse running along a line
  const pulse = (path, dur, { color = "#ffd36b", width = 5, begin = 0, len = 10 } = {}) => `<path d="${path}" pathLength="100" fill="none" stroke="${color}"
    stroke-width="${width}" stroke-linecap="round" stroke-dasharray="${len} 200" stroke-dashoffset="${len + 1}">
    <animate attributeName="stroke-dashoffset" dur="${dur}s" begin="${begin}s" ${loop} values="${len + 1};-101"/></path>`;
  // A graph line drawn from left to right over one loop; it fades out before it starts again
  const trace = (id, path, x, y, w, h, dur, color = C.ion) => `<clipPath id="${id}"><rect x="${x}" y="${y}" width="${w}" height="${h}">
    <animate attributeName="width" dur="${dur}s" ${loop} values="0;${w};${w}" keyTimes="0;.93;1"/></rect></clipPath>
    <path d="${path}" clip-path="url(#${id})" fill="none" stroke="${color}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"><animate attributeName="opacity" dur="${dur}s" ${loop} values="1;1;0" keyTimes="0;.93;1"/></path>`;
  const label = (x, y, text, more = "") => `<text x="${x}" y="${y}" ${more}>${text}</text>`;
  const svg = (name, body, size = "720 540") => `<svg viewBox="0 0 ${size}" fill="${C.ink}" role="img" aria-label="${name}">${body}</svg>`;

  /* --- Biosensors: ions enter the channel of an OECT and the drain current steps down --- */
  const enter = [.14, .26, .38, .5, .62];
  const biosensors = () => {
    const T = 9, x = t => 270 + 370 * t / .93; // graph position at loop time t
    const steps = enter.reduce((d, e, i) => d + `H${x(e + .1)}q8 0 12 5t12 5`, `M270 458`) + "H640";
    return svg("Organic electrochemical transistor: ions from the sample pass a membrane into the channel and change the drain current", `
      <rect width="720" height="540" fill="#f4f1ea"/>
      <path d="M80 240C90 70 630 70 640 240Z" fill="#b5d6ee"/>
      <rect x="345" y="38" width="30" height="120" rx="4" fill="#8a6a1c"/>
      <rect x="80" y="240" width="560" height="42" fill="#f6c9a8"/>
      <rect x="80" y="282" width="560" height="84" fill="#7a4a2a"/>
      <path d="M240 282H480L440 366H280Z" fill="#22386b"/>
      <path d="M80 340H312V366H80ZM408 340H640V366H408Z" fill="${C.gold}"/>
      <rect x="80" y="366" width="560" height="34" rx="2" fill="#9b9da1"/>
      ${range(6).map(i => `<g><circle r="5" fill="#ffe3a1" opacity="0"><animate attributeName="opacity" dur="1.8s" begin="${-i * .3}s" ${loop} values="0;1;1;0" keyTimes="0;.15;.85;1"/><animateMotion dur="1.8s" begin="${-i * .3}s" ${loop} path="M306 346C330 ${308 + i % 3 * 10} 390 ${308 + i % 3 * 10} 414 346"/></circle>
        <animate attributeName="opacity" dur="${T}s" ${loop} values="1;1;${i % 2 ? 0 : 1};${i % 2 ? 0 : 1};1" keyTimes="0;${.2 + i * .07};${.27 + i * .07};.94;1"/></g>`).join("")}
      ${[150, 235, 470, 560].map((a, i) => `<g><circle r="11" fill="${C.other}"/><path d="M-5.500 0H5.500M0 -5.500V5.500" stroke="#fff" stroke-width="2.200" stroke-linecap="round"/>
        <animateMotion dur="${3.4 + i * .5}s" begin="${-i}s" ${loop} path="M${a} 200C${a} 176 ${a + 34} 176 ${a + 34} 200S${a} 224 ${a} 200"/></g>`).join("")}
      ${enter.map((e, i) => ion(`M${[200, 300, 430, 500, 270][i]} ${[165, 135, 140, 175, 190][i]}L${[290, 325, 395, 430, 360][i]} 260L${[288, 324, 396, 430, 360][i]} 306`, T, { at: [e - .08, e + .1], ease: ".45 0 .4 1" })).join("")}
      ${label(388, 62, "Gate")}${label(96, 270, "Ion-selective membrane", 'class="sm"')}
      ${label(96, 360.5, "Source", 'class="sm"')}${label(624, 360.5, "Drain", 'class="sm" text-anchor="end"')}
      <path d="M360 356V406" stroke="#fff" stroke-width="2.5"/><circle cx="360" cy="354" r="5" fill="#fff"/>
      ${label(360, 426, "PEDOT:PSS channel", 'text-anchor="middle" class="sm"')}
      ${label(80, 484, "Drain current")}<path d="M270 440V524H640" fill="none" stroke="#b9b4a8" stroke-width="2"/>
      ${trace("tr-oect", steps, 266, 430, 378, 90, T)}`);
  };

  // One row of readings on a phone, appearing one after another
  const dots = (color, y, vals, x = 503) => vals.map((v, i) => `<rect x="${x + i * 14}" y="${y - v}" width="7" height="15" rx="3.500" fill="${color}" opacity="0">
      <animate attributeName="opacity" dur="8s" ${loop} values="0;0;1;1;0" keyTimes="0;${.08 + i * .06};${.1 + i * .06};.95;1"/></rect>`).join("");
  const drop = "M0 -11C7 -2 9 2 9 5A9 9 0 0 1 -9 5C-9 2 -7 -2 0 -11Z";

  /* --- Wearable: sweat rises from the glands into a skin patch, readings appear on a phone --- */
  const wearable = () => {
    const glands = [120, 220, 320];
    return svg("Wearable patch: sweat from the skin reaches a flexible sensor and ion readings appear on a phone", `
      <rect width="720" height="540" fill="#fbf3ea"/>
      <clipPath id="arm"><circle cx="150" cy="132" r="104"/></clipPath>
      <g clip-path="url(#arm)"><rect width="300" height="260" fill="#fff"/><path d="M10 210L300 50" stroke="#eab793" stroke-width="104"/>
        <g transform="translate(150 132) rotate(-29)"><rect x="-44" y="-28" width="88" height="56" rx="10" fill="#fff" opacity=".85"/><path d="M-30 -12H8M-30 0H8M-30 12H8" stroke="${C.gold}" stroke-width="5"/><rect x="8" y="-18" width="24" height="36" rx="4" fill="${C.ink}"/></g></g>
      <circle cx="150" cy="132" r="104" fill="none" stroke="#e2cdb9" stroke-width="3"/>
      <path d="M100 160L60 300M212 134L400 300" stroke="#d9bfa6" stroke-width="2.500" stroke-dasharray="7 7"/>
      <path d="M0 340Q180 326 360 340T720 340V540H0Z" fill="#f3c7a5"/><path d="M0 392Q180 378 360 392T720 392V540H0Z" fill="#e8ae88"/>
      ${glands.map(g => `<path d="M${g} 335C${g - 14} 365 ${g + 14} 390 ${g} 420S${g + 8} 450 ${g} 458" fill="none" stroke="#c77f58" stroke-width="13" stroke-linecap="round"/>
        ${[[-11, 474], [11, 476], [-2, 490]].map(([a, b]) => `<circle cx="${g + a}" cy="${b}" r="14" fill="#e8ae88" stroke="#c77f58" stroke-width="10"/>`).join("")}`).join("")}
      <path d="M60 336V316Q60 300 76 300H384Q400 300 400 316V336Q230 324 60 336Z" fill="#bfe0ef"/>
      <rect x="60" y="286" width="340" height="18" rx="9" fill="${C.kapton}"/><rect x="296" y="268" width="84" height="22" rx="5" fill="${C.ink}"/>
      <path d="M84 295H296" stroke="#ffe09a" stroke-width="4"/>
      ${glands.flatMap((g, i) => range(3).map(k => `<path d="${drop}" fill="#3a97c9" opacity="0">
        <animateMotion dur="3.6s" begin="${-(i * .5 + k * 1.2)}s" ${loop} path="M${g} 458C${g} 440 ${g + 14} 390 ${g} 362L${g} 322"/>
        <animate attributeName="opacity" dur="3.6s" begin="${-(i * .5 + k * 1.2)}s" ${loop} values="0;1;1;0" keyTimes="0;.1;.88;1"/></path>`)).join("")}
      ${range(3).map(i => pulse("M90 295H296", 2.4, { begin: -i * .8, width: 5, color: "#fff" })).join("")}
      <path id="air" d="M380 276C440 268 440 180 478 176" fill="none" stroke="#e8b48f" stroke-width="3" stroke-dasharray="3 9" stroke-linecap="round"/>
      ${pulse("M380 276C440 268 440 180 478 176", 1.8, { color: C.ion, len: 14 })}
      <rect x="480" y="26" width="206" height="286" rx="26" fill="${C.ink}"/><rect x="490" y="38" width="186" height="262" rx="17" fill="#fff"/>
      ${label(504, 74, "Potassium K⁺", 'class="sm" fill="#d3124f"')}${dots("#ef2560", 136, [4, 14, 26, 32, 28, 22, 20, 15, 10, 8, 3, 0])}
      <path d="M504 168H662" stroke="#ddd" stroke-width="2"/>
      ${label(504, 202, "Sodium Na⁺", 'class="sm" fill="#a85d00"')}${dots("#f39a1d", 262, [6, 3, 0, 8, 22, 14, 6, 12, 18, 24, 28, 32])}
      ${label(430, 440, "Sweat glands")}<path d="M422 432L350 470" stroke="${C.ink}" stroke-width="2"/>`);
  };

  /* --- Plantronics: ions climb from the roots past a sensor in the stem. While they stream quickly the signal
     stays high; when they slow down it falls. Everything below follows the same speed curve. --- */
  const leaf = (x, y, rot, s = 1, fill = C.leaf) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})"><path d="M0 0C24 -52 62 -34 78 -56C96 -38 126 -44 164 -8C126 14 104 12 88 34C66 18 28 38 0 0Z" fill="${fill}"/><path d="M0 0Q80 -14 150 -6M52 -8L74 -34M58 -8L80 14M98 -10L114 -28" stroke="#fff" stroke-opacity=".45" stroke-width="2.500" fill="none"/></g>`;
  const plantronics = () => {
    const T = 16, v = 135, N = 640; // loop in seconds, sap speed in px/s (always the same), steps of the sum below
    const ease = x => x * x * (3 - 2 * x);
    // Ions passing the sensor per second: about 10 in the plant at once, then only 1 or 2
    const wave = t => (t = (t % T + T) % T, .36 + 2.04 * (t < 6 ? 1 : t < 7.5 ? 1 - ease((t - 6) / 1.5) : t < 14.5 ? 0 : ease((t - 14.5) / 1.5)));
    const sum = [0];
    range(N).forEach(k => sum.push(sum[k] + wave((k + .5) * T / N) * T / N));
    const count = Math.round(sum[N] / 4) * 4;
    const length = d => { const p = document.createElementNS("http://www.w3.org/2000/svg", "path"); p.setAttribute("d", d); return p.getTotalLength(); };
    const stem = "C296 330 306 180 300 60";
    const roots = ["M170 506C230 452 292 450 296 414", "M430 500C370 456 300 450 296 414", "M304 526C300 480 296 460 296 414", "M172 458C230 462 292 450 296 414"].map(d => d + stem);
    const lengths = roots.map(length), above = length("M298 262C304 190 303 120 300 60"); // stem left above the sensor
    const riser = i => {
      const pass = sum.findIndex(x => x >= sum[N] * (i + .5) / count) * T / N, L = lengths[i % 4], end = L / v / T;
      const at = `dur="${T}s" begin="${(pass - (L - above) / v - T).toFixed(2)}s" ${loop}`, times = [0, end * .05, end * .94, end, 1].map(x => x.toFixed(4)).join(";");
      return `<g opacity="0"><circle r="10" fill="${i % 2 ? "#0f8f86" : C.ion}"/><path d="M-5 0H5M0 -5V5" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/>
        <animateMotion ${at} path="${roots[i % 4]}" calcMode="linear" keyTimes="0;${end.toFixed(4)};1" keyPoints="0;1;1"/><animate attributeName="opacity" ${at} values="0;1;1;0;0" keyTimes="${times}"/></g>`;
    };
    // Signal graph: scrolls left, its right end is "now" and follows the number of ions at the sensor
    const now = 664, wide = 230, level = t => 160 - 58 * (wave(t) - .36) / 2.04;
    const curve = "M" + range(161).map(k => { const t = -T + k * T / 80; return `${(now + t / T * wide).toFixed(1)} ${level(t).toFixed(1)}`; }).join("L");
    return svg("Plant with a sensor in its stem: the sap always rises at the same speed; with many ions in it the signal is high, with only one or two it is low", `
      <rect width="720" height="540" fill="#eef5ea"/><path d="M0 416Q360 400 720 416V540H0Z" fill="#6b4a33"/>
      <path d="M296 414C292 450 230 452 170 506M297 420C300 460 300 480 304 526M298 414C310 450 370 456 430 500M244 462C220 462 200 456 172 458M352 455C380 450 400 452 424 446" fill="none" stroke="#d9b98c" stroke-width="9" stroke-linecap="round"/>
      ${leaf(300, 330, 200, .95, "#4da56b")}${leaf(303, 180, 192, 1.15)}${leaf(300, 135, -22, .9, "#4da56b")}${leaf(300, 64, -120, .85)}${leaf(300, 64, -62, .75, "#5cb377")}
      <path d="M296 420${stem}" fill="none" stroke="${C.stem}" stroke-width="40" stroke-linecap="round"/>
      <path d="M296 420${stem}" fill="none" stroke="#a9d9a6" stroke-width="16" stroke-linecap="round"/>
      <path d="M296 262L346 246V278Z" fill="${C.kapton}"/><path d="M340 232H410V292H340Z" fill="#e8a53a"/>
      <path d="M296 262H410M352 250H410M352 274H410" stroke="#fff0c4" stroke-width="3"/>
      <rect x="406" y="228" width="58" height="68" rx="3" fill="${C.ink}"/><path d="M464 236H720V288H464Z" fill="${C.kapton}"/>
      <path d="M464 246H720M464 257H720M464 268H720M464 279H720" stroke="#ffd98c" stroke-width="3"/>
      ${range(count).map(riser).join("")}
      <path d="M300 262H720" pathLength="100" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" stroke-dasharray="7 18"><animate attributeName="stroke-dashoffset" dur="${T}s" ${loop} values="0;-400"/></path>
      <rect x="446" y="36" width="244" height="150" rx="16" fill="#fff"/>${label(466, 72, "Ion signal")}
      <clipPath id="tr-plant"><rect x="462" y="80" width="${now - 462}" height="96"/></clipPath>
      <g clip-path="url(#tr-plant)"><path d="${curve}" fill="none" stroke="${C.ion}" stroke-width="5" stroke-linejoin="round"><animateTransform attributeName="transform" type="translate" dur="${T}s" ${loop} values="0 0;-${wide} 0"/></path></g>
      <circle cx="${now}" r="8" fill="${C.ion}"><animate attributeName="cy" dur="${T}s" ${loop} values="${range(81).map(k => level(k * T / 80).toFixed(1)).join(";")}"/></circle>
      ${label(490, 330, "Sensor in the stem", 'class="sm"')}${label(470, 480, "Ions in the soil", 'fill="#fff" class="sm"')}`);
  };

  /* --- Treetronics: sensors on trees keep reading through day and night --- */
  const tree = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-17 0L-10 -170H10L17 0Z" fill="#8a5a36"/>
    ${[[-330, 62], [-265, 88], [-190, 112]].map(([t, w], i) => `<path d="M0 ${t - 60}Q${w * .35} ${t + 10} ${w} ${t + 74}Q0 ${t + 96} ${-w} ${t + 74}Q${-w * .35} ${t + 10} 0 ${t - 60}Z" fill="${["#4a9a62", "#3d8a56", "#327a4a"][i]}"/>`).reverse().join("")}
    <rect x="-20" y="-62" width="40" height="24" rx="4" fill="${C.kapton}"/><rect x="12" y="-64" width="24" height="28" rx="3" fill="${C.ink}"/></g>`;
  const treetronics = () => {
    const T = 14;
    const cycle = v => `<animate attributeName="opacity" dur="${T}s" ${loop} values="${v}" keyTimes="0;.16;.28;.42;.52;.66;.78;.92;1"/>`;
    const orb = (body, begin) => `<g>${body}<animateMotion dur="${T / 2}s" begin="${begin}s" ${loop} path="M-60 230Q360 -110 780 230L780 700H-60Z" calcMode="linear" keyTimes="0;.5;1" keyPoints="0;.36;1"/></g>`;
    return svg("Trees with sensors on their trunks, monitored day and night", `
      <rect width="720" height="540" fill="#cfe7f3"/><rect width="720" height="540" fill="#1b2747" opacity="0">${cycle("0;0;1;1;0;0;1;1;0")}</rect>
      <g fill="#fff" opacity="0">${[[60, 60], [150, 120], [250, 40], [330, 110], [400, 50], [90, 190], [430, 170]].map(([a, b]) => `<circle cx="${a}" cy="${b}" r="3"/>`).join("")}${cycle("0;0;1;1;0;0;1;1;0")}</g>
      ${orb('<circle r="34" fill="#fcb62f"/>', -.4)}${orb('<circle r="26" fill="#f4efdc"/><circle cx="-8" cy="-5" r="5" fill="#ddd5ba"/><circle cx="9" cy="8" r="4" fill="#ddd5ba"/>', -3.9)}
      <path d="M0 440Q180 410 380 436T720 430V540H0Z" fill="#8bb878"/>
      ${tree(130, 446, .72)}${tree(570, 450, .66)}${tree(322, 474, 1)}
      <rect width="720" height="540" fill="#111a35" opacity="0">${cycle("0;0;.45;.45;0;0;.45;.45;0")}</rect>
      ${[[150, 420], [342, 424], [592, 416]].map(([a, b], i) => `<circle cx="${a}" cy="${b}" r="8" fill="none" stroke="#ffb52e" stroke-width="4"><animate attributeName="r" dur="2.2s" begin="${-i * .7}s" ${loop} values="4;30"/><animate attributeName="opacity" dur="2.2s" begin="${-i * .7}s" ${loop} values="0;1;0" keyTimes="0;.15;1"/></circle>`).join("")}
      <rect x="446" y="30" width="250" height="150" rx="16" fill="#fff"/>${label(464, 66, "Day after day")}
      <clipPath id="tr-tree"><rect x="460" y="80" width="222" height="90"/></clipPath>
      <g clip-path="url(#tr-tree)"><path d="M440 124${range(4).map(() => "c18 -44 37 -44 55 0s37 44 55 0").join("")}" fill="none" stroke="#2f7d4f" stroke-width="5"><animateTransform attributeName="transform" type="translate" dur="${T / 2}s" ${loop} values="0 0;-110 0"/></path></g>`);
  };

  /* --- Vision: people and plants are measured, watched continuously, and cared for early --- */
  const bust = (skin, clothes, more) => `<path d="M-66 90C-66 40 -44 34 -14 28H14C44 34 66 40 66 90Z" fill="${clothes}"/><path d="M-12 8H12V30Q0 42 -12 30Z" fill="${skin}"/><path d="M-12 14Q0 24 12 14V20Q0 30 -12 20Z" fill="#000" opacity=".12"/>
    <ellipse cy="-14" rx="25" ry="29" fill="${skin}"/><g fill="${C.ink}"><circle cx="-9" cy="-14" r="2.6"/><circle cx="9" cy="-14" r="2.6"/></g><path d="M-8 0Q0 7 8 0" fill="none" stroke="${C.ink}" stroke-width="2.4" stroke-linecap="round"/>${more}`;
  const portraits = {
    human: ["Human", "#dcecf5", bust("#eab793", "#3a7ca5", `<path d="M-26 -14C-32 -50 -8 -52 4 -48C26 -50 30 -30 26 -14C22 -26 14 -32 4 -32C-10 -30 -20 -28 -26 -14Z" fill="#3a2a20"/>
      <g transform="translate(42 58) rotate(18)"><rect x="-15" y="-11" width="30" height="22" rx="5" fill="#fff"/><path d="M-10 -5H3M-10 0H3M-10 5H3" stroke="${C.gold}" stroke-width="2.6"/><rect x="2" y="-7" width="9" height="14" rx="2" fill="${C.ink}"/></g>`)],
    plant: ["Plant", "#e6f1e0", `<path d="M-90 46Q0 36 90 46V90H-90Z" fill="#6b4a33"/><path d="M0 52C-4 10 4 -20 0 -44" fill="none" stroke="${C.stem}" stroke-width="10" stroke-linecap="round"/>
      ${leaf(0, 14, 200, .36, "#4da56b")}${leaf(0, -16, 190, .4)}${leaf(1, -24, -24, .36, "#4da56b")}${leaf(0, -42, -118, .34)}${leaf(0, -42, -58, .32, "#5cb377")}
      <path d="M0 14L16 8V20Z" fill="${C.kapton}"/><rect x="14" y="6" width="18" height="16" fill="#e8a53a"/><rect x="30" y="3" width="13" height="22" rx="2" fill="${C.ink}"/><rect x="43" y="7" width="44" height="14" fill="${C.kapton}"/>`],
    doctor: ["Doctor", "#fbe6d6", bust("#f0c3a0", "#fff", `<path d="M-14 28L0 52L14 28L20 30L4 90H-4L-20 30Z" fill="#5b8fc4"/><path d="M-20 31L-4 90M20 31L4 90" stroke="#cfd6dc" stroke-width="2.5"/>
      <path d="M-22 32C-24 56 -16 66 -16 66M22 32C24 50 22 56 22 60" fill="none" stroke="${C.ink}" stroke-width="3.5" stroke-linecap="round"/><circle cx="22" cy="65" r="6" fill="${C.ink}"/>
      <path d="M-26 6C-36 -20 -30 -48 0 -48S36 -20 26 6C26 -10 22 -24 10 -30C-4 -24 -20 -24 -24 -12C-26 -4 -25 0 -26 6Z" fill="#6b3f2a"/>`)],
    farmer: ["Farmer", "#dff0f7", `<path d="M-90 40Q0 26 90 40V90H-90Z" fill="#8bb878"/>` + bust("#a9683f", "#e9a820", `<path d="M-30 90V60H30V90ZM-28 62L-24 32H-16L-14 62ZM28 62L24 32H16L14 62Z" fill="#2d6f73"/>
      <path d="M-22 -30C-22 -62 22 -62 22 -30Z" fill="#d9b06a"/><ellipse cy="-30" rx="46" ry="8" fill="#c99a52"/><path d="M-22 -34Q0 -28 22 -34" fill="none" stroke="#8a5a36" stroke-width="4"/>
      <g transform="translate(26 62) rotate(-10)"><rect x="-22" y="-16" width="44" height="32" rx="4" fill="${C.ink}"/><rect x="-18" y="-12" width="36" height="24" rx="2" fill="#fff"/><path d="M-14 4L-6 -4L2 2L13 -7" fill="none" stroke="#2f7d4f" stroke-width="3"/></g>`)],
  };
  const round = (x, id, y = 104, scale = 1, below = 222) => { const [name, bg, body] = portraits[id]; return `<clipPath id="v-${id}"><circle r="80"/></clipPath><g transform="translate(${x} ${y}) scale(${scale})"><circle r="80" fill="${bg}"/><g clip-path="url(#v-${id})">${body}</g></g>${label(x, below, name, 'text-anchor="middle"')}`; };
  // Radio waves leaving a sensor
  const waves = (x, y) => range(3).map(i => `<path transform="translate(${x} ${y}) rotate(-45)" d="M${9 + i * 8} ${-8 - i * 5}Q${15 + i * 10} 0 ${9 + i * 8} ${8 + i * 5}" fill="none" stroke="${C.ion}" stroke-width="4" stroke-linecap="round" opacity=".15"><animate attributeName="opacity" dur="2.4s" begin="${i * .3 - 2.4}s" ${loop} values=".15;1;.15;.15" keyTimes="0;.2;.55;1"/></path>`).join("");
  const sense = () => svg("A person wearing a sensor patch and a plant with a sensor in its stem", `
    ${round(92, "human")}
    ${round(268, "plant")}
    ${waves(146, 146)}${waves(306, 104)}`, "360 256");
  const beat = "h20l6 -8l7 8h7l6 -26l8 40l7 -14h19", rise = "c14 -30 26 -30 40 0s26 30 40 0";
  // The same data, summed up more and more: raw signals (Mins), a trend (Hours), one bar per day (Days)
  const monitor = () => {
    const T = 15, stage = (i, body) => { // stage i is on for 5 s, then is squeezed to the left while the next one takes over
      const k = [i / 3, i / 3 + .04, i / 3 + .3, i / 3 + 1 / 3].map(x => +x.toFixed(4)), times = `keyTimes="0;${k.join(";")};1"`;
      return `<g opacity="0"><animate attributeName="opacity" dur="${T}s" ${loop} values="0;0;1;1;0;0" ${times}/><g transform="translate(124 0)"><g><animateTransform attributeName="transform" type="scale" dur="${T}s" ${loop} values="1 1;1 1;1 1;1 1;.3 1;.3 1" ${times}/><g transform="translate(-124 0)">${body}</g></g></g></g>`;
    };
    const rows = [["#e0245a", 62, x => 10 * Math.sin(x / 26) - 6 * Math.sin(x / 11)], ["#2f7d4f", 146, x => 20 * Math.cos(x / 32)]];
    const trend = ([color, y, f]) => `${range(34).map(k => `<circle cx="${127 + k * 5.8}" cy="${(y + f(k * 5.8) + 13 * Math.sin(k * 2.4)).toFixed(1)}" r="2.6" fill="${color}" opacity=".35"/>`).join("")}
      <path d="M${range(40).map(k => `${127 + k * 5} ${(y + f(k * 5)).toFixed(1)}`).join("L")}" pathLength="100" fill="none" stroke="${color}" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="100 200"><animate attributeName="stroke-dashoffset" dur="${T}s" ${loop} values="100;100;0;0" keyTimes="0;.36;.5;1"/></path>`;
    const days = ([color, y], row) => [[40, 43, 39, 42, 44, 40, 26], [44, 41, 45, 43, 40, 42, 24]][row].map((h, i) => { const t = .69 + i * .018, b = y + 28; return `<rect x="${128 + i * 28}" width="18" rx="4" y="${b - h}" height="${h}" fill="${i == 6 ? C.ion : color}"><animate attributeName="height" dur="${T}s" ${loop} values="0;0;${h};${h}" keyTimes="0;${t.toFixed(3)};${(t + .04).toFixed(3)};1"/><animate attributeName="y" dur="${T}s" ${loop} values="${b};${b};${b - h};${b - h}" keyTimes="0;${t.toFixed(3)};${(t + .04).toFixed(3)};1"/></rect>`; }).join("");
    const live = (d, y, color, dur) => `<path d="M124 ${y}${d.repeat(4)}" fill="none" stroke="${color}" stroke-width="4.5" stroke-linejoin="round"><animateTransform attributeName="transform" type="translate" dur="${dur}s" ${loop} values="0 0;-80 0"/></path>`;
    const on = (i, attr, off, lit) => `<animate attributeName="${attr}" dur="${T}s" ${loop} calcMode="discrete" values="${range(3).map(k => k == i ? lit : off).join(";")}" keyTimes="0;.3333;.6667"/>`;
    return svg("One screen sums up the signals of people and plants: live signals over minutes, a trend over hours and one bar per day over days", `
    <rect x="14" y="8" width="332" height="190" rx="22" fill="${C.ink}"/><rect x="24" y="18" width="312" height="170" rx="14" fill="#fff"/><path d="M24 103H336" stroke="#e4e0d8" stroke-width="2"/>
    ${label(40, 66, "Human", 'class="sm"')}${label(40, 152, "Plant", 'class="sm"')}<clipPath id="v-screen"><rect x="122" y="20" width="206" height="166"/></clipPath>
    <g clip-path="url(#v-screen)">${stage(0, live(beat, 62, "#e0245a", 2.5) + live(rise, 146, "#2f7d4f", 5))}${stage(1, rows.map(trend).join(""))}${stage(2, rows.map(days).join(""))}</g>
    <path d="M30 216H330" stroke="#cfc9bc" stroke-width="4" stroke-linecap="round"/>${[60, 180, 300].map((x, i) => `<circle cx="${x}" cy="216" r="6" fill="#cfc9bc"/><text x="${x}" y="248" text-anchor="middle" class="sm" fill="#77716a">${["Mins", "Hours", "Days"][i]}${on(i, "fill", "#77716a", "#c2410c")}</text>`).join("")}
    <circle cx="60" cy="216" r="9" fill="${C.ion}"><animate attributeName="cx" dur="${T}s" ${loop} values="60;60;180;180;300;300;60" keyTimes="0;.3;.36;.63;.7;.97;1"/></circle>`, "360 256");
  };
  const tick = (x, y, begin) => `<g transform="translate(${x} ${y})"><circle r="17" fill="#2f7d4f" stroke="#fff" stroke-width="4"/><path d="M-7 0L-2 6L8 -6" fill="none" stroke="#fff" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" pathLength="10" stroke-dasharray="10 20"><animate attributeName="stroke-dashoffset" dur="5s" begin="${begin}s" ${loop} values="10;0;0;-10" keyTimes="0;.12;.88;1"/></path></g>`;
  const care = () => svg("A doctor and a farmer act early", `
    ${round(92, "doctor")}
    ${round(268, "farmer")}
    ${tick(150, 44, -4)}${tick(326, 44, -3.4)}`, "360 256");

  /* --- Research page: the same vision in more detail --- */
  // A portrait with a close-up of its sensor; (x, y) = where the sensor sits on the portrait
  const closeUp = (name, id, x, y, text, body) => svg(name, `${round(96, id, 98, 1.125, 220)}
    <circle cx="${x}" cy="${y}" r="26" fill="none" stroke="${C.ink}" stroke-width="2.5"/><path d="M${x} ${y - 26}L262 23M${x} ${y + 26}L262 173" stroke="${C.ink}" stroke-width="2" stroke-dasharray="6 6"/>
    <clipPath id="z-${id}"><circle r="74"/></clipPath><g transform="translate(270 98)"><circle r="76" fill="#fff"/><g clip-path="url(#z-${id})">${body}</g><circle r="75" fill="none" stroke="${C.ink}" stroke-width="2.5"/></g>
    ${waves(324, 44)}${label(270, 220, text, 'text-anchor="middle" class="sm"')}`, "360 236");
  const humanSensor = () => closeUp("A person wearing a sensor patch; the close-up shows sweat rising from the skin into the sensor", "human", 143, 163, "Wearable sensor", `
    <rect x="-80" y="-80" width="160" height="160" fill="#fbf3ea"/><path d="M-80 16Q0 4 80 16V80H-80Z" fill="#f3c7a5"/><path d="M-80 46Q0 34 80 46V80H-80Z" fill="#e8ae88"/>
    <path d="M-54 14V2Q-54 -6 -46 -6H46Q54 -6 54 2V14Q0 6 -54 14Z" fill="#bfe0ef"/><rect x="-54" y="-18" width="108" height="14" rx="7" fill="${C.kapton}"/><path d="M-44 -11H16" stroke="#ffe09a" stroke-width="4"/><rect x="14" y="-34" width="32" height="20" rx="4" fill="${C.ink}"/>
    ${[-34, 0, 34].flatMap((g, i) => range(2).map(k => `<path d="${drop}" fill="#3a97c9" opacity="0"><animateMotion dur="3.6s" begin="${-(i * .6 + k * 1.8)}s" ${loop} path="M${g} 82V8"/><animate attributeName="opacity" dur="3.6s" begin="${-(i * .6 + k * 1.8)}s" ${loop} values="0;1;1;0" keyTimes="0;.1;.88;1"/></path>`)).join("")}
    ${pulse("M-44 -11H16", 1.8, { color: "#fff", width: 4, len: 14 })}`);
  const plantSensor = () => closeUp("A plant with a sensor in its stem; the close-up shows ions rising past the sensor", "plant", 122, 112, "Sensor in the stem", `
    <rect x="-80" y="-80" width="160" height="160" fill="#eef5ea"/><path d="M-26 -80V80" stroke="${C.stem}" stroke-width="52"/><path d="M-26 -80V80" stroke="#a9d9a6" stroke-width="28"/>
    <path d="M-26 0L10 -12V12Z" fill="${C.kapton}"/><rect x="6" y="-18" width="26" height="36" fill="#e8a53a"/><path d="M-22 0H32" stroke="#fff0c4" stroke-width="3"/><rect x="30" y="-25" width="24" height="50" rx="3" fill="${C.ink}"/><rect x="54" y="-15" width="30" height="30" fill="${C.kapton}"/>
    ${range(4).map(i => ion(`M${i % 2 ? -34 : -18} 90V-90`, 4, { begin: -i, color: i % 2 ? "#0f8f86" : C.ion })).join("")}`);
  // Phone with the four readings; below it the same signal over minutes, hours and days
  const readings = () => {
    const T = 12, x = [34, 140, 246];
    const hours = t => 392 - 24 * Math.sin(t / 88 * Math.PI) + 5 * Math.sin(t / 9);
    return svg("A phone shows sodium, potassium, pH and glucose readings; the signals are followed over minutes, hours and days", `
    <rect x="66" y="4" width="228" height="304" rx="30" fill="${C.ink}"/><rect x="76" y="14" width="208" height="284" rx="21" fill="#fff"/>
    ${[["Sodium Na⁺", "#a85d00", "#f39a1d", [4, 2, 0, 3, 8, 6, 5, 9, 12, 14, 15, 16]], ["Potassium K⁺", "#d3124f", "#ef2560", [8, 12, 16, 15, 13, 11, 10, 7, 5, 4, 2, 0]],
       ["pH", "#2f7d4f", "#43a868", [7, 8, 7, 6, 7, 8, 8, 7, 6, 7, 7, 8]], ["Glucose", "#2b6fa8", "#4a90cc", [0, 2, 5, 10, 14, 16, 14, 11, 8, 6, 4, 3]]]
      .map(([name, ink, color, vals], i) => `${label(98, 45 + i * 69, name, `class="sm" fill="${ink}"`)}${dots(color, 71 + i * 69, vals, 98)}${i ? `<path d="M90 ${21 + i * 69}H270" stroke="#e4e0d8" stroke-width="2"/>` : ""}`).join("")}
    <path d="M180 316V338M172 330L180 338L188 330" fill="none" stroke="${C.ion}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>
    <path d="M22 350V436H124l5 -8l6 16l5 -8H230l5 -8l6 16l5 -8H342" fill="none" stroke="#a9a397" stroke-width="2.5" stroke-linejoin="round"/>
    <clipPath id="v-time"><rect x="24" y="344" width="0" height="92"><animate attributeName="width" dur="${T}s" ${loop} values="0;318;318" keyTimes="0;.5;1"/></rect></clipPath>
    <g clip-path="url(#v-time)" fill="none" stroke="${C.ion}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"><path d="M${x[0]} 402h10l5 -7l6 7h5l5 -26l7 40l6 -14h10l5 -7l6 7h4l5 -26l7 40l4 -14"/>
      <path d="M${range(23).map(k => `${x[1] + k * 4} ${hours(k * 4).toFixed(1)}`).join("L")}"/>${[34, 38, 33, 40, 44, 39, 35].map((h, i) => `<rect x="${x[2] + 2 + i * 13}" y="${434 - h}" width="8" height="${h}" rx="3" fill="${C.ion}" stroke="none"/>`).join("")}</g>
    ${["Mins", "Hours", "Days"].map((t, i) => label(x[i] + 46, 466, t, 'text-anchor="middle" class="sm"')).join("")}`, "360 472");
  };
  // A portrait with a chart: the signal starts to drop, someone acts, and it recovers
  const early = (name, id, begin) => svg(name, `${round(96, id, 98, 1.125, 220)}
    <rect x="206" y="42" width="144" height="112" rx="16" fill="#fff" stroke="#d9d4c8" stroke-width="2.5"/><path d="M222 74H334" stroke="#a9d3b7" stroke-width="3" stroke-dasharray="6 6"/>
    <path d="M222 74C240 72 252 82 270 112" fill="none" stroke="${C.ion}" stroke-width="5" stroke-linecap="round"/><path d="M270 112C286 136 298 78 334 74" fill="none" stroke="#2f7d4f" stroke-width="5" stroke-linecap="round"/>
    ${tick(274, 118, begin)}`, "360 236");
  const doctor = () => early("A doctor sees an early change in the signal and acts on it", "doctor", -4);
  const farmer = () => early("A farmer sees an early change in the signal and acts on it", "farmer", -3.4);

  /* --- Put the figures on the page --- */
  const figures = { biosensors, wearable, plantronics, treetronics, sense, monitor, care, humanSensor, plantSensor, readings, doctor, farmer };
  const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const seen = new IntersectionObserver(es => es.forEach(e => e.isIntersecting ? e.target.unpauseAnimations() : e.target.pauseAnimations()));
  const put = (box, html) => {
    box.innerHTML = html;
    const s = box.firstElementChild;
    if (still) { s.setCurrentTime(6); s.pauseAnimations(); } else seen.observe(s);
  };
  document.querySelectorAll("[data-figure]").forEach(f => put(f, figures[f.dataset.figure]()));

  if (!document.querySelector(".hero-photos")) return; // the rest is for the home page only

  /* --- Banner photos take turns; clicking the photo shows the next one and restarts the 6 seconds --- */
  const photos = [...document.querySelectorAll(".hero-photos div")];
  let shown = 0, timer;
  const wait = () => { clearTimeout(timer); if (!still) timer = setTimeout(next, 6000); };
  const next = () => { photos[shown].classList.remove("on"); photos[shown = (shown + 1) % photos.length].classList.add("on"); wait(); };
  document.querySelector(".hero-next").onclick = next;
  wait();

  /* --- Wide screens: one area open at a time. Phones: all four are stacked and open. --- */
  const topics = [...document.querySelectorAll(".topic")], phone = matchMedia("(max-width:900px)");
  const open = t => topics.forEach(x => { x.classList.toggle("on", x === t); x.querySelector("button").setAttribute("aria-expanded", phone.matches || x === t); });
  topics.forEach(t => t.querySelector("button").onclick = () => open(t));
  phone.onchange = () => open(document.querySelector(".topic.on"));
  open(topics[0]);
})();
