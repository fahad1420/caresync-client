"use client";
import { Skeleton } from "./ui/skeleton";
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
  if (q.isPending)
    return (
      <section className="card stack max-w-xl" role="status">
        <b>Checking your session...</b>
        <Skeleton className="h-6 w-2/3" />
        <Skeleton className="h-16" />
      </section>
    );
  if (q.error)
    return (
      <section className="card stack max-w-xl" role="alert">
        <h1 className="text-2xl">Unable to check your session</h1>
        <p>The server may be waking up. Please try again in a moment.</p>
        <button onClick={() => q.refetch()}>Try again</button>
      </section>
    );
  if (!q.data)
    return (
      <section className="card stack max-w-xl">
        <h1 className="text-2xl">Sign in required</h1>
        <p>
          {pathname.startsWith("/booking/")
            ? "Sign in as a patient to review this appointment. You will return to your chosen time."
            : "Use your CareSync account to access this private page."}
        </p>
        <div className="row">
          <a
            className="btn"
            href={
              pathname.startsWith("/booking/")
                ? "/login?returnTo=" + encodeURIComponent(pathname)
                : "/login"
            }
          >
            Sign in to continue →
          </a>
          <a href="/doctors">Browse specialists</a>
        </div>
      </section>
    );
  if (role && role !== q.data.role)
    return (
      <section className="card stack max-w-xl">
        <h1 className="text-2xl">Access denied</h1>
        <a href={dashboard(q.data.role)}>Return to my dashboard</a>
      </section>
    );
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
      <h1>{signup ? "Create an account" : "Welcome back"}</h1>
      <p>Use fictional details to protect your privacy.</p>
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
