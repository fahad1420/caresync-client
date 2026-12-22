"use client";
import { clinicName, accountName } from "./labels";
import { useState } from "react";
import { Room } from "./room";
import { Action, Load, date, Form, api } from "./api";
function Audit({ id }: { id: string }) {
  const [show, set] = useState(false);
  return (
    <details onToggle={(e) => set(e.currentTarget.open)}>
      <summary>Stripe event history</summary>
      {show && (
        <Load path={"admin/stripe-events/" + id}>
          {(rows) =>
            rows.map((e: any) => (
              <p key={e.id}>
                {date(e.createdAt)} · {e.type} · {e.status} · {e.id}
              </p>
            ))
          }
        </Load>
      )}
    </details>
  );
}
export function Visits({ role }: { role: string }) {
  const [open, setOpen] = useState("");
  return (
    <>
      <h2 id="appointments">Appointments</h2>
      <Load path="appointments">
        {(list) => (
          <>
            <div className="row">
              {[
                "Pending",
                "Confirmed",
                "In-Progress",
                "Completed",
                "Cancelled",
              ].map((status) => (
                <small key={status}>
                  {status} ·{" "}
                  {list.filter((b: any) => b.status === status).length}
                </small>
              ))}
            </div>
            {list.map((b: any) => (
              <details
                name="visits"
                onToggle={(e) => {
                  const expanded = e.currentTarget.open;
                  setOpen((prev) =>
                    expanded ? b.id : prev === b.id ? "" : prev,
                  );
                }}
                className="card"
                key={b.id}
              >
                <summary>
                  {date(b.start)} ·{" "}
                  {role === "operator" ? b.patientName : b.doctorName}{" "}
                  <small>{b.status}</small>
                </summary>
                <div className="stack mt-5">
                  <p>
                    {accountName(b.patientName)} · {b.doctorName} · {b.mode} · {clinicName(b.clinic)} ·
                    BDT
                    {b.amount}
                  </p>
                  {role !== "admin" &&
                    ["Confirmed", "In-Progress"].includes(b.status) &&
                    open === b.id && <Room b={b} role={role} />}
                  {b.symptoms && <p>Symptoms · {b.symptoms}</p>}
                  {b.status === "Pending" && role === "user" && (
                    <>
                      <Form
                        label="Resume Stripe Checkout"
                        submit={async () =>
                          location.assign((await api("pay/" + b.id, {})).url)
                        }
                      />
                      <Action
                        path={"appointments/" + b.id}
                        data={{}}
                        label="Cancel appointment"
                      />
                    </>
                  )}
                  {role === "operator" && b.status === "Confirmed" && (
                    <Action
                      label="Mark present and begin visit"
                      path={"appointments/" + b.id}
                      data={{ status: "In-Progress" }}
                    />
                  )}
                  {role === "operator" && b.status === "In-Progress" && (
                    <Form
                      label="Complete visit"
                      submit={(d) =>
                        api("appointments/" + b.id, {
                          ...d,
                          status: "Completed",
                        })
                      }
                    >
                      <label>
                        Notes
                        <textarea name="notes" required />
                      </label>
                      <label>
                        Prescription
                        <textarea name="prescription" />
                      </label>
                    </Form>
                  )}
                  {b.status === "Completed" && role !== "admin" && (
                    <>
                      {role === "user" && (
                        <Form
                          label="Rate consultation"
                          submit={(d) =>
                            api("consult/" + b.id, { kind: "rating", ...d })
                          }
                        >
                          <label>
                            Rating (1 to 5)
                            <input
                              name="rating"
                              type="number"
                              min="1"
                              max="5"
                              required
                            />
                          </label>
                        </Form>
                      )}
                      <p>Notes · {b.notes}</p>
                      <p>Prescription · {b.prescription}</p>
                      <a href={"/api/pdf/notes/" + b.id}>
                        Download consultation PDF
                      </a>
                    </>
                  )}
                </div>
              </details>
            ))}
          </>
        )}
      </Load>
      {role !== "operator" && (
        <>
          <h2>Payment history</h2>
          <Load path="payments">
            {(list) =>
              list.map((p: any) => (
                <div className="card" key={p.id}>
                  {p.id} · BDT {p.amount} · {p.status}
                  <p>
                    {date(p.createdAt)} · {p.provider || "Booking"} {p.gateway}
                  </p>
                  {role === "admin" && p.provider === "Stripe" && (
                    <Audit id={p.id} />
                  )}{" "}
                  {p.status === "Verified" && role === "user" && (
                    <a href={"/api/pdf/invoice/" + p.id}>Download receipt</a>
                  )}
                </div>
              ))
            }
          </Load>
        </>
      )}
    </>
  );
}
