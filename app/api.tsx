"use client";
import { accountName } from "./labels";
import { Skeleton } from "./ui/skeleton";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useRef, useState } from "react";
import { toast } from "sonner";
export async function api(path: string, data?: any) {
  const r = await fetch("/api/" + (path === "me" ? "me?optional=1" : path), {
    method: data ? "POST" : "GET",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  if (path === "me" && (r.status === 204 || r.status === 401)) return null;
  const v = await r.json().catch(() => null);
  if (!r.ok || !v)
    throw Error(v?.error || "Service unavailable. Please retry.");
  return v;
}
export function useData(path: string) {
  return useQuery({
    queryKey: [path],
    staleTime: path === "me" ? 5000 : 0,
    refetchInterval: path === "appointments" ? 15000 : false,
    queryFn: () => api(path),
    retry: false,
  });
}
export function Load({
  path,
  children,
}: {
  path: string;
  children: (v: any) => React.ReactNode;
}) {
  const q = useData(path);
  return q.error ? (
    <p role="alert">
      {q.error.message} <button onClick={() => q.refetch()}>Retry</button>
    </p>
  ) : q.isPending ? (
    <div role="status" className="card stack">
      <Skeleton className="h-5 w-1/2" />
      <Skeleton className="h-12" />
      <span className="sr-only">Loading...</span>
    </div>
  ) : Array.isArray(q.data) && !q.data.length && path !== "saved" ? (
    <p>
      {path === "appointments"
        ? "No appointments yet."
        : path === "payments"
          ? "Your transactions and receipts will appear here."
          : "No entries yet."}
    </p>
  ) : (
    children(q.data)
  );
}
export function Form({
  submit,
  children,
  label = "Save",
}: {
  submit: (d: any) => Promise<any>;
  children?: React.ReactNode;
  label?: string;
}) {
  const [busy, set] = useState(false),
    qc = useQueryClient();
  return (
    <form
      className="stack"
      onSubmit={async (e) => {
        e.preventDefault();
        set(true);
        try {
          await submit(Object.fromEntries(new FormData(e.currentTarget)));
          await qc.invalidateQueries();
        } catch (e: any) {
          toast.error(e.message);
        } finally {
          set(false);
        }
      }}
    >
      {children}
      <button disabled={busy}>{busy ? "Working..." : label}</button>
    </form>
  );
}
export function Action({
  path,
  data,
  label,
}: {
  path: string;
  data: any;
  label: string;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  return (
    <>
      <button className="soft" onClick={() => ref.current?.showModal()}>
        {label}
      </button>
      <dialog ref={ref}>
        <Form
          label="Continue"
          submit={async () => {
            await api(path, data);
            ref.current?.close();
            toast.success("Updated");
          }}
        >
          <h3>{label}?</h3>
          <button
            type="button"
            className="soft"
            onClick={() => ref.current?.close()}
          >
            Go back
          </button>
        </Form>
      </dialog>
    </>
  );
}
export const date = (s: string) =>
  new Date(s).toLocaleString("en-GB", {
    timeZone: "Asia/Dhaka",
    dateStyle: "medium",
    timeStyle: "short",
  }) + " Dhaka";
export const dashboard = (role: string) =>
  "/dashboard/" + (role === "user" ? "patient" : role);
export function hasDemoAlias(u: { role: string; name: string }) {
  return accountName(u.name) !== u.name;
}

export const roles: Record<string, string> = {
  user: "Patient",
  operator: "Doctor/Operator",
  admin: "Admin",
};
