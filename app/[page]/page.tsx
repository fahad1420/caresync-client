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
      return <Directory standalone />;
    case "clinics":
      return <Directory standalone clinics />;
    case "how-it-works":
      return <Steps standalone />;
    case "about":
      return (
        <section>
          <h1>About CareSync</h1>
          <p>
            CareSync helps people in Bangladesh check a specialist’s fee and availability before travelling to a clinic. Patients can also book a video visit and find their notes and receipts in the same dashboard.
          </p>
          <div className="tiles mt-6 about-cards">
            <article className="card">
              <h2>Clinical standards</h2>
              <p>
                Doctors submit registration details for administrator review.
                Only approved profiles appear in search. AI suggestions cannot
                diagnose a condition.
              </p>
            </article>
            <article className="card">
              <h2>Advisory team</h2>
              <p>
                In this simulation, specialists manage consultations and
                administrators review applications. No external medical advisory
                board endorses this project.
              </p>
            </article>
            <article className="card">
              <h2>Medical centers</h2>
              <p>
                Explore the sample centers in Dhaka and Sylhet. Listings
                illustrate clinic bookings and do not represent actual
                partnerships.
              </p>
              <a href="/clinics">Explore centers</a>
            </article>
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
