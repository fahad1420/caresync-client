"use client";
import Image from "next/image";
import { useState } from "react";
import { Search } from "lucide-react";
import { Load } from "./api";
import { Cards } from "./cards";
import { Directory, Steps } from "./directory";
export default function Home() {
  const [storyIndex, setStoryIndex] = useState(0);
  return (
    <>
      <section className="hero">
        <div className="stack hero-copy">
          <p className="text-sm font-semibold accent">CareSync Bangladesh · Booking demo</p>
          <h1>
            Find a specialist <span className="accent">near you.</span>
          </h1>
          <p className="text-lg max-w-md">
            Compare fees and appointment times for a clinic visit or a video call.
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
        </div>
        <Image fetchPriority="high" loading="eager" width={760} height={475} sizes="(max-width: 768px) 100vw, 50vw" src="/0.jpg" alt="Medical consultation" />
      </section>
      <section className="stack">
        <div className="row justify-between">
          <h2>Featured specialists</h2>
          <a href="/doctors">View all →</a>
        </div>
        <p>The specialists and ratings in this demo are fictional.</p>
        <Load path="doctors?limit=3">{(v) => <Cards items={v.items} />}</Load>
      </section>
      <Directory />
      <Steps />

      <section className="stories" aria-label="Patient stories">
        <Load path="doctors?limit=1">
          {(v) => (
            <div>
              <strong>{v.total}</strong>
              <div>Approved specialist profiles</div>
              <p>Video and in-person visits</p>
            </div>
          )}
        </Load>
        <div>
          <b>Fictional patient stories</b>
          <blockquote aria-live="polite">
            {
              [
                "\u201cI could only go after work. Seeing the fee next to each time helped me pick a visit that fit my budget.\u201d",
                "\u201cI lost my copy of the receipt. I found it under Payment history and downloaded it again.\u201d",
              ][storyIndex]
            }
          </blockquote>
          <div className="row">
            <button
              className="soft"
              aria-label="Previous story"
              onClick={() => setStoryIndex(1 - storyIndex)}
            >
              ←
            </button>
            {storyIndex + 1} of 2
            <button
              className="soft"
              aria-label="Next story"
              onClick={() => setStoryIndex(1 - storyIndex)}
            >
              →
            </button>
          </div>
        </div>
      </section>
      <Directory clinics />
      <section className="card stack">
        <h2>Which department should I choose?</h2>
        <p>
          Ask the assistant which specialist handles a concern, such as a skin rash. Use a fictional example and leave out personal details.
        </p>
        <a href="/ai-assistant">Ask a question →</a>
      </section>
      <section className="stack">
        <h2>Common questions</h2>
        <details className="card faq">
          <summary>Can I book real medical care?</summary>
          <p>No. This demo uses fictional doctors and test payments. It does not reserve a real appointment.</p>
        </details>
        <details className="card faq">
          <summary>Where can I find my video call?</summary>
          <p>
            Open the appointment in your dashboard. The join button appears when
            the doctor starts the visit.
          </p>
        </details>
        <details className="card faq">
          <summary>Can I cancel a reservation?</summary>
          <p>
            Open Appointments in your dashboard and choose Cancel appointment on a pending visit. Unpaid reservations expire after ten minutes.
          </p>
        </details>
      </section>
    </>
  );
}
