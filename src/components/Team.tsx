import Link from "next/link";
import { localDeck } from "@/lib/presentation";
import { Entry, label } from "@/lib/application";
import { event } from "@/lib/event";
import { db, useContent } from "@/lib/db";
import { useState } from "react";
async function pass(r: Entry) {
  const [{ jsPDF }, qr] = await Promise.all([
    import("jspdf"),
    import("qrcode"),
  ]);
  const pdf = new jsPDF(),
    a = r.payload;
  pdf.setFillColor(245, 184, 0).rect(12, 14, 186, 28, "F");
  pdf
    .setTextColor(12, 35, 64)
    .setFontSize(21)
    .text("HACK BOGIE   /   EVENT ENTRY PASS", 18, 32);
  pdf.setFontSize(13).text(
    [
      db ? "Confirmed" : "LOCAL DEMO - INVALID FOR ENTRY",
      r.id,
      a.team,
      a.track,
      event.date.replace("–", "-"),
      "Report at " + event.report,
      "Compartment " + (r.compartment || "pending"),
      a.name,
      ...a.members.map((m) => m.name),
    ].map((t) => t.slice(0, 63)),
    18,
    55,
    { lineHeightFactor: 1.7 },
  );
  pdf.addImage(await qr.toDataURL(r.token), "PNG", 18, 154, 60, 60);
  pdf
    .setFontSize(11)
    .text(
      "This event entry pass does not replace an official railway travel ticket.",
      18,
      228,
    );
  pdf.save(r.id + ".pdf");
}
export default function Team({
  row: r,
  admin = false,
}: {
  row: Entry;
  admin?: boolean;
}) {
  const content = useContent(),
    a = r.payload,
    [error, msg] = useState("");
  return (
    <>
      <div className="ticket">
        <small className="text-slate-700!">{r.id}</small>
        <h4>
          {a.team} · {label(r.status)}
        </h4>
        {r.status === "Waitlisted" && (
          <p>
            Awaiting organiser confirmation for {1 + a.members.length} event
            seats. You can edit your application while you wait.
          </p>
        )}
        {r.status === "Confirmed" && (
          <p>
            All {1 + a.members.length} event seats are confirmed. Your event
            pass is ready. Train travel requires a separate railway ticket.
          </p>
        )}
        {a.college && (
          <p>
            {a.college} {a.department}
          </p>
        )}
        <p>
          {a.track} ·{" "}
          {a.problem === "OWN"
            ? "Original problem"
            : a.problem +
              " " +
              (content.cases.find((c) => c.id === a.problem)?.title || "")}
        </p>
        {a.problem === "OWN" && (
          <p className="whitespace-pre-wrap">{a.custom}</p>
        )}
        <p>
          Leader　
          {[a.name, a.email, a.phone, a.year && "Year " + a.year]
            .filter(Boolean)
            .join(" · ")}
        </p>
        {a.members.map((m) => (
          <p key={m.email}>
            {[m.name, m.email, m.department, m.year && "Year " + m.year]
              .filter(Boolean)
              .join(" · ")}
          </p>
        ))}
        Payment — {r.payment}　 /　 Coach — {r.compartment || "Pending"}
      </div>
      <details>
        <summary>Idea and materials</summary>
        {[a.understanding, a.solution, a.concept, a.skills, a.github]
          .filter(Boolean)
          .map((s, i) => (
            <p key={i}>{s}</p>
          ))}
        {a.demo?.startsWith("https://") && (
          <a
            className="link"
            href={a.demo}
            target="_blank"
            rel="noopener noreferrer"
          >
            Open prototype ↗
          </a>
        )}
        {a.filename && <p>{a.filename}</p>}
        {r.file &&
          (db || r.file.startsWith("local/") ? (
            <button
              onClick={async () => {
                try {
                  if (db) {
                    const { data, error } = await db.storage
                      .from("submissions")
                      .createSignedUrl(r.file, 60, {
                        download: a.filename || true,
                      });
                    if (error) throw error;
                    location.assign(data.signedUrl);
                  } else {
                    const file = await localDeck(r.file);
                    if (!file)
                      throw Error(
                        "Demo presentation missing from this browser.",
                      );
                    const link = document.createElement("a");
                    link.href = URL.createObjectURL(file);
                    link.download = file.name;
                    link.click();
                    setTimeout(() => URL.revokeObjectURL(link.href), 30000);
                  }
                } catch (e) {
                  msg((e as Error).message);
                }
              }}
            >
              Download presentation
            </button>
          ) : (
            r.file
          ))}
      </details>
      {!admin && r.status === "Waitlisted" && (
        <Link prefetch={true} href="/register" className="link">
          Edit submission
        </Link>
      )}
      {r.status === "Confirmed" && (
        <button onClick={() => pass(r).catch((e) => msg(e.message))}>
          Download event pass PDF
        </button>
      )}
      {r.feedback && <p>Released feedback — {r.feedback}</p>}
      {r.certificate.startsWith("https://") && (
        <a className="link" href={r.certificate}>
          Download certificate
        </a>
      )}
      <p role="alert">{error}</p>
    </>
  );
}
