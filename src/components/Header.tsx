"use client";
import Link, { useLinkStatus } from "next/link";
import { TrainFront, Ticket, Menu, X, Volume2, VolumeX } from "lucide-react";
import { useRef, useState, useEffect } from "react";
function BookingLabel({ booking }: { booking?: boolean }) {
  const { pending } = useLinkStatus();
  return (
    <>
      <Ticket /> {pending ? "Opening…" : booking ? "Dashboard" : "Apply"}
    </>
  );
}
export default function Header({
  navigate,
  booking,
}: {
  booking?: boolean;
  navigate?: (key: string) => void;
}) {
  const [open, set] = useState(false),
    [sound, toggle] = useState(false),
    audio = useRef<AudioContext | null>(null);
  useEffect(
    () => () => {
      audio.current?.close();
    },
    [],
  );
  function play() {
    if (!audio.current) {
      const ctx = (audio.current = new AudioContext()),
        src = ctx.createBufferSource(),
        b = ctx.createBuffer(1, ctx.sampleRate * 5, ctx.sampleRate),
        d = b.getChannelData(0);
      let v = 0;
      for (let i = 0; i < d.length; i++) {
        const t = i / ctx.sampleRate;
        v = 0.97 * v + 0.03 * (Math.random() - 0.5);
        d[i] =
          v *
          (0.45 +
            Math.exp(-45 * (t % 0.5)) +
            0.8 * Math.exp(-45 * ((t + 0.37) % 0.5)));
      }
      src.buffer = b;
      src.loop = true;
      src.connect(ctx.destination);
      src.start();
    }
    if (sound) audio.current.suspend();
    else audio.current.resume();
    toggle(!sound);
  }
  return (
    <header>
      <a className="brand" href="/">
        <TrainFront size={34} />
        <span>
          HACK <b>BOGIE</b>
        </span>
      </a>
      <nav className={open ? "open" : ""}>
        {["Journey", "Problems", "Timeline", "Prizes", "FAQ"].map((n) => (
          <a
            onClick={(e) => {
              set(false);
              if (navigate && n !== "Problems") {
                e.preventDefault();
                navigate(n.toLowerCase());
              }
            }}
            key={n}
            href={n === "Problems" ? "/problems" : "/#" + n.toLowerCase()}
          >
            {n}
          </a>
        ))}
      </nav>
      <button
        className="audio"
        aria-label="Railway ambience"
        aria-pressed={sound}
        onClick={play}
      >
        {sound ? <Volume2 /> : <VolumeX />}
      </button>
      <Link
        prefetch={true}
        onNavigate={() => window.dispatchEvent(new Event("booking-start"))}
        className="btn"
        href={booking ? "/dashboard" : "/register"}
      >
        <BookingLabel booking={booking} />
      </Link>
      <button
        className="mobile"
        aria-label="Menu"
        aria-expanded={open}
        onClick={() => set(!open)}
      >
        {open ? <X /> : <Menu />}
      </button>
    </header>
  );
}
