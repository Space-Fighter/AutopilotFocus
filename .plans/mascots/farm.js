// Farm sketches. Uses the drawing helpers from sketches.html. Animals face right with their feet on y = 0.
/* ---------- cow ---------- */
const HIDE = "#fffdf8", SPOT = "#1d1c22", MUZZLE = "#f9c9c0";
const COW_W = 3; // one soft line width for the whole cow

const BODY = "M33 -44C28 -59 9 -67 -10 -66C-35 -65 -51 -50 -50 -32C-49 -15 -36 -9 -17 -8C0 -7 19 -7 30 -12C41 -18 39 -32 33 -44z";
const cowLeg = (n, x) => part(`leg${n}`, x, -14, `<path d="M${x - 5} -16C${x - 4.500} -10 ${x - 5} -6 ${x - 5} -3C${x - 5} 1 ${x + 5} 1 ${x + 5} -3C${x + 5} -6 ${x + 4.500} -10 ${x + 5} -16" fill="${HIDE}" stroke="${INK}" stroke-width="${COW_W}" stroke-linecap="round"/><path d="M${x - 5} -4C${x - 2} -5.500 ${x + 2} -5.500 ${x + 5} -4C${x + 5.500} 1.500 ${x - 5.500} 1.500 ${x - 5} -4z" fill="${SPOT}"/>`);
const horn = (d) => shape(`M${d * 5} -20C${d * 12} -21 ${d * 14} -29 ${d * 9} -36C${d * 8} -39 ${d * 11} -40 ${d * 13} -38C${d * 21} -31 ${d * 20} -20 ${d * 12} -15z`, "#f1e3c4", COW_W);
const cowEar = (n, d) => part(`ear${n}`, d * 15, -10, shape(`M${d * 14} -14C${d * 20} -18 ${d * 28} -18 ${d * 34} -15C${d * 35} -8 ${d * 26} -2 ${d * 16} -5z`, HIDE, COW_W) + `<path d="M${d * 20} -11C${d * 24} -13 ${d * 28} -13 ${d * 30} -12C${d * 28} -8 ${d * 24} -7 ${d * 20} -8z" fill="${MUZZLE}"/>`);

/** Plump cow: body from the side, face to the front. Head end is on the right, feet on y = 0, about 110 units long. */
const cow = (id = uid++) => `
  ${part("tail", -48, -38, `${detail("M-48 -38C-56 -46 -62 -38 -60 -30C-59 -24 -62 -20 -66 -19", COW_W)}<path d="M-64 -23C-60 -20 -62 -13 -69 -11C-75 -10 -76 -14 -73 -17C-71 -20 -68 -23 -64 -23z" fill="${SPOT}"/>`)}
  ${cowLeg("1", -24)}${cowLeg("2", 24)}
  ${part("belly", 0, -8, `<clipPath id="cowBody${id}"><path d="${BODY}"/></clipPath>
    <path d="${BODY}" fill="${HIDE}"/>
    <g clip-path="url(#cowBody${id})" fill="${SPOT}">
      <path d="M-16 -70C-18 -60 -10 -56 -13 -48C-16 -41 -10 -35 -4 -39C2 -43 0 -48 6 -51C13 -54 12 -62 14 -70z"/>
      <path d="M-54 -42C-48 -46 -40 -44 -38 -38C-36 -32 -42 -30 -40 -24C-38 -17 -44 -12 -52 -12z"/>
      <path d="M-17 -27C-13 -31 -8 -27 -5 -28C0 -29 3 -24 0 -20C-2 -16 -7 -19 -10 -16C-14 -13 -20 -16 -19 -20C-19 -23 -19 -25 -17 -27z"/>
    </g>
    <path d="${BODY}" stroke="${INK}" stroke-width="${COW_W}"/>`)}
  ${cowLeg("3", -36)}${cowLeg("4", 12)}
  ${part("head", 36, -40, `<g transform="translate(38 -52)">
    ${horn(-1)}${horn(1)}${cowEar("L", -1)}${cowEar("R", 1)}
    ${shape("M-18 -10C-19 -27 19 -27 18 -10C17 1 12 6 11 16C6 22 -6 22 -11 16C-12 6 -17 1 -18 -10z", HIDE, COW_W)}
    <path d="M3 -21.500C10 -22 16.500 -17 16.500 -10C16 -6 14 -8 12 -11C10 -14 6 -13 3 -16C1 -18 1 -21 3 -21.500z" fill="${SPOT}"/>
    ${part("face", 0, 0, `
      ${part("eyes", 0, -4, `<circle cx="-7.500" cy="-3" r="2.500" fill="${INK}"/><circle cx="7.500" cy="-3" r="2.500" fill="${INK}"/>`)}
      ${part("grass", 8, 22, detail("M8 23C13 24 16 28 17 32M6 24C9 27 10 31 9 35", 2.5, "#8fd14f"))}
      ${part("muzzle", 0, 17, `${shape("M-9 8C9 7 18 9 18 17C18 26 9 27 0 27C-9 27 -18 26 -18 17C-18 11 -15 8 -9 8z", MUZZLE, COW_W)}<circle cx="-5" cy="16" r="1.900" fill="${INK}"/><circle cx="5" cy="16" r="1.900" fill="${INK}"/>`)}`)}</g>`)}`;

