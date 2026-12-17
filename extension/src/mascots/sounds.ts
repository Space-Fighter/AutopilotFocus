// Sound effects made in code (no sound files).
import { TIMES } from "./abductionScene";

let audio: AudioContext | undefined;

/** Chrome only allows sound after a click: call this during the click, then playAbduction when the picture is up. */
export function wakeSound() {
  audio ??= new AudioContext();
  void audio.resume();
}

/** All the sounds of one abduction, matched to TIMES. */
export function playAbduction() {
  wakeSound();
  const a = audio!, start = a.currentTime, T = TIMES;
  const at = (ms: number) => start + ms / 1000;
  ship(a, start, [[T.farmUp - 150, 90, 0], [T.arrive, 210, .16], [T.leave, 190, .12], [T.leave + 200, 170, .18], [T.gone, 620, 0]]);
  tractorBeam(a, at(T.beamOn), (T.beamOff - T.beamOn) / 1000);
  gulp(a, at(T.inside));
  // Every animal has its own voice: [when, pitch, volume].
  for (const [ms, pitch, loudness] of [[150, 1.12, .3], [T.arrive - 100, .86, .4], [T.lift - 150, 1, 1], [T.inside + 350, .78, .45]] as const) moo(a, at(ms), pitch, loudness);
  for (const [ms, pitch, loudness] of [[350, 1, .3], [T.arrive - 350, 1.15, .8], [T.arrive - 80, .9, .7], [T.arrive + 250, 1.3, .6], [T.lift + 500, 1.05, .5], [T.lift + 1000, .85, .5]] as const) cluck(a, at(ms), pitch, loudness);
}

/** Wobbling saucer engine. keys = [ms, pitch, volume]. */
function ship(audio: AudioContext, t: number, keys: [ms: number, pitch: number, volume: number][]) {
  const engine = new OscillatorNode(audio, { type: "triangle" }), volume = new GainNode(audio, { gain: 0 });
  const wobble = new OscillatorNode(audio, { frequency: 9 }), depth = new GainNode(audio, { gain: 28 });
  keys.forEach(([ms, pitch, loudness], i) => {
    const when = t + ms / 1000;
    if (i === 0) { engine.frequency.setValueAtTime(pitch, when); volume.gain.setValueAtTime(loudness, when); return; }
    engine.frequency.linearRampToValueAtTime(pitch, when);
    volume.gain.linearRampToValueAtTime(loudness, when);
  });
  wobble.connect(depth).connect(engine.frequency);
  engine.connect(volume).connect(audio.destination);
  for (const node of [engine, wobble]) { node.start(t); node.stop(t + keys.at(-1)![0] / 1000); }
}

/** Shimmering theremin chord that climbs while the logo rises. length is in seconds. */
function tractorBeam(audio: AudioContext, t: number, length: number) {
  const volume = new GainNode(audio, { gain: 0 }), shimmer = new GainNode(audio, { gain: .7 });
  const tremble = new OscillatorNode(audio, { frequency: 12 }), depth = new GainNode(audio, { gain: .3 });
  volume.gain.setValueAtTime(0, t);
  volume.gain.linearRampToValueAtTime(.07, t + .25);
  volume.gain.setValueAtTime(.07, t + length - .2);
  volume.gain.linearRampToValueAtTime(0, t + length);
  tremble.connect(depth).connect(shimmer.gain);
  shimmer.connect(volume).connect(audio.destination);
  const tones = [330, 415, 494, 663].map(pitch => {
    const tone = new OscillatorNode(audio, { frequency: pitch });
    tone.frequency.setValueAtTime(pitch, t);
    tone.frequency.exponentialRampToValueAtTime(pitch * 1.9, t + length);
    tone.connect(shimmer);
    return tone;
  });
  for (const node of [tremble, ...tones]) { node.start(t); node.stop(t + length); }
}

