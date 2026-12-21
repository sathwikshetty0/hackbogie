"use client";
import { useEffect, useState, ReactNode } from "react";
import Header from "./Header";
import { db } from "@/lib/db";
import { Entry, samples } from "@/lib/application";
export default function Portal({
  admin = false,
  booking = false,
  children,
}: {
  admin?: boolean;
  booking?: boolean;
  children: (owner: string, rows: Entry[]) => ReactNode;
}) {
  const [user, set] = useState(""),
    [rows, list] = useState<Entry[]>([]),
    [error, msg] = useState(""),
    [loading, wait] = useState(true);
  useEffect(() => {
    async function init() {
      if (!db) {
        list(samples());
        set("demo");
        return;
      }
      // Row-level security checks the JWT when reading applications.
      const {
        data: { session },
      } = await db.auth.getSession();
      if (!session) {
        list([]);
        set("");
        return;
      }
      if (admin && !(await db.rpc("is_admin")).data)
        throw Error("An organiser account is required.");
      const query = db.from("applications").select("*");
      const { data: items, error } = await (booking
        ? query.eq("owner", session.user.id).limit(1)
        : query.order("id"));
      if (error) throw error;
      list(items);
      set(session.user.id);
    }
    init()
      .catch((e) => msg(e.message))
      .finally(() => wait(false));
    if (admin || booking) return;
    const refresh = () => {
      if (!document.hidden) void init().catch((e) => msg(e.message));
    };
    const timer = db ? window.setInterval(refresh, 30000) : undefined;
    window.addEventListener("focus", refresh);
    window.addEventListener("storage", refresh);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      clearInterval(timer);
      window.removeEventListener("storage", refresh);
      window.removeEventListener("focus", refresh);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [admin, booking]);
  return (
    <>
      <Header booking={booking} />
      <main className={booking ? "reservation" : "portal"}>
        <div className={booking ? "bookingShell" : "panel"}>
          {!db ? (
            booking ? (
              <div className="demoNote">
                Local demo · Use sample details only. Files stay in this
                browser.
              </div>
            ) : (
              <p className="border border-yellow-500 p-3 text-yellow-300">
                Local demo · Sample data only. Changes stay in this browser. No
                real registration, payment or ticket. Use fictitious details.
              </p>
            )
          ) : (
            user && (
              <button
                onClick={async () => {
                  await db?.auth.signOut();
                  location.reload();
                }}
              >
                Sign out
              </button>
            )
          )}
          {loading ? (
            "Loading…"
          ) : user ? (
            children(user, rows)
          ) : (
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                const res = await db?.auth.signInWithOtp({
                  email: String(new FormData(e.currentTarget).get("email")),
                  options: { emailRedirectTo: location.href },
                });
                msg(
                  res?.error?.message || "Check your email for a sign-in link.",
                );
              }}
            >
              <h3>Sign in</h3>
              <label>
                Email
                <input type="email" required name="email" />
              </label>
              <button>Request sign-in link</button>
            </form>
          )}
          <p role="status">{error}</p>
        </div>
      </main>
    </>
  );
}
