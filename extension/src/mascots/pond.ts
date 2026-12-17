import { detail, INK, line, part } from "./draw";
import type { Pose } from "./rig";

/* ---------- pond: about 160 wide, centered on (0, 0) ---------- */
const WATER = "M-70 -4C-66 -20 -38 -21 -16 -23C10 -26 40 -24 56 -15C74 -8 73 8 54 14C34 22 8 19 -14 23C-38 26 -74 18 -70 -4z";
const pad = (n: number, x: number, y: number, s: number, flower = false) => part(`pad${n}`, x, y, `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 0L12 -3C10 -7 -12 -8 -13 0C-12 7 12 7 13 2z" fill="#4fa84b" stroke="${INK}" stroke-width="2.500" stroke-linejoin="round"/><path d="M-7 -1h5" stroke="#8fd47a" stroke-width="2" stroke-linecap="round"/>${flower ? `
  <path d="M-2 -2C-11 -3 -12 -8 -11 -10C-7 -10 -4 -8 -2 -5C-5 -10 -4 -14 -2 -16C1 -14 3 -10 1 -5C3 -8 6 -10 10 -10C11 -7 9 -3 1 -2z" fill="#ff9ec4" stroke="${INK}" stroke-width="2" stroke-linejoin="round"/><circle cx="-.5" cy="-4" r="2" fill="#ffd45c"/>` : ""}</g>`);
const reed = (n: number, x: number, y: number, h: number, lean: number) => part(`reed${n}`, x, y, `${detail(`M${x} ${y}q${lean / 2} ${-h / 2} ${lean} ${-h}`, 5)}${detail(`M${x} ${y}q${lean / 2} ${-h / 2} ${lean} ${-h}`, 2.2, "#5aa545")}${line(x + lean, y - h, x + lean * 1.15, y - h - 11, INK, 8.5)}${line(x + lean, y - h, x + lean * 1.15, y - h - 11, "#8a5430", 4.5)}`);
const blade = (x: number, y: number, dx: number, h: number) => `<path d="M${x - 2.500} ${y}Q${x + dx * .2} ${y - h * .6} ${x + dx} ${y - h}Q${x + dx * .6 + 2} ${y - h * .4} ${x + 3} ${y}z" fill="#4c9a45" stroke="${INK}" stroke-width="2.200" stroke-linejoin="round"/>`;
const stone = (x: number, y: number, s: number) => `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-10 4C-12 -4 -5 -8 1 -7C8 -7 12 -1 10 4C6 7 -6 7 -10 4z" fill="#9aa3ad" stroke="${INK}" stroke-width="2.800"/><path d="M-5 -2q3-3 7-2" stroke="#d5dbe0" stroke-width="2" stroke-linecap="round"/></g>`;
export const pond = () => `
  <linearGradient id="pond" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8fe3ea"/><stop offset=".45" stop-color="#3fb0d8"/><stop offset="1" stop-color="#1f6fb5"/></linearGradient>
  <clipPath id="pondc"><path d="${WATER}"/></clipPath>
  <path d="${WATER}" fill="#2f6f35" stroke="#2f6f35" stroke-width="20" stroke-linejoin="round"/>
  <path d="${WATER}" fill="#e2c98f" stroke="${INK}" stroke-width="13" stroke-linejoin="round"/><path d="${WATER}" stroke="#e2c98f" stroke-width="7.500" stroke-linejoin="round"/>
  <path d="${WATER}" fill="url(#pond)" stroke="${INK}" stroke-width="2.500"/>
  <g clip-path="url(#pondc)">
    <path d="M-72 -6C-40 -24 30 -26 62 -10L62 -30H-72z" fill="#1c5c94" opacity=".35"/>
    ${[1, 2].map(n => part(`ripple${n}`, 14, 3, `<ellipse cx="14" cy="3" rx="30" ry="9" stroke="#e9fdff" stroke-width="2"/>`)).join("")}
    ${part("glints", 0, 0, `<path d="M-44 -8h16M-20 -13h9M8 -14h18M34 -6h11M-34 11h12M-8 14h22M38 8h8" stroke="#fff" stroke-width="2.500" stroke-linecap="round" opacity=".85"/>`)}
  </g>
  ${reed(1, -56, -14, 30, -7)}${reed(2, -48, -18, 40, 2)}${reed(3, -40, -19, 27, 8)}${blade(-62, -10, -11, 20)}${blade(-44, -18, 10, 22)}${blade(-53, -15, -2, 26)}
  ${pad(1, -30, 4, 1, true)}${pad(2, -6, -8, .7)}${pad(3, 42, -4, .85, true)}
  ${stone(62, 14, 1)}${stone(48, 20, .7)}${blade(70, 9, 9, 17)}${blade(66, 8, 1, 21)}${blade(-60, 19, -6, 13)}${blade(-55, 20, 4, 15)}`;
export const pondAt = (clock: number): Pose => {
  const ring = (k: number) => ({ sx: .15 + k, sy: .15 + k, o: .8 * (1 - k) * Math.min(1, k * 6) });
  return {
    ripple1: ring(clock / 2800 % 1), ripple2: ring((clock / 2800 + .5) % 1), glints: { x: 4 * Math.sin(clock / 900), o: .7 + .3 * Math.sin(clock / 500) },
    ...Object.fromEntries([1, 2, 3].flatMap(n => [[`reed${n}`, { r: 4 * Math.sin(clock / 800 + n * .6) }], [`pad${n}`, { y: 1.2 * Math.sin(clock / 700 + n * 2) }]])),
  };
};
