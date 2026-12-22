"use client";
import { useEffect, useRef, useState } from "react";
import {
  Activity,
  ArrowUp,
  Plus,
  UserRound,
  ShieldCheck,
  CalendarDays,
} from "lucide-react";
import { Portrait } from "../cards";
import { date } from "../api";
import styles from "./chat.module.css";

type Doctor = {
  id: string;
  name: string;
  avatar?: string;
  registration: string;
  department: string;
  slot: { id: string; start: string; fee: number; mode: string };
};
type Reply = {
  answer: string;
  urgent?: boolean;
  department?: string;
  items: Doctor[];
};
type Turn = { question: string; reply?: Reply; error?: string };
const prompts = [
  "Which department handles skin concerns?",
  "What does a neurologist do?",
  "হাঁটুতে ব্যথা হলে কোন বিভাগে যাব?",
];
const bn = (text: string) => /[\u0980-\u09ff]/u.test(text);
function feedback(code: number, b: boolean) {
  if (code === 400)
    return b
      ? "নাম, ইমেইল বা ফোন নম্বর বাদ দিয়ে প্রশ্নটি আবার লিখুন।"
      : "Remove personal details such as names, email addresses or phone numbers, then try again.";
  if (code === 429)
    return b
      ? "অনেকগুলো প্রশ্ন এসেছে। এক মিনিট পরে আবার চেষ্টা করুন।"
      : "Too many requests. Wait a minute before sending again.";
  if (code === 504)
    return b
      ? "উত্তর পেতে দেরি হচ্ছে। আবার চেষ্টা করুন।"
      : "The reply took too long. Please try again.";
  return b
    ? "এখন সংযোগ করা যাচ্ছে না। একটু পরে চেষ্টা করুন।"
    : "I couldn’t connect. Check your connection and try again shortly.";
}
function Recommendations({ reply, b }: { reply: Reply; b: boolean }) {
  if (!reply.department || reply.urgent) return null;
  return (
    <div className={styles.matches}>
      <strong>{reply.department}</strong>
      {!reply.items.length ? (
        <p>
          {b
            ? "এখন কোনো খালি সময় পাওয়া যায়নি।"
            : "No open slots found right now."}{" "}
          <a
            href={"/doctors?department=" + encodeURIComponent(reply.department)}
          >
            {b ? "বিভাগ দেখুন" : "View department"}
          </a>
        </p>
      ) : (
        <>
          <p>
            {b
              ? "অনুমোদিত কাল্পনিক প্রোফাইল · পরবর্তী খালি সময়"
              : "Approved demo profiles · Next open slots"}
          </p>
          {reply.items.map((d) => (
            <article key={d.id} className={styles.doctor}>
              <Portrait doctor={d} />
              <div>
                <a href={"/doctors/" + d.id}>{d.name}</a>
                <p>
                  {d.department} · {d.slot.mode}
                </p>
                <span>{date(d.slot.start)}</span>
              </div>
              <div className={styles.book}>
                <strong>৳{d.slot.fee.toLocaleString("en-US")}</strong>
                <a
                  className="btn"
                  href={"/booking/" + d.slot.id}
                  aria-label={(b ? "বুক করুন " : "Book ") + d.name}
                >
                  <CalendarDays size={16} />
                  {b ? "বুক করুন" : "Book"}
                </a>
              </div>
            </article>
          ))}
        </>
      )}
    </div>
  );
}

