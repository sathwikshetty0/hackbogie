"use client";
import Portal from "@/components/Portal";
import Team from "@/components/Team";
import { useContent } from "@/lib/db";
export default function Dashboard() {
  const data = useContent();
  return (
    <Portal>
      {(owner, rows) => {
        const r = rows.find((r) => r.owner === owner);
        return (
          <>
            <small>Participant services</small>
            <h3>Team dashboard</h3>
            <p>{data.announcements || "No announcements yet."}</p>
            <p>{data.results}</p>
            {r && <Team row={r} />}
            {r?.owner !== owner && (
              <a className="btn" href="/register">
                Start application
              </a>
            )}
            <a className="link" href="/#timeline">
              Event schedule →
            </a>
          </>
        );
      }}
    </Portal>
  );
}
