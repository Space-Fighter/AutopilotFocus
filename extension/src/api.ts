import { installId, videoIdOf } from "./choices";
import type { PageData } from "./readPage";

// Answered by ai-service, or by ai-service/notebooks/detection.ipynb while testing detection (verdicts only).
const API_URL = "http://127.0.0.1:8080";

export type Verdict = { decision: "allow" | "block"; reason: string; source: "llm" | "cache" | "fallback" };

/** Asks whether a page is a distraction. Throws an Error with a message for the user when there is no answer. */
export async function fetchVerdict(page: PageData): Promise<Verdict> {
  let response: Response;
  try {
    response = await fetch(`${API_URL}/v1/verdict`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ page }),
      signal: AbortSignal.timeout(28_000), // Chrome stops a background worker after 30 s
    });
  } catch (error) {
    throw new Error(error instanceof DOMException && error.name === "TimeoutError"
      ? "The check took too long." : "Not connected. Run the last part of detection.ipynb.");
  }
  const body = await response.json().catch(() => null);
  if (!response.ok) throw new Error(typeof body?.detail === "string" ? `Notebook error: ${body.detail}` : `The check failed (${response.status}).`);
  return body as Verdict;
}

/**
 * Sends the user's answer and reason when they disagree with the LLM.
 * Returns null once it is saved, or what to tell the user when the reason is too general.
 */
export async function sendReport(url: string, decision: "allow" | "block", reason: string): Promise<string | null> {
  const { accepted, message } = await post("/v1/reports", url, { decision, reason }) as { accepted: boolean; message: string };
  return accepted ? null : message;
}

/** Deletes the user's answer about a page: they now agree with the LLM. */
export const undoReport = (url: string) => post("/v1/reports/undo", url, {});

async function post(path: string, url: string, data: object): Promise<unknown> {
  const video_id = videoIdOf(url);
  // The service already has the page's content, so its address is enough.
  const page = { url, youtube: video_id ? { video_id } : null };
  const response = await fetch(API_URL + path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ install_id: await installId(), page, ...data }),
    signal: AbortSignal.timeout(10_000),
  }).catch(() => null);
  if (!response?.ok) throw new Error("Couldn't reach AutopilotFocus, so nothing changed. Try again.");
  return response.status === 204 ? null : response.json();
}
