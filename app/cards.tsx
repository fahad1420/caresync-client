"use client";
import { clinicName } from "./labels";
import { BadgeCheck, Star } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Action, useData, api } from "./api";
// Original synthetic illustrations, reserved for the seeded directory.
function DemoPortrait({ index }: { index: number }) {
  const [bg, skin, hair, shirt] = [
    ["#cbe8ec", "#bd7651", "#30212c", "#177575"],
    ["#ebe0cd", "#dc976b", "#302b39", "#334c76"],
    ["#e8dfef", "#ad6548", "#262030", "#733e62"],
    ["#cee8db", "#e7aa79", "#382635", "#15666a"],
  ][index];
  return (
    <svg viewBox="0 0 80 80" className="size-20 shrink-0 rounded-2xl" aria-hidden="true">
      <path fill={bg} d="M0 0h80v80H0z" />
      {index % 2 === 0 && <rect x="20" y="12" width="40" height="52" rx="18" fill={hair} />}
      <path fill={shirt} d="M6 80Q8 57 40 55Q72 57 74 80" />
      <path fill={skin} d="M33 43h14v14l-7 9-7-9z" />
      <ellipse cx="40" cy="33" rx="16" ry="19" fill={skin} />
      <path fill={hair} d={[
        "M22 35Q17 9 40 9T57 35Q51 30 46 19Q38 30 22 35",
        "M23 33Q16 14 31 13Q40 4 57 12Q62 18 56 34L51 22Q33 28 27 23Z",
        "M23 34Q17 10 40 9T57 34Q39 27 35 19L23 34",
        "M23 34Q18 8 40 10Q60 7 57 32L51 20L43 23L31 21Z",
      ][index]} />
      <g fill={hair}><circle cx="33" cy="33" r="1.5"/><circle cx="47" cy="33" r="1.5"/></g>
      <path stroke="#632f31" strokeWidth="1.5" fill="none" d="M35 42q5 4 10 0"/>
      {index >= 2 && <g stroke={hair} strokeWidth="1.4" fill="none"><circle cx="33" cy="33" r="6"/><circle cx="47" cy="33" r="6"/><path d="M39 33h2"/></g>}
      <path fill="white" d="M5 80Q7 59 32 55L39 80M75 80Q73 59 48 55L41 80"/>
      <path fill="none" stroke="#31516a" strokeWidth="2" d="M32 56Q23 54 23 68M48 56Q58 54 58 73"/>
      <circle cx="23" cy="69" r="4" fill="#31516a"/>
    </svg>
  );
}
export function Portrait({ doctor: d }: { doctor: any }) {
  const [failed, setFailed] = useState(false);
  const initials = d.name
    .replace(/^Dr\.\s*/i, "")
    .split(/\s+/)
    .slice(0, 2)
    .map((word: string) => word[0])
    .join("");
  const style = "size-20 rounded-2xl object-cover";
  const repeated =
    /^DEMO-00[2-5]$/.test(d.registration) && /^\/[1-4]\.jpg$/.test(d.avatar);
  if (repeated) return <DemoPortrait index={Number(d.registration.slice(-1)) - 2} />;
  return failed || !d.avatar ? (
    <span className={style + " initials"} aria-hidden="true">
      {initials}
    </span>
  ) : (
    <img
      loading="lazy"
      referrerPolicy="no-referrer"
      src={d.avatar}
      onError={() => setFailed(true)}
      className={style}
      alt=""
    />
  );
}
export function Favorite({ doctor }: { doctor: string }) {
  const { data: u } = useData("me");
  const saved = useQuery({
    queryKey: ["saved"],
    queryFn: () => api("saved"),
    enabled: u?.role === "user",
  });
  if (u?.role !== "user" || !saved.data) return null;
  const remove = saved.data.some((d: { id: string }) => d.id === doctor);
  return (
    <Action
      label={remove ? "Remove favorite" : "Save specialist"}
      path="saved"
      data={{ doctor, remove }}
    />
  );
}
export function Cards({
  items,
  saved = false,
}: {
  items: any[];
  saved?: boolean;
}) {
  return items.length ? (
    <div className="tiles">
      {items.map((d: any) => (
        <article className="card stack specialist" key={d.id}>
          <div className="row">
            <Portrait doctor={d} />
            <div>
              <h3>{d.name}</h3>
              <div className="row accent">
                <BadgeCheck size={16} />
                {d.department}
              </div>
            </div>
          </div>
          <p>
            {clinicName(d.clinic)} · {d.city}
            <br />
            {d.qualifications} · {d.experience}
          </p>
          <div className="row justify-between">
            <b>৳{d.fee} / visit</b>
            <span>
              <Star className="inline text-amber-500" size={16} />{" "}
              {d.rating || "New"}
            </span>
          </div>
          <a className="btn" href={"/doctors/" + d.id}>
            View availability →
          </a>
          <Favorite doctor={d.id} />
        </article>
      ))}
    </div>
  ) : (
    <div className="card">
      <h3>{saved ? "No saved specialists yet" : "No matching specialists"}</h3>
      <p>
        {saved
          ? "Save a doctor from the directory to find them here."
          : "Try another city or widen the fee range."}
      </p>
      <a href="/doctors">Browse all specialists</a>
    </div>
  );
}
