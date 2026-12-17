import { detail, line, part } from "./draw";
import type { Clip, Pose } from "./rig";

/* ---------- astronaut riding the rocket ---------- */
const RINK = "#2a1522", CREAM = "#fdf3e1", CREAM_D = "#dcbfae", ORANGE = "#f58b20", ORANGE_D = "#d4650f";
const RED = "#ee3a2c", RED_D = "#b52222", BLUE = "#2f7ff0", BLUE_D = "#174dae";
const ink = (d: string, fill: string, w = 4) => `<path d="${d}" fill="${fill}" stroke="${RINK}" stroke-width="${w}" stroke-linejoin="round"/>`;
const mark = (d: string, w = 2.5, c = RINK) => detail(d, w, c);
// Limb segment between any two points; the next segment sits between outline and color.
// cuff = also ink the far end, for a sleeve or trouser edge.
const seg = (x1: number, y1: number, x2: number, y2: number, w: number, c: string, next = "", cuff = false) => {
  const a = Math.atan2(y2 - y1, x2 - x1), q = w / 2 + 2, dx = q * Math.sin(a), dy = -q * Math.cos(a);
  return `${line(x1, y1, x2, y2, RINK, w + 8)}${next}${line(x1, y1, x2, y2, c, w)}${cuff ? mark(`M${x2 + dx} ${y2 + dy}A${q} ${q} 0 0 1 ${x2 - dx} ${y2 - dy}`, 4) : ""}`;
};

// Drawn flat (nose to the right), then tilted to climb.
const TILT = "rotate(-28 165 215)";
const HULL = "M96 186C130 166 182 161 216 176C244 188 264 202 277 215C264 228 244 242 216 254C182 269 130 264 96 244C91 226 91 204 96 186z";
const rocketBack = () => `
  ${part("flame", 74, 215, `${ink("M76 196C52 190 40 196 26 190C32 198 34 200 36 204C20 204 4 210 -8 222C10 224 22 228 34 236C32 240 30 244 26 250C44 246 56 240 76 234z", "#f7941d")}
    ${part("flameCore", 74, 215, `<path d="M74 203C54 200 44 206 34 211C26 213 18 217 10 221C26 221 38 225 48 231C56 232 66 230 74 227z" fill="#ffd21f"/>`)}`)}
  ${part("finTop", 124, 178, `${ink("M134 172C112 168 94 152 70 146C66 160 78 182 98 194z", RED)}<path d="M98 192C82 182 70 164 71 150C82 168 100 180 124 182z" fill="${RED_D}"/>`)}
  ${part("finBottom", 130, 254, `${ink("M112 248C104 268 94 280 78 290C76 298 82 300 88 299C116 298 142 284 154 262z", RED)}<path d="M84 297C112 294 136 280 150 263L138 260C124 278 106 290 84 297z" fill="${RED_D}"/>`)}
  ${part("nozzle", 90, 215, `${ink("M70 196C66 208 66 222 70 234L84 238V192z", CREAM)}<path d="M69 224L82 228V236L71 233z" fill="${CREAM_D}"/>${ink("M82 190H98V240H82C78 226 78 204 82 190z", BLUE_D)}${mark("M90 192C87 206 87 224 90 238")}`)}`;
const rocketFront = () => `
  <clipPath id="hull"><path d="${HULL}"/></clipPath>
  <g clip-path="url(#hull)">
    <path d="${HULL}" fill="${CREAM}"/><path d="M90 236C150 256 220 246 280 212V280H90z" fill="${CREAM_D}"/>
    <path d="M230 160C240 196 240 234 230 270H290V160z" fill="${RED}"/><path d="M236 240C252 234 266 225 280 212V270H228z" fill="${RED_D}"/>
    <path d="M214 160C224 196 224 234 214 270H230C240 234 240 196 230 160z" fill="${BLUE}"/><path d="M219 246L235 240L230 270H213z" fill="${BLUE_D}"/>
    <path d="M88 160H110C104 196 104 234 110 270H88z" fill="${BLUE}"/><path d="M88 234L107 240L110 270H88z" fill="${BLUE_D}"/>
    ${mark("M110 160C104 196 104 234 110 270M214 160C224 196 224 234 214 270M230 160C240 196 240 234 230 270", 3.5)}
    <path d="M120 180C140 172 168 169 190 171" stroke="#fff" stroke-width="4" stroke-linecap="round"/>
  </g>
  <path d="${HULL}" stroke="${RINK}" stroke-width="4" stroke-linejoin="round"/>
  ${part("window", 188, 218, `<circle cx="188" cy="218" r="25" fill="${RED}" stroke="${RINK}" stroke-width="4"/><circle cx="188" cy="218" r="17" fill="${CREAM}" stroke="${RINK}" stroke-width="3"/><circle cx="188" cy="218" r="11" fill="${BLUE}" stroke="${RINK}" stroke-width="3"/><circle cx="185" cy="214" r="3" fill="#fff"/><circle cx="191" cy="218" r="1.600" fill="#fff"/>`)}
  ${mark("M132 248l5 1M141 250l4 0M256 203l5 5", 2.5)}`;

