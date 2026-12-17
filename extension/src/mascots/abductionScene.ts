import { armsOut } from "./alien";
import { part } from "./draw";
import { drawFarm, type Farm, farmAt } from "./farm";
import { easeIn, easeOut, linear, mix, playClip, type Pose, rigGroup, track } from "./rig";
import { cruise, holdOn, rocketRide } from "./rocketRider";
import { siteLogo } from "./siteLogo";
import { ufo } from "./ufo";

/** Visible area in drawing units, with x = 0 in the middle and y = 0 at the top. */
export type View = { w: number; h: number };

/** When things happen, in ms. Change these to re-time the animation; the sounds follow. */
export const TIMES = {
  farmUp: 650, arrive: 1550, beamOn: 1850, lift: 2150, inside: 3750, beamOff: 3900, leave: 4050, gone: 4600,
  launch: 4600, flying: 5900, calm: 8500,
};

const ORBIT_SPEED = 150; // units per second

export const abductionScene = (farm: Farm, view: View) => `
  ${part("ground", 0, 0, `${drawFarm(farm, view.w)}${part("shadow", 0, -74, `<ellipse cx="0" cy="-74" rx="38" ry="7" fill="#2c6a33"/>`)}`)}
  ${part("logo", 0, 0, siteLogo())}
  ${part("ufo", 150, 150, rigGroup("ufo", ufo(`<g transform="translate(184 108) scale(.42)">${siteLogo()}</g>`)))}
  ${part("rocket", 150, 170, rigGroup("rocket", rocketRide()))}`;

/**
 * Two tracks that run straight, then join a circle around the middle of the view.
 * Returns the rocket's angle on the circle (the UFO is always opposite) or, before joining, how far it still has to go.
 */
function orbit(time: number, { w, h }: View) {
  const radius = Math.max(60, Math.min(w, h) / 2 - 100), s = (time - TIMES.flying) / 1000;
  if (s >= 0) return { radius, angle: Math.PI + s * ORBIT_SPEED / radius, toGo: 0 };
  // Come in fast and slow down to exactly the circling speed, so there is no jerk at the join.
  const run = (TIMES.flying - TIMES.launch) / 1000, distance = h / 2 + 170;
  const brake = 2 * (distance - ORBIT_SPEED * run) / run ** 2;
  return { radius, angle: Math.PI, toGo: -ORBIT_SPEED * s + brake * s * s / 2 };
}

/** The whole story as a function of time: poses by rig name. clock = ms, for idle motion. */
export function abductionAt(time: number, clock: number, farm: Farm, view: View): Record<string, Pose> {
  const T = TIMES, { w, h } = view;
  const groundY = h + track(time, [[0, 270], [T.farmUp, 0, easeOut], [T.launch, 0], [T.flying, 270, easeIn]]);
  const restY = groundY - 108, hoverY = h - 278; // logo standing on the grass, saucer above it
  const float = Math.sin(clock / 420);

  const fright = time > T.beamOn && time < T.lift ? 4 * Math.sin(time / 18) : 0;
  const lifted = track(time, [[T.lift, 0], [T.inside, 1, k => k * k * (1.6 - .6 * k)]]);
  const beam = track(time, [[T.beamOn, 0], [T.beamOn + 250, 1, easeOut], [T.beamOff - 100, 1], [T.beamOff + 80, 0, easeIn]]);
  const gulp = track(time, [[T.inside - 40, 0], [T.inside + 90, 1, easeOut], [T.inside + 240, -.5], [T.inside + 400, 0]]);

  const { radius, angle, toGo } = orbit(time, view), circling = time >= T.launch;
  const cos = Math.cos(angle), sin = Math.sin(angle);

  const saucer = circling
    ? { x: -radius * cos, y: h / 2 - radius * sin - toGo, size: .52, tilt: toGo ? 0 : 14 * sin }
    : {
      x: track(time, [[T.farmUp - 150, w * .3], [T.arrive - 80, -10], [T.arrive + 200, 0], [T.leave, 0], [T.leave + 170, 22], [T.gone, -w / 2 - 200, easeIn]]),
      y: track(time, [[T.farmUp - 150, -110], [T.arrive - 80, hoverY + 12], [T.arrive + 200, hoverY], [T.leave, hoverY], [T.leave + 170, hoverY + 12], [T.gone, hoverY - 260, easeIn]]),
      size: track(time, [[T.farmUp - 150, .34], [T.arrive - 80, .8]]),
      tilt: track(time, [[T.farmUp, -14], [T.arrive - 80, -10], [T.arrive + 80, 7], [T.beamOn, 0], [T.leave, 0], [T.leave + 170, 9], [T.leave + 350, -18]]),
    };

  return {
    ...farmAt(farm, clock, i => track(time, [[T.arrive - 450 + i * 70, 0], [T.arrive - 150 + i * 70, 1, easeOut]])),
    scene: {
      ground: { y: groundY },
      shadow: { sx: 1 - .7 * lifted, sy: 1 - .7 * lifted, o: 1 - lifted },
      logo: {
        x: fright + 9 * Math.sin(time / 210) * lifted * (1 - lifted) * 4, y: restY + (hoverY - restY) * lifted,
        r: 30 * Math.sin(time / 260) * Math.min(1, lifted * 4),
        sx: 1 - .68 * lifted ** 2, sy: (1 - .68 * lifted ** 2) * (1 + .12 * Math.sin(Math.PI * Math.min(1, lifted * 5))),
        o: time >= T.inside ? 0 : 1,
      },
      ufo: { x: saucer.x - 150, y: saucer.y - 150 + float * 4, sx: saucer.size, sy: saucer.size },
      rocket: {
        x: radius * cos - 150, y: h / 2 + radius * sin + toGo - 170, sx: .56, sy: .56,
        r: angle * 180 / Math.PI + 90 + 28, // nose along the circle; it is drawn pointing 28 degrees up
        o: circling ? 1 : 0,
      },
    },
    ufo: {
      ...armsOut(30, 40),
      ship: { r: 3 * float + saucer.tilt, sx: 1 + .08 * gulp, sy: 1 - .16 * gulp },
      // The beam is drawn 142 long; stretch it to reach the ground.
      beam: { sy: beam * 1.72, sx: .5 + .5 * beam, o: beam },
      beamRings: { y: -10 * ((clock / 420) % 1), o: Math.sin(Math.PI * ((clock / 420) % 1)) },
      pilot: { y: -2 * Math.abs(Math.sin(clock / 160)) * beam, r: -.6 * saucer.tilt },
      mouth: { o: beam > .5 ? 0 : 1 }, mouthOpen: { o: beam > .5 ? 1 : 0 },
      cargo: { o: time > T.inside + 250 ? 1 : 0, y: track(time, [[T.inside + 250, 26], [T.inside + 520, 0, easeOut]]), r: 8 * float },
      ...Object.fromEntries([1, 2, 3, 4, 5].map(n => [`light${n}`, { o: Math.floor(clock / 240) % 5 === n - 1 ? .35 : 1 }])),
    },
    rocket: mix(playClip(holdOn, clock), playClip(cruise, clock), track(time, [[T.flying + 1500, 0], [T.calm, 1, linear]])),
  };
}
