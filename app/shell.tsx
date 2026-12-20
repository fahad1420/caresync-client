"use client";
import { Activity, Moon, Menu } from "lucide-react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster, toast } from "sonner";
import { useEffect, useState } from "react";
import { api, useData, roles, dashboard } from "./api";
const logo = (
  <a href="/" className="logo">
    <Activity size={35} className="accent" />
    CareSync
  </a>
);
const links = (
  <>
    <a href="/">Home</a>
    <a href="/doctors">Find Specialists</a>
    <a href="/clinics">Clinics</a>
    <a href="/departments">Departments</a>
    <a href="/how-it-works">How it works</a>
    <a href="/ai-assistant">AI Assistant</a>
  </>
);
function Header() {
  const { data: u } = useData("me");
  useEffect(() => {
    document.documentElement.classList.toggle(
      "dark",
      localStorage.theme === "dark",
    );
  }, []);
  return (
    <header>
      <nav className="wrap">
        {logo}
        <div className="hidden xl:flex gap-5">{links}</div>
        <div className="row">
          <button
            aria-label="Toggle theme"
            className="soft"
            onClick={() =>
              (localStorage.theme = document.documentElement.classList.toggle(
                "dark",
              )
                ? "dark"
                : "light")
            }
          >
            <Moon size={18} />
          </button>
          {u ? (
            <details>
              <summary>
                {u.avatar && (
                  <img
                    alt=""
                    src={u.avatar}
                    referrerPolicy="no-referrer"
                    className="inline size-8 rounded-full"
                  />
                )}{" "}
                {u.name} · {roles[u.role]}
              </summary>
              <div className="card stack menu">
                <a href={dashboard(u.role)}>Dashboard</a>
                <a href={dashboard(u.role) + "#appointments"}>
                  {u.role === "operator" ? "Schedule queue" : "Appointments"}
                </a>
                <a href="/profile">Profile settings</a>
                <button
                  onClick={() =>
                    api("logout", {})
                      .then(() => location.assign("/"))
                      .catch((e) => toast.error(e.message))
                  }
                >
                  Logout
                </button>
              </div>
            </details>
          ) : (
            <>
              <a href="/login">Login</a>
              <a className="btn" href="/register">
                Register
              </a>
            </>
          )}
          <details className="xl:hidden">
            <summary aria-label="Navigation">
              <Menu />
            </summary>
            <div className="card stack menu">{links}</div>
          </details>
        </div>
      </nav>
    </header>
  );
}
export default function Shell({ children }: { children: React.ReactNode }) {
  const [client] = useState(() => new QueryClient());
  return (
    <QueryClientProvider client={client}>
      <a className="skip" href="#content">
        Skip to content
      </a>
      <Header />
      <main id="content" tabIndex={-1} className="wrap min-h-[65vh]">
        {children}
      </main>
      <footer>
        <div className="wrap stack">
          {logo}
          <div className="row">
            {links}
            <a href="/about">About</a>
            <a href="/contact">Contact support</a>
            <a
              href="https://x.com/intent/post?text=CareSync"
              aria-label="Share CareSync on X"
            >
              𝕏
            </a>
          </div>
          <p>
            © 2026 CareSync · Educational demo with synthetic profiles, clinics,
            ratings and testimonials. Photos are illustrative. No real medical
            care. For emergencies call local emergency services.
          </p>
        </div>
      </footer>
      <Toaster richColors />
    </QueryClientProvider>
  );
}
