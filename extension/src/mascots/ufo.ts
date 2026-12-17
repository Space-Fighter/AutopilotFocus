import { alienArm, alienBody, alienHead } from "./alien";
import { detail, INK, part, shape } from "./draw";

/* ---------- UFO ---------- */
const light = (n: number, x: number, y: number) => part(`light${n}`, x, y, `<ellipse cx="${x}" cy="${y}" rx="15" ry="10" fill="#ffc24d" opacity=".28"/><ellipse cx="${x}" cy="${y}" rx="8" ry="5.500" fill="#ffc24d" stroke="${INK}" stroke-width="3"/><path d="M${x - 3} ${y - 1.5}h3" stroke="#fff3cf" stroke-width="2" stroke-linecap="round"/>`);
// cargo: art shown in the dome next to the pilot once the "cargo" part is posed visible.
export const ufo = (cargo = "") => `
  <linearGradient id="beamFade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#d8ff7a" stop-opacity=".95"/><stop offset="1" stop-color="#b9ee5a" stop-opacity=".12"/></linearGradient>
  ${part("beam", 150, 182, `<path d="M122 178h56l52 146H70z" fill="url(#beamFade)" opacity=".6"/><path d="M134 178h32l28 146h-88z" fill="url(#beamFade)" opacity=".7"/>
    ${part("beamRings", 150, 250, `<path d="M106 224q44 13 88 0M93 260q57 16 114 0M81 296q69 19 138 0" stroke="#efffc4" stroke-width="3" stroke-linecap="round" opacity=".7"/>`)}`)}
  ${part("ship", 150, 150, `
    ${part("domeBack", 150, 124, `<path d="M96 126C96 46 204 46 204 126z" fill="#24384a"/>`)}
    ${part("cargo", 184, 110, cargo, true)}
    ${part("pilot", 150, 128, `<g transform="translate(90 58) scale(.4)"><g>${alienBody()}</g>${alienHead()}${alienArm("L", 122)}${alienArm("R", 178)}</g>`)}
    ${part("dome", 204, 124, `<path d="M96 126C96 46 204 46 204 126z" fill="#8fd6c2" opacity=".2"/><path d="M96 126C96 46 204 46 204 126" stroke="${INK}" stroke-width="4"/><path d="M107 106C111 90 119 80 130 74M104 117v-1" stroke="#e9fff7" stroke-width="4.500" stroke-linecap="round" opacity=".85"/>`)}
    ${part("emitter", 150, 178, shape("M112 168h76l-12 18q-26 7-52 0z", "#39424f") + `<path d="M126 182q24 6 48 0" stroke="#d8ff7a" stroke-width="4" stroke-linecap="round"/>`)}
    ${shape("M14 146C40 160 94 166 150 166S260 160 286 146C274 166 220 178 150 178S26 166 14 146z", "#4c5664")}
    ${shape("M14 146C30 128 92 116 150 116S270 128 286 146C268 160 212 166 150 166S32 160 14 146z", "#8b97a3")}
    <path d="M20 145C40 130 96 119 150 119C176 119 206 122 230 127C180 124 100 130 20 145z" fill="#c3ccd2"/>
    ${detail("M66 131L52 154M108 123L102 163M192 123L198 163M234 131L248 154", 2, "#5d6875")}
    ${shape("M88 121C90 110 210 110 212 121C210 131 90 131 88 121z", "#39424f", 3.5)}
    <path d="M90 119.500C96 127 204 127 210 119.500C208 131 92 131 90 119.500z" fill="#6d7885"/>
    ${light(1, 44, 148)}${light(2, 94, 154)}${light(3, 150, 156)}${light(4, 206, 154)}${light(5, 256, 148)}`)}`;
