import { useState } from "react";
import { browser } from "wxt/browser";
import { siteOf } from "@/site";
import { Stage } from "./Stage";

// blocking.ts opens this page with the address it covers.
const params = new URLSearchParams(location.search);
const site = siteOf(params.get("page") ?? undefined);
const animate = params.has("animate");

export function Overlay() {
  const [blocked, setBlocked] = useState(!animate);
  return (
    <main>
      <Stage icon={site?.icon ?? null} animate={animate} onBlocked={() => setBlocked(true)} />
      <div className="message" role="status">
        {blocked && (
          <div className="card">
            <h1>{site?.name ?? "This site"} got abducted</h1>
            <p>Back to focus.</p>
            <button type="button" onClick={closeTab}>Close this tab</button>
          </div>
        )}
      </div>
    </main>
  );
}

async function closeTab() {
  const tab = await browser.tabs.getCurrent();
  if (!tab?.id) return;
  // Closing the last tab would close the whole window.
  const tabs = await browser.tabs.query({ windowId: tab.windowId });
  if (tabs.length === 1) await browser.tabs.create({ windowId: tab.windowId });
  await browser.tabs.remove(tab.id);
}
