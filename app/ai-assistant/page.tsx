"use client";
import { useState } from "react";
import { Form, api } from "../api";
import { Cards } from "../cards";
export default function Page() {
  const [chat, set] = useState<any[]>([]),
    [message, write] = useState("");
  return (
    <section className="stack max-w-3xl">
      <h1>AI health assistant</h1>
      <p>
        General information only. This cannot diagnose, prescribe or replace a
        clinician. For possible emergencies call emergency services immediately.
        Never include personal information.
      </p>
      {chat.map((m, i) => (
        <article className="card stack" key={i}>
          <b>{m.message}</b>
          <div>{m.answer}</div>
          {m.department && <h3>{m.department}</h3>}
          {m.items.length > 0 && <Cards items={m.items} />}
        </article>
      ))}
      <div className="row">
        {[
          "Which department handles skin concerns?",
          "What does a neurologist do?",
        ].map((s) => (
          <button className="soft" key={s} onClick={() => write(s)}>
            {s}
          </button>
        ))}
      </div>
      <Form
        label="Send question"
        submit={async () => {
          const v = await api("chat", {
            messages: [...chat.slice(-4).map((m) => m.message), message],
            consent: true,
          });
          set([...chat, { message, ...v }]);
          write("");
        }}
      >
        <textarea
          aria-label="Question"
          maxLength={600}
          required
          value={message}
          onChange={(e) => write(e.target.value)}
        />
        <label className="row">
          <input className="w-auto" required type="checkbox" />I agree to send
          my last five questions to Gemini.
        </label>
      </Form>
      <button
        className="soft"
        onClick={() => {
          set([]);
          write("");
        }}
      >
        Clear conversation
      </button>
    </section>
  );
}
