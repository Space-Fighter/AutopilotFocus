import { useEffect, useRef, useState } from "react";
import { abductionAt, abductionScene, TIMES, type View } from "@/mascots/abductionScene";
import { randomFarm } from "@/mascots/farm";
import { Rig } from "@/mascots/rig";
import { setSiteIcon } from "@/mascots/siteLogo";

const STILL_MS = 2200; // reduced motion: how long the "beamed up" picture stays
const FADE = 180; // matches .stage in style.css
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");

/** The shorter side of the window is always 580 units, so the farm and the circle fit any shape. */
function viewOf(width: number, height: number): View {
  const scale = Math.max(1, Math.min(width, height)) / 580;
  return { w: width / scale, h: height / scale };
}

type Props = {
  icon: string | null;
  /** false = skip the story and start with the rocket and UFO circling. */
  animate: boolean;
  onBlocked: () => void;
};

export function Stage({ icon, animate, onBlocked }: Props) {
  const svgRef = useRef<SVGSVGElement>(null);
  const [scene] = useState(() => {
    const view = viewOf(innerWidth, innerHeight), farm = randomFarm(view.w);
    return { farm, html: { __html: abductionScene(farm, view) } };
  });

  useEffect(() => setSiteIcon(svgRef.current!, icon), [icon]);

  // Draw loop: the whole picture is a function of time.
  useEffect(() => {
    const svg = svgRef.current!;
    const rigs = [svg, ...svg.querySelectorAll<SVGGElement>("[data-rig]")].map(el => [el.dataset.rig!, new Rig(el)] as const);
    const view = viewOf(innerWidth, innerHeight);
    const fit = () => {
      Object.assign(view, viewOf(innerWidth, innerHeight));
      svg.setAttribute("viewBox", `${-view.w / 2} 0 ${view.w} ${view.h}`);
    };
    fit();
    addEventListener("resize", fit);

    let request = 0, start = 0;
    const draw = (now: number) => {
      start ||= now;
      let time = now - start + (animate ? 0 : TIMES.flying), clock = now;
      if (reducedMotion.matches) {
        // Still pictures instead of movement: beamed up, then flying.
        clock = 800;
        const left = animate ? STILL_MS - (now - start) : -FADE;
        svg.style.opacity = Math.abs(left) < FADE ? "0" : "1";
        time = left > 0 ? TIMES.lift + 700 : TIMES.calm;
      }
      const frame = abductionAt(time, clock, scene.farm, view);
      for (const [name, rig] of rigs) rig.set(frame[name] ?? {});
      request = requestAnimationFrame(draw);
    };
    request = requestAnimationFrame(draw);
    return () => { cancelAnimationFrame(request); removeEventListener("resize", fit); };
  }, [animate, scene]);

  useEffect(() => {
    if (!animate) return;
    const timer = setTimeout(onBlocked, reducedMotion.matches ? STILL_MS : TIMES.flying);
    return () => clearTimeout(timer);
  }, []);

  return <svg ref={svgRef} data-rig="scene" className="stage" fill="none" aria-hidden="true" dangerouslySetInnerHTML={scene.html} />;
}
