"use client";
import { clinicName } from "../../labels";
import { useParams } from "next/navigation";
import { useState } from "react";
import { BadgeCheck, CalendarDays, MapPin, Video } from "lucide-react";
import { Load } from "../../api";
import { Portrait, Favorite } from "../../cards";

const day = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Dhaka",
  weekday: "short",
  day: "numeric",
  month: "short",
  year: "numeric",
});
const clock = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Dhaka",
  hour: "2-digit",
  minute: "2-digit",
});

function Specialist({ d }: { d: any }) {
  const [mode, setMode] = useState("All visits");
  const times = d.slots.filter(
    (s: any) => mode === "All visits" || mode === s.mode,
  );
  return (
    <section className="visit-planner">
      <div className="stack card clinician">
        <div className="row">
          <Portrait doctor={d} />
          <small>Verified · Fictional profile</small>
        </div>
        <div>
          <h1>{d.name}</h1>
          <p className="accent">{d.department}</p>
        </div>
        <div>
          {d.qualifications} · {d.experience}
          <p>{d.bio}</p>
        </div>
        <div className="row">
          <MapPin size={18} />
          {clinicName(d.clinic)}, {d.city}
        </div>
        <div className="row">
          <BadgeCheck size={18} />
          Registration {d.registration}
        </div>
        <div className="row justify-between">
          <b>৳{d.fee} standard fee</b>
          <span>{d.rating ? d.rating + " / 5" : "New specialist"}</span>
        </div>
        <Favorite doctor={d.id} />
        <a href="/doctors">← Browse specialists</a>
      </div>
      <div className="stack">
        <h2>Available consultations</h2>
        <p>
          Times are shown in Dhaka time (UTC+6). Select a time to review the
          visit and its fee.
        </p>
        <div className="row" role="group" aria-label="Visit type">
          {["All visits", "Online", "In person"].map((m) => (
            <button
              type="button"
              key={m}
              aria-pressed={m === mode}
              className={m === mode ? "" : "soft"}
              onClick={() => setMode(m)}
            >
              {m}
            </button>
          ))}
        </div>
        <div aria-live="polite">
          {times.length
            ? times.length +
              " available " +
              (times.length === 1 ? "time" : "times")
            : "No open times for this selection."}
        </div>
        {!times.length && (
          <a href={"/doctors?department=" + encodeURIComponent(d.department)}>
            See other specialists in {d.department} →
          </a>
        )}
        {times.map((s: any, i: number) => {
          const date = day.format(new Date(s.start));
          return (
            <div key={s.id} className="stack">
              {(!i || date !== day.format(new Date(times[i - 1].start))) && (
                <h3 className="row">
                  <CalendarDays size={18} />
                  {date}
                </h3>
              )}
              <a
                className="card slot-choice row justify-between"
                href={"/booking/" + s.id}
              >
                <time dateTime={s.start}>
                  {clock.format(new Date(s.start))} –{" "}
                  {clock.format(new Date(s.end))}
                </time>
                <span className="row">
                  {s.mode === "Online" ? (
                    <Video size={17} />
                  ) : (
                    <MapPin size={17} />
                  )}
                  {s.mode} · ৳{s.fee} →
                </span>
              </a>
            </div>
          );
        })}
      </div>
    </section>
  );
}
export default function Page() {
  const { id } = useParams();
  return (
    <Load path={"doctors/" + id}>{(d) => <Specialist key={d.id} d={d} />}</Load>
  );
}
