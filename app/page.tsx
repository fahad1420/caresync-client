"use client";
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
            <small>● Specialist care · Demo platform</small>
          </div>
          <h1>
            Find the right doctor, <span className="accent">on your time.</span>
          </h1>
          <p className="text-lg max-w-md">
            Compare specialists, see available times and book an online or
            in-person visit in one place.
          </p>
          <form action="/doctors" className="card search gap-2">
            <input
              aria-label="Specialist"
              name="search"
              placeholder="Doctor, specialty or condition"
            />
            <input aria-label="City" name="city" placeholder="City" />
            <button>
              <Search size={18} />
              Search
            </button>
          </form>
          <div className="row text-sm">
            Popular <a href="/doctors?department=Cardiology">Cardiology</a>
            <a href="/doctors?department=Dermatology">Dermatology</a>
          </div>
        </motion.div>
        <img src="/0.jpg" alt="Medical consultation" />
      </section>
      <section className="stack">
        <div className="row justify-between">
          <h2>Featured specialists</h2>
          <a href="/doctors">View all →</a>
        </div>
        <p>Synthetic profiles and ratings · Illustrative photography</p>
        <Load path="doctors?limit=3">{(v) => <Cards items={v.items} />}</Load>
      </section>
      <Directory />
      <Steps />
      <section className="card stack">
        <Load path="doctors?limit=1">
          {(v) => (
            <h3>{v.total} verified demo profiles · 2 consultation modes</h3>
          )}
        </Load>
        <h2>
          {
            [
              "“I could compare fees before choosing a time.”",
              "“My visits and receipts were easy to find.”",
            ][i]
          }
        </h2>
        <div>Illustrative patient story {i + 1} / 2</div>
        <div>
          <button className="soft" onClick={() => set(1 - i)}>
            Next story →
          </button>
        </div>
      </section>
      <Directory clinics />
      <section className="card">
        <h2>Unsure where to start?</h2>
        <p>Explore general health information with the AI assistant.</p>
        <a href="/ai-assistant">Ask a question →</a>
      </section>
      <section className="stack">
        <h2>Common questions</h2>
        <details className="card">
          <summary>Can I book real medical care?</summary>
          <p>No. All appointments and payments are demonstrations.</p>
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
        Find your appointment →
      </a>
    </>
  );
}
