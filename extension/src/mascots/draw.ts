// SVG drawing helpers. Every movable piece is <g data-part="name" data-pivot="x y">; nesting is the
// skeleton, so turning armL also carries forearmL. rig.ts moves the parts.
export const INK = "#12141f";
// off = hidden until a pose asks for it.
export const part = (name: string, x: number, y: number, body: string, off = false) => `<g data-part="${name}" data-pivot="${x} ${y}"${off ? " data-off" : ""}>${body}</g>`;
export const line = (x1: number, y1: number, x2: number, y2: number, color: string, w: number) =>
  `<path d="M${x1} ${y1}L${x2} ${y2}" stroke="${color}" stroke-width="${w}" stroke-linecap="round"/>`;
// Inked shape: flat fill + dark outline. detail = thin interior line.
export const shape = (d: string, fill: string, w = 4) => `<path d="${d}" fill="${fill}" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round"/>`;
export const detail = (d: string, w = 2.2, color = INK) => `<path d="${d}" stroke="${color}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