export default function Page() {
  const [turns, setTurns] = useState<Turn[]>([]);
  const [draft, setDraft] = useState("");
  const [consent, setConsent] = useState(false);
  const [busy, setBusy] = useState(false);
  const input = useRef<HTMLTextAreaElement>(null);
  const log = useRef<HTMLDivElement>(null);
  const request = useRef<AbortController | null>(null);
  const b = bn(draft.trim() || turns.at(-1)?.question || "");
  useEffect(() => () => request.current?.abort(), []);
  useEffect(() => {
    const box = log.current;
    if (box) box.scrollTop = box.scrollHeight;
  }, [turns, busy]);
  function clear() {
    request.current?.abort();
    request.current = null;
    setBusy(false);
    setConsent(false);
    setTurns([]);
    setDraft("");
    input.current?.focus();
  }
  async function send() {
    const question = draft.trim();
    if (!consent || request.current || question.length < 2) return;
    const controller = new AbortController();
    request.current = controller;
    const timeout = setTimeout(() => controller.abort(), 24000);
    const previous = turns
      .filter((t) => t.reply && !t.reply.urgent)
      .slice(-4)
      .map((t) => t.question);
    const history = turns.filter((t) => !t.error);
    setTurns([...history, { question }]);
    setDraft("");
    setBusy(true);
    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: [...previous, question], consent }),
        signal: controller.signal,
      });
      if (!response.ok) throw response.status;
      const reply: Reply = await response.json();
      if (!reply.answer || !Array.isArray(reply.items)) throw 502;
      if (request.current === controller)
        setTurns([...history, { question, reply }]);
    } catch (error) {
      if (request.current === controller) {
        const code = controller.signal.aborted
          ? 504
          : typeof error === "number"
            ? error
            : 0;
        setTurns([
          ...history,
          { question, error: feedback(code, bn(question)) },
        ]);
        setDraft(question);
      }
    } finally {
      clearTimeout(timeout);
      if (request.current === controller) {
        request.current = null;
        setBusy(false);
        input.current?.focus();
      }
    }
  }
  return (
    <section className={styles.chat} aria-label="CareSync Assistant">
      <div className={styles.top}>
        <div className={styles.logo}>
          <Activity aria-hidden size={24} />
        </div>
        <h1>CareSync Assistant</h1>
        <button type="button" className="soft" onClick={clear}>
          <Plus size={16} />
          New Conversation
        </button>
      </div>
      <div className={styles.notice}>
        <ShieldCheck size={17} aria-hidden />
        {b
          ? "এটি সাধারণ তথ্য, চিকিৎসকের বিকল্প নয়। জরুরি অবস্থায় এখনই স্থানীয় জরুরি সেবায় কল করুন।"
          : "General guidance only. This cannot replace a clinician. In an emergency, call local emergency services now."}
      </div>
      <div
        className={styles.log}
        ref={log}
        role="log"
        aria-label="Conversation"
        aria-live="polite"
        tabIndex={0}
      >
        {!turns.length && (
          <div className={styles.welcome}>
            <h2>
              {b
                ? "কোন বিভাগে যাবেন ভাবছেন?"
                : "Which specialist should I see?"}
            </h2>
            <p>
              {b
                ? "একটি কাল্পনিক উদাহরণ দিন। আমি প্রাসঙ্গিক বিভাগ ও চিকিৎসক খুঁজতে সাহায্য করব।"
                : "Describe a fictional concern in English or বাংলা. I can help you choose a department and find a specialist."}
            </p>
            <div className={styles.prompts}>
              {prompts.map((text) => (
                <button
                  key={text}
                  type="button"
                  onClick={() => {
                    setDraft(text);
                    input.current?.focus();
                  }}
                >
                  {text}
                </button>
              ))}
            </div>
          </div>
        )}
        {turns.map(({ question, reply, error }, i) => (
          <div
            className={styles.turn}
            key={i}
            lang={bn(question) ? "bn" : "en"}
          >
            <div className={styles.user}>
              <span>{question}</span>
              <UserRound size={18} aria-label="You" />
            </div>
            <div className={styles.assistant}>
              <div className={styles.avatar}>
                <Activity size={18} />
              </div>
              <div>
                <strong>CareSync Assistant</strong>
                {error ? (
                  <p role="alert">{error}</p>
                ) : reply ? (
                  <>
                    <div
                      className={reply.urgent ? styles.urgent : styles.answer}
                    >
                      {reply.answer}
                    </div>
                    <Recommendations reply={reply} b={bn(question)} />
                  </>
                ) : (
                  <div className={styles.typing} role="status">
                    <span className="sr-only">
                      {b ? "উত্তর লিখছি" : "Writing a reply"}
                    </span>
                    <i />
                    <i />
                    <i />
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>
      <form
        className={styles.composer}
        onSubmit={(e) => {
          e.preventDefault();
          void send();
        }}
      >
        <label>
          <input
            type="checkbox"
            required
            checked={consent}
            onChange={(e) => setConsent(e.target.checked)}
          />
          {b
            ? "শেষ পাঁচটি পর্যন্ত প্রশ্ন Gemini-তে পাঠাতে সম্মত। ব্যক্তিগত তথ্য দেবেন না।"
            : "I agree to share up to five recent questions with Gemini. Leave out personal details."}
        </label>
        <div className={styles.field}>
          <textarea
            aria-label="Question"
            ref={input}
            value={draft}
            rows={2}
            minLength={2}
            maxLength={600}
            readOnly={busy}
            required
            placeholder={
              b ? "আপনার প্রশ্ন লিখুন…" : "Ask a question in English or বাংলা…"
            }
            onChange={(e) => setDraft(e.target.value)}
            onKeyDown={(e) => {
              if (
                e.key === "Enter" &&
                !e.shiftKey &&
                !e.nativeEvent.isComposing
              ) {
                e.preventDefault();
                e.currentTarget.form?.requestSubmit();
              }
            }}
          />
          <button
            type="submit"
            aria-label="Send question"
            disabled={busy || draft.trim().length < 2}
          >
            <ArrowUp size={22} />
          </button>
        </div>
      </form>
    </section>
  );
}
