import { Access } from "../access";
import { Directory, Steps } from "../directory";
import { notFound } from "next/navigation";
export default async function Page({
  params,
}: {
  params: Promise<{ page: string }>;
}) {
  switch ((await params).page) {
    case "login":
      return <Access />;
    case "register":
      return <Access signup />;
    case "departments":
      return <Directory />;
    case "clinics":
      return <Directory clinics />;
    case "how-it-works":
      return <Steps />;
    case "about":
      return (
        <section>
          <h1>About CareSync</h1>
          <p>
            CareSync lets you compare consultation fees, choose a time and keep
            track of visits and receipts from one dashboard.
          </p>
          <div className="tiles mt-6">
            <article className="card">
              <h2>Before a visit</h2>
              <p>
                Search by specialty or city. Choose a video call or a clinic
                visit and check the fee before reserving a time.
              </p>
              <a href="/doctors">Find a specialist →</a>
            </article>
            <article className="card">
              <h2>About this demo</h2>
              <p>
                This educational project uses fictional profiles and test
                payments. Please use sample information only. No medical care is
                provided.
              </p>
              <a href="/contact">Contact support →</a>
            </article>
          </div>
        </section>
      );
    default:
      notFound();
  }
}
