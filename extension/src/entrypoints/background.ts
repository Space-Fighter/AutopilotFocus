import { browser } from "wxt/browser";
import { defineBackground } from "wxt/utils/define-background";
import { checkTab, coverAgain, forget, isAuto, liftAll } from "@/detection";

export default defineBackground(() => {
  // Clicking the toolbar icon opens the side panel.
  void browser.sidePanel.setPanelBehavior({ openPanelOnActionClick: true });

  // Check a page once it settles: one navigation fires several updates.
  const timers = new Map<number, ReturnType<typeof setTimeout>>();
  const checkSoon = (tabId: number, ms: number) => {
    clearTimeout(timers.get(tabId));
    timers.set(tabId, setTimeout(() => { timers.delete(tabId); void checkTab(tabId); }, ms));
  };

  browser.tabs.onUpdated.addListener((tabId, change, tab) => {
    if (change.status) void coverAgain(tabId, tab.url);
    // `url` alone also covers sites like YouTube that change page without loading one.
    if (change.url || change.status === "complete") checkSoon(tabId, 700);
  });
  browser.tabs.onActivated.addListener(({ tabId }) => checkSoon(tabId, 300));
  browser.tabs.onRemoved.addListener(tabId => void forget(tabId));

  // The side panel's "Check this page" button.
  browser.runtime.onMessage.addListener((message: { check?: number }) => {
    if (message.check) void checkTab(message.check, true);
  });

  // The side panel's switch.
  browser.storage.local.onChanged.addListener(async changes => {
    if (!changes.autoCheck) return; // storage also holds the user's choices
    if (!await isAuto()) return void liftAll();
    for (const tab of await browser.tabs.query({ active: true })) if (tab.id) void checkTab(tab.id);
  });
});
