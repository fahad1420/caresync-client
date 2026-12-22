"use client";
import { useSearchParams } from "next/navigation";
import { Suspense, useRef } from "react";
import { Cards } from "../cards";
import { Load } from "../api";
function Results() {
  const params = useSearchParams(),
    p = Object.fromEntries(params),
    query = new URLSearchParams(params);
  for (const [k, v] of params) if (!v) query.delete(k);
  // Seeded clinic records retain their original search keys.
  if (p.search && /^(Dhaka|Sylhet) Medical Centre$/i.test(p.search))
    query.set("search", p.search.replace(/ Medical Centre$/i, " Demo Centre"));
  const drawer = useRef<HTMLDialogElement>(null);
  const filters = (
    <form className="tiles mt-4">
      {["search", "department", "city", "min", "max"].map((k, i) => (
        <label key={k}>
          {
            [
              "Name or condition",
              "Department",
              "City",
              "Minimum fee",
              "Maximum fee",
            ][i]
          }
          <input
            type={i > 2 ? "number" : "text"}
            min="0"
            name={k}
            defaultValue={p[k]}
          />
        </label>
      ))}
      <label>
        Consultation
        <select name="mode" defaultValue={p.mode}>
          <option value="">Any mode</option>
          <option>Online</option>
          <option>In person</option>
        </select>
      </label>
      <label>
        Sort by
        <select name="sort" defaultValue={p.sort}>
          <option value="rating">Rating</option>
          <option value="fee">Lowest fee</option>
          <option value="highest">Highest fee</option>
        </select>
      </label>
      <div className="row">
        <button>Apply filters</button>
        <a href="/doctors">Reset</a>
      </div>
    </form>
  );
  return (
    <section className="stack">
      <h1>Find specialists</h1>
      <p>Compare fees in Bangladeshi taka (৳). All profiles are fictional.</p>
      <div className="md:hidden">
        <button className="w-full" onClick={() => drawer.current?.showModal()}>
          Search and filters
        </button>
      </div>
      <dialog
        aria-label="Filter specialists"
        ref={drawer}
        className="ml-auto mr-0 max-h-screen h-screen w-96"
      >
        <button className="soft" onClick={() => drawer.current?.close()}>
          Close
        </button>
        {filters}
      </dialog>
      <div className="card hidden md:block">{filters}</div>
      <Load path={"doctors?" + query}>
        {(v) => (
          <>
            <b>
              {v.total} {v.total === 1 ? "specialist" : "specialists"}
            </b>
            <Cards items={v.items} />
            <div className="row">
              {[v.page - 1, v.page + 1]
                .filter((n) => n > 0 && (n - 1) * v.limit < v.total)
                .map((n) => (
                  <a
                    key={n}
                    href={"?" + new URLSearchParams({ ...p, page: String(n) })}
                  >
                    {n < v.page ? "← Previous" : "Next →"}
                  </a>
                ))}
            </div>
          </>
        )}
      </Load>
    </section>
  );
}
export default function Page() {
  return (
    <Suspense fallback={<p role="status">Loading specialist filters...</p>}>
      <Results />
    </Suspense>
  );
}
