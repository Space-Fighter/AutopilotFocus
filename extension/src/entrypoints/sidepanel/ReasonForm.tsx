import { type FormEvent, useState } from "react";

type Props = {
  question: string;
  action: string;
  example: string;
  /** Resolves to null when the reason was accepted, or to what to tell the user. */
  send: (reason: string) => Promise<string | null>;
};

/** Asks why the user disagrees with the LLM. There is no way to skip it. */
export function ReasonForm({ question, action, example, send }: Props) {
  const [reason, setReason] = useState("");
  const [sending, setSending] = useState(false);
  const [problem, setProblem] = useState("");

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (sending) return;
    if (!reason.trim()) return setProblem("Write a reason first.");
    setSending(true);
    setProblem("");
    try {
      setProblem(await send(reason) ?? "");
    } catch (error) {
      setProblem((error as Error).message);
    } finally {
      setSending(false);
    }
  };

  return (
    <form onSubmit={submit}>
      <label htmlFor="reason">{question}</label>
      <textarea id="reason" rows={3} maxLength={500} autoFocus value={reason} aria-describedby="problem"
        placeholder={example} onChange={e => setReason(e.target.value)} />
      <p id="problem" className="problem" role="alert">{problem}</p>
      <button type="submit" aria-disabled={sending}>{sending ? "Checking your reason…" : action}</button>
    </form>
  );
}
