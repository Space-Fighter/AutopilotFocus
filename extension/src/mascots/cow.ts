import { detail, INK, part, shape } from "./draw";
import type { Pose } from "./rig";

const HIDE = "#fffdf8", SPOT = "#1d1c22", MUZZLE = "#f9c9c0";
const W = 3; // one soft line width for the whole cow

const BODY = "M33 -44C28 -59 9 -67 -10 -66C-35 -65 -51 -50 -50 -32C-49 -15 -36 -9 -17 -8C0 -7 19 -7 30 -12C41 -18 39 -32 33 -44z";
const cowLeg = (n: string, x: number) => part(`leg${n}`, x, -14, `<path d="M${x - 5} -16C${x - 4.500} -10 ${x - 5} -6 ${x - 5} -3C${x - 5} 1 ${x + 5} 1 ${x + 5} -3C${x + 5} -6 ${x + 4.500} -10 ${x + 5} -16" fill="${HIDE}" stroke="${INK}" stroke-width="${W}" stroke-linecap="round"/><path d="M${x - 5} -4C${x - 2} -5.500 ${x + 2} -5.500 ${x + 5} -4C${x + 5.500} 1.500 ${x - 5.500} 1.500 ${x - 5} -4z" fill="${SPOT}"/>`);
const horn = (d: number) => shape(`M${d * 5} -20C${d * 12} -21 ${d * 14} -29 ${d * 9} -36C${d * 8} -39 ${d * 11} -40 ${d * 13} -38C${d * 21} -31 ${d * 20} -20 ${d * 12} -15z`, "#f1e3c4", W);
const cowEar = (n: string, d: number) => part(`ear${n}`, d * 15, -10, shape(`M${d * 14} -14C${d * 20} -18 ${d * 28} -18 ${d * 34} -15C${d * 35} -8 ${d * 26} -2 ${d * 16} -5z`, HIDE, W) + `<path d="M${d * 20} -11C${d * 24} -13 ${d * 28} -13 ${d * 30} -12C${d * 28} -8 ${d * 24} -7 ${d * 20} -8z" fill="${MUZZLE}"/>`);

/** Plump cow: body from the side, face to the front. Head end is on the right, feet on y = 0, about 110 units long. */
export const cow = (id = 0) => `
  ${part("tail", -48, -38, `${detail("M-48 -38C-56 -46 -62 -38 -60 -30C-59 -24 -62 -20 -66 -19", W)}<path d="M-64 -23C-60 -20 -62 -13 -69 -11C-75 -10 -76 -14 -73 -17C-71 -20 -68 -23 -64 -23z" fill="${SPOT}"/>`)}
  ${cowLeg("1", -24)}${cowLeg("2", 24)}
  ${part("belly", 0, -8, `<clipPath id="cowBody${id}"><path d="${BODY}"/></clipPath>
    <path d="${BODY}" fill="${HIDE}"/>
    <g clip-path="url(#cowBody${id})" fill="${SPOT}">
      <path d="M-16 -70C-18 -60 -10 -56 -13 -48C-16 -41 -10 -35 -4 -39C2 -43 0 -48 6 -51C13 -54 12 -62 14 -70z"/>
      <path d="M-54 -42C-48 -46 -40 -44 -38 -38C-36 -32 -42 -30 -40 -24C-38 -17 -44 -12 -52 -12z"/>
      <path d="M-17 -27C-13 -31 -8 -27 -5 -28C0 -29 3 -24 0 -20C-2 -16 -7 -19 -10 -16C-14 -13 -20 -16 -19 -20C-19 -23 -19 -25 -17 -27z"/>
    </g>
    <path d="${BODY}" stroke="${INK}" stroke-width="${W}"/>`)}
  ${cowLeg("3", -36)}${cowLeg("4", 12)}
  ${part("head", 36, -40, `<g transform="translate(38 -52)">
    ${horn(-1)}${horn(1)}${cowEar("L", -1)}${cowEar("R", 1)}
    ${shape("M-18 -10C-19 -27 19 -27 18 -10C17 1 12 6 11 16C6 22 -6 22 -11 16C-12 6 -17 1 -18 -10z", HIDE, W)}
    <path d="M3 -21.500C10 -22 16.500 -17 16.500 -10C16 -6 14 -8 12 -11C10 -14 6 -13 3 -16C1 -18 1 -21 3 -21.500z" fill="${SPOT}"/>
    ${part("face", 0, 0, `
      ${part("eyes", 0, -4, `<circle cx="-7.500" cy="-3" r="2.500" fill="${INK}"/><circle cx="7.500" cy="-3" r="2.500" fill="${INK}"/>`)}
      ${part("grass", 8, 22, detail("M8 23C13 24 16 28 17 32M6 24C9 27 10 31 9 35", 2.5, "#8fd14f"))}
      ${part("muzzle", 0, 17, `${shape("M-9 8C9 7 18 9 18 17C18 26 9 27 0 27C-9 27 -18 26 -18 17C-18 11 -15 8 -9 8z", MUZZLE, W)}<circle cx="-5" cy="16" r="1.900" fill="${INK}"/><circle cx="5" cy="16" r="1.900" fill="${INK}"/>`)}`)}</g>`)}`;

/** Grazing (stare = 0) to staring up at the sky (stare = 1). offset keeps the herd out of step. */
export function cowAt(clock: number, stare: number, offset: number): Pose {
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
