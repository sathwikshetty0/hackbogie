"use client";
import Link from "next/link";
import "./problems/cases.css";
import Departure from "@/components/Departure";
import RideControls from "@/components/RideControls";
import Header from "@/components/Header";
import { Play, X, ArrowRight, Ticket, TrainFront, Plus } from "lucide-react";
import { useEffect, useState, useRef, Component, ReactNode } from "react";
import { event, awards, faq, stops } from "@/lib/event";
import { useContent } from "@/lib/db";
import dynamic from "next/dynamic";
import { motion, useInView } from "motion/react";
import { create } from "zustand";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
const World = dynamic(() => import("@/components/World"), { ssr: false });
const useScene = create(() => ({ progress: 0 }));
const readProgress = () => useScene.getState().progress;

// Only refresh the React tree for changes to overlays or lighting.
// The camera reads the unrounded scroll position on its own render clock.
function backdropProgress({ progress: p }: { progress: number }) {
  if (p < 0.085 || (p >= 0.465 && p <= 0.64) || p === 1) return p;
  if (p < 0.1) return 0.085;
  if (p <= 0.38) return 0.1;
  if (p < 0.465) return 0.4;
  return p < 0.65 ? 0.645 : 0.65;
}
class Boundary extends Component<{ children: ReactNode; fail: () => void }> {
  state = { broken: false };
  static getDerivedStateFromError() {
    return { broken: true };
  }
  componentDidCatch() {
    this.props.fail();
  }
  render() {
    return this.state.broken ? null : this.props.children;
  }
}
const ids = [
  "journey",
  "problems",
  "timeline",
  "evaluation",
  "prizes",
  "apply",
];
const coaches = [
  "About Hack Bogie",
  "Problem statements",
  "Journey & timeline",
  "Mentoring & evaluation",
  "Prizes & partners",
  "Registration",
];
function Sign({ children }: { children: ReactNode }) {
  return (
    <div className="sign">
      <i />
      <i />
      <i />
      <i />
      {children}
    </div>
  );
}
function Counter() {
  const ref = useRef<HTMLSpanElement>(null),
    seen = useInView(ref, { once: true });
  useEffect(() => {
    if (seen) {
      const obj = { n: 0 },
        anim = gsap.to(obj, {
          n: awards.reduce((s, a) => s + a[1], 0),
          duration: matchMedia("(prefers-reduced-motion)").matches ? 0 : 1.3,
          onUpdate() {
            if (ref.current)
              ref.current.innerText = Math.round(obj.n).toLocaleString("en-IN");
          },
        });
      return () => {
        anim.kill();
      };
    }
  }, [seen]);
  return <span ref={ref}>60,000</span>;
}
function Backdrop({
  web,
  focus,
  fail,
  ready,
}: {
  web: boolean;
  focus: number;
  fail: () => void;
  ready: () => void;
}) {
  const p = useScene(web ? backdropProgress : (state) => state.progress);
  return (
    <>
      <div className="back" data-workshop={p > 0.465 && p < 0.516}>
        <div className="depth">
          <img
            className="poster"
            alt=""
            src="/platform.webp"
            fetchPriority="high"
            onLoad={ready}
            onError={ready}
          />
          <div className="haze" />
          <div className="rain" />
        </div>
        {!web && p < 0.127 && (
          <div
            className="world engineStill"
            style={{ opacity: Math.min(1, (0.127 - p) / 0.07) }}
          />
        )}
        {!web &&
          p > 0.19 &&
          ["aisle", "bay", "side", "viaduct", "express"].map((file, index) => {
            const start = [0.24, 0.45, 0.525, 0.635, 0.79][index];
            const end = [0.45, 0.525, 0.635, 0.79, 0.93][index];
            const fade = Math.max(
              0,
              Math.min(1, (p - start) / 0.03, (end + 0.03 - p) / 0.03),
            );
            return (
              <img
                key={file}
                src={"/" + file + ".webp"}
                alt=""
                className="world"
                style={{
                  opacity: fade,
                  objectPosition: file === "side" ? "47% center" : "center",
                }}
              />
            );
          })}
        {web && (
          <div className="world liveEngine">
            <Boundary fail={fail}>
              <World
                readProgress={readProgress}
                focus={focus}
                progress={p}
                fail={fail}
              />
            </Boundary>
          </div>
        )}
        {p < 0.085 && (
          <div className="headwind" style={{ opacity: 1 - p / 0.085 }} />
        )}
        {p > 0.49 && p < 0.64 && (
          <div
            className="daybreak"
            style={{ opacity: Math.max(0, 1 - Math.abs(p - 0.572) / 0.064) }}
          />
        )}
      </div>
    </>
  );
}
export default function Home() {
  const [replay, runAgain] = useState(0);
  const [panel, open] = useState(-1);
  const dialog = useRef<HTMLDialogElement>(null);
  function show(i: number) {
    dispatchEvent(new Event("halt"));
    open(i);
    dialog.current?.showModal();
    dialog.current?.scrollTo(0, 0);
  }
  const data = useContent(),
    [web, enable] = useState(false),
    [ready, load] = useState(false),
    [days, count] = useState(0),
    [focus, select] = useState(-1);
  useEffect(() => {
    const observer = new ResizeObserver(() => ScrollTrigger.refresh());
    observer.observe(document.querySelector("main")!);
    return () => observer.disconnect();
  }, []);
  useEffect(() => {
    if (document.querySelector<HTMLImageElement>(".poster")?.complete)
      load(true);
    const date = () =>
      count(Math.ceil((Date.parse(event.departure) - Date.now()) / 86400000));
    date();
    const timer = setInterval(date, 60000);
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!reduced) {
      // Release the probe before creating the live renderer on mobile.
      const probe = document.createElement("canvas");
      probe.width = probe.height = 1;
      const gl = probe.getContext("webgl2");
      if (gl) {
        gl.getExtension("WEBGL_lose_context")?.loseContext();
        enable(true);
      }
    }
    const route = () => {
      const index = [...ids, "faq"].indexOf(
        location.hash === "#tracks" ? "problems" : location.hash.slice(1),
      );
      if (index >= 0) show(index);
    };
    route();
    const look = (e: PointerEvent) => {
      if (reduced || e.pointerType !== "mouse") return;
      document.documentElement.style.setProperty(
        "--mx",
        (e.clientX / innerWidth - 0.5) * -22 + "px",
      );
      document.documentElement.style.setProperty(
        "--my",
        (e.clientY / innerHeight - 0.5) * -14 + "px",
      );
    };
    addEventListener("pointermove", look);
    gsap.registerPlugin(ScrollTrigger);
    const lenis = reduced
      ? null
      : new Lenis({
          autoRaf: true,
          anchors: true,
          smoothWheel: true,
          duration: 0.85,
        });
    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: "#home",
        start: "top top",
        endTrigger: "#apply",
        end: "top top",
        onUpdate: (s) => useScene.setState({ progress: s.progress }),
      });
      if (!reduced) {
        gsap.to(".poster", {
          scale: 1.28,
          transformOrigin: "75% 60%",
          scrollTrigger: {
            trigger: "#home",
            start: "top top",
            end: "bottom top",
            scrub: true,
          },
        });
      }
    });
    return () => {
      removeEventListener("pointermove", look);
      clearInterval(timer);
      ctx.revert();
      lenis?.destroy();
    };
  }, []);
  function jump(i: number) {
    select(i);
    setTimeout(
      () => {
        document.getElementById(ids[i])?.scrollIntoView({
          behavior: matchMedia("(prefers-reduced-motion)").matches
            ? "instant"
            : "smooth",
        });
        history.replaceState(null, "", "#" + ids[i]);
        select(-1);
      },
      matchMedia("(prefers-reduced-motion)").matches ? 0 : 450,
    );
  }
  return (
    <>
      <Departure key={replay} replay={replay} poster={ready} />
      <div id="station-page">
        <Header
          navigate={(key) => {
            const i = [...ids, "faq"].indexOf(key);
            show(i);
            if (i < 6) document.getElementById(ids[i])?.scrollIntoView();
          }}
        />
        <RideControls web={web} skip={() => enable(false)} />
        <Backdrop
          web={web}
          focus={focus}
          fail={() => enable(false)}
          ready={() => load(true)}
        />
        <main className="story">
          <section id="home">
            <div className="hero">
              <div className="kicker">
                <i /> {event.date} <span /> Tumakuru ⇄ Talaguppa
              </div>
              <h1 className="express">
                <span>HACK</span> <span>BOGIE</span>
              </h1>
              <h2>
                Build. Validate. <strong>On the Move.</strong>
              </h2>
              <div className="actions">
                <button
                  className="ride"
                  onClick={() => {
                    if (matchMedia("(prefers-reduced-motion)").matches) jump(0);
                    else dispatchEvent(new Event("ride"));
                  }}
                >
                  <Play fill="currentColor" size={19} />{" "}
                  <span>Start the ride</span>
                  <i className="ticketCode" aria-hidden="true" />
                </button>
                <button className="about" onClick={() => show(0)}>
                  About the hackathon <ArrowRight size={17} />
                </button>
              </div>
            </div>
          </section>
          <section id="train">
            <small>16555　 /　 Choose a coach</small>
            <div className="coaches">
              {coaches.map((n, i) => (
                <motion.button
                  key={n}
                  animate={{ scale: focus === i ? 1.22 : 1 }}
                  onClick={() => {
                    jump(i);
                    show(i);
                  }}
                >
                  <b>S{i + 1}</b>
                  <i />
                  {n}
                  <span className="tip">Open S{i + 1} →</span>
                </motion.button>
              ))}
            </div>
          </section>
          {ids.map((id, i) => (
            <section key={id} id={id} className="scene">
              <div className="cue">
                <small>
                  S{i + 1}　 /　{" "}
                  {
                    [
                      "Tumakuru · 23:20",
                      "On board · 23:35",
                      "Talaguppa · 05:30",
                      "Western Ghats",
                      "Proposed prize pool",
                      "Back at Tumakuru",
                    ][i]
                  }
                </small>
                <h3>
                  {
                    [
                      "All aboard.",
                      "Pick your problem.",
                      "Catch the sunrise.",
                      "Prove it on the move.",
                      "₹60,000",
                      "Your turn to board.",
                    ][i]
                  }
                </h3>
                {i === 1 && (
                  <button
                    className="about visitBay"
                    onClick={() => {
                      window.dispatchEvent(new Event("halt"));
                      window.scrollTo({
                        top:
                          document.getElementById("apply")!.offsetTop * 0.489,
                        behavior: matchMedia("(prefers-reduced-motion:reduce)")
                          .matches
                          ? "instant"
                          : "smooth",
                      });
                    }}
                  >
                    <Play size={16} /> Inside the hackathon
                  </button>
                )}
                {i === 5 ? (
                  <div className="actions">
                    <Link
                      prefetch={true}
                      onNavigate={() =>
                        window.dispatchEvent(new Event("booking-start"))
                      }
                      href="/register"
                      className="btn"
                    >
                      <Ticket />
                      Apply for Your Seat
                    </Link>
                    <button className="about" onClick={() => show(5)}>
                      Team info <Plus />
                    </button>
                  </div>
                ) : (
                  <button className="about" onClick={() => show(i)}>
                    <Plus size={18} />
                    {coaches[i]}
                  </button>
                )}
              </div>
            </section>
          ))}
          <dialog
            ref={dialog}
            data-lenis-prevent=""
            aria-label={coaches[panel] || "FAQ"}
            onClose={() => {
              open(-1);
              history.replaceState(null, "", location.pathname);
            }}
            onClick={(e) => {
              if (e.target === dialog.current) dialog.current.close();
            }}
          >
            <button
              className="closePanel"
              aria-label="Close details"
              onClick={() => dialog.current?.close()}
            >
              <X />
            </button>
            {ids.map(
              (id, i) =>
                panel === i && (
                  <article key={id}>
                    <small>
                      S{i + 1}　 /　 {coaches[i]}
                    </small>
                    {i === 0 && (
                      <>
                        <h3>A hackathon on a moving train</h3>
                        <button
                          className="link"
                          onClick={() => {
                            dialog.current?.close();
                            window.scrollTo(0, 0);
                            runAgain((n) => n + 1);
                          }}
                        >
                          <Play size={17} /> Replay intro
                        </button>
                        <p>
                          Board at Tumakuru with a plan. Build through the
                          night, test in the Western Ghats and show what changed
                          on the ride home.
                        </p>
                        <div className="steps">
                          {[
                            "Plan|Understand the problem and decide what evidence would change your mind.",
                            "Test|Ask passengers for consent before conversations. Compare their needs with observations at Talaguppa.",
                            "Prove|Improve the prototype and demonstrate how stakeholder feedback shaped your decisions.",
                          ].map((s, j) => (
                            <div key={s}>
                              <h4>
                                0{j + 1}　{s.split("|")[0]}
                              </h4>
                              {s.split("|")[1]}
                            </div>
                          ))}
                        </div>
                      </>
                    )}
                    {i === 1 && (
                      <>
                        <h3>Problem statements</h3>
                        <a href="/problems" className="link">
                          Explore all 3D problems <ArrowRight size={18} />
                        </a>
                        <div className="caseTiles">
                          {data.cases.map((c) => (
                            <a
                              className="caseTile"
                              key={c.id}
                              href={
                                "/problems?case=" + encodeURIComponent(c.id)
                              }
                            >
                              <i
                                style={{
                                  backgroundImage:
                                    "url(/cases/" +
                                    encodeURIComponent(c.id) +
                                    ".webp)",
                                }}
                              />
                              <span>
                                <b>{c.id}</b>
                                <span style={{ display: "inline", padding: 0 }}>
                                  {c.title}
                                </span>
                              </span>
                            </a>
                          ))}
                        </div>
                      </>
                    )}
                    {i === 2 && (
                      <>
                        <h3>Departure board</h3>
                        <p>
                          Proposed · {event.date} · IST · {event.duration}
                        </p>
                        <small>16555 outward　 /　 16556 return</small>
                        <div className="map">
                          <TrainFront className="marker" />
                          {stops.map((s, j) => (
                            <span key={j}>{s}</span>
                          ))}
                        </div>
                        <ol className="board">
                          {data.times.map(([t, n], j) => (
                            <li key={j}>
                              <time>{t}</time>
                              <i
                                className={
                                  n.startsWith("Mentoring")
                                    ? "blue"
                                    : n.startsWith("Evaluation")
                                      ? "red"
                                      : ""
                                }
                              />
                              {n}
                            </li>
                          ))}
                        </ol>
                      </>
                    )}
                    {i === 3 && (
                      <>
                        <h3>Three rounds on the line</h3>
                        {[
                          "Idea · 20%|Shape the idea with a mentor. Pitch for three minutes, then answer questions for two. Judges weigh fit, originality, feasibility and impact.",
                          "Progress · 30%|Test offline mode at the Talaguppa clinic. Show working features, technical choices, teamwork and route data in six minutes.",
                          "Final demo · 50%|Rehearse with mentors before the freeze. Give a five-minute demo and take three minutes of questions on innovation, execution and impact.",
                        ].map((s) => (
                          <div key={s}>
                            <h4>{s.split("|")[0]}</h4>
                            <p>{s.split("|")[1]}</p>
                          </div>
                        ))}
                        <p>
                          Onboard challenges add bonus points. A stronger
                          offline demo breaks ties.
                        </p>
                        {data.mentors && <p>Mentors — {data.mentors}</p>}
                        {data.judges && <p>Judges — {data.judges}</p>}
                      </>
                    )}
                    {i === 4 && (
                      <>
                        <Sign>
                          <h3>
                            ₹<Counter />
                          </h3>
                          PRIZE POOL
                        </Sign>
                        <p>Proposed distribution</p>
                        {awards.map(([t, n]) => (
                          <div className="row" key={t}>
                            {t}
                            <b>₹{n.toLocaleString("en-IN")}</b>
                          </div>
                        ))}
                        <h4>Organisers</h4>
                        <div className="logos">
                          {[1, 2, 0].map((v, j) => (
                            <img
                              key={v}
                              src={"/logos/" + v + ".png"}
                              alt={
                                [
                                  "Sri Siddhartha School of Engineering, Tumakuru",
                                  "InUnity",
                                  "RezonX",
                                ][j]
                              }
                            />
                          ))}
                        </div>
                        <h4>Sponsors</h4>
                        {data.sponsors.map((s) => (
                          <img
                            width="160"
                            key={s.name}
                            src={s.logo}
                            alt={s.name}
                          />
                        ))}
                        <a href={event.contact} className="link">
                          Become a Sponsor <ArrowRight />
                        </a>
                      </>
                    )}
                    {i === 5 && (
                      <>
                        <h3>Your next breakthrough is one train ride away.</h3>
                        <p>
                          {days > 0 &&
                            days + " days until proposed departure · "}
                          Teams of 3–4
                        </p>
                        <div className="actions">
                          <Link
                            prefetch={true}
                            onNavigate={() =>
                              window.dispatchEvent(new Event("booking-start"))
                            }
                            href="/register"
                            className="btn"
                          >
                            <Ticket />
                            Apply for Your Seat
                          </Link>
                          <a href="/dashboard" className="outline">
                            Team dashboard
                          </a>
                        </div>
                      </>
                    )}
                    <a
                      href="#train"
                      onClick={() => dialog.current?.close()}
                      className="return"
                    >
                      ↑ Return to train
                    </a>
                  </article>
                ),
            )}
            {panel === 6 && (
              <article>
                <small>Passenger information</small>
                <h3>FAQ</h3>
                {faq.map(([q, a]) => (
                  <details key={q}>
                    <summary>
                      {q}
                      <Plus />
                    </summary>
                    <p>{a}</p>
                  </details>
                ))}
                <a
                  className="return"
                  onClick={() => dialog.current?.close()}
                  href="#home"
                >
                  ↑ Back to platform
                </a>
              </article>
            )}
          </dialog>
        </main>
      </div>
    </>
  );
}
