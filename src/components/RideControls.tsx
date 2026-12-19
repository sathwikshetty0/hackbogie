"use client";
import { useEffect, useRef, useState } from "react";
import {
  Play,
  Pause,
  Scan,
  Minimize,
  ChevronRight,
  ChevronLeft,
  RotateCcw,
} from "lucide-react";
const titles = [
  "Tumakuru",
  "Platform",
  "Boarding",
  "Midnight",
  "First light",
  "The Ghats",
  "Return",
  "Tumakuru",
];
export default function RideControls({
  web,
  skip,
}: {
  web: boolean;
  skip: () => void;
}) {
  const [active, set] = useState(0),
    [playing, play] = useState(false),
    [clean, hide] = useState(false),
    [reduced, reduce] = useState(false);
  const rail = useRef<HTMLDivElement>(null);
  function move(n: number) {
    const sections = document.querySelectorAll<HTMLElement>(".story>section");
    const index = Math.max(0, Math.min(7, n));
    sections[index]?.scrollIntoView({
      behavior: matchMedia("(prefers-reduced-motion)").matches
        ? "instant"
        : "smooth",
    });
  }
  useEffect(() => {
    reduce(matchMedia("(prefers-reduced-motion)").matches);
    function position() {
      const distance = document.getElementById("apply")!.offsetTop;
      const fraction = Math.min(1, Math.max(0, scrollY / distance));
      rail.current?.style.setProperty("--distance", 100 * fraction + "%");
      set(Math.round(fraction * 7));
    }
    position();
    addEventListener("scroll", position);
    addEventListener("resize", position);
    function launch() {
      if (scrollY >= document.getElementById("apply")!.offsetTop * 0.93)
        scrollTo(0, 0);
      play(true);
    }
    function stop() {
      play(false);
    }
    function keys(e: KeyboardEvent) {
      if (e.key === "Escape") {
        stop();
        hide(false);
      }
      if (
        document.querySelector("dialog[open]") ||
        e.target instanceof HTMLInputElement
      )
        return;
      if (e.key === "ArrowRight" || e.key === "ArrowLeft") {
        stop();
        move(
          Math.round(
            (scrollY / document.getElementById("apply")!.offsetTop) * 7,
          ) + (e.key === "ArrowRight" ? 1 : -1),
        );
      }
    }
    addEventListener("ride", launch);
    addEventListener("keydown", keys);
    addEventListener("wheel", stop);
    addEventListener("touchmove", stop);
    addEventListener("halt", stop);
    return () => {
      removeEventListener("scroll", position);
      removeEventListener("resize", position);
      removeEventListener("ride", launch);
      removeEventListener("keydown", keys);
      removeEventListener("wheel", stop);
      removeEventListener("touchmove", stop);
      removeEventListener("halt", stop);
    };
  }, []);
  useEffect(() => {
    document.body.classList.toggle("cinema", clean || playing);
    return () => document.body.classList.remove("cinema");
  }, [playing, clean]);
  useEffect(() => {
    if (!playing) return;
    let id = 0,
      last = performance.now(),
      pos = scrollY;
    function frame(t: number) {
      const end = document.getElementById("apply")!.offsetTop;
      pos += (Math.min(350, t - last) * end) / 43000;
      last = t;
      scrollTo(0, Math.min(pos, end));
      if (pos < end) id = requestAnimationFrame(frame);
      else {
        play(false);
        hide(false);
      }
    }
    id = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(id);
  }, [playing]);
  return (
    <div className="transport" ref={rail}>
      {!reduced && (
        <button
          className="transportPlay"
          aria-label={
            playing ? "Pause ride" : active === 7 ? "Replay ride" : "Play ride"
          }
          onClick={() =>
            playing ? play(false) : dispatchEvent(new Event("ride"))
          }
        >
          {playing ? (
            <Pause />
          ) : active === 7 ? (
            <RotateCcw />
          ) : (
            <Play fill="currentColor" />
          )}
        </button>
      )}
      <span className="stationNow">
        <b>0{active + 1}</b>　{titles[active]}
      </span>
      <div className="scrubber">
        {titles.map((t, i) => (
          <button
            key={i}
            aria-label={"Scene " + (i + 1) + " " + t}
            aria-current={active === i}
            onClick={() => {
              play(false);
              move(i);
            }}
          />
        ))}
      </div>
      <button
        aria-label="Previous scene"
        disabled={active === 0}
        onClick={() => {
          play(false);
          move(active - 1);
        }}
      >
        <ChevronLeft />
      </button>
      <button
        aria-label="Next scene"
        disabled={active === 7}
        onClick={() => {
          play(false);
          move(active + 1);
        }}
      >
        <ChevronRight />
      </button>
      <button
        aria-label={clean || playing ? "Show content" : "Hide content"}
        onClick={() => {
          play(false);
          hide(!(clean || playing));
        }}
      >
        {clean || playing ? <Minimize /> : <Scan />}
      </button>
      {web && (
        <button
          className="flatMode"
          aria-label="Skip 3D experience"
          onClick={() => {
            play(false);
            hide(false);
            skip();
          }}
        >
          Skip 3D
        </button>
      )}
    </div>
  );
}
