import { browser } from "wxt/browser";
import { TIMES } from "./mascots/abductionScene";
import { siteOf } from "./site";

const KEY = "blockedSites"; // names like "youtube.com", forgotten when the browser closes

export async function blockedSites(): Promise<string[]> {
  return ((await browser.storage.session.get(KEY))[KEY] as string[] | undefined) ?? [];
}

export function onBlockedChange(tell: (names: string[]) => void): () => void {
  const listener = (changes: Record<string, { newValue?: unknown }>) => {
    if (changes[KEY]) tell((changes[KEY].newValue as string[] | undefined) ?? []);
  };
  browser.storage.session.onChanged.addListener(listener);
  return () => browser.storage.session.onChanged.removeListener(listener);
}

/** Plays the abduction over the tab and blocks its site everywhere. Throws if the browser protects the page. */
export async function block(tabId: number, pageUrl: string) {
  const name = siteOf(pageUrl)!.name;
  await cover(tabId, pageUrl, true);
  await browser.storage.session.set({ [KEY]: [...new Set([...await blockedSites(), name])] });
  for (const tab of await tabsOf(name)) if (tab.id !== tabId) void cover(tab.id!, tab.url!, false).catch(() => {});
}

export async function unblock(name: string) {
  await browser.storage.session.set({ [KEY]: (await blockedSites()).filter(n => n !== name) });
  for (const tab of await tabsOf(name)) {
    void browser.scripting.executeScript({ target: { tabId: tab.id! }, func: removeCover }).catch(() => {});
    void browser.scripting.removeCSS(noTransitions(tab.id!)).catch(() => {});
  }
}

/** Covers a page that just loaded if its site is blocked, so a reload doesn't get around it. */
export async function enforce(tabId: number, pageUrl: string | undefined) {
  const site = siteOf(pageUrl);
  if (site && (await blockedSites()).includes(site.name)) await cover(tabId, pageUrl!, false).catch(() => {});
}

// Sites like YouTube animate with view transitions, which the browser paints above everything, even the cover.
const noTransitions = (tabId: number) => ({ target: { tabId }, origin: "USER" as const, css: "* { view-transition-name: none !important; }" });

const tabsOf = async (name: string) => (await browser.tabs.query({})).filter(tab => siteOf(tab.url)?.name === name);

async function cover(tabId: number, pageUrl: string, animate: boolean) {
  const src = new URL(browser.runtime.getURL("/overlay.html"));
  src.searchParams.set("page", pageUrl);
  if (animate) src.searchParams.set("animate", "1");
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
