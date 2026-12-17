import { detail, line, part } from "./draw";
import type { Pose } from "./rig";

/* ---------- alien: plain comic-strip green man. Flat color, thin line, black eyes, no face otherwise ---------- */
const SKIN = "#6abf2c", SKIN_D = "#4c9a1f", LINE = "#14290c";
const skinShape = (d: string) => `<path d="${d}" fill="${SKIN}" stroke="${LINE}" stroke-width="3" stroke-linejoin="round"/>`;
// Noodle limb: one flat color, thin line, no visible joint.
const noodle = (x: number, y1: number, y2: number, w: number, next: string) => `${line(x, y1, x, y2, LINE, w + 5.5)}${next}${line(x, y1, x, y2, SKIN, w)}`;
type Side = "L" | "R"; // left / right of the drawing
let eyes = 0; // clip-path ids must be unique on the page
const alienEye = (side: Side, d: 1 | -1) => {
  const X = (n: number) => 150 + d * n, id = `eye${eyes++}`;
  const almond = `M${X(45)} 78C${X(30)} 72 ${X(9)} 87 ${X(7)} 106C${X(7)} 114 ${X(16)} 115 ${X(26)} 110C${X(39)} 103 ${X(49)} 88 ${X(45)} 78z`;
  return part(`eye${side}`, X(27), 94, `
    <clipPath id="${id}"><path d="${almond}"/></clipPath>
    <path d="${almond}" fill="#0a0b0d"/>
    <g clip-path="url(#${id})">${part(`lid${side}`, X(27), 66, `<path d="M${X(0)} 40H${X(60)}V66L${X(0)} 78z" fill="${SKIN_D}"/>${detail(`M${X(60)} 66L${X(0)} 78`, 3, LINE)}`)}</g>
    <path d="${almond}" stroke="${LINE}" stroke-width="2"/>`);
};
export const alienHead = () => part("head", 150, 146, `
  ${skinShape("M132 153C132 146 130 141 124 136C104 120 94 100 94 78C94 46 118 24 150 24S206 46 206 78C206 100 196 120 176 136C170 141 168 146 168 153")}
  <path d="M178 32C212 56 210 108 172 136C192 108 198 66 178 32z" fill="${SKIN_D}" opacity=".55"/>
  <path d="M133.500 148h33v10h-33z" fill="${SKIN}"/>
  ${alienEye("L", -1)}${alienEye("R", 1)}
  ${part("mouth", 150, 126, detail("M139 124q11 8 22 0", 3, LINE))}
  ${part("mouthOpen", 150, 127, `<ellipse cx="150" cy="127" rx="9" ry="8" fill="#0a0b0d"/><path d="M144 131q6-5 12 0-6 5-12 0z" fill="#d0574f"/>`, true)}`);

export const alienArm = (s: Side, x: number) => { const o = s === "L" ? -1 : 1;
  const hand = (c: string, w: number) => `<ellipse cx="${x}" cy="223" rx="9.5" ry="12" fill="${c}" stroke="${c}" stroke-width="${w}"/><path d="M${x - o * 6} 219l${-o * 6} 7" stroke="${c}" stroke-width="${6 + w}" stroke-linecap="round"/>`;
  return part(`arm${s}`, x, 172, noodle(x, 172, 191, 16, part(`forearm${s}`, x, 193, noodle(x, 193, 213, 16, part(`hand${s}`, x, 215, hand(LINE, 5) + hand(SKIN, 0))))))
    + `<circle cx="${x - o * 8}" cy="174" r="9.500" fill="${SKIN}"/>`; }; // hides the shoulder line so the arm grows out of the body
const alienLeg = (s: Side, x: number, d: 1 | -1) => part(`leg${s}`, x, 238, noodle(x, 238, 254, 20,
  part(`shin${s}`, x, 256, noodle(x, 256, 268, 19,
    part(`foot${s}`, x, 274, `<g transform="translate(0 -28)">${skinShape(`M${x - d * 9.5} 298H${x + d * 9.5}q${d * 4} 5 ${d * 13} 9q${d * 6} 10 ${-d * 4} 10H${x - d * 8}q${-d * 4}-9 ${-d * .5}-19z`)}<path d="M${x - 8.5} 290h17v11h-17z" fill="${SKIN}"/></g>`)))));
export const alienBody = () => `${skinShape("M132 151C131 160 120 161 115 170C108 186 108 202 109 216C111 242 128 253 150 253S189 242 191 216C192 202 192 186 185 170C180 160 169 160 168 151z")}
  <path d="M176 164C186 190 186 232 162 251C182 248 189 236 189 214C190 196 188 172 176 164z" fill="${SKIN_D}" opacity=".55"/>`;
export const alien = () => `<g transform="translate(0 28)">${part("body", 150, 238, `
  ${alienLeg("L", 130, -1)}${alienLeg("R", 170, 1)}${alienBody()}
  ${alienHead()}${alienArm("L", 121)}${alienArm("R", 179)}`)}</g>`;


export const armsOut = (a: number, f: number): Pose => ({ armL: { r: a }, forearmL: { r: f }, armR: { r: -a }, forearmR: { r: -f } });
const lids = (y: number): Pose => ({ lidL: { y }, lidR: { y } });

export const alienPoses = {
  stand: armsOut(20, -8),
  comeOn: { mouth: { o: 0 }, mouthOpen: { o: 1 }, ...armsOut(128, 34), legL: { r: 16 }, legR: { r: -16 }, body: { y: -4 } },
  lean: { armL: { r: 12 }, armR: { r: -70 }, forearmR: { r: 66 }, head: { r: 9 }, body: { r: 4 }, legR: { r: -8 } },
  owDamn: { ...lids(24), mouth: { sy: -1 }, armL: { r: 30 }, forearmL: { r: -118 }, armR: { r: -30 }, forearmR: { r: 118 }, head: { r: -8, y: 3 } },
} satisfies Record<string, Pose>;
