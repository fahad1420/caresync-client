"use client";
import { usePathname } from "next/navigation";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { api, dashboard, useData } from "./api";
import Script from "next/script";
import { toast } from "sonner";
export function Private({
  children,
  role,
}: {
  children: (u: any) => React.ReactNode;
  role?: string;
}) {
  const pathname = usePathname();
  const q = useData("me");
  if (q.isPending) return <p>Checking session...</p>;
  if (q.error) return <p>Session service unavailable</p>;
  if (!q.data)
    return (
      <section>
        <a
          href={
            pathname.startsWith("/booking/")
              ? "/login?returnTo=" + encodeURIComponent(pathname)
              : "/login"
          }
        >
          Sign in to continue →
        </a>
      </section>
    );
  if (role && role !== q.data.role) return <p>Access denied</p>;
  return children(q.data);
}
export function Access({ signup = false }: { signup?: boolean }) {
  const {
    register,
    handleSubmit,
    formState: { isSubmitting },
  } = useForm();
  async function send(method: string, d: any) {
    try {
      if (
        signup &&
        method === "register" &&
        !z.string().min(6).regex(/[a-z]/).regex(/[A-Z]/).safeParse(d.password)
          .success
      )
        throw Error(
          "Use six or more characters with upper and lower case letters",
        );
      const v = await api("auth/" + method, d);
      const target = new URLSearchParams(location.search).get("returnTo") || "";
      location.assign(
        v.role === "user" && /^\/booking\/[0-9a-f-]{36}$/.test(target)
          ? target
          : dashboard(v.role),
      );
    } catch (e: any) {
      toast.error(e.message);
    }
  }
  return (
    <section className="card stack max-w-md">
      <h2>{signup ? "Create an account" : "Welcome back"}</h2>
      <p>Demo only. Use fictional information.</p>
      <form
        className="stack"
        onSubmit={handleSubmit((d) => send(signup ? "register" : "login", d))}
      >
        {signup && (
          <>
            <label>
              Name
              <input required {...register("name")} />
            </label>
            <label>
              Public avatar URL
              <input type="url" {...register("avatar")} />
            </label>
            <label>
              Account
              <select {...register("role")}>
                <option value="user">Patient</option>
                <option value="operator">Doctor</option>
              </select>
            </label>
          </>
        )}
        <label>
          Email
          <input type="email" required {...register("email")} />
        </label>
        <label>
          Password
          <input required type="password" {...register("password")} />
        </label>
        {signup && (
          <p>At least six characters with uppercase and lowercase letters.</p>
        )}
        <button disabled={isSubmitting}>
          {signup ? "Register" : "Sign in"}
        </button>
      </form>
      {process.env.NEXT_PUBLIC_GOOGLE_ID && (
        <>
          <div id="google" />
          <Script
            src="https://accounts.google.com/gsi/client"
            onReady={() => {
              const g = (window as any).google.accounts.id;
              g.initialize({
                client_id: process.env.NEXT_PUBLIC_GOOGLE_ID,
                callback: (v: any) => send("google", { token: v.credential }),
              });
              g.renderButton(document.getElementById("google"), {
                theme: "outline",
              });
            }}
          />
        </>
      )}
    </section>
  );
}
