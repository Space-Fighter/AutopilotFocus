import { browser } from "wxt/browser";

export type Site = { name: string; icon: string | null };

/** The website behind a page address, or null for pages that aren't one (new tab, settings, files). */
export function siteOf(pageUrl: string | undefined, iconVersion = ""): Site | null {
  if (!pageUrl) return null;
  const { protocol, hostname } = new URL(pageUrl);
  if (protocol !== "https:" && protocol !== "http:") return null;
  return { name: hostname.replace(/^www\./, ""), icon: iconOf(pageUrl, iconVersion) };
}

function iconOf(pageUrl: string, version: string): string | null {
  if (!browser?.runtime?.id) return null; // page opened outside the extension
  // Chrome's own icon cache, so nothing is requested from the website.
  const icon = new URL(browser.runtime.getURL("/" as never) + "_favicon/");
  icon.searchParams.set("pageUrl", pageUrl);
  icon.searchParams.set("size", "128");
  // The browser learns a page's icon after its address. A new version makes the image load again.
  if (version) icon.searchParams.set("v", version);
  return icon.href;
}