/** Grazing (stare = 0) to staring up at the sky (stare = 1). offset keeps the herd out of step. */
function cowAt(clock, stare, offset) {
  const c = clock + offset * 2900, calm = 1 - stare;
  // Mostly head down; now and then it comes up to chew.
  const up = Math.min(1, Math.max(0, 2.5 * Math.sin(c / 2300) - .6)), low = calm * (1 - up);
  return {
    tail: { r: 14 * Math.sin(c / 420) },
    belly: { sy: 1 + .012 * Math.sin(c / 600) },
    head: { x: 3 * low, y: 27 * low + 1.5 * calm * Math.sin(c / 330) - 5 * stare, r: 7 * low * Math.sin(c / 900) - 10 * stare },
    face: { y: 2 * low - 5 * stare },
    muzzle: { x: calm * 1.6 * Math.sin(c / 130), sy: 1 + calm * .06 * Math.sin(c / 65) + .12 * stare },
    grass: { r: 10 * Math.sin(c / 130) },
    eyes: { sy: Math.sin(c / 900) > .993 ? .1 : 1 + .35 * stare, sx: 1 + .2 * stare }, // blink; wide open for the UFO
    earL: { r: -16 * Math.max(0, Math.sin(c / 500)) ** 6 - 12 * stare }, earR: { r: 16 * Math.max(0, Math.sin(c / 500 + 2)) ** 6 + 12 * stare },
  };
}

/* ---------- chicken: about 50 tall ---------- */
const FEATHERS = [["#fbf7ee", "#d9d2c4"], ["#c9743a", "#9c5226"], ["#f0c67a", "#cf9c4b"]]; // white, brown, golden
const chickenLeg = (n, x) => part(`leg${n}`, x, -13, `${line(x, -13, x, -2, INK, 5.5)}${line(x, -13, x, -2, "#f2a02e", 2.5)}${detail(`M${x - 4} -1h10`, 4)}${detail(`M${x - 3} -1h8`, 1.8, "#f2a02e")}`);
const chicken = (kind = 0) => { const [c, d] = FEATHERS[kind]; return part("body", 0, -12, `
  ${chickenLeg("L", -3)}${chickenLeg("R", 6)}
  ${part("tail", -14, -24, shape("M-10 -18C-22 -20 -29 -30 -27 -42C-22 -40 -20 -38 -18 -35C-18 -39 -16 -41 -13 -43C-9 -36 -6 -30 -4 -26z", d, 3))}
  ${shape("M-19 -26C-21 -13 -8 -8 3 -9C16 -10 22 -19 19 -31C10 -24 -6 -24 -19 -26z", c, 3)}
  ${part("head", 10, -22, `
    ${shape("M9 -44C6 -50 11 -54 14 -50C15 -56 21 -55 21 -50C25 -52 27 -47 23 -43z", "#e5352b", 2.5)}
    ${part("beak", 23, -39, shape("M22 -43L33 -38L22 -35z", "#f2a02e", 2.5))}
    ${shape("M22 -36C27 -34 27 -27 23 -27C20 -27 19 -32 20 -36z", "#e5352b", 2.5)}
    <path d="M2 -20C6 -30 5 -46 15 -47C24 -47 26 -38 22 -33C19 -29 21 -24 19 -18z" fill="${c}"/>
    ${detail("M3 -25C6 -33 6 -46 15 -47C24 -47 26 -38 22 -33C20 -30 20 -28 19.500 -25", 3)}
    <circle cx="18" cy="-41" r="2.200" fill="${INK}"/><circle cx="18.700" cy="-41.800" r=".7" fill="#fff"/>`)}
  ${part("wing", 6, -23, shape("M8 -22C2 -28 -11 -26 -16 -20C-13 -18 -12 -17 -9 -17C-8 -14 -5 -13 -2 -14C4 -12 9 -16 8 -22z", d, 2.5))}`); };

