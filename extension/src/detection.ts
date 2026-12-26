import { browser } from "wxt/browser";
import { fetchVerdict, sendReport, undoReport } from "./api";
import { blockedSites, cover, forTabs, unblock, uncover } from "./blocking";
import { type Choice, choiceOf, pageKey, removeChoice, saveChoice } from "./choices";
import { isPrivateAddress, readPage } from "./readPage";
import { siteOf } from "./site";

/** The latest check of one tab. Kept until the browser closes, so a reload doesn't ask again. byLlm = the LLM decided it. */
export type Check = { url: string; state: "checking" | "allow" | "block" | "error"; reason: string; byLlm?: boolean };

const AUTO = "autoCheck";
const keyOf = (tabId: number) => `check:${tabId}`;

export const isAuto = async () => (await browser.storage.local.get(AUTO))[AUTO] === true;
export const setAuto = (on: boolean) => browser.storage.local.set({ [AUTO]: on });

export async function checkOf(tabId: number): Promise<Check | null> {
  const key = keyOf(tabId);
  return ((await browser.storage.session.get(key))[key] as Check | undefined) ?? null;
}
const save = (tabId: number, check: Check) => browser.storage.session.set({ [keyOf(tabId)]: check });
export const forget = (tabId: number) => browser.storage.session.remove(keyOf(tabId));

/** The address without its #fragment: jumping around in a page isn't a new page. */
export const pageOf = (url: string) => url.split("#")[0]!;

/** Blocks one page because the user says so. Throws if the browser protects the page. */
export async function blockPage(tabId: number, url: string) {
  const check = await checkOf(tabId);
  const llm = check?.url === pageOf(url) && check.state === "allow" && check.byLlm ? { decision: check.state, reason: check.reason } : null;
  await cover(tabId, url, { animate: true, reason: "" });
  await saveChoice(url, { decision: "block", llm, saved: false });
  await show(url);
}

/**
 * Sends why the user disagrees with the LLM. A page the LLM blocked opens only when the reason is accepted.
 * Returns null when it was accepted, or what to tell the user.
 */
export async function explain(tabId: number, url: string, reason: string): Promise<string | null> {
  const choice = await choiceOf(url), check = await checkOf(tabId);
  const next: Choice = choice ? { ...choice, saved: true }
    : { decision: "allow", llm: { decision: "block", reason: check?.reason ?? "" }, saved: true };
  const problem = await sendReport(url, next.decision, reason);
  if (problem) return problem;
  await saveChoice(url, next);
  await show(url);
  return null;
}

/** Takes back the user's choice about a page, so the LLM's verdict counts again. */
export async function undoPage(url: string) {
  const choice = await choiceOf(url);
  if (!choice) return;
  if (choice.saved) await undoReport(url); // throws without the service: then nothing changes
  await removeChoice(url);
  for (const tab of await tabsOn(url)) {
    if (choice.llm) await save(tab.id!, { url: pageOf(tab.url!), state: choice.llm.decision, reason: choice.llm.reason, byLlm: true });
  }
  await show(url);
}

/** Takes back the block of a whole site. Pages on it that are blocked for themselves stay blocked. */
export async function undoSite(name: string) {
  await unblock(name);
  const tabs = (await browser.tabs.query({})).filter(tab => siteOf(tab.url)?.name === name);
  await forTabs(tabs, tab => coverAgain(tab.id!, tab.url));
}

const tabsOn = async (url: string) => (await browser.tabs.query({})).filter(tab => siteOf(tab.url) && pageKey(tab.url!) === pageKey(url));

/** Covers or uncovers every tab showing this page, after the user changed their mind about it. */
async function show(url: string) {
  await forTabs(await tabsOn(url), async tab => { if (!await coverAgain(tab.id!, tab.url)) await uncover(tab.id!); });
}

const running = new Map<number, symbol>(); // newest check per tab; older answers are dropped
const runningUrl = new Map<number, string>();

/** Checks the page in a tab, and covers it if it is a distraction. asked = the user pressed "Check this page". */
export async function checkTab(tabId: number, asked = false) {
  const tab = await browser.tabs.get(tabId).catch(() => null);
  if (!tab?.active || !tab.url || !siteOf(tab.url)) return;
  const url = pageOf(tab.url), site = siteOf(url)!.name;
  if ((await blockedSites()).includes(site)) return;

  if (!asked && runningUrl.get(tabId) === url) return;

  // A page that is already decided: by the user first, then by an earlier check.
  if (!asked && await coverAgain(tabId, url)) return;
  await uncover(tabId); // in-page navigation away from a blocked page, or checking again
  if (await choiceOf(url)) return;

  const before = await checkOf(tabId);
  if (!asked) {
    if (!await isAuto()) return;
    if (before?.url === url && before.state === "allow") return;
  }

  const me = Symbol();
  running.set(tabId, me);
  runningUrl.set(tabId, url);
  const finish = async (state: Check["state"], reason: string, byLlm = false) => {
    if (running.get(tabId) === me) await save(tabId, { url, state, reason, byLlm });
  };
  try {
    if (isPrivateAddress(url)) return await finish("allow", "Private page, nothing was sent.");
    await finish("checking", "");
    const [result] = await browser.scripting.executeScript({ target: { tabId }, func: readPage });
    const page = result?.result;
    if (page === "private") return await finish("allow", "It shows a password or card field, so nothing was sent.");
    if (!page) throw new Error("The page couldn't be read.");

    const verdict = await fetchVerdict(page);
    // The user may have moved on while the LLM was thinking.
    const now = await browser.tabs.get(tabId).catch(() => null);
    if (running.get(tabId) !== me || !now?.url || pageOf(now.url) !== url) return;
    if (await choiceOf(url)) return await finish(verdict.decision, verdict.reason); // decided by the user meanwhile
    if (verdict.decision === "block") await cover(tabId, url, { animate: true, reason: verdict.reason });
    await finish(verdict.decision, verdict.reason, verdict.source !== "fallback");
  } catch (error) {
    await finish("error", error instanceof Error ? error.message : String(error)); // no verdict: the page stays open
  } finally {
    if (running.get(tabId) === me) { running.delete(tabId); runningUrl.delete(tabId); }
  }
}

/** Covers a page that is already blocked, e.g. right when it reloads. Returns whether it should be covered. */
export async function coverAgain(tabId: number, url: string | undefined): Promise<boolean> {
  if (!siteOf(url)) return false;
  const site = siteOf(url)!.name, choice = await choiceOf(url!), check = await checkOf(tabId);
  if ((await blockedSites()).includes(site)) { await cover(tabId, url!).catch(() => {}); return true; }
  const reason = choice ? (choice.decision === "block" ? "" : null)
    : check?.state === "block" && check.url === pageOf(url!) ? check.reason : null;
  if (reason === null) return false;
  await cover(tabId, url!, { reason }).catch(() => {});
  return true;
}

/** Lifts every page block; used when automatic checking is switched off. What the user blocked stays blocked. */
export async function liftAll() {
  const checks = Object.entries(await browser.storage.session.get(null)).filter(([key]) => key.startsWith("check:"));
  await forTabs(checks, async ([key, value]) => {
    const tabId = Number(key.slice(6));
    await browser.storage.session.remove(key);
    if ((value as Check).state !== "block") return;
    const tab = await browser.tabs.get(tabId).catch(() => null);
    if (tab && !await coverAgain(tabId, tab.url)) await uncover(tabId);
  });
}
