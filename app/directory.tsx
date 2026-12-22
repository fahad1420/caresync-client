"use client";
import { clinicName } from "./labels";
import { Load } from "./api";
import { Hospital, HeartPulse } from "lucide-react";
export function Directory({ clinics = false, standalone = false }: { clinics?: boolean; standalone?: boolean }) {
  const Heading = standalone ? "h1" : "h2";
  return (
    <section className="stack">
      <Heading>{clinics ? "Browse clinics" : "Explore departments"}</Heading>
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
                  encodeURIComponent(clinics ? clinicName(item.name) : item.name)
                }
              >
                {clinics ? <Hospital /> : <HeartPulse />}
                {clinics ? clinicName(item.name) : item.name} ↗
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
          "Choose a time",
          "Confirm payment",
          "Attend your visit",
        ].map((s, i) => (
          <article className="card visit-step" key={s}>
            <p>0{i + 1}</p>
            <h3>{s}</h3>
            <p>
              {
                [
                  "Compare specialties, fees and locations.",
                  "Pick a clinic or video visit. Times are shown in Dhaka time.",
                  "Complete Stripe test checkout within ten minutes to keep your slot.",
                  "Open your appointment for the clinic details or the video link.",
                ][i]
              }
            </p>
          </article>
        ))}
      </div>
    </section>
  );
}