/** Pecking around (panic = 0) or flapping in panic (panic = 1). */
function chickenAt(clock, panic, offset) {
  const c = clock + offset * 910, calm = 1 - panic;
  const down = calm * Math.max(0, Math.min(1, 1.6 * Math.sin(c / 700))), peck = down * (.82 + .18 * Math.sin(c / 70));
  const flap = Math.sin(c / 38), hop = Math.abs(Math.sin(c / 130));
  return {
    body: { r: 24 * peck - 6 * panic, y: -13 * hop * panic, x: 5 * panic * Math.sin(c / 190) },
    head: { r: 78 * peck + panic * 8 * Math.sin(c / 60) },
    legL: { r: -24 * peck + panic * 34 * Math.sin(c / 60) }, legR: { r: -24 * peck - panic * 34 * Math.sin(c / 60) },
    wing: { r: panic * (40 + 45 * flap), sy: 1 + .3 * panic }, tail: { r: 5 * Math.sin(c / 260) }, beak: { r: 10 * panic * (1 + flap) },
  };
}

/* ---------- pond: about 160 wide, centered on (0, 0) ---------- */
const WATER = "M-70 -4C-66 -20 -38 -21 -16 -23C10 -26 40 -24 56 -15C74 -8 73 8 54 14C34 22 8 19 -14 23C-38 26 -74 18 -70 -4z";
const pad = (n, x, y, s, flower) => part(`pad${n}`, x, y, `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 0L12 -3C10 -7 -12 -8 -13 0C-12 7 12 7 13 2z" fill="#4fa84b" stroke="${INK}" stroke-width="2.500" stroke-linejoin="round"/><path d="M-7 -1h5" stroke="#8fd47a" stroke-width="2" stroke-linecap="round"/>${flower ? `
  <path d="M-2 -2C-11 -3 -12 -8 -11 -10C-7 -10 -4 -8 -2 -5C-5 -10 -4 -14 -2 -16C1 -14 3 -10 1 -5C3 -8 6 -10 10 -10C11 -7 9 -3 1 -2z" fill="#ff9ec4" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/><circle cx="-.5" cy="-4" r="2" fill="#ffd45c"/>` : ""}</g>`);
const reed = (n, x, y, h, lean) => part(`reed${n}`, x, y, `${detail(`M${x} ${y}q${lean / 2} ${-h / 2} ${lean} ${-h}`, 5)}${detail(`M${x} ${y}q${lean / 2} ${-h / 2} ${lean} ${-h}`, 2.2, "#5aa545")}${line(x + lean, y - h, x + lean * 1.15, y - h - 11, INK, 8.5)}${line(x + lean, y - h, x + lean * 1.15, y - h - 11, "#8a5430", 4.5)}`);
const blade = (x, y, dx, h) => `<path d="M${x - 2.500} ${y}Q${x + dx * .2} ${y - h * .6} ${x + dx} ${y - h}Q${x + dx * .6 + 2} ${y - h * .4} ${x + 3} ${y}z" fill="#4c9a45" stroke="${INK}" stroke-width="2.200" stroke-linejoin="round"/>`;
const stone = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-10 4C-12 -4 -5 -8 1 -7C8 -7 12 -1 10 4C6 7 -6 7 -10 4z" fill="#9aa3ad" stroke="${INK}" stroke-width="2.800"/><path d="M-5 -2q3-3 7-2" stroke="#d5dbe0" stroke-width="2" stroke-linecap="round"/></g>`;
const pond = () => { const id = `pond${uid++}`; return `
  <linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fe3ea"/><stop offset=".45" stop-color="#3fb0d8"/><stop offset="1" stop-color="#1f6fb5"/></linearGradient>
  <clipPath id="${id}c"><path d="${WATER}"/></clipPath>
  <path d="${WATER}" fill="#2f6f35" stroke="#2f6f35" stroke-width="20" stroke-linejoin="round"/>
  <path d="${WATER}" fill="#e2c98f" stroke="${INK}" stroke-width="13" stroke-linejoin="round"/><path d="${WATER}" stroke="#e2c98f" stroke-width="7.500" stroke-linejoin="round"/>
  <path d="${WATER}" fill="url(#${id})" stroke="${INK}" stroke-width="2.500"/>
  <g clip-path="url(#${id}c)">
    <path d="M-72 -6C-40 -24 30 -26 62 -10L62 -30H-72z" fill="#1c5c94" opacity=".35"/>
    ${[1, 2].map(n => part(`ripple${n}`, 14, 3, `<ellipse cx="14" cy="3" rx="30" ry="9" stroke="#e9fdff" stroke-width="2"/>`)).join("")}
    ${part("glints", 0, 0, `<path d="M-44 -8h16M-20 -13h9M8 -14h18M34 -6h11M-34 11h12M-8 14h22M38 8h8" stroke="#fff" stroke-width="2.500" stroke-linecap="round" opacity=".85"/>`)}
  </g>
  ${reed(1, -56, -14, 30, -7)}${reed(2, -48, -18, 40, 2)}${reed(3, -40, -19, 27, 8)}${blade(-62, -10, -11, 20)}${blade(-44, -18, 10, 22)}${blade(-53, -15, -2, 26)}
  ${pad(1, -30, 4, 1, true)}${pad(2, -6, -8, .7)}${pad(3, 42, -4, .85, true)}
  ${stone(62, 14, 1)}${stone(48, 20, .7)}${blade(70, 9, 9, 17)}${blade(66, 8, 1, 21)}${blade(-60, 19, -6, 13)}${blade(-55, 20, 4, 15)}`; };
