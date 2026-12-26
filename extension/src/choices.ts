import { browser } from "wxt/browser";

/**
 * What the user decided about one page. Kept until they undo it, and it beats the LLM.
 * llm = what the LLM had said, if it was asked. saved = the service has their answer and reason.
 */
export type Choice = { decision: "allow" | "block"; llm: { decision: "allow" | "block"; reason: string } | null; saved: boolean };

const KEY = "choices";
const read = async () => ((await browser.storage.local.get(KEY))[KEY] as Record<string, Choice> | undefined) ?? {};

export const choiceOf = async (url: string): Promise<Choice | null> => (await read())[pageKey(url)] ?? null;
export const saveChoice = async (url: string, choice: Choice) => browser.storage.local.set({ [KEY]: { ...await read(), [pageKey(url)]: choice } });
export async function removeChoice(url: string) {
  const { [pageKey(url)]: _, ...rest } = await read();
  await browser.storage.local.set({ [KEY]: rest });
}

/** The YouTube video a page shows, or null. */
export function videoIdOf(url: string): string | null {
  const { hostname, pathname, searchParams } = new URL(url);
  if (!/(^|\.)youtube\.com$/.test(hostname)) return null;
  return (pathname === "/watch" ? searchParams.get("v") : pathname.match(/^\/shorts\/([^/]+)/)?.[1]) || null;
}

/** One name per page, however it was opened. Same rules as content_key in ai-service/src/ai_service/page_identity.py. */
export function pageKey(url: string): string {
  const video = videoIdOf(url);
  if (video) return `youtube:${video}`;
  const { host, pathname, searchParams } = new URL(url);
  const query = [...searchParams].filter(([name]) => !/^(utm_.*|fbclid|gclid)$/.test(name)).sort().map(pair => pair.join("=")).join("&");
  return host.replace(/^www\./, "") + pathname.replace(/\/+$/, "") + (query && `?${query}`);
}

/** A random ID for this install, so one person counts once. It isn't tied to a name or account. */
export async function installId(): Promise<string> {
  const { installId: known } = await browser.storage.local.get("installId");
  if (known) return known as string;
  const id = crypto.randomUUID();
  await browser.storage.local.set({ installId: id });
  return id;
}
