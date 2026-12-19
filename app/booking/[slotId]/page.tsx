"use client";
import { useParams } from "next/navigation";
import { Private } from "../../access";
import { Load, date, Form, api } from "../../api";
export default function Page() {
  const { slotId } = useParams();
  return (
    <Private role="user">
      {(u) => (
        <section className="card stack max-w-xl">
          <h2>Review consultation</h2>
          <Load path={"slots/" + slotId}>
            {(s) => (
              <>
                <h3>
                  {s.doctorName} · {s.clinic}
                </h3>
                <p>
                  {date(s.start)} · {s.mode} · ৳{s.fee}
                </p>
                <p>
                  Sandbox only. Add a phone in profile first. Pending visits
                  expire after ten minutes.
                </p>
                <Form
                  label="Reserve & continue to payment"
                  submit={async (d) => {
                    const b = await api("appointments", { ...d, slot: s.id });
                    try {
                      location.assign((await api("pay/" + b.id, {})).url);
                    } catch (e: any) {
                      throw Error(
                        "Reserved. " + e.message + ". Retry from dashboard.",
                      );
                    }
                  }}
                >
                  <label>
                    Symptoms (fictional only)
                    <textarea name="symptoms" />
                  </label>
                </Form>
                <a href="/dashboard/patient">View reservations</a>
              </>
            )}
          </Load>
        </section>
      )}
    </Private>
  );
}
