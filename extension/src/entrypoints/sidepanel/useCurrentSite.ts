import { useEffect, useState } from "react";
import { browser } from "wxt/browser";
import { type Site, siteOf } from "@/site";

export type CurrentSite = Site & { tabId: number; url: string };

/** The website in the active tab, or null on pages that aren't one. */
export function useCurrentSite(): CurrentSite | null {
  const [current, setCurrent] = useState<CurrentSite | null>(null);

  useEffect(() => {
    if (!browser?.tabs) return; // page opened outside the extension
    let latest = 0;
    const update = async () => {
      const request = ++latest;
      const [tab] = await browser.tabs.query({ active: true, currentWindow: true });
      const site = siteOf(tab?.url, tab?.favIconUrl);
      if (request === latest) setCurrent(site && { ...site, tabId: tab!.id!, url: tab!.url! });
    };
    const onUpdated = (_id: number, change: { url?: string; favIconUrl?: string; status?: string }) => {
      if (change.url || change.favIconUrl || change.status === "complete") void update();
    };
    void update();
    browser.tabs.onActivated.addListener(update);
    browser.tabs.onUpdated.addListener(onUpdated);
    return () => {
      latest = -1;
      browser.tabs.onActivated.removeListener(update);
      browser.tabs.onUpdated.removeListener(onUpdated);
    };
  }, []);

  return current;
}