// Same lengths and widths as nearArm, so both arms read as one pair.
const farArm = () => part("armFar", 168, 155, seg(168, 155, 185, 149, 23, ORANGE_D,
  part("forearmFar", 188, 147, seg(191, 146, 202, 137, 20, CREAM, part("handFar", 204, 135, `
    ${[RINK, CREAM].map((c, i) => `<path d="M205 128L203 121M212 127L214 119M217 132L223 126M202 134L197 130" stroke="${c}" stroke-width="${i ? 8 : 16}" stroke-linecap="round"/><circle cx="209" cy="132" r="${i ? 10.5 : 14.5}" fill="${c}"/>`).join("")}${mark("M208 125l1 4M214 127l-2 3", 2)}`))), true));
const nearArm = () => part("armNear", 121, 166, seg(121, 166, 137, 174, 23, ORANGE,
  part("forearmNear", 140, 176, `${seg(143, 178, 157, 181, 20, CREAM)}${part("handNear", 160, 181, `<g transform="translate(-16 -3)">${ink("M172 172C184 168 198 174 198 180C202 184 200 189 197 190C196 196 188 198 178 196C170 194 168 180 172 172z", CREAM)}<path d="M170 176h8v17h-8z" fill="${CREAM}"/>${mark("M197 180q-6-1-10 1M196 190q-5-2-9-1")}</g>`)}<path d="M146 187Q156 191 168 191" stroke="${CREAM_D}" stroke-width="4" stroke-linecap="round"/>`), true)
  + part("patch", 128, 168, `<g transform="translate(-3 -1) rotate(26 128 168)">${ink("M119 161h17v14h-17z", CREAM, 3)}${mark("M124 165v6M130 165v6", 2.5)}</g>`));
const nearLeg = () => part("legNear", 124, 200, seg(124, 200, 144, 207, 29, ORANGE,
  part("shinNear", 147, 210, seg(147, 213, 146, 223, 23, CREAM, part("footNear", 147, 227, `<g transform="translate(-8 -13)">
    ${ink("M142 232H168C170 240 184 242 184 254C184 262 176 263 168 261L146 254C140 252 140 242 142 232z", CREAM)}<path d="M143 246C154 252 168 258 182 256C180 261 174 261 168 259L147 252C144 251 143 249 143 246z" fill="${CREAM_D}"/><path d="M144.500 226h21.500v10h-21.500z" fill="${CREAM}"/></g>`))), true)
  + part("kneePatch", 148, 208, `<g transform="translate(-8 -3) rotate(18 148 209)">${ink("M137 203q11-4 22 0v11q-11 4-22 0z", CREAM, 3)}${mark("M142 207h12M142 211h12", 2)}</g>`));

const helmet = () => part("head", 140, 148, `
  ${part("earL", 76, 92, ink("M84 70C66 70 62 84 64 96C66 112 74 116 84 114z", CREAM_D))}${part("earR", 206, 92, ink("M198 70C214 72 218 84 216 96C214 110 206 116 198 114z", CREAM_D))}
  ${ink("M141 22C184 22 208 52 208 88C208 126 180 152 141 152S72 126 72 88C72 52 98 22 141 22z", CREAM)}
  <path d="M74 98C80 128 108 142 142 142S200 126 206 98C204 130 178 150 141 150S78 130 74 98z" fill="${CREAM_D}"/>
  <path d="M88 60C98 38 118 28 141 28S186 40 196 62C184 46 164 38 141 38S100 46 88 60z" fill="#fff"/>
  ${mark("M94 46l7-6M106 36h.1", 3.5)}
  ${ink("M144 50C178 50 196 66 196 92C196 120 174 137 144 137S92 120 92 92C92 66 110 50 144 50z", CREAM, 3.5)}
  ${part("visor", 144, 94, `${ink("M144 57C172 57 189 71 189 93C189 116 170 130 144 130S99 116 99 93C99 71 116 57 144 57z", "#3d1a33", 3.5)}
    <path d="M101 96C112 116 172 118 187 98C185 116 168 128 144 128S103 116 101 96z" fill="#2b1025"/>
    ${part("glint", 172, 80, `<ellipse cx="172" cy="78" rx="6" ry="9.500" fill="#fff"/><circle cx="172" cy="96" r="3.800" fill="#fff"/>`)}
    <path d="M110 110C115 117 122 121 130 123M136 124.500h1" stroke="#fff" stroke-width="3.500" stroke-linecap="round"/>`)}
  ${ink("M80 64C90 72 92 112 84 124C76 116 72 104 72 90S74 70 80 64zM202 64C192 72 190 112 198 124C206 116 209 104 209 90S208 70 202 64z", CREAM, 3.5)}`);

