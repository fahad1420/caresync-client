"use client";
import { Private } from "../../access";
import { roles, Load, hasDemoAlias } from "../../api";
import { Management } from "../../management";
import { Schedule } from "../../schedule";
import { Visits } from "../../visits";
import { Cards } from "../../cards";
import { useParams, notFound } from "next/navigation";
import dynamic from "next/dynamic";
const Chart = dynamic(() => import("../../chart"), { ssr: false });
export default function Page() {
  const { role } = useParams();
  if (!["patient", "operator", "admin"].includes(String(role))) notFound();
  return (
    <Private role={role === "patient" ? "user" : String(role)}>
      {(u) => (
        <section className="stack">
          <div className="dashboard-banner stack">
            <div>
              <small>{roles[u.role]} dashboard</small>
            </div>
            <h1>{hasDemoAlias(u) ? (u.role === "admin" ? "Platform overview" : "Your care overview") : "Welcome, " + u.name}</h1>
            <div className="row">
              <a href="/profile">Profile settings</a>
              <a href="#appointments">Appointments</a>
              <a href="/doctors">Specialists</a>
            </div>
          </div>
          {role !== "patient" && <Chart role={u.role} />}
          {role === "admin" && <Management id={u.id} />}
          {role === "operator" && <Schedule />}
          <Visits role={u.role} />
          {role === "patient" && (
            <>
              <h2>Saved specialists</h2>
              <Load path="saved">{(list) => <Cards items={list} saved />}</Load>
            </>
          )}
        </section>
      )}
    </Private>
  );
}
