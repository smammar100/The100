"use client";

import { useEffect, useRef, useState } from "react";

function GhostLogo() {
  return (
    <svg
      width="44"
      height="56"
      viewBox="0 0 44 56"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="text-white"
    >
      <path
        d="M22 0C9.85 0 0 9.85 0 22v28c0 3.31 2.69 6 6 6s6-2.69 6-6v-4c0-2.21 1.79-4 4-4s4 1.79 4 4v4c0 3.31 2.69 6 6 6s6-2.69 6-6v-4c0-2.21 1.79-4 4-4s4 1.79 4 4v4c0 3.31 2.69 6 6 6s6-2.69 6-6V22C44 9.85 34.15 0 22 0z"
        fill="currentColor"
      />
      <circle cx="14" cy="24" r="4" fill="black" />
      <circle cx="30" cy="24" r="4" fill="black" />
    </svg>
  );
}

function useTime(timezone: string) {
  const [time, setTime] = useState("");

  useEffect(() => {
    const update = () => {
      const now = new Date();
      const formatted = now.toLocaleTimeString("en-GB", {
        timeZone: timezone,
        hour: "2-digit",
        minute: "2-digit",
      });
      setTime(formatted);
    };
    update();
    const interval = setInterval(update, 1000);
    return () => clearInterval(interval);
  }, [timezone]);

  return time;
}

export function Header() {
  const londonTime = useTime("Europe/London");
  const [soundOn, setSoundOn] = useState(false);

  return (
    <header
      className="fixed top-0 left-0 right-0 z-[1000] pointer-events-none"
      style={{
        background:
          "linear-gradient(to bottom, rgba(0,0,0,0.7) 0%, rgba(0,0,0,0.3) 60%, transparent 100%)",
      }}
    >
      <div className="flex items-center justify-between gap-4 px-4 py-4 sm:px-6 md:px-8 md:py-5">
        {/* Logo */}
        <div className="flex items-center pointer-events-auto shrink-0">
          <button
            className="bg-transparent border-0 cursor-pointer p-0"
            aria-label="Home"
          >
            <GhostLogo />
          </button>
        </div>

        {/* Center cluster — sound + tagline + timezone, hidden on small screens */}
        <div className="hidden lg:flex items-center justify-center gap-8 xl:gap-12 flex-1 min-w-0">
          <button
            onClick={() => setSoundOn(!soundOn)}
            className="flex items-center gap-2 bg-transparent border-0 cursor-pointer text-white font-mono text-[11px] uppercase tracking-wide pointer-events-auto shrink-0"
          >
            <span className="flex gap-[2px]">
              {[...Array(6)].map((_, i) => (
                <span
                  key={i}
                  className={`w-[3px] h-[10px] rounded-sm ${
                    soundOn
                      ? "bg-white"
                      : i < 3
                        ? "bg-white/40"
                        : "bg-white/15"
                  }`}
                />
              ))}
            </span>
            <span>Sound [{soundOn ? "ON" : "OFF"}]</span>
          </button>

          <p className="font-mono text-[11px] text-white uppercase leading-[1.5] tracking-normal max-w-[280px] xl:max-w-[340px]">
            Josephine is a product designer (internet decorator) crafting
            experiences for the digital world.
          </p>

          <div className="flex items-center gap-2 font-mono text-[11px] text-white uppercase shrink-0">
            <span className="w-[6px] h-[6px] rounded-full bg-green-400 inline-block" />
            <span className="text-white/60">Los Angeles, CA</span>
            <span className="tabular-nums">{londonTime} PST</span>
          </div>
        </div>

        {/* Let's Talk */}
        <div className="flex justify-end pointer-events-auto shrink-0">
          <a
            href="mailto:onggowar@usc.edu"
            className="px-4 py-2.5 sm:px-6 sm:py-3 bg-white text-black font-sans text-[13px] sm:text-[14px] font-medium rounded-full hover:bg-white/90 transition-colors duration-200 no-underline whitespace-nowrap"
          >
            Let&apos;s Talk
          </a>
        </div>
      </div>
    </header>
  );
}
