import { notFound } from "next/navigation";
import PaymentResult from "../result";
export default async function Result({
  params,
  searchParams,
}: {
  params: Promise<{ status: string }>;
  searchParams: Promise<{ booking?: string }>;
}) {
  const { status } = await params;
  if (!["success", "fail", "cancel"].includes(status)) notFound();
  const { booking } = await searchParams;
  return (
    <section className="stack max-w-xl">
      <small>Stripe · Test mode</small>
      {typeof booking === "string" && /^[a-f0-9-]{36}$/.test(booking) ? (
        <PaymentResult id={booking} returned={status} />
      ) : (
        <p>No booking reference. Check your dashboard for payment status.</p>
      )}
      <a href="/dashboard/patient">View appointments and payments →</a>
    </section>
  );
}
