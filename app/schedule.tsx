"use client";
import { Action, Load, date, Form, api } from "./api";
import { toast } from "sonner";
function Slot({ s }: { s?: any }) {
  return (
    <details className="card">
      <summary>
        {s
          ? date(s.start) + " · " + s.mode + " · ৳" + s.fee
          : "Add availability"}
      </summary>
      {s?.confirmed ? (
        "Booked"
      ) : (
        <>
          <Form
            label="Save slot"
            submit={async (d) => {
              await api("slots", {
                ...d,
                id: s?.id,
                start: new Date(d.start + ":00+06:00").toISOString(),
                end: new Date(d.end + ":00+06:00").toISOString(),
              });
              toast.success("Schedule updated");
            }}
          >
            {["start", "end"].map((k) => (
              <label key={k}>
                {k} · Dhaka
                <input
                  type="datetime-local"
                  required
                  name={k}
                  defaultValue={
                    s
                      ? new Date(Date.parse(s[k]) + 21600000)
                          .toISOString()
                          .slice(0, 16)
                      : ""
                  }
                />
              </label>
            ))}
            <label>
              Fee (BDT)
              <input type="number" name="fee" required defaultValue={s?.fee} />
            </label>
            <label>
              Mode
              <select name="mode" defaultValue={s?.mode}>
                <option>Online</option>
                <option>In person</option>
              </select>
            </label>
          </Form>
          {s && (
            <Action
              label="Remove slot"
              path="slots"
              data={{ id: s.id, remove: true }}
            />
          )}
        </>
      )}
    </details>
  );
}
export function Schedule() {
  return (
    <>
      <h2>Schedule</h2>
      <Slot />
      <Load path="slots">
        {(list) => list.map((s: any) => <Slot key={s.id} s={s} />)}
      </Load>
    </>
  );
}
