"use client";
import { Video } from "./video";
import { useQuery } from "@tanstack/react-query";
import { Form, api } from "./api";
import { toast } from "sonner";
export function Room({ b, role }: { b: any; role: string }) {
  const path = "consult/" + b.id,
    live = b.status === "In-Progress" && b.mode === "Online";
  const q = useQuery({
    queryKey: [path],
    queryFn: () => api(path),
    refetchInterval: live ? 5000 : false,
  });
  if (q.error || !q.data)
    return (
      <p>{q.error ? "Consultation unavailable" : "Loading consultation…"}</p>
    );
  return (
    <div className="stack">
      <p>Shared history · {q.data.history || "Nothing shared"}</p>
      {role === "user" && (
        <Form
          label="Update shared history"
          submit={async (d) => {
            await api(path, { ...d, kind: "history" });
            toast.success("Updated");
          }}
        >
          <label>
            Share fictional history with this doctor for this visit only. Submit
            blank to clear.
            <textarea name="body" defaultValue={q.data.history} />
          </label>
        </Form>
      )}
      {live && (
        <>
          <h3>Online consultation</h3>
          <Video appointment={b.id} doctor={role === "operator"} />
          <Form
            label="Send"
            submit={async (d) => {
              await api(path, { ...d, kind: "message" });
              toast.success("Sent");
            }}
          >
            <textarea aria-label="Message" required name="body" />
          </Form>
          {q.data.messages.map((m: any) => (
            <p key={m.id}>
              {m.author} · {m.body}
            </p>
          ))}
        </>
      )}
    </div>
  );
}