const torso = () => `
  ${part("backpack", 100, 176, `${ink("M108 136H92C76 138 70 152 70 170V198C70 208 78 212 88 212H110z", CREAM)}<path d="M72 190C82 198 96 200 108 200V210H88C78 210 72 206 72 198z" fill="${CREAM_D}"/>${ink("M86 154C94 154 97 161 97 169S94 184 86 184S76 177 76 169S78 154 86 154z", "#1f8a80", 3)}${mark("M81 164h10M81 173h10", 2.5)}`)}
  ${ink("M112 142C100 162 98 194 108 208C120 220 152 218 162 200C170 184 170 158 166 142z", ORANGE)}
  <path d="M104 196C118 208 150 206 163 190C162 206 148 214 132 214C114 214 108 208 104 196z" fill="${ORANGE_D}"/>
  ${ink("M144 152h20v15h-20z", CREAM, 3)}${part("chestLight", 154, 159, `<circle cx="154" cy="159.500" r="4" fill="#1f8a80" stroke="${RINK}" stroke-width="2"/>`)}
`;

// Speed lines live outside the ride so they can stream past it.
const streaks: [y: number, x: number, length: number][] = [[70, 60, 34], [118, 250, 22], [40, 150, 26], [270, 110, 30], [318, 230, 24], [165, 40, 18]];
export const rocketRide = () => `<g transform="${TILT}">${streaks.map(([y, x, w], i) => part(`streak${i + 1}`, 0, 0, `<path d="M${x} ${y}h${w}" stroke="#8fa3c4" stroke-width="4" stroke-linecap="round"/>`)).join("")}</g>
  ${part("ride", 165, 205, `
    <g transform="${TILT}">${rocketBack()}</g>
    ${part("rider", 124, 200, farArm())}
    <g transform="${TILT}">${rocketFront()}</g>
    ${part("rider", 124, 200, torso())}${nearLeg()}${part("rider", 124, 200, helmet() + nearArm())}`)}`;


// Clips: p runs 0..1 and every wave fits a whole number of times, so the loops never jump.
const wave = (p: number, times: number, shift = 0) => Math.sin(Math.PI * 2 * (p * times + shift));
// Speed lines run from nose to tail, fading in and out at the ends.
const stream = (p: number, laps: number): Pose => Object.fromEntries(streaks.map(([, x], i) => {
  const f = ((330 - x) / 420 + p * (laps + (i % 2))) % 1;
  return [`streak${i + 1}`, { x: 330 - f * 420 - x, o: .75 * Math.min(1, 6 * f, 6 * (1 - f)) }];
}));

export const cruise: Clip = { ms: 3200, at: p => ({
  ...stream(p, 2), ride: { y: 5 * wave(p, 1), r: 1.5 * wave(p, 1, .2) },
  flame: { sx: 1 + .08 * wave(p, 8), sy: 1 + .05 * wave(p, 11) }, flameCore: { sx: 1 + .12 * wave(p, 9, .3) },
  armFar: { r: 4 * wave(p, 2) }, forearmFar: { r: 14 * wave(p, 3) }, head: { r: 3 * wave(p, 1, .1) }, shinNear: { r: 8 * wave(p, 2, .3) },
}) };

export const holdOn: Clip = { ms: 2000, at: p => {
  const buck = .5 + .5 * wave(p, 2), shake = wave(p, 13), lean = 4 - 9 * buck;
  return {
    ...stream(p, 5), ride: { x: 1.6 * shake, y: 5 * wave(p, 2, .1) + 1.4 * wave(p, 17), r: 4 * wave(p, 1) },
    flame: { sx: 1.04 + .1 * wave(p, 9), sy: 1.08 + .08 * wave(p, 14) }, flameCore: { sx: 1 + .13 * wave(p, 11, .3) },
    rider: { r: lean }, head: { r: -2 - 7 * buck + 2 * shake, x: -2 }, backpack: { r: -5 * buck, x: -2 * buck }, armNear: { r: -lean }, // arm cancels the lean: the hand keeps its grip
    armFar: { r: 44 - lean }, forearmFar: { r: 30 }, finTop: { r: 2 * shake }, finBottom: { r: -2 * shake },
  };
} };
