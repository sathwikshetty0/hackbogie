"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Boxes,
  Box,
} from "lucide-react";
import { cases } from "@/lib/event";
import { useContent } from "@/lib/db";
import { stories, clauses, labels } from "@/lib/definitions";
import Header from "@/components/Header";
import "./cases.css";
const Stage = dynamic(() => import("./Stage"), {
  ssr: false,
  loading: () => <div className="model noModel">Loading 3D scene…</div>,
});
export default function Problems() {
  const data = useContent();
  const [active, set] = useState("");
  useEffect(() => {
    const sync = () =>
      set(new URLSearchParams(location.search).get("case") || "");
    sync();
    window.addEventListener("popstate", sync);
    return () => window.removeEventListener("popstate", sync);
  }, []);
  const index = data.cases.findIndex((c) => c.id === active);
  const c = data.cases[index];
  const story = stories[active];
  function open(id: string) {
    history.pushState(
      null,
      "",
      id ? "?case=" + encodeURIComponent(id) : "/problems",
    );
    set(id);
    window.scrollTo(0, 0);
  }
  const move = (i: number) =>
    open(data.cases[(index + i + data.cases.length) % data.cases.length].id);
  return (
    <>
      <Header />
      <main className="cases">
        {c ? (
          <div key={active}>
            <div className="casebar">
              <button onClick={() => open("")}>
                <Boxes size={19} /> All problems
              </button>
              <div>
                <button aria-label="Previous problem" onClick={() => move(-1)}>
                  <ChevronLeft />
                </button>
                {index + 1} / {data.cases.length}
                <button aria-label="Next problem" onClick={() => move(1)}>
                  <ChevronRight />
                </button>
              </div>
            </div>
            <div className="caseLayout">
              <div className="caseName">
                <small>Case　 /　 {c.id}</small>
                <h1>{c.title}</h1>
              </div>
              {cases.some((item) => item.id === active) && (
                <Stage id={active} />
              )}
              <div className="caseText">
                <strong>{c.background}</strong>
                {story && (
                  <>
                    <div className="definition">
                      {story.definition.map((text, i) => (
                        <div key={i}>
                          <div>
                            <small>{labels[i]}</small>
                            <b>{clauses[i]}</b>
                          </div>
                          <span>
                            {text}
                            {i === 5 ? "?" : ""}
                          </span>
                        </div>
                      ))}
                    </div>
                    <div className="metricNote">
                      The starting point comes from this story. The target is a
                      proposal to test.
                    </div>
                  </>
                )}
                <Link
                  prefetch={true}
                  className="btn"
                  href={"/register?case=" + encodeURIComponent(c.id)}
                >
                  Apply with {c.id} <ArrowRight size={19} />
                </Link>
                <details>
                  <summary>Read the original case</summary>
                  <p>{c.scenario}</p>
                </details>
                {c.stakeholders && <p>{c.stakeholders}</p>}
                <details>
                  <summary>Other questions from the brief</summary>
                  {c.question.split("\n").map((q, i) => (
                    <p key={i}>{q}</p>
                  ))}
                </details>
                <details>
                  <summary>Worth considering</summary>
                  <p>{c.validation}</p>
                </details>
                {c.download.startsWith("https://") && (
                  <a className="link" href={c.download}>
                    Download case
                  </a>
                )}
              </div>
            </div>
          </div>
        ) : (
          <>
            <small>Hack Bogie　 /　 {data.cases.length} cases</small>
            <h1>Problem statements</h1>
            <div className="caseGrid">
              {data.cases.map((c) => (
                <button key={c.id} onClick={() => open(c.id)}>
                  <span
                    className="caseArt"
                    style={{
                      backgroundImage:
                        "url(/cases/" + encodeURIComponent(c.id) + ".webp)",
                    }}
                  >
                    <b>{c.id}</b>
                    <Box size={20} />
                  </span>
                  <span>
                    {c.title}
                    <ArrowRight size={18} />
                  </span>
                </button>
              ))}
            </div>
          </>
        )}
      </main>
    </>
  );
}
