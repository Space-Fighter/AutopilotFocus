import { useEffect, useRef, useState } from "react";
import { browser } from "wxt/browser";
import { block, blockedSites, onBlockedChange, unblock } from "@/blocking";
import { setSiteIcon, siteLogo } from "@/mascots/siteLogo";
import { playAbduction, wakeSound } from "@/mascots/sounds";
import { useCurrentSite } from "./useCurrentSite";

const LOGO = { __html: siteLogo() };

export function App() {
  const site = useCurrentSite();
  const blocked = useBlockedSites();
  const [failedUrl, setFailedUrl] = useState<string>();
  const busy = useRef(false);
  const isBlocked = !!site && blocked.includes(site.name);

  const report = async () => {
    if (!site || busy.current) return;
    busy.current = true;
    wakeSound(); // must happen during the click
    try {
      await block(site.tabId, site.url);
      playAbduction();
    } catch (error) {
      console.error(error);
      setFailedUrl(site.url);
    } finally {
      busy.current = false;
    }
  };

  const status = !site ? "Open a website first."
    : isBlocked ? `${site.name} is blocked.`
    : failedUrl === site.url ? (browser.scripting ? "Your browser doesn't let extensions block this page." : "Reload AutopilotFocus on the extensions page to finish updating.")
    : `Is ${site.name} distracting you?`;

  return (
    <main>
      <Logo icon={site?.icon ?? null} />
      <p role="status">{status}</p>
      {isBlocked
        ? <button type="button" className="quiet" onClick={() => void unblock(site.name)}>Unblock</button>
        : <button type="button" onClick={report} aria-disabled={!site}>This is a distraction</button>}
    </main>
  );
}

function Logo({ icon }: { icon: string | null }) {
  const ref = useRef<SVGSVGElement>(null);
  useEffect(() => setSiteIcon(ref.current!, icon), [icon]);
  return <svg ref={ref} className="logo" viewBox="-36 -36 72 72" fill="none" aria-hidden="true" dangerouslySetInnerHTML={LOGO} />;
}

function useBlockedSites(): string[] {
  const [names, setNames] = useState<string[]>([]);
  useEffect(() => {
    if (!browser?.storage) return; // page opened outside the extension
    void blockedSites().then(setNames);
    return onBlockedChange(setNames);
  }, []);
  return names;
}
