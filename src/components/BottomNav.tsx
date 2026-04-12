"use client";

import { useState } from "react";

const navItems = [
  { label: "Work", href: "/" },
  { label: "About", href: "#about" },
  { label: "Careers", href: "#careers" },
];

export function BottomNav() {
  const [active, setActive] = useState("Work");

  return (
    <div className="fixed bottom-6 sm:bottom-8 left-1/2 -translate-x-1/2 z-[1000]">
      <ul className="relative flex items-center gap-0 glass rounded-[48px] p-[7px] list-none">
        {/* Active pill background */}
        <div
          className="absolute top-[7px] h-[41px] bg-white rounded-[40px] transition-all duration-300 ease-out"
          style={{
            width: `${navItems.find((n) => n.label === active)?.label === "Work" ? 72 : navItems.find((n) => n.label === active)?.label === "About" ? 78 : 96}px`,
            left: `${active === "Work" ? 7 : active === "About" ? 7 + 72 : 7 + 72 + 78}px`,
          }}
        />
        {navItems.map((item) => (
          <li key={item.label} className="relative z-10">
            <button
              onClick={() => setActive(item.label)}
              className={`
                px-[17px] py-[11px] font-sans text-[16px] font-medium
                bg-transparent border-0 cursor-pointer rounded-[40px]
                transition-colors duration-200
                ${active === item.label ? "text-black" : "text-black/60 hover:text-black/80"}
              `}
            >
              {item.label}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

type GridListMode = "grid" | "list";

export type GridListToggleProps = {
  mode: GridListMode;
  onModeChange: (mode: GridListMode) => void;
};

export function GridListToggle({ mode, onModeChange }: GridListToggleProps) {
  return (
    <div className="fixed bottom-24 left-4 z-[1000] sm:bottom-8 sm:left-8">
      <div className="flex items-center glass rounded-[48px] p-[5px]">
        <button
          type="button"
          onClick={() => onModeChange("grid")}
          className={`w-[40px] h-[40px] flex items-center justify-center rounded-full border-0 cursor-pointer transition-colors duration-200 ${
            mode === "grid" ? "bg-white" : "bg-transparent"
          }`}
          aria-label="Grid view"
          aria-pressed={mode === "grid"}
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 18 18"
            fill="none"
            stroke={mode === "grid" ? "black" : "white"}
            strokeWidth="1.5"
          >
            <rect x="1" y="1" width="6" height="6" rx="1" />
            <rect x="11" y="1" width="6" height="6" rx="1" />
            <rect x="1" y="11" width="6" height="6" rx="1" />
            <rect x="11" y="11" width="6" height="6" rx="1" />
          </svg>
        </button>
        <button
          type="button"
          onClick={() => onModeChange("list")}
          className={`w-[40px] h-[40px] flex items-center justify-center rounded-full border-0 cursor-pointer transition-colors duration-200 ${
            mode === "list" ? "bg-white" : "bg-transparent"
          }`}
          aria-label="List view"
          aria-pressed={mode === "list"}
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 18 18"
            fill="none"
            stroke={mode === "list" ? "black" : "white"}
            strokeWidth="1.5"
            strokeLinecap="round"
          >
            <line x1="1" y1="4" x2="17" y2="4" />
            <line x1="1" y1="9" x2="17" y2="9" />
            <line x1="1" y1="14" x2="17" y2="14" />
          </svg>
        </button>
      </div>
    </div>
  );
}

export function FilterButton() {
  return (
    <div className="hidden sm:block fixed bottom-8 right-8 z-[1000]">
      <button className="glass rounded-[48px] px-[21px] py-[16px] font-sans text-[16px] text-white font-medium border-0 cursor-pointer hover:bg-white/60 transition-colors duration-200">
        Filter
      </button>
    </div>
  );
}
