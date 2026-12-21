"use client";
import { Load } from "./api";
import { Hospital, HeartPulse } from "lucide-react";
export function Directory({ clinics = false, standalone = false }: { clinics?: boolean; standalone?: boolean }) {
  const Heading = standalone ? "h1" : "h2";
  return (
    <section className="stack">
      <Heading>{clinics ? "Demo medical centers" : "Explore departments"}</Heading>
      <Load path={clinics ? "clinics" : "departments"}>
        {(items) => (
          <div className="tiles">
            {items.map((item: any) => (
              <a
                className="card row"
                key={item.id}
                href={
                  "/doctors?" +
                  (clinics ? "search" : "department") +
                  "=" +
                  encodeURIComponent(item.name)
                }
              >
                {clinics ? <Hospital /> : <HeartPulse />}
                {item.name} ↗
              </a>
            ))}
          </div>
        )}
      </Load>
    </section>
  );
}
export function Steps({ standalone = false }: { standalone?: boolean }) {
  const Heading = standalone ? "h1" : "h2";
  return (
    <section className="stack">
      <Heading>How it works</Heading>
      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          "Find a doctor",
          "Pick a slot",
          "Pay instantly",
          "Get a consultation",
        ].map((s, i) => (
          <article className="card" key={s}>
            <p>0{i + 1}</p>
            <h3>{s}</h3>
            <p>
              {
                [
                  "Compare specialties, fees and locations.",
                  "Choose a time in the Dhaka time zone.",
                  "Finish sandbox checkout within ten minutes.",
                  "Check your dashboard for consultation details.",
                ][i]
              }
            </p>
          </article>
        ))}
      </div>
    </section>
  );
}
