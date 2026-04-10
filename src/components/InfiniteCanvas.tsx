"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { projects, type Project } from "@/lib/projects";
import { BioPanel } from "./BioPanel";

/* ──────────────────────────────────────────────────────────────────────────────
 * DOM-based infinite draggable grid with Phantom-style project cards.
 * Each card shows: client (top-left), project name (top-right), image,
 * category tags (bottom-left), year (bottom-right).
 * On hover: image scales up slightly, tags get accent-colored backgrounds.
 * ────────────────────────────────────────────────────────────────────────── */

const TILE_W = 340;
const TILE_H = 400;
const GAP = 24;
const COL_STRIDE = TILE_W + GAP;
const ROW_STRIDE = TILE_H + GAP;
const FRICTION = 0.94;
const COLS = 4; // visible columns in the repeating grid

interface FlatImage {
  src: string;
  project: Project;
  imageIndex: number;
}

const FLAT: FlatImage[] = projects.flatMap((p) =>
  p.images.map((src, i) => ({ src, project: p, imageIndex: i }))
);

// Hash function to assign images to grid positions deterministically
function tileHash(tx: number, ty: number): number {
  const h = tx * 7919 + ty * 7307;
  return ((h % FLAT.length) + FLAT.length) % FLAT.length;
}

/* ── Project Card ──────────────────────────────────────────────────────────── */
function ProjectCard({
  item,
  style,
}: {
  item: FlatImage;
  style: React.CSSProperties;
}) {
  const router = useRouter();
  const { project } = item;
  const tags = project.category.split(/[&,/]+/).map((t) => t.trim().replace(/\s+/g, " "));
  const clientName = project.client ?? "";

  return (
    <div
      className="absolute group cursor-pointer"
      style={{ ...style, width: TILE_W, height: TILE_H }}
      onClick={() => {
        const imgName = item.src.split("/").pop()?.split(".")[0] ?? "";
        router.push(`/project/${project.slug}?image=${imgName}`);
      }}
    >
      {/* Top metadata row */}
      <div className="flex items-center justify-between px-0.5 mb-1.5 h-[32px]">
        {/* Left: client + icon */}
        <div className="flex items-center gap-1.5 min-w-0">
          {clientName && (
            <span className="font-mono text-[9px] uppercase tracking-[0.08em] text-white/40 truncate">
              {clientName}
            </span>
          )}
        </div>
        {/* Right: project name */}
        <span className="font-mono text-[9px] uppercase tracking-[0.08em] text-white/40 truncate text-right">
          {project.name}
        </span>
      </div>

      {/* Image */}
      <div className="relative w-full overflow-hidden rounded-[4px]" style={{ height: TILE_H - 72 }}>
        <div className="absolute inset-0 bg-white/[0.03] z-10 pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
        <Image
          src={item.src}
          alt={project.name}
          fill
          sizes={`${TILE_W}px`}
          className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
          unoptimized
        />
      </div>

      {/* Bottom metadata row */}
      <div className="flex items-center justify-between px-0.5 mt-1.5 h-[24px]">
        {/* Left: category tags */}
        <div className="flex items-center gap-1 overflow-hidden">
          {tags.map((tag) => (
            <span
              key={tag}
              className="tag-pill transition-all duration-300 group-hover:bg-white/20 group-hover:text-white/80"
            >
              {tag}
            </span>
          ))}
        </div>
        {/* Right: year */}
        <span className="font-mono text-[9px] uppercase tracking-[0.08em] text-white/30 shrink-0 ml-2">
          {project.year}
        </span>
      </div>
    </div>
  );
}

