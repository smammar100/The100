"use client";

import { useCallback, useRef, useState } from "react";
import {
  InfiniteGridCanvas,
  type InfiniteGridCanvasHandle,
} from "@/components/InfiniteGridCanvas";
import type { BioOverlayRect } from "@/lib/infinite-grid";
import { Header } from "@/components/Header";
import { BottomNav, GridListToggle, FilterButton } from "@/components/BottomNav";
import { BioPanel } from "@/components/BioPanel";
import { ProjectListView } from "@/components/ProjectListView";

export default function Home() {
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const gridRef = useRef<InfiniteGridCanvasHandle>(null);
  const bioCaptureRef = useRef<HTMLDivElement>(null);
  const bioHitRef = useRef<HTMLDivElement>(null);

  const handleBioOverlayRect = useCallback((rect: BioOverlayRect | null) => {
    const el = bioHitRef.current;
    if (!el || !rect || rect.width < 2) return;
    el.style.left = `${rect.left}px`;
    el.style.top = `${rect.top}px`;
    el.style.width = `${rect.width}px`;
    el.style.height = `${rect.height}px`;
  }, []);

  const handleGridReady = useCallback(() => {
    const el = bioCaptureRef.current;
    if (!el || !gridRef.current) return;
    gridRef.current.setBioRasterSource(el);
    void gridRef.current.applyBioFromElement(el);
  }, []);

  const gridHidden = viewMode === "list";

  return (
    <main className="relative h-[100dvh] min-h-[100dvh] w-full max-w-[100vw] overflow-visible bg-black">
      <div
        className={
          gridHidden
            ? "pointer-events-none invisible absolute inset-0 z-0 min-h-0"
            : "absolute inset-0 z-0 min-h-0"
        }
        aria-hidden={gridHidden}
      >
        <InfiniteGridCanvas
          ref={gridRef}
          onBioOverlayRect={handleBioOverlayRect}
          onGridReady={handleGridReady}
        />
      </div>

      {/* Invisible DOM aligned to projected WebGL bio — links, selection, scroll (visual is GPU). */}
      <div
        className={
          gridHidden
            ? "pointer-events-none invisible absolute inset-0 z-10"
            : "pointer-events-none absolute inset-0 z-10"
        }
        aria-hidden={gridHidden}
      >
        <div
          ref={bioHitRef}
          className="pointer-events-auto absolute cursor-text overflow-y-auto no-scrollbar touch-pan-y rounded-sm select-text outline-none focus-within:ring-1 focus-within:ring-white/20 focus-within:ring-inset [&_a]:cursor-pointer [&_button]:cursor-pointer"
        >
          <div className="relative w-full px-4 sm:px-6 pt-6 sm:pt-8 pb-6">
            <BioPanel />
          </div>
        </div>
      </div>

      {/* Off-screen source for html-to-image → bio texture (must match hit layer layout). */}
      <div
        className={
          gridHidden
            ? "pointer-events-none invisible fixed top-0 left-[-10000px] z-0 w-[min(530px,calc(100vw-24px))]"
            : "pointer-events-none fixed top-0 left-[-10000px] z-0 w-[min(530px,calc(100vw-24px))]"
        }
        aria-hidden
      >
        <div
          ref={bioCaptureRef}
          className="rounded-sm bg-[#080808] shadow-[0_0_80px_20px_rgba(0,0,0,0.92)] max-h-[min(calc(100dvh-5vh-5.5rem),90dvh)] overflow-y-auto no-scrollbar w-full"
          style={{ maxWidth: "min(calc(100vw - 24px), 530px)" }}
        >
          <div className="relative w-full px-4 sm:px-6 pt-6 sm:pt-8 pb-6">
            <BioPanel variant="raster" />
          </div>
        </div>
      </div>

      {viewMode === "grid" && (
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
      )}

      {viewMode === "list" && <ProjectListView />}

      <Header />
      <BottomNav />
      <GridListToggle mode={viewMode} onModeChange={setViewMode} />
      <FilterButton />
    </main>
  );
}
