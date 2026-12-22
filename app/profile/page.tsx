"use client";
import { accountName } from "../labels";
import { Private } from "../access";
import { api, Form } from "../api";
import { toast } from "sonner";
function read(file: File) {
  return new Promise<string>((ok, no) => {
    const r = new FileReader();
    r.onload = () => ok(String(r.result));
    r.onerror = no;
    r.readAsDataURL(file);
  });
}
export default function Page() {
  return (
    <Private>
      {(u) => (
        <section className="tiles">
          <div className="card stack">
            <h2>Profile settings</h2>
            <Form
              submit={async (d) => {
                if (d.name === accountName(u.name)) d.name = u.name;
                if (d.photo.size)
                  d.avatar = (
                    await api("avatar", { image: await read(d.photo) })
                  ).url;
                await api("profile", d);
                toast.success("Profile updated");
              }}
            >
              {["name", "phone", "bio", "avatar"].map((k) => (
                <label key={k}>
                  {k}
                  <input name={k} defaultValue={k === "name" ? accountName(u.name) : u[k]} />
                </label>
              ))}
              <label>
                Public avatar only · ImgBB
                <input type="file" name="photo" accept="image/png,image/jpeg" />
              </label>
            </Form>
          </div>
          {u.role === "operator" && (
            <div className="card stack">
              <h2>Doctor verification</h2>
              <p>
                Use a fictional license only. Submitting pauses public booking
                until approval.
              </p>
              <Form
                label="Request review"
                submit={async (d) => {
                  await api("application", {
                    ...d,
                    license: await read(d.license),
                  });
                  toast.success("Review requested");
                }}
              >
                {[
                  "department",
                  "registration",
                  "experience",
                  "qualifications",
                  "city",
                  "clinic",
                  "fee",
                  "license",
                ].map((k) => (
                  <label key={k}>
                    {k}
                    <input
                      required
                      name={k}
                      type={
                        k === "license"
                          ? "file"
                          : k === "fee"
                            ? "number"
                            : "text"
                      }
                    />
                  </label>
                ))}
              </Form>
            </div>
          )}
        </section>
      )}
    </Private>
  );
}
