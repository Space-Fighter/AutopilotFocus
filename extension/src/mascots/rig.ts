/** How far a part is moved from its drawn position. r is in degrees, o is opacity. */
export type PartPose = { x?: number; y?: number; r?: number; sx?: number; sy?: number; o?: number };
/** Part name -> movement. Parts left out sit at their drawn position. */
export type Pose = Record<string, PartPose>;
/** A looping animation: `at(p)` gives the pose for p = 0..1, one loop lasts `ms`. */
export type Clip = { ms: number; at: (p: number) => Pose };

export const playClip = (clip: Clip, t: number): Pose => clip.at((((t / clip.ms) % 1) + 1) % 1);

const REST: Required<PartPose> = { x: 0, y: 0, r: 0, sx: 1, sy: 1, o: 1 };
const FIELDS = Object.keys(REST) as (keyof PartPose)[];

/** Blend two poses: k = 0 gives a, k = 1 gives b. Use it to move smoothly from one clip to another. */
export function mix(a: Pose, b: Pose, k: number): Pose {
  if (k <= 0) return a;
  if (k >= 1) return b;
  const out: Pose = {};
  for (const name of new Set([...Object.keys(a), ...Object.keys(b)])) {
    const p: PartPose = (out[name] = {});
    for (const f of FIELDS) {
      const from = a[name]?.[f] ?? REST[f], to = b[name]?.[f] ?? REST[f];
      p[f] = from + (to - from) * k;
    }
  }
  return out;
}

type Ease = (k: number) => number;
export const linear: Ease = k => k;
export const easeIn: Ease = k => k ** 3;
export const easeOut: Ease = k => 1 - (1 - k) ** 3;
export const easeInOut: Ease = k => (k < .5 ? 4 * k ** 3 : 1 - (2 - 2 * k) ** 3 / 2);

/** Value at time t from keyframes [time, value, ease into this key]. */
export function track(t: number, keys: [time: number, value: number, ease?: Ease][]): number {
  let i = keys.findIndex(([time]) => time > t);
  if (i === 0) return keys[0]![1];
  if (i === -1) return keys.at(-1)![1];
  const [t0, v0] = keys[i - 1]!, [t1, v1, ease = easeInOut] = keys[i]!;
  return v0 + (v1 - v0) * ease((t - t0) / (t1 - t0));
}

export const rigGroup = (name: string, body: string) => `<g data-rig="${name}">${body}</g>`;

/** Moves the parts of one mascot. Mascots nested inside (their own data-rig) are left alone. */
export class Rig {
  private parts: { el: SVGGElement; name: string; hidden: boolean; last: string }[];

  constructor(root: Element) {
    this.parts = [...root.querySelectorAll<SVGGElement>("[data-part]")]
      .filter(el => el.closest("[data-rig]") === root)
      .map(el => {
        const [x, y] = el.dataset.pivot!.split(" ");
        el.style.transformOrigin = `${x}px ${y}px`;
        return { el, name: el.dataset.part!, hidden: "off" in el.dataset, last: "" };
      });
  }

  set(pose: Pose) {
    for (const part of this.parts) {
      const p = pose[part.name], o = p?.o ?? (part.hidden ? 0 : 1);
      const transform = `translate(${p?.x ?? 0}px, ${p?.y ?? 0}px) rotate(${p?.r ?? 0}deg) scale(${p?.sx ?? 1}, ${p?.sy ?? 1})`;
      const key = transform + o;
      if (key === part.last) continue;
      part.last = key;
      part.el.style.transform = transform;
      part.el.style.opacity = String(o);
    }
  }
}
