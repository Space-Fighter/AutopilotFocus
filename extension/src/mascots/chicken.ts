import { detail, INK, line, part, shape } from "./draw";
import type { Pose } from "./rig";

/* ---------- chicken: about 50 tall ---------- */
const FEATHERS: [string, string][] = [["#fbf7ee", "#d9d2c4"], ["#c9743a", "#9c5226"], ["#f0c67a", "#cf9c4b"]]; // white, brown, golden
const chickenLeg = (n: string, x: number) => part(`leg${n}`, x, -13, `${line(x, -13, x, -2, INK, 5.5)}${line(x, -13, x, -2, "#f2a02e", 2.5)}${detail(`M${x - 4} -1h10`, 4)}${detail(`M${x - 3} -1h8`, 1.8, "#f2a02e")}`);
export const chicken = (kind = 0) => { const [c, d] = FEATHERS[kind % 3]!; return part("body", 0, -12, `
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
export function chickenAt(clock: number, panic: number, offset: number): Pose {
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
