"use client";
import { BadgeCheck, Star } from "lucide-react";
import { Action, useData } from "./api";
export function Cards({
  items,
  saved = false,
}: {
  items: any[];
  saved?: boolean;
}) {
  const { data: u } = useData("me");
  return items.length ? (
    <div className="tiles">
      {items.map((d: any) => (
        <article className="card stack specialist" key={d.id}>
          <div className="row">
            <img
              loading="lazy"
              referrerPolicy="no-referrer"
              src={d.avatar || "/0.jpg"}
              className="size-20 rounded-2xl object-cover"
              alt=""
            />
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
          {u?.role === "user" && (
            <Action
              label={saved ? "Remove favorite" : "Save specialist"}
              path="saved"
              data={{ doctor: d.id, remove: saved }}
            />
          )}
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
