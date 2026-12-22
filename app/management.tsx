"use client";
import { clinicName, accountName } from "./labels";
import { Action, Load, Form, api, roles } from "./api";
import { useState } from "react";
function License({ id }: { id: string }) {
  const [open, set] = useState(false);
  return (
    <>
      <button onClick={() => set(!open)}>
        {open ? "Hide license" : "View license"}
      </button>
      {open && (
        <Load path={"admin/license/" + id}>
          {(v) => (
            <img
              className="w-full max-w-xs"
              alt="Private license document"
              src={v.license}
            />
          )}
        </Load>
      )}
    </>
  );
}
export function Management({ id }: { id: string }) {
  return (
    <Load path="admin/overview">
      {(v) => (
        <>
          <h2>Platform</h2>
          <p>
            <b>Active appointments: {v.activeAppointments}</b> (confirmed or in
            progress)
          </p>
          <p>
            {v.users.length} users · {v.doctors.length} doctors ·{" "}
            {v.doctors.filter((d: any) => d.active).length} verified ·{" "}
            {v.doctors.filter((d: any) => d.verification === "Pending").length}{" "}
            pending
          </p>
          <p>
            Top specialties ·{" "}
            {v.specialties
              .map((s: any) => s._id + " (" + s.count + ")")
              .join(", ")}
          </p>
          <h3>Doctor applications</h3>
          {v.doctors.map((d: any) => (
            <details className="card" key={d.id}>
              <summary>
                {d.name} · {d.department} · {d.verification}
              </summary>
              <p>
                {d.registration} · {d.qualifications} · {clinicName(d.clinic)}
              </p>
              <div className="row">
                {d.hasLicense ? (
                  <>
                    <License id={d.id} />
                    {["Approved", "Rejected"].map((action) => (
                      <Action
                        key={action}
                        label={"Mark " + action}
                        path="admin/manage"
                        data={{ id: d.id, action }}
                      />
                    ))}
                  </>
                ) : (
                  <p>No license submitted</p>
                )}
              </div>
            </details>
          ))}
          <h3>Accounts</h3>
          {v.users.map((u: any) => (
            <details className="card" key={u.id}>
              <summary>
                {accountName(u.name)} · {roles[u.role]} {u.suspended ? "Suspended" : ""}
              </summary>
              <p>{u.email}</p>
              {id !== u.id && (
                <div className="row">
                  {[
                    "user",
                    "operator",
                    "admin",
                    u.suspended ? "restore" : "suspend",
                  ]
                    .filter((k) => k !== u.role)
                    .map((action) => (
                      <Action
                        key={action}
                        label={
                          roles[action] ? "Change to " + roles[action] : action
                        }
                        path="admin/manage"
                        data={{ action, id: u.id }}
                      />
                    ))}
                </div>
              )}
            </details>
          ))}
          {["departments", "clinics"].map((action) => (
            <div className="card stack" key={action}>
              <h3>{action}</h3>
              <Form
                label="Add"
                submit={(d) => api("admin/manage", { action, ...d })}
              >
                <input required aria-label="Name" name="value" />
              </Form>
              <Load path={action}>
                {(list) =>
                  list.map((entry: any) => (
                    <Action
                      key={entry.id}
                      label={"Remove " + (action === "clinics" ? clinicName(entry.name) : entry.name)}
                      path="admin/manage"
                      data={{ action, id: entry.id }}
                    />
                  ))
                }
              </Load>
            </div>
          ))}
          <details className="card">
            <summary>Audit log</summary>
            {v.logs.map((l: any) => (
              <p key={l.id}>
                {l.createdAt} · {l.actor} · {l.action} · {l.target || l.value}
              </p>
            ))}
          </details>
          <details className="card">
            <summary>Support tickets</summary>
            {v.tickets.map((t: any) => (
              <p key={t.id}>
                {t.email} · {t.subject} · {t.message}
              </p>
            ))}
          </details>
        </>
      )}
    </Load>
  );
}
