"use client";
import { BadgeCheck, Star } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Action, useData, api } from "./api";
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
  return failed || !d.avatar || repeated ? (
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
            {d.clinic} · {d.city}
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