const pondAt = clock => {
  const ring = k => ({ sx: .15 + k, sy: .15 + k, o: .8 * (1 - k) * Math.min(1, k * 6) });
  return {
    ripple1: ring(clock / 2800 % 1), ripple2: ring((clock / 2800 + .5) % 1), glints: { x: 4 * Math.sin(clock / 900), o: .7 + .3 * Math.sin(clock / 500) },
    ...Object.fromEntries([1, 2, 3].flatMap(n => [[`reed${n}`, { r: 4 * Math.sin(clock / 800 + n * .6) }], [`pad${n}`, { y: 1.2 * Math.sin(clock / 700 + n * 2) }]])),
  };
};

/* ---------- barn: about 130 wide, stands on y = 0 ---------- */
const BARN = "#c8352c", BARN_D = "#962420", TRIM = "#fdf3e1";
const barnDoor = (s, x) => part(`door${s}`, x < 0 ? -19 : 19, -18, `<path d="M${x} 0V-36H${x + 19}V0z" fill="${BARN_D}" stroke="${INK}" stroke-width="3"/><path d="M${x + 3.500} -3.500V-32.500H${x + 15.500}V-3.500zL${x + 15.500} -32.500M${x + 3.500} -32.500L${x + 15.500} -3.500" stroke="${TRIM}" stroke-width="2.800" stroke-linejoin="round"/>`);
const barn = () => `
  ${shape("M46 0C44 -28 45 -56 46 -82C47 -98 71 -98 72 -82C73 -56 74 -28 72 0C64 2 54 2 46 0z", "#a9b3bd", 3.5)}<path d="M62 -1C64 -30 64 -60 62 -92C69 -90 70.500 -86 70.500 -81C71.500 -56 72 -28 70.500 -1z" fill="#808b97"/>
  ${shape("M44 -80C44 -103 74 -103 74 -80q-15 5 -30 0z", "#5f6b78", 3.5)}${detail("M47 -58q12 4 24 0M47 -36q12 4 24 0M47 -14q12 4 24 0", 2, "#5f6b78")}
  ${shape("M-43 0C-46 -18 -45 -34 -45 -48C-40 -62 -36 -70 -29 -77C-20 -84 -9 -89 0 -92C9 -89 20 -84 29 -77C36 -70 40 -62 45 -48C45 -34 46 -18 43 0C15 2 -15 2 -43 0z", BARN, 3.5)}
  ${detail("M-33 -2C-35 -24 -34 -46 -33 -66M-24 -2C-25 -30 -24 -54 -22 -78M24 -2C25 -30 24 -54 22 -78M33 -2C35 -24 34 -46 33 -66", 1.8, BARN_D)}
  <path d="M-51 -41C-46 -58 -42 -71 -33 -80C-23 -88 -10 -94 0 -98C10 -94 23 -88 33 -80C42 -71 46 -58 51 -41" stroke="${INK}" stroke-width="13" stroke-linejoin="round" stroke-linecap="round"/><path d="M-51 -41C-46 -58 -42 -71 -33 -80C-23 -88 -10 -94 0 -98C10 -94 23 -88 33 -80C42 -71 46 -58 51 -41" stroke="#5b4a52" stroke-width="6.500" stroke-linejoin="round" stroke-linecap="round"/>
  ${part("loftLight", 0, -61, `<circle cx="0" cy="-61" r="19" fill="#ffd45c" opacity=".25"/><path d="M-8 -52V-64C-8 -73 8 -73 8 -64V-52z" fill="#ffd45c"/>`)}
  <path d="M-8 -52V-64C-8 -73 8 -73 8 -64V-52z" stroke="${INK}" stroke-width="7"/><path d="M-8 -52V-64C-8 -73 8 -73 8 -64V-52zM0 -70V-52M-8 -60H8" stroke="${TRIM}" stroke-width="2.800"/>
  <path d="M-19 0V-36H19V0z" fill="#3a1a16"/>${part("doorLight", 0, -18, `<path d="M-19 0V-36H19V0z" fill="#ffc24d"/>`, true)}
  ${barnDoor("L", -19)}${barnDoor("R", 0)}
  <path d="M-21 0V-38H21V0" stroke="${INK}" stroke-width="6.500" stroke-linejoin="round"/><path d="M-21 0V-38H21V0" stroke="${TRIM}" stroke-width="3" stroke-linejoin="round"/>`;

