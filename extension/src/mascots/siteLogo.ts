import { INK } from "./draw";

/** The current website's logo on a tile, centered on (0, 0), 64 units wide. Shows a globe until an icon is set. */
export const siteLogo = () => `
  <rect data-tile x="-32" y="-32" width="64" height="64" rx="16" fill="#fff" stroke="${INK}" stroke-width="4"/>
  <path d="M-25 22Q0 31 25 22" stroke="#d5dae3" stroke-width="4" stroke-linecap="round"/>
  <g data-globe stroke="#4c5664" stroke-width="4"><circle r="17"/><ellipse rx="7.500" ry="17"/><path d="M-17 0H17"/></g>
  <image data-icon x="-20" y="-20" width="40" height="40"/>`;

/** Loads the icon and shows it. White logos (sites with a dark mode) get a dark tile so they stay visible. */
export function setSiteIcon(root: Element, icon: string | null): () => void {
  let current = true;
  show(root, null, false);
  if (icon) {
    const image = new Image();
    image.onload = () => { if (current) show(root, icon, isWhiteLogo(image)); };
    image.src = icon;
  }
  return () => { current = false; };
}

function isWhiteLogo(image: HTMLImageElement): boolean {
  const size = 32, context = new OffscreenCanvas(size, size).getContext("2d")!;
  context.drawImage(image, 0, 0, size, size);
  const { data } = context.getImageData(0, 0, size, size);
  let solid = 0, light = 0;
  for (let i = 0; i < data.length; i += 4) {
    if (data[i + 3]! < 128) continue;
    solid++;
    if (Math.min(data[i]!, data[i + 1]!, data[i + 2]!) > 200) light++;
  }
  return solid > 0 && light / solid > .85;
}

function show(root: Element, icon: string | null, dark: boolean) {
  for (const el of root.querySelectorAll("[data-tile]")) el.setAttribute("fill", dark ? "#3a4254" : "#fff");
  for (const el of root.querySelectorAll<SVGElement>("[data-globe]")) el.style.display = icon ? "none" : "";
  for (const el of root.querySelectorAll<SVGImageElement>("[data-icon]")) {
    el.style.display = icon ? "" : "none";
    if (icon) el.setAttribute("href", icon);
    else el.removeAttribute("href");
  }
}
