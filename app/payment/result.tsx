"use client";
import { useQuery } from "@tanstack/react-query";
import { Private } from "../access";
import { Action, api, Form } from "../api";
const messages: Record<string, string> = {
  Verified: "Payment verified. Your appointment is confirmed.",
  Cancelled: "Your reservation was cancelled.",
  Expired: "The hold expired. Please choose another slot.",
  Failed: "Payment failed. Check your appointments for retry options.",
  Reconciliation:
    "Payment received but the appointment could not be confirmed. Contact support before paying again.",
};
function Status({ id, returned }: { id: string; returned: string }) {
  const q = useQuery({
    queryKey: ["payments/" + id],
    queryFn: () => api("payments/" + id),
    retry: false,
    refetchInterval: (query) =>
      ["Pending", "Failed"].includes(query.state.data?.status) &&
      query.state.dataUpdateCount < 15
        ? 3000
        : false,
  });
  if (q.isPending) return <p>Checking your payment…</p>;
  if (q.error)
    return (
      <p role="alert">
        Payment unavailable. Check the account and booking reference.
      </p>
    );
  const p = q.data,
    back = returned === "cancel" && ["Pending", "Failed"].includes(p.status);
  return (
    <div className="card stack">
      <h2 aria-live="polite">
        {messages[p.status] ||
          (back
            ? "Checkout closed. The slot is still on hold."
            : "Awaiting payment verification")}
      </h2>
      <p>
        BDT {p.amount} · {p.status}
      </p>
      {p.status === "Verified" && (
        <a href={"/api/pdf/invoice/" + id}>Download receipt</a>
      )}
      {back && (
        <>
          <p>
            Resume Stripe Checkout or cancel your pending reservation to release
            this slot.
          </p>
          <Form
            label="Resume Checkout"
            submit={async () =>
              location.assign((await api("pay/" + id, {})).url)
            }
          />
          <Action
            path={"appointments/" + id}
            data={{}}
            label="Cancel reservation"
          />
        </>
      )}
      {p.status === "Pending" && !back && (
        <>
          <p>Confirmation can take a moment. Avoid paying twice.</p>
          <button onClick={() => q.refetch()}>Check again</button>
        </>
      )}
      {p.status === "Reconciliation" && <a href="/contact">Contact support</a>}
    </div>
  );
}
export default function PaymentResult(props: { id: string; returned: string }) {
  return <Private role="user">{() => <Status {...props} />}</Private>;
}