/** Pop as the logo goes into the ship. */
function gulp(audio: AudioContext, t: number) {
  const pop = new OscillatorNode(audio), volume = new GainNode(audio, { gain: 0 });
  pop.frequency.setValueAtTime(260, t);
  pop.frequency.exponentialRampToValueAtTime(900, t + .13);
  volume.gain.setValueAtTime(.3, t);
  volume.gain.exponentialRampToValueAtTime(.001, t + .16);
  pop.connect(volume).connect(audio.destination);
  pop.start(t);
  pop.stop(t + .17);
}

/** "Bok bok bok ba-GAWK". */
function cluck(audio: AudioContext, t: number, pitch: number, loudness: number) {
  const voice = new OscillatorNode(audio, { type: "sawtooth" }), volume = new GainNode(audio, { gain: 0 });
  const beak = new BiquadFilterNode(audio, { type: "bandpass", frequency: 1300 * pitch, Q: 1.6 });
  const notes = [[0, .07, 430, 330, .5], [.15, .07, 450, 340, .55], [.29, .07, 440, 330, .55], [.42, .3, 520, 760, 1]] as const;
  for (const [delay, length, from, to, gain] of notes) {
    const s = t + delay;
    voice.frequency.setValueAtTime(from * pitch, s);
    voice.frequency.linearRampToValueAtTime(to * pitch, s + length * .4);
    voice.frequency.linearRampToValueAtTime(from * .9 * pitch, s + length);
    volume.gain.setValueAtTime(0, s);
    volume.gain.linearRampToValueAtTime(.22 * gain * loudness, s + .012);
    volume.gain.linearRampToValueAtTime(0, s + length);
  }
  voice.connect(beak).connect(volume).connect(audio.destination);
  voice.start(t);
  voice.stop(t + .75);
}

/** A cow moo. pitch 1 = normal cow, lower = bigger cow. */
function moo(audio: AudioContext, t: number, pitch: number, loudness: number) {
  const length = 1.7 / pitch ** .5;

  // Vocal cords: a buzzy low note that swells up, then sags.
  const voice = new OscillatorNode(audio, { type: "sawtooth" });
  voice.frequency.setValueAtTime(118 * pitch, t);
  voice.frequency.linearRampToValueAtTime(172 * pitch, t + .45);
  voice.frequency.linearRampToValueAtTime(160 * pitch, t + 1.1);
  voice.frequency.linearRampToValueAtTime(104 * pitch, t + length);
  const wobble = new OscillatorNode(audio, { frequency: 6 }), wobbleDepth = new GainNode(audio, { gain: 4 });
  wobble.connect(wobbleDepth).connect(voice.frequency);

  // Closed mouth ("mmm") opening up into "ooo".
  const mouth = new BiquadFilterNode(audio, { type: "lowpass", Q: 1 });
  mouth.frequency.setValueAtTime(260, t);
  mouth.frequency.setValueAtTime(260, t + .22);
  mouth.frequency.linearRampToValueAtTime(1500, t + .6);
  mouth.frequency.linearRampToValueAtTime(420, t + length);

  const volume = new GainNode(audio, { gain: 0 });
  volume.gain.setValueAtTime(0, t);
  volume.gain.linearRampToValueAtTime(.35 * loudness, t + .12);
  volume.gain.linearRampToValueAtTime(.6 * loudness, t + .55);
  volume.gain.linearRampToValueAtTime(.45 * loudness, t + 1.15);
  volume.gain.linearRampToValueAtTime(0, t + length);

  voice.connect(mouth);
  for (const [frequency, Q, gain] of [[290, 5, 1], [640, 6, .7], [2300, 8, .12]] as const) {
    mouth.connect(new BiquadFilterNode(audio, { type: "bandpass", frequency: frequency * pitch ** .4, Q })).connect(new GainNode(audio, { gain })).connect(volume);
  }
  volume.connect(audio.destination);
  for (const node of [voice, wobble]) { node.start(t); node.stop(t + length); }
}
