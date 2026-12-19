"use client";
import { Form, api } from "../api";
import { toast } from "sonner";
export default function Contact() {
  return (
    <section className="tiles">
      <div className="card stack">
        <h2>Contact support</h2>
        <p>
          Demo inbox only. Use synthetic information. For emergencies call local
          emergency services.
        </p>
        <Form
          label="Send ticket"
          submit={async (d) => {
            await api("contact", d);
            toast.success("Ticket saved");
          }}
        >
          {["name", "email", "subject", "message"].map((k) => (
            <label key={k}>
              {k}
              <input
                required
                name={k}
                type={k === "email" ? "email" : "text"}
              />
            </label>
          ))}
        </Form>
      </div>
      <iframe
        title="Dhaka city overview"
        className="w-full h-full min-h-80 rounded-xl"
        src="https://www.openstreetmap.org/export/embed.html?bbox=90.31,23.68,90.48,23.86"
      />
    </section>
  );
}
