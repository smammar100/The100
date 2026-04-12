"use client";

import { useCallback, useLayoutEffect, useRef } from "react";
import {
  InfiniteGridCanvas,
  type InfiniteGridCanvasHandle,
  type ScrollCssOffset,
} from "@/components/InfiniteGridCanvas";
import { Header } from "@/components/Header";
import { BottomNav, GridListToggle, FilterButton } from "@/components/BottomNav";
import { BioPanel, BioPanelWrapper } from "@/components/BioPanel";
import { getBioPanelTransform } from "@/components/bioTransform";

export default function Home() {
  const gridRef = useRef<InfiniteGridCanvasHandle>(null);
  const bioMoveRef = useRef<HTMLDivElement>(null);

  const applyBioTransform = useCallback((offset: ScrollCssOffset) => {
    const el = bioMoveRef.current;
    if (el) {
      el.style.transform = getBioPanelTransform(offset);
    }
  }, []);

  const onScrollTransform = useCallback(
    (offset: ScrollCssOffset) => {
      applyBioTransform(offset);
    },
    [applyBioTransform],
  );

  useLayoutEffect(() => {
    applyBioTransform({ x: 0, y: 0 });
  }, [applyBioTransform]);

  return (
    <main className="relative h-[100dvh] min-h-[100dvh] w-full max-w-[100vw] overflow-visible bg-black">
      {/* Layer 1: WebGL grid */}
      <div className="absolute inset-0 z-0 min-h-0">
        <InfiniteGridCanvas
          ref={gridRef}
          onScrollTransform={onScrollTransform}
        />
      </div>

      {/* Layer 2: Bio — opaque stack above canvas; scroll sync with grid */}
      <BioPanelWrapper ref={bioMoveRef}>
        <BioPanel />
      </BioPanelWrapper>

      {/* Layer 3: Recenter — above bio, below Header / BottomNav */}
      <div className="pointer-events-none fixed inset-0 z-[950]">
        <div className="pointer-events-auto absolute bottom-24 right-4 sm:bottom-28 sm:right-8">
          <button
            type="button"
            onClick={() => gridRef.current?.recenter()}
            className="flex h-11 w-11 cursor-pointer items-center justify-center rounded-full glass transition-colors duration-300 hover:bg-white/70 group sm:h-12 sm:w-12"
            aria-label="Return to center"
          >
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              className="text-white transition-colors duration-300 group-hover:text-black"
            >
              <circle cx="12" cy="12" r="10" />
              <path d="m9 12 3-3 3 3" />
              <path d="M12 15V9" />
            </svg>
          </button>
        </div>
      </div>

      <Header />
      <BottomNav />
      <GridListToggle />
      <FilterButton />
    </main>
  );
}
