import { browser } from "wxt/browser";
import { TIMES } from "./mascots/abductionScene";
import { siteOf } from "./site";

const KEY = "blockedSites"; // names like "youtube.com", kept until the user undoes it

export async function blockedSites(): Promise<string[]> {
  return ((await browser.storage.local.get(KEY))[KEY] as string[] | undefined) ?? [];
}

/** Plays the abduction over the tab and blocks its site everywhere. Throws if the browser protects the page. */
export async function block(tabId: number, pageUrl: string) {
  const name = siteOf(pageUrl)!.name;
  await cover(tabId, pageUrl, { animate: true });
  await browser.storage.local.set({ [KEY]: [...new Set([...await blockedSites(), name])] });
  for (const tab of await tabsOf(name)) if (tab.id !== tabId) void cover(tab.id!, tab.url!).catch(() => {});
}

export async function unblock(name: string) {
  await browser.storage.local.set({ [KEY]: (await blockedSites()).filter(n => n !== name) });
  await forTabs(await tabsOf(name), tab => uncover(tab.id!));
}

// Sites like YouTube animate with view transitions, which the browser paints above everything, even the cover.
const noTransitions = (tabId: number) => ({ target: { tabId }, origin: "USER" as const, css: "* { view-transition-name: none !important; }" });

const tabsOf = async (name: string) => (await browser.tabs.query({})).filter(tab => siteOf(tab.url)?.name === name);

/**
 * Changes all tabs at once, and waits at most 2 seconds. A tab that is asleep or still loading doesn't answer
 * until it wakes up, and must not hold up the tab the user is looking at.
 */
export async function forTabs<T>(tabs: T[], change: (tab: T) => Promise<unknown>) {
  await Promise.race([Promise.all(tabs.map(change)), new Promise(resolve => setTimeout(resolve, 2000))]);
}

export async function uncover(tabId: number) {
  await browser.scripting.executeScript({ target: { tabId }, func: removeCover, injectImmediately: true }).catch(() => {});
  await browser.scripting.removeCSS(noTransitions(tabId)).catch(() => {});
}

/** Covers one tab. animate = play the abduction first; reason = why this page (not the whole site) is blocked; "" = the user blocked it, so no text. */
export async function cover(tabId: number, pageUrl: string, { animate = false, reason }: { animate?: boolean; reason?: string } = {}) {
  const src = new URL(browser.runtime.getURL("/overlay.html"));
  src.searchParams.set("page", pageUrl);
  if (animate) src.searchParams.set("animate", "1");
  if (reason !== undefined) src.searchParams.set("reason", reason);
  await browser.scripting.insertCSS(noTransitions(tabId));
  await browser.scripting.executeScript({
    target: { tabId }, func: addCover, args: [src.href, animate ? TIMES.launch + 300 : 0], injectImmediately: true,
  });
}

// The two functions below run inside the web page, so they can't use anything from this file.

/** Puts overlay.html over the page. Resolves once it is showing. blurAt = ms until the page behind it blurs. */
function addCover(src: string, blurAt: number) {
  if (document.querySelector("[data-autopilot-focus]")) return;
  // With reduced motion the story is only two still pictures, so the blur comes sooner (see STILL_MS in Stage.tsx).
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) blurAt = Math.min(blurAt, 1500);
  const host = document.createElement("div");
  host.dataset.autopilotFocus = "";
  const dialog = document.createElement("dialog"), frame = document.createElement("iframe");
  dialog.setAttribute("aria-label", "Blocked by AutopilotFocus");
  dialog.style.cssText = "position:fixed;inset:0;width:100%;height:100%;max-width:none;max-height:none;margin:0;padding:0;border:0;outline:0;overflow:hidden;background:transparent";
  // Same color-scheme as overlay.html, otherwise the browser paints the frame solid white.
  frame.style.cssText = "display:block;width:100%;height:100%;border:0;background:transparent;color-scheme:light";
  frame.title = "AutopilotFocus";
  frame.src = src;
  dialog.append(frame);
  host.attachShadow({ mode: "closed" }).append(dialog);
  document.documentElement.append(host);

  // A modal dialog sits above everything and makes the page behind it unclickable.
  const onClose = () => dialog.isConnected && dialog.showModal();
  dialog.addEventListener("cancel", e => e.preventDefault());
  dialog.addEventListener("close", onClose);
  if (document.fullscreenElement) void document.exitFullscreen();
  dialog.showModal();

  const root = document.documentElement, overflow = root.style.overflow;
  root.style.overflow = "hidden";
  const hush = () => document.querySelectorAll<HTMLMediaElement>("video, audio").forEach(media => media.pause());
  hush();
  document.addEventListener("play", hush, true);

  const remove = () => {
    root.style.overflow = overflow;
    document.removeEventListener("play", hush, true);
    host.remove();
  };
  host.addEventListener("autopilot-focus-remove", remove, { once: true });
  // Don't keep the cover in the back/forward cache: the site may be unblocked by then.
  addEventListener("pagehide", remove, { once: true });

  return new Promise<void>(resolve => {
    frame.addEventListener("load", () => {
      const clear = { backdropFilter: "blur(0px)", backgroundColor: "rgb(20 26 40 / 0)" };
      const dim = { backdropFilter: "blur(0px)", backgroundColor: "rgb(20 26 40 / .35)" };
      const blurred = { backdropFilter: "blur(16px)", backgroundColor: "rgb(20 26 40 / .62)" };
      if (blurAt) dialog.animate([clear, dim], { duration: 500, fill: "forwards", easing: "ease-out" });
      dialog.animate([blurAt ? dim : blurred, blurred], { delay: blurAt, duration: 900, fill: "forwards", easing: "ease-in-out" });
      frame.focus();
      resolve();
    }, { once: true });
  });
}

function removeCover() {
  document.querySelector("[data-autopilot-focus]")?.dispatchEvent(new Event("autopilot-focus-remove"));
}
