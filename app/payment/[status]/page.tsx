import { notFound } from "next/navigation";
export default async function Result({
  params,
}: {
  params: Promise<{ status: string }>;
}) {
  const { status } = await params;
  if (!["success", "fail", "cancel"].includes(status)) notFound();
  return (
    <section className="stack">
      <h2>Checkout · {status}</h2>
      <p>
        Check your dashboard for the verified transaction status. Pending holds
        expire after ten minutes.
      </p>
      <a href="/dashboard/patient">View payments →</a>
    </section>
  );
}
