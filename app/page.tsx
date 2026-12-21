"use client";
import Image from "next/image";
import { motion } from "framer-motion";
import { useState } from "react";
import { Search } from "lucide-react";
import { Load } from "./api";
import { Cards } from "./cards";
import { Directory, Steps } from "./directory";
export default function Home() {
  const [i, set] = useState(0);
  return (
    <>
      <section className="hero">
        <motion.div initial={{ y: 10 }} animate={{ y: 0 }} className="stack">
          <div>
            <small>Bangladesh · Appointment booking demo</small>
          </div>
          <h1>
            Find a specialist <span className="accent">near you.</span>
          </h1>
          <p className="text-lg max-w-md">
            Check fees and available times before you book a video call or a
            clinic visit.
          </p>
          <form action="/doctors" className="card search gap-2">
            <input
              aria-label="Specialist"
              name="search"
              placeholder="Doctor, specialty or condition"
            />
            <input
              aria-label="City"
              name="city"
              placeholder="City, e.g. Dhaka"
            />
            <button>
              <Search size={18} />
              Search
            </button>
          </form>
          <div className="row text-sm">
            Browse <a href="/doctors?department=Cardiology">Cardiology</a>
            <a href="/doctors?department=Dermatology">Dermatology</a>
          </div>
        </motion.div>
        <Image priority width={760} height={475} sizes="(max-width: 768px) 100vw, 50vw" src="/0.jpg" alt="Medical consultation" />
      </section>
      <section className="stack">
        <div className="row justify-between">
          <h2>Featured specialists</h2>
          <a href="/doctors">View all →</a>
        </div>
        <p>These sample profiles use fictional names and ratings.</p>
        <Load path="doctors?limit=3">{(v) => <Cards items={v.items} />}</Load>
      </section>
      <Directory />
      <Steps />

      <section className="stories" aria-label="Patient stories">
        <Load path="doctors?limit=1">
          {(v) => (
            <div>
              <strong>{v.total}</strong>
              <div>Verified demo profiles</div>
              <p>Video and in-person visits</p>
            </div>
          )}
        </Load>
        <div>
          <b>Sample patient stories</b>
          <blockquote aria-live="polite">
            {
              [
                "\u201cI needed an appointment after work. I checked the evening slots and compared the fees before I booked.\u201d",
                "\u201cWhen I needed my receipt, I opened the appointment in my dashboard and downloaded the PDF.\u201d",
              ][i]
            }
          </blockquote>
          <div className="row">
            <button
              className="soft"
              aria-label="Previous story"
              onClick={() => set(1 - i)}
            >
              ←
            </button>
            {i + 1} of 2
            <button
              className="soft"
              aria-label="Next story"
              onClick={() => set(1 - i)}
            >
              →
            </button>
          </div>
        </div>
      </section>
      <Directory clinics />
      <section className="card">
        <h2>Which department should I choose?</h2>
        <p>
          Try a sample question in the AI assistant to explore specialties.
          Leave out names and personal health details.
        </p>
        <a href="/ai-assistant">Ask a question →</a>
      </section>
      <section className="stack">
        <h2>Common questions</h2>
        <details className="card">
          <summary>Can I book real medical care?</summary>
          <p>No. All appointments and payments are demonstrations.</p>
        </details>
        <details className="card">
          <summary>Where can I find my video call?</summary>
          <p>
            Open the appointment in your dashboard. The join button appears when
            the doctor starts the visit.
          </p>
        </details>
        <details className="card">
          <summary>Can I cancel a reservation?</summary>
          <p>
            Cancel pending visits from your dashboard. Unpaid holds expire after
            ten minutes.
          </p>
        </details>
      </section>
      <a className="btn" href="/doctors">
        Browse available specialists →
      </a>
    </>
  );
}
