"use client";
import { useState, useEffect } from "react";
import { Form, api } from "../api";
import { toast } from "sonner";
export default function Contact() {
  const [map, setMap] = useState<"loading" | "interactive" | "static" | "link">(
    "loading",
  );
  useEffect(() => {
    try {
      const gl = document.createElement("canvas").getContext("webgl2");
      setMap(gl ? "interactive" : "static");
      gl?.getExtension("WEBGL_lose_context")?.loseContext();
    } catch {
      setMap("static");
    }
  }, []);
  return (
    <section className="tiles">
      <div className="card stack">
        <h1 className="text-3xl">Contact support</h1>
        <p>
          For booking or payment issues, send a support request below. Use fictional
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
          test this site.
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
      <div className="stack">
        <h2 className="text-xl">Dhaka, Bangladesh</h2>
        {map === "loading" && <p role="status">Loading map...</p>}
        {map === "interactive" && (
          <iframe
            onError={() => setMap("static")}
            loading="lazy"
            referrerPolicy="no-referrer"
            title="Dhaka city overview"
            className="w-full h-96 rounded-xl"
            src="https://www.openstreetmap.org/export/embed.html?bbox=90.31,23.68,90.48,23.86"
          />
        )}
        {map === "static" && (
          <img
            src="https://tile.openstreetmap.org/11/1538/884.png"
            alt="Street map of central Dhaka"
            width={256}
            height={256}
            className="rounded-xl"
            onError={() => setMap("link")}
          />
        )}
        {map === "link" && (
          <p>Map preview unavailable. Use the link below to view Dhaka.</p>
        )}
        <a
          href="https://www.openstreetmap.org/#map=12/23.78/90.40"
          target="_blank"
          rel="noopener noreferrer"
        >
          Open Dhaka map in a new tab
        </a>
        <a className="text-sm" href="https://www.openstreetmap.org/copyright">
          &copy; OpenStreetMap contributors
        </a>
      </div>
    </section>
  );
}
