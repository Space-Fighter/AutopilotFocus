import { useEffect, useRef, useState } from "react";
import { browser } from "wxt/browser";
import { block, blockedSites } from "@/blocking";
import { choiceOf } from "@/choices";
import { blockPage, type Check, checkOf, explain, isAuto, pageOf, setAuto, undoPage, undoSite } from "@/detection";
import { setSiteIcon, siteLogo } from "@/mascots/siteLogo";
import { playAbduction, wakeSound } from "@/mascots/sounds";
import { ReasonForm } from "./ReasonForm";
import { useCurrentSite } from "./useCurrentSite";
import { useStored } from "./useStored";

const LOGO = { __html: siteLogo() };

export function App() {
  const site = useCurrentSite();
  const blocked = useStored(blockedSites, []);
  const auto = useStored(isAuto, false);
  const latest = useStored(() => site ? checkOf(site.tabId) : Promise.resolve(null), null, site?.tabId);
  const check = site && latest?.url === pageOf(site.url) ? latest : null;
  const choice = useStored(() => site ? choiceOf(site.url) : Promise.resolve(null), null, site?.url);
  const [failed, setFailed] = useState<{ url: string; message: string }>();
  const [askingFor, setAskingFor] = useState<string>(); // the page the user wants to unblock
  const busy = useRef(false);
  const siteBlocked = !!site && blocked.includes(site.name);
  const llmBlocked = !siteBlocked && !choice && check?.state === "block";
  // The LLM allowed this page and the user blocked it: ask why, once.
  const unexplained = !siteBlocked && choice?.decision === "block" && !!choice.llm && !choice.saved;

  useAbductionSound(check);

  /** Runs one change at a time. failure = what to show when it fails; by default the error itself. */
  const run = async (action: () => Promise<void>, failure?: string) => {
    if (!site || busy.current) return;
    busy.current = true;
    setFailed(undefined);
    try {
      await action();
    } catch (error) {
      console.error(error);
      setFailed({ url: site.url, message: failure ?? (error as Error).message });
    } finally {
      busy.current = false;
    }
  };
  const abduct = (how: typeof block) => {
    if (!site) return;
    const { tabId, url } = site;
    wakeSound(); // must happen during the click
    void run(async () => { await how(tabId, url); playAbduction(); },
      browser.scripting ? "Your browser doesn't let extensions block this page." : "Reload AutopilotFocus on the extensions page to finish updating.");
  };
  const undo = () => site && void run(() => siteBlocked ? undoSite(site.name) : undoPage(site.url));

  const status = !site ? "Open a website first."
    : failed?.url === site.url ? failed.message
    : siteBlocked ? `You blocked ${site.name}.`
    : choice ? (choice.decision === "block" ? "You blocked this page." : "You unblocked this page.")
    : check?.state === "checking" ? "Checking this page…"
    : check?.state === "block" ? "This page is blocked."
    : check?.state === "allow" ? "This page is fine."
    : check?.state === "error" ? "Couldn't check this page."
    : `Is ${site.name} distracting you?`;

  return (
    <main>
      <Logo icon={site?.icon ?? null} />
      <div role="status">
        <p>{status}</p>
        {!siteBlocked && !choice && check?.reason && <p className="reason">{check.reason}</p>}
      </div>
      {site && (unexplained || (llmBlocked && askingFor === site.url)) && (
        <ReasonForm key={site.url}
          question={unexplained ? "Why is this page a distraction?" : "Why isn't this page a distraction?"}
          action={unexplained ? "Send" : "Unblock"}
          example={unexplained ? "e.g. It's celebrity gossip, not about my course" : "e.g. My teacher assigned this video"}
          send={reason => explain(site.tabId, site.url, reason)} />
      )}
      {siteBlocked || choice
        ? <button type="button" className="quiet" onClick={undo}>Undo</button>
        : llmBlocked && site
        ? askingFor !== site.url && <button type="button" className="quiet" onClick={() => setAskingFor(site.url)}>Unblock</button>
        : <button type="button" onClick={() => abduct(blockPage)} aria-disabled={!site}>This is a distraction</button>}
      {site && !siteBlocked && !llmBlocked && choice?.decision !== "block" && (
        <button type="button" className="quiet" onClick={() => abduct(block)}>Block all of {site.name}</button>
      )}
      {/* Not on a blocked page: checking again would open it without a reason. */}
      {site && !siteBlocked && !choice && !llmBlocked && (
        <button type="button" className="quiet" aria-disabled={check?.state === "checking"}
          onClick={() => { if (check?.state !== "checking") void browser.runtime.sendMessage({ check: site.tabId }); }}>
          {check ? "Check again" : "Check this page"}
        </button>
      )}
      <label>
        <input type="checkbox" role="switch" checked={auto} onChange={e => void setAuto(e.target.checked)} />
        Check pages automatically
      </label>
    </main>
  );
}

/** Plays the abduction when a check blocks the page that is open. */
function useAbductionSound(check: Check | null) {
  const before = useRef<Check["state"]>(undefined);
  useEffect(() => {
    // Without an earlier click here Chrome holds the sound back and would play it at the wrong time.
    if (before.current === "checking" && check?.state === "block" && navigator.userActivation.hasBeenActive) playAbduction();
    before.current = check?.state;
  }, [check?.state]);
}

function Logo({ icon }: { icon: string | null }) {
  const ref = useRef<SVGSVGElement>(null);
  useEffect(() => setSiteIcon(ref.current!, icon), [icon]);
  return <svg ref={ref} className="logo" viewBox="-36 -36 72 72" fill="none" aria-hidden="true" dangerouslySetInnerHTML={LOGO} />;
}
