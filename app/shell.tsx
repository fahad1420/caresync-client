"use client";
import { Activity, Moon, Sun, Menu, UserRound } from "lucide-react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster, toast } from "sonner";
import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { api, useData, roles, dashboard, hasDemoAlias } from "./api";
const logo = (
  <a href="/" className="logo">
    <Activity size={35} className="accent" />
    CareSync
  </a>
);
function Links() {
  const current = usePathname();
  return (
    <>
      <a aria-current={current === "/" ? "page" : undefined} href="/">
        Home
      </a>
      <a
        aria-current={current === "/doctors" ? "page" : undefined}
        href="/doctors"
      >
        Find Specialists
      </a>
      <a
        aria-current={current === "/clinics" ? "page" : undefined}
        href="/clinics"
      >
        Clinics
      </a>
      <a
        aria-current={current === "/departments" ? "page" : undefined}
        href="/departments"
      >
        Departments
      </a>
      <a
        aria-current={current === "/how-it-works" ? "page" : undefined}
        href="/how-it-works"
      >
        How it works
      </a>
      <a
        aria-current={current === "/ai-assistant" ? "page" : undefined}
        href="/ai-assistant"
      >
        CareSync Assistant
      </a>
    </>
  );
}
function Header() {
  const { data: u, isPending } = useData("me");
  useEffect(() => {
    if (sessionStorage.getItem("signedOut")) {
      sessionStorage.removeItem("signedOut");
      toast.success("Signed out successfully");
    }
    document.documentElement.classList.toggle(
      "dark",
      localStorage.theme === "dark",
    );
  }, []);
  return (
    <header>
      <nav className="wrap">
        {logo}
        <div className="hidden xl:flex gap-5">
          <Links />
        </div>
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
            <Moon className="moon" size={18} />
            <Sun className="sun" size={18} />
          </button>
          {isPending ? (
            <span role="status">Checking session...</span>
          ) : u ? (
            <details name="navigation">
              <summary className="account-trigger">
                {u.avatar ? (
                  <img
                    alt=""
                    src={u.avatar}
                    referrerPolicy="no-referrer"
                    className="inline size-8 rounded-full"
                  />
                ) : (
                  <span
                    aria-hidden="true"
                    className="inline-grid size-8 place-items-center rounded-full bg-[var(--tint)] text-[var(--accent)]"
                  >
                    {hasDemoAlias(u) ? <UserRound size={18} /> : u.name.slice(0, 1).toUpperCase()}
                  </span>
                )}{" "}
                <span className="account-label">{hasDemoAlias(u) ? "My account" : u.name}</span>
                <small>{roles[u.role]}</small>
              </summary>
              <div className="card stack menu">
                <strong>{u.name}</strong>
                <a href={dashboard(u.role)}>Dashboard</a>
                <a href={dashboard(u.role) + "#appointments"}>
                  {u.role === "operator" ? "Schedule queue" : "Appointments"}
                </a>
                <a href="/profile">Profile settings</a>
                <button
                  onClick={() =>
                    api("logout", {})
                      .then(() => {
                        sessionStorage.setItem("signedOut", "1");
                        location.replace("/");
                      })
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
          <details name="navigation" className="xl:hidden">
            <summary aria-label="Navigation">
              <Menu />
            </summary>
            <div className="card stack menu">
              <Links />
            </div>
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
        <div className="wrap">
          <div className="footer-grid">
            <div>
              {logo}
              <p>
                Explore specialists and manage visits in Bangladesh. Appointment
                times follow Dhaka local time.
              </p>
            </div>
            <div>
              <h3>Find care</h3>
              <a href="/doctors">Specialists</a>
              <a href="/departments">Departments</a>
              <a href="/clinics">Clinics</a>
              <a href="/ai-assistant">CareSync Assistant</a>
            </div>
            <div>
              <h3>Help and information</h3>
              <a href="/how-it-works">How it works</a>
              <a href="/about">About CareSync</a>
              <a href="/contact">Contact support</a>
              <a href="https://x.com/intent/post?text=CareSync">
                𝕏 Share CareSync
              </a>
            </div>
          </div>
          <div className="legal">
            <b>© 2026 CareSync</b>
            <p>
              Educational demo only. Profiles, clinics, ratings and patient
              stories are fictional. Photos are illustrative. No medical care is
              provided. For emergencies, call local emergency services.
            </p>
          </div>
        </div>
      </footer>
      <Toaster richColors />
    </QueryClientProvider>
  );
}