/* ---------- whole farm: 360 wide, spots picked at random ---------- */
const any = (a, b) => a + Math.random() * (b - a);
const shuffle = list => list.map(v => [Math.random(), v]).sort((a, b) => a[0] - b[0]).map(([, v]) => v);
/** Spots: [x, y, size, face]. y is up from the bottom edge. */
function farmLayout() {
  const side = () => (Math.random() < .5 ? 1 : -1);
  const spots = shuffle([[64, -92, .55], [296, -92, .55], [56, -22, .78], [304, -22, .78]]); // two far, two near
  const [p, ...herd] = spots;
  const yard = shuffle([[136, -46], [180, -44], [224, -46], [142, -12], [182, -9], [220, -12]]).slice(0, 5);
  return {
    barn: [Math.random() < .5 ? any(62, 92) : any(262, 292), -142, .8, 1],
    pond: [p[0] + (p[0] < 180 ? any(6, 16) : any(-16, -6)), p[1] - 4, p[2] * .9, side()],
    cows: herd.map(([x, y, s]) => [x + any(-8, 8), y + any(-4, 4), s, side()]),
    chickens: yard.map(([x, y]) => [x + any(-4, 4), y + any(-4, 4), y < -30 ? .52 : .64, side()]).sort((a, b) => a[1] - b[1]),
  };
}
const put = (name, [x, y, s, face], art) => `<g data-rig="${name}" transform="translate(${x} ${y}) scale(${s * face} ${s})">${art}</g>`;
const tuft = (x, y) => `<path d="M${x - 7} ${y - 6}L${x - 2} ${y}L${x} ${y - 10}L${x + 2} ${y}L${x + 7} ${y - 7}" stroke="#2c6a33" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`;
function farm(l) {
  return `
    ${[[28, 46], [96, 118], [150, 30], [238, 74], [318, 40], [342, 150], [20, 170], [205, 130]].map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${1.4 + i % 3 * .7}" fill="#c9d4ea"/>`).join("")}
    <g transform="translate(0 420)">
      <circle cx="180" cy="1250" r="1426" fill="#6fb7ff" opacity=".1"/><circle cx="180" cy="1250" r="1412" fill="#6fb7ff" opacity=".18"/>
      <circle cx="180" cy="1250" r="1400" fill="#3f8f43" stroke="${INK}" stroke-width="4"/>
      <path d="M-10 -126Q180 -151 370 -126" stroke="#63b354" stroke-width="5" opacity=".7"/>
      ${[[20, -112], [150, -116], [214, -104], [340, -116], [118, -66], [246, -70], [14, -60], [348, -58], [106, -6], [258, -4]].map(([x, y]) => tuft(x, y)).join("")}
      ${put("barn", l.barn, barn())}${[...l.cows.map((c, i) => [c, "cow" + i, cow()]), [l.pond, "pond", pond()]].sort((a, b) => a[0][1] - b[0][1]).map(([at, name, art]) => put(name, at, art)).join("")}
      <ellipse cx="180" cy="-74" rx="38" ry="7" fill="#2c6a33"/>
      <g transform="translate(180 -108)"><rect x="-32" y="-32" width="64" height="64" rx="16" fill="#fff" stroke="${INK}" stroke-width="4"/><g stroke="#4c5664" stroke-width="4"><circle r="17"/><ellipse rx="7.500" ry="17"/><path d="M-17 0H17"/></g></g>
      ${l.chickens.map((c, i) => put("chicken" + i, c, chicken(i % 3))).join("")}
    </g>`;
}
