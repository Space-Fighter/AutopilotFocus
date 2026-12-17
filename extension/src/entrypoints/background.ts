import { browser } from "wxt/browser";
import { defineBackground } from "wxt/utils/define-background";
import { enforce } from "@/blocking";

export default defineBackground(() => {
  // Clicking the toolbar icon opens the side panel.
  void browser.sidePanel.setPanelBehavior({ openPanelOnActionClick: true });

  browser.tabs.onUpdated.addListener((tabId, change, tab) => {
    if (change.status) void enforce(tabId, tab.url);
  });
});
