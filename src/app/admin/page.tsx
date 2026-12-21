"use client";
import Portal from "@/components/Portal";
import Team from "@/components/Team";
import { db, syncRegistrations, useContent } from "@/lib/db";
import { Entry, statuses, label, samples } from "@/lib/application";
import { initial, event } from "@/lib/event";
import { useState } from "react";
function csv(rows: Entry[]) {
  const lines = [
    [
      "ID",
      "Team",
      "College",
      "Track",
      "Case",
      "Leader",
      "Email",
      "Members",
      "Member emails",
      "Prototype",
      "Presentation",
      "Status",
      "Payment",
      "Present",
    ],
    ...rows.map(({ id, payload: a, status, payment, attendance }) => [
      id,
      a.team,
      a.college || "",
      a.track,
      a.problem === "OWN" ? a.custom || "OWN" : a.problem,
      a.name,
      a.email,
      String(a.members.length + 1),
      a.members.map((m) => m.email).join(", "),
      a.demo,
      a.filename || "",
      status,
      payment,
      String(attendance),
    ]),
  ];
  const a = document.createElement("a");
  a.href = URL.createObjectURL(
    new Blob(
      [
        lines
          .map((l) =>
            l
              .map(
                (v) =>
                  '"' +
                  (/^[\s=+@-]/.test(v) ? "'" : "") +
                  v.replaceAll('"', '""') +
                  '"',
              )
              .join(","),
          )
          .join("\r\n"),
      ],
      { type: "text/csv" },
    ),
  );
  a.download = "applications.csv";
  a.click();
  URL.revokeObjectURL(a.href);
}
function Manage({ initialRows }: { initialRows: Entry[] }) {
  const [rows, set] = useState(initialRows),
    [msg, say] = useState(""),
    content = useContent();
  async function update(r: Entry, patch: Partial<Entry>) {
    if (
      ["Shortlisted", "Payment Pending", "Confirmed"].includes(
        patch.status || "",
      ) &&
      rows.filter(
        (x) =>
          x.id !== r.id &&
          ["Shortlisted", "Payment Pending", "Confirmed"].includes(x.status),
      ).length >= event.teams
    )
      throw Error("Selection limit reached");
    if (db) {
      const { error } = await db
        .from("applications")
        .update(patch)
        .eq("id", r.id)
        .select()
        .single();
      if (error) throw error;
    }
    if (db)
      void syncRegistrations(r.id).catch(() =>
        say("Application updated. Retry Google Sheets sync."),
      );
    const next = (db ? rows : samples()).map((x) =>
      x.id === r.id ? { ...x, ...patch } : x,
    );
    if (!db) localStorage.entries = JSON.stringify(next);
    set(next);
    say("Updated " + r.id);
  }
  async function scan(file: File) {
    const { default: read } = await import("jsqr"),
      img = await createImageBitmap(file),
      canvas = document.createElement("canvas");
    canvas.width = img.width;
    canvas.height = img.height;
    const ctx = canvas.getContext("2d")!;
    ctx.drawImage(img, 0, 0);
    const code = read(
      ctx.getImageData(0, 0, img.width, img.height).data,
      img.width,
      img.height,
    );
    const r = rows.find(
      (x) => x.token === code?.data && x.status === "Confirmed",
    );
    if (!r) throw Error("No confirmed pass found");
    if (r.attendance) throw Error("Already checked in · " + r.id);
    await update(r, { attendance: true });
    say("Checked in · " + r.payload.team + " · " + r.id);
  }
  return (
    <>
      <small>Organiser access</small>
      <h3>Control room</h3>
      <h4>
        {rows.length} applications ·{" "}
        {rows.reduce((n, r) => n + r.payload.members.length + 1, 0)}{" "}
        participants
      </h4>
      {(["college", "track"] as const).map((k) => (
        <p key={k}>
          {[...new Set(rows.map((r) => r.payload[k]).filter(Boolean))]
            .map(
              (s) =>
                s + " (" + rows.filter((r) => r.payload[k] === s).length + ")",
            )
            .join(" · ")}
        </p>
      ))}
      <button onClick={() => csv(rows)}>Export CSV</button>
      {db && (
        <button
          onClick={async () => {
            say("Syncing applications…");
            try {
              const count = await syncRegistrations();
              say(`Synced ${count} applications to Google Sheets.`);
            } catch (e) {
              say(e instanceof Error ? e.message : "Sync failed.");
            }
          }}
        >
          Sync all to Google Sheets
        </button>
      )}
      <label>
        Verify attendance · photograph or upload a QR code
        <input
          type="file"
          accept="image/*"
          capture="environment"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) scan(f).catch((e) => say(e.message));
          }}
        />
      </label>
      <div role="status" className="sticky top-24 bg-slate-950 text-yellow-300">
        {msg}
      </div>
      {rows.map((r) => (
        <details key={r.id}>
          <summary>
            {r.payload.team} · {label(r.status)} {r.attendance && " · Present"}
          </summary>
          <Team row={r} admin />
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const f = new FormData(e.currentTarget),
                get = (k: string) => String(f.get(k) || "");
              try {
                await update(r, {
                  status:
                    (e.nativeEvent as SubmitEvent).submitter?.getAttribute(
                      "value",
                    ) === "confirm"
                      ? "Confirmed"
                      : get("status"),
                  payment: get("payment"),
                  compartment: get("compartment"),
                  feedback: get("feedback"),
                  certificate: get("certificate"),
                });
              } catch (e) {
                say((e as Error).message);
              }
            }}
          >
            <label>
              Selection
              <select key={r.status} name="status" defaultValue={r.status}>
                {statuses.map((t) => (
                  <option key={t} value={t}>
                    {label(t)}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Payment record
              <select name="payment" defaultValue={r.payment}>
                {["Not requested", "Pending", "Verified", "Waived"].map((t) => (
                  <option key={t} value={t}>
                    {label(t)}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Coach
              <input name="compartment" defaultValue={r.compartment} />
            </label>
            <label>
              Published feedback
              <input name="feedback" defaultValue={r.feedback} />
            </label>
            <label>
              Released certificate URL
              <input
                type="url"
                pattern="https://.*"
                name="certificate"
                defaultValue={r.certificate}
              />
            </label>
            <button>Save and release updates</button>
            {r.status === "Waitlisted" && (
              <button type="submit" value="confirm">
                Confirm team seats
              </button>
            )}
          </form>
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const f = new FormData(e.currentTarget),
                scores = [1, 2, 3].map((i) => Number(f.get("score" + i))),
                total = scores.reduce(
                  (n, v, i) => n + v * [0.2, 0.3, 0.5][i],
                  0,
                );
              if (db) {
                const { error } = await db
                  .from("scores")
                  .upsert({ id: r.id, scores });
                if (error) return say(error.message);
              } else
                localStorage.setItem("score" + r.id, JSON.stringify(scores));
              say("Saved " + r.id + " · weighted score " + total.toFixed(2));
            }}
          >
            {["Idea", "Progress", "Demo"].map((n, i) => (
              <label key={n}>
                {n} / 100
                <input
                  type="number"
                  name={"score" + (i + 1)}
                  min="0"
                  max="100"
                  required
                />
              </label>
            ))}
            <button>Save private scores</button>
            <button
              type="button"
              onClick={async () => {
                const v = db
                  ? (
                      await db
                        .from("scores")
                        .select("scores")
                        .eq("id", r.id)
                        .maybeSingle()
                    ).data?.scores
                  : JSON.parse(localStorage.getItem("score" + r.id) || "null");
                say(v ? v.join(" / ") : "No scores");
              }}
            >
              View scores
            </button>
          </form>
        </details>
      ))}
      <h4>Public information</h4>
      <form
        key={JSON.stringify(content)}
        onSubmit={async (e) => {
          e.preventDefault();
          try {
            const f = new FormData(e.currentTarget),
              data = Object.fromEntries(
                Object.keys(initial).map((k) => [
                  k,
                  Array.isArray(initial[k as keyof typeof initial])
                    ? JSON.parse(String(f.get(k)))
                    : String(f.get(k)),
                ]),
              );
            for (const k of ["cases", "times", "sponsors"])
              if (!Array.isArray(data[k])) throw Error("Expected a JSON list");
            for (const c of data.cases)
              for (const k of Object.keys(initial.cases[0]))
                if (typeof c[k] !== "string")
                  throw Error("Missing case field " + k);
            for (const t of data.times)
              if (
                !Array.isArray(t) ||
                t.length !== 2 ||
                !t.every((s) => typeof s === "string")
              )
                throw Error("Invalid schedule row");
            for (const s of data.sponsors)
              if (typeof s.name !== "string" || !s.logo.startsWith("https://"))
                throw Error("Provide name and HTTPS logo");
            if (db) {
              const { error } = await db
                .from("content")
                .upsert({ id: 1, data });
              if (error) throw error;
            } else localStorage.content = JSON.stringify(data);
            say("Saved public information");
          } catch (e) {
            say((e as Error).message);
          }
        }}
      >
        {Object.entries(content).map(([k, v]) => (
          <details key={k}>
            <summary className="capitalize">{k}</summary>
            <textarea
              aria-label={k}
              name={k}
              style={{ height: Array.isArray(v) ? 340 : 110 }}
              defaultValue={Array.isArray(v) ? JSON.stringify(v, null, 2) : v}
            />
          </details>
        ))}
        <button>Publish information</button>
      </form>
    </>
  );
}
export default function Admin() {
  return <Portal admin>{(_, rows) => <Manage initialRows={rows} />}</Portal>;
}
