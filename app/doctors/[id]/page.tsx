"use client";
import { useParams } from "next/navigation";
import { Load, date } from "../../api";
export default function Page() {
  const { id } = useParams();
  return (
    <section>
      <Load path={"doctors/" + id}>
        {(d) => (
          <div className="stack">
            <small>Verified · Demo profile</small>
            <img
              src={d.avatar || "/0.jpg"}
              alt=""
              className="rounded-xl w-44 h-36 object-cover"
            />
            <h1>{d.name}</h1>
            <h3>
              {d.department} · {d.qualifications}
            </h3>
            <p>
              {d.experience} · Registration {d.registration} · {d.clinic} ·{" "}
              {d.city} · Rating {d.rating || "New"} · ৳{d.fee}
            </p>
            <p>{d.bio}</p>
            <h2>Available consultations</h2>
            {!d.slots.length && <p>No open slots.</p>}
            <div className="tiles">
              {d.slots.map((s: any) => (
                <a className="card" key={s.id} href={"/booking/" + s.id}>
                  {date(s.start)}
                  <br />
                  {s.mode} · ৳{s.fee} →
                </a>
              ))}
            </div>
          </div>
        )}
      </Load>
    </section>
  );
}
