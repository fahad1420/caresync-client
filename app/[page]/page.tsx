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
            A Programming Hero Batch 14 demonstration of specialist discovery,
            appointment scheduling and sandbox billing. All clinical identities
            and endorsements are fictional.
          </p>
          <a href="/contact">Contact support</a>
        </section>
      );
    default:
      notFound();
  }
}
