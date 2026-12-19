"use client";
import { useEffect, useState } from "react";
import { ArrowRight, Check, Ticket, ChevronsRight } from "lucide-react";
import "./departure.css";

import Train from "./TrainIllustration";
function Valley() {
  return (
    <div className="valley" aria-hidden="true">
      <div className="moon" />
      <div className="hills" />
      <div className="hills near" />
      <div className="town" />
      <div className="gantry" />
      <Train />
      <div className="viaduct" />
      <div className="starter">
        <i />
        <i />
        <i />
      </div>
    </div>
  );
}

export default function Departure({
  poster,
  replay,
}: {
  poster: boolean;
  replay: number;
}) {
  const [fonts, setFonts] = useState(false),
    [gone, finish] = useState(false),
    [punched, punch] = useState(false),
    [reduce, reduceMotion] = useState(false);

  const ready = poster && fonts;
  useEffect(() => {
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    reduceMotion(reduced);
    if (!replay && (location.hash || scrollY > 1)) finish(true);
    let mounted = true;
    document.fonts
      .load('800 80px "Barlow Condensed"')
      .catch(() => [])
      .then(() => {
        if (mounted) setFonts(true);
      });
    const skip = (e: KeyboardEvent) => {
      if (e.key === "Escape") finish(true);
    };
    addEventListener("keydown", skip);
    return () => {
      mounted = false;
      removeEventListener("keydown", skip);
    };
  }, [replay]);
  useEffect(() => {
    if (!ready || gone) return;
    if (reduce) {
      if (!replay || punched) finish(true);
      return;
    }
    // A cancelled CSS animation must never strand visitors behind the overlay.
    const fallback = setTimeout(() => finish(true), punched ? 1000 : 3200);
    return () => clearTimeout(fallback);
  }, [ready, reduce, replay, punched, gone]);
  useEffect(() => {
    if (gone) return;
    const previous = document.activeElement;
    const page = document.getElementById("station-page");
    if (page) page.inert = true;
    const leave = () => finish(true);
    addEventListener("wheel", leave, { passive: true });
    addEventListener("touchmove", leave, { passive: true });
    return () => {
      if (page) page.inert = false;
      removeEventListener("wheel", leave);
      removeEventListener("touchmove", leave);
      if (
        previous instanceof HTMLElement &&
        previous.isConnected &&
        previous !== document.body
      )
        previous.focus({ preventScroll: true });
    };
  }, [gone]);
  const state = gone
    ? "done"
    : punched
      ? ready
        ? "punched"
        : "waiting"
      : ready
        ? "cleared"
        : "loading";
  return (
    <div
      className={"intro " + state}
      onAnimationEnd={(e) => {
        if (e.animationName === "platformReveal") finish(true);
      }}
      inert={gone}
      role="dialog"
      aria-modal={!gone}
      aria-label="Hack Bogie departure"
      onPointerMove={(e) => {
        if (!reduce && e.pointerType === "mouse")
          e.currentTarget.style.setProperty(
            "--shift",
            (e.clientX / innerWidth - 0.5) * -28 + "px",
          );
      }}
    >
      {!gone && (
        <>
          <div className="departureTop">
            <span>
              <i /> 16555 <em /> TUMAKURU
            </span>
            <button onClick={() => finish(true)}>
              Skip intro <ChevronsRight size={17} />
            </button>
          </div>
          <div className="departureTitle">
            <div className="flaps" aria-label="Hack Bogie">
              {Array.from("HACK BOGIE").map((letter, i) =>
                letter === " " ? (
                  <span key={i} />
                ) : (
                  <b
                    aria-hidden
                    key={i}
                    style={{ animationDelay: i * 0.047 + "s" }}
                  >
                    {letter}
                  </b>
                ),
              )}
            </div>
            <div className="destination">
              Tumakuru <span>⟶</span> Talaguppa
            </div>
          </div>
          <Valley />
          <div className="boarding">
            <button
              className="punch"
              disabled={punched}
              onClick={() => {
                punch(true);
              }}
            >
              <Ticket size={23} />
              {punched
                ? "Ticket punched"
                : ready
                  ? "Punch to board"
                  : "Punch your ticket"}
              <span />
              {punched ? <Check size={22} /> : <ArrowRight size={22} />}
            </button>
            <div className="loadingStatus" role="status">
              {punched
                ? ready
                  ? "All aboard"
                  : "Preparing your journey"
                : ready
                  ? "Signal clear"
                  : "Preparing your journey"}{" "}
              <b>{(Number(poster) + Number(fonts)) * 50}%</b>
            </div>
            <div className="departureTrack" aria-hidden>
              <i
                style={{ width: (Number(poster) + Number(fonts)) * 50 + "%" }}
              />
            </div>
          </div>
        </>
      )}
    </div>
  );
}
