import { barn } from "./barn";
import { chicken, chickenAt } from "./chicken";
import { cow, cowAt } from "./cow";
import { INK } from "./draw";
import { pond, pondAt } from "./pond";
import { type Pose, rigGroup } from "./rig";

/** Where something stands: x from the middle, y up from the bottom edge, size, and -1 to face left. */
type Spot = { x: number; y: number; size: number; face: 1 | -1 };
export type Farm = { barn: Spot; pond: Spot; cows: Spot[]; chickens: Spot[] };

const EARTH = 4000, HORIZON = -150;
const COWS = 5;

const between = (a: number, b: number) => a + Math.random() * (b - a);
const side = () => (Math.random() < .5 ? 1 : -1);
const shuffled = <T>(list: T[]): T[] => list.map(v => [Math.random(), v] as const).sort((a, b) => a[0] - b[0]).map(([, v]) => v);
/** How much lower the curved ground is at x than in the middle. */
const drop = (x: number) => EARTH - Math.sqrt(EARTH ** 2 - x ** 2);

/** A new random farm for a view w units wide. The middle stays free for the website's logo. */
export function randomFarm(w: number): Farm {
  const places: { x: number; far: boolean }[] = [];
  for (let x = 125; x < Math.max(w / 2 - 45, 126); x += 140) for (const s of [1, -1]) places.push({ x: x * s, far: true }, { x: x * s, far: false });
  const [water, ...rest] = shuffled(places);
  const near = (p: { x: number; far: boolean }) => ({ x: p.x + between(-10, 10), y: (p.far ? -92 + drop(p.x) * .7 : -24) + between(-4, 4), size: p.far ? .55 : .8, face: side() }) as Spot;

  const yard = shuffled([[-44, -46], [0, -44], [44, -46], [-38, -12], [2, -9], [40, -12]] as const).slice(0, 5)
    .map(([x, y]): Spot => ({ x: x + between(-4, 4), y: y + between(-4, 4), size: y < -30 ? .52 : .64, face: side() }));
  // Free places after the cows get a pair of chickens each.
  const strays = rest.slice(COWS, COWS + 3).flatMap(p => [-18, 18].map((dx): Spot => ({ ...near(p), x: p.x + dx, size: p.far ? .42 : .64 })));

  const barnX = side() * between(95, Math.max(100, w / 2 - 75));
  return {
    barn: { x: barnX, y: HORIZON + 8 + drop(barnX), size: .85, face: 1 },
    pond: { ...near(water!), size: water!.far ? .5 : .72 },
    cows: rest.slice(0, COWS).map(near),
    chickens: [...yard, ...strays],
  };
}

const tuft = (x: number, y: number) => `<path d="M${x - 7} ${y - 6}L${x - 2} ${y}L${x} ${y - 10}L${x + 2} ${y}L${x + 7} ${y - 7}" stroke="#2c6a33" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>`;

/** Draws the farm with its middle at x = 0 and the bottom edge of the view at y = 0. */
export function drawFarm(farm: Farm, w: number): string {
  const put = (name: string, { x, y, size, face }: Spot, art: string) => ({ y, svg: `<g transform="translate(${x} ${y}) scale(${size * face} ${size})">${rigGroup(name, art)}</g>` });
  const tufts = Array.from({ length: Math.round(w / 30) }, () => tuft(between(-w / 2, w / 2), between(-118, -4))).join("");
  const residents = [
    put("pond", farm.pond, pond()),
    ...farm.cows.map((spot, i) => put(`cow${i}`, spot, cow(i))),
    ...farm.chickens.map((spot, i) => put(`chicken${i}`, spot, chicken(i))),
  ].sort((a, b) => a.y - b.y);
  return `<circle cy="${EARTH + HORIZON}" r="${EARTH}" fill="#3f8f43" stroke="${INK}" stroke-width="4"/>
    <circle cy="${EARTH + HORIZON}" r="${EARTH - 7}" stroke="#63b354" stroke-width="5" opacity=".7"/>
    ${tufts}${put("barn", farm.barn, barn()).svg}${residents.map(r => r.svg).join("")}`;
}

/** Poses by name. alarm: 0 = peaceful evening, 1 = there is a UFO. It may differ per animal. */
export function farmAt(farm: Farm, clock: number, alarm: (order: number) => number): Record<string, Pose> {
  const flicker = alarm(0) > .5 && Math.sin(clock / 47) + Math.sin(clock / 83) > .4;
  return {
    pond: pondAt(clock),
    barn: { loftLight: { o: flicker ? .25 : 1 } },
    ...Object.fromEntries(farm.cows.map((_, i) => [`cow${i}`, cowAt(clock, alarm(i), i)])),
    ...Object.fromEntries(farm.chickens.map((_, i) => [`chicken${i}`, chickenAt(clock, alarm(i / 2), i)])),
  };
}