/* ── Infinite Canvas ───────────────────────────────────────────────────────── */
export function InfiniteCanvas() {
  const containerRef = useRef<HTMLDivElement>(null);
  const bioRef = useRef<HTMLDivElement>(null);
  const offsetRef = useRef({ x: 0, y: 0 });
  const velRef = useRef({ x: 0, y: 0 });
  const dragRef = useRef({
    active: false,
    lastX: 0,
    lastY: 0,
    moved: false,
    pointerId: 0,
  });
  const rafRef = useRef(0);

  // Visible tiles state — re-rendered on drag/momentum
  const [visibleTiles, setVisibleTiles] = useState<
    { tx: number; ty: number; idx: number; x: number; y: number }[]
  >([]);

  const updateTiles = useCallback(() => {
    const container = containerRef.current;
    if (!container) return;

    const cw = container.clientWidth;
    const ch = container.clientHeight;
    const ox = offsetRef.current.x;
    const oy = offsetRef.current.y;

    // Determine visible tile range
    const margin = Math.max(COL_STRIDE, ROW_STRIDE);
    const left = ox - cw / 2 - margin;
    const right = ox + cw / 2 + margin;
    const top = oy - ch / 2 - margin;
    const bottom = oy + ch / 2 + margin;

    const startCol = Math.floor(left / COL_STRIDE);
    const endCol = Math.ceil(right / COL_STRIDE);
    const startRow = Math.floor(top / ROW_STRIDE);
    const endRow = Math.ceil(bottom / ROW_STRIDE);

    // Bio cull rect (center of screen)
    const bioW = Math.min(cw - 24, 530);
    const bioH = Math.min(ch - 120, 620);
    const bioCull = {
      l: cw / 2 - bioW / 2 - GAP,
      t: ch / 2 - bioH / 2 - GAP,
      r: cw / 2 + bioW / 2 + GAP,
      b: ch / 2 + bioH / 2 + GAP,
    };

    const tiles: typeof visibleTiles = [];
    for (let ty = startRow; ty <= endRow; ty++) {
      for (let tx = startCol; tx <= endCol; tx++) {
        // Screen position
        const screenX = tx * COL_STRIDE - ox + cw / 2;
        const screenY = ty * ROW_STRIDE - oy + ch / 2;

        // Cull tiles behind bio
        if (
          screenX + TILE_W > bioCull.l &&
          screenX < bioCull.r &&
          screenY + TILE_H > bioCull.t &&
          screenY < bioCull.b
        ) {
          continue;
        }

        tiles.push({
          tx,
          ty,
          idx: tileHash(tx, ty),
          x: screenX,
          y: screenY,
        });
      }
    }

    setVisibleTiles(tiles);
  }, []);

  /* ── Animation loop for momentum ─────────────────────────────────────── */
  useEffect(() => {
    let running = true;

    const tick = () => {
      if (!running) return;

      if (!dragRef.current.active) {
        const vx = velRef.current.x;
        const vy = velRef.current.y;

        if (Math.abs(vx) > 0.02 || Math.abs(vy) > 0.02) {
          offsetRef.current.x += vx;
          offsetRef.current.y += vy;
          velRef.current.x *= FRICTION;
          velRef.current.y *= FRICTION;
          if (Math.abs(velRef.current.x) < 0.02) velRef.current.x = 0;
          if (Math.abs(velRef.current.y) < 0.02) velRef.current.y = 0;
          updateTiles();
        }
      }

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    updateTiles(); // initial render

    return () => {
      running = false;
      cancelAnimationFrame(rafRef.current);
    };
  }, [updateTiles]);

  /* ── Pointer events ──────────────────────────────────────────────────── */
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const onDown = (e: PointerEvent) => {
      if (e.button !== 0) return;
      // Don't start drag if pointer is over the bio panel
      if (bioRef.current && bioRef.current.contains(e.target as Node)) return;
      dragRef.current.active = true;
      dragRef.current.lastX = e.clientX;
      dragRef.current.lastY = e.clientY;
      dragRef.current.moved = false;
      dragRef.current.pointerId = e.pointerId;
      velRef.current = { x: 0, y: 0 };
      try {
        container.setPointerCapture(e.pointerId);
      } catch {}
    };

    const onMove = (e: PointerEvent) => {
      if (!dragRef.current.active) return;
      const dx = e.clientX - dragRef.current.lastX;
      const dy = e.clientY - dragRef.current.lastY;
      if (Math.abs(dx) > 3 || Math.abs(dy) > 3) dragRef.current.moved = true;
      offsetRef.current.x -= dx;
      offsetRef.current.y -= dy;
      velRef.current.x = -dx * 0.35 + velRef.current.x * 0.65;
      velRef.current.y = -dy * 0.35 + velRef.current.y * 0.65;
      dragRef.current.lastX = e.clientX;
      dragRef.current.lastY = e.clientY;
      updateTiles();
    };

    const onUp = (e: PointerEvent) => {
      if (!dragRef.current.active) return;
      dragRef.current.active = false;
      try {
        container.releasePointerCapture(e.pointerId);
      } catch {}
    };

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      offsetRef.current.x += e.deltaX;
      offsetRef.current.y += e.deltaY;
      updateTiles();
    };

    container.addEventListener("pointerdown", onDown);
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
    container.addEventListener("wheel", onWheel, { passive: false });

    const onResize = () => updateTiles();
    window.addEventListener("resize", onResize);

    return () => {
      container.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      container.removeEventListener("wheel", onWheel);
      window.removeEventListener("resize", onResize);
    };
  }, [updateTiles]);

  /* ── Recenter ────────────────────────────────────────────────────────── */
  const recenter = () => {
    const start = { ...offsetRef.current };
    const startTime = performance.now();
    const dur = 600;
    const tick = () => {
      const t = Math.min(1, (performance.now() - startTime) / dur);
      const ease = 1 - Math.pow(1 - t, 3);
      offsetRef.current = {
        x: start.x * (1 - ease),
        y: start.y * (1 - ease),
      };
      updateTiles();
      if (t < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };

  return (
    <div
      ref={containerRef}
      className="relative w-full h-screen overflow-hidden cursor-grab active:cursor-grabbing select-none"
      style={{ touchAction: "none" }}
    >
      {/* Project card tiles */}
      {visibleTiles.map(({ tx, ty, idx, x, y }) => (
        <ProjectCard
          key={`${tx},${ty}`}
          item={FLAT[idx]}
          style={{
            transform: `translate3d(${x}px, ${y}px, 0)`,
            willChange: "transform",
          }}
        />
      ))}

      {/* Bio panel — fixed overlay at viewport center */}
      <div
        ref={bioRef}
        className="fixed left-1/2 top-[88px] sm:top-1/2 -translate-x-1/2 sm:-translate-y-1/2 z-30 pointer-events-auto max-h-[calc(100vh-180px)] sm:max-h-[calc(100vh-120px)] overflow-y-auto no-scrollbar"
        style={{ width: "min(calc(100vw - 24px), 530px)" }}
      >
        <div className="relative">
          <div
            className="absolute inset-0 bg-[#080808] rounded-sm"
            style={{ boxShadow: "0 0 80px 20px rgba(0,0,0,0.9)" }}
          />
          <div className="relative z-10 w-full overflow-hidden px-4 sm:px-6 pt-6 sm:pt-8 pb-6">
            <BioPanel />
          </div>
        </div>
      </div>

      {/* Return to center */}
      <button
        onClick={recenter}
        className="absolute bottom-24 right-4 sm:bottom-28 sm:right-8 w-11 h-11 sm:w-12 sm:h-12 flex items-center justify-center glass rounded-full hover:bg-white/70 group transition-colors duration-300 z-[999] cursor-pointer"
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
          className="text-white group-hover:text-black transition-colors duration-300"
        >
          <circle cx="12" cy="12" r="10" />
          <path d="m9 12 3-3 3 3" />
          <path d="M12 15V9" />
        </svg>
      </button>
    </div>
  );
}
