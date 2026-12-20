"use client";
import { Form, api } from "../api";
import { toast } from "sonner";
export default function Contact() {
  return (
    <section className="tiles">
      <div className="card stack">
        <h1 className="text-3xl">Contact support</h1>
        <p>
          For booking or payment issues, send a demo ticket below. Use fictional
          details only. CareSync has no staffed phone line.
        </p>
        <aside>
          <h2 className="text-xl">Bangladesh helplines</h2>
          <p>
            Emergency services: <a href="tel:999">999</a>
            <br />
            Government health advice: <a href="tel:16263">16263</a>
          </p>
          These public services are independent of CareSync. Do not call them to
          test the demo.
        </aside>
        <Form
          label="Send ticket"
          submit={async (d) => {
            await api("contact", d);
            toast.success("Ticket saved");
          }}
        >
          {["name", "email", "subject"].map((k) => (
            <label key={k} className="capitalize">
              {k}
              <input
                required
                name={k}
                type={k === "email" ? "email" : "text"}
              />
            </label>
          ))}
          <label>
            Message
            <textarea
              name="message"
              required
              minLength={3}
              maxLength={2000}
              rows={5}
            />
          </label>
        </Form>
      </div>
      <iframe
        loading="lazy"
        referrerPolicy="no-referrer"
        title="Dhaka city overview"
        className="w-full h-full min-h-80 rounded-xl"
        src="https://www.openstreetmap.org/export/embed.html?bbox=90.31,23.68,90.48,23.86"
      />
    </section>
  );
}
