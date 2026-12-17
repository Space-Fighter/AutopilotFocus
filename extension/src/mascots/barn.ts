import { detail, INK, part, shape } from "./draw";

/* ---------- barn: about 130 wide, stands on y = 0 ---------- */
const BARN = "#c8352c", BARN_D = "#962420", TRIM = "#fdf3e1";
const barnDoor = (s: string, x: number) => part(`door${s}`, x < 0 ? -19 : 19, -18, `<path d="M${x} 0V-36H${x + 19}V0z" fill="${BARN_D}" stroke="${INK}" stroke-width="3"/><path d="M${x + 3.500} -3.500V-32.500H${x + 15.500}V-3.500zL${x + 15.500} -32.500M${x + 3.500} -32.500L${x + 15.500} -3.500" stroke="${TRIM}" stroke-width="2.800" stroke-linejoin="round"/>`);
export const barn = () => `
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
