"use client";

import { useEffect, useRef, useState, useCallback, memo } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { projects, type Project } from "@/lib/projects";

/* ──────────────────────────────────────────────────────────────────────────────
 * High-performance DOM infinite grid.
 *
 * Key optimisation: a single "world" div is translated via ref (no re-render)
 * on every drag frame. React only re-renders when the visible tile *range*
 * changes (tiles enter / leave the viewport), which happens far less often.
 * Cards are memo'd and positioned in absolute world-space coordinates.
 * ────────────────────────────────────────────────────────────────────────── */

const TILE_W = 340;
const TILE_H = 400;
const GAP = 24;
const COL_STRIDE = TILE_W + GAP;
const ROW_STRIDE = TILE_H + GAP;
const FRICTION = 0.94;

interface FlatImage {
  src: string;
  project: Project;
  imageIndex: number;
}

const FLAT: FlatImage[] = projects.flatMap((p) =>
  p.images.map((src, i) => ({ src, project: p, imageIndex: i }))
);

function tileHash(tx: number, ty: number): number {
  const h = tx * 7919 + ty * 7307;
  return ((h % FLAT.length) + FLAT.length) % FLAT.length;
}

/* ── Memoised Project Card ─────────────────────────────────────────────────── */
const ProjectCard = memo(function ProjectCard({
  item,
  worldX,
  worldY,
}: {
  item: FlatImage;
  worldX: number;
  worldY: number;
}) {
  const router = useRouter();
  const { project } = item;
  const tags = project.category
    .split(/[&,/]+/)
    .map((t) => t.trim().replace(/\s+/g, " "));
  const clientName = project.client ?? "";

  return (
    <div
      className="absolute group cursor-pointer"
      style={{
        transform: `translate3d(${worldX}px, ${worldY}px, 0)`,
        width: TILE_W,
        height: TILE_H,
        contain: "layout style paint",
      }}
      onClick={() => {
        const imgName = item.src.split("/").pop()?.split(".")[0] ?? "";
        router.push(`/project/${project.slug}?image=${imgName}`);
      }}
    >
      {/* Top metadata */}
      <div className="flex items-center justify-between px-0.5 mb-1.5 h-[32px]">
        <span className="font-mono text-[9px] uppercase tracking-[0.08em] text-white/40 truncate">
          {clientName}
        </span>
        <span className="font-mono text-[9px] uppercase tracking-[0.08em] text-white/40 truncate text-right">
          {project.name}
        </span>
      </div>

      {/* Image */}
      <div
        className="relative w-full overflow-hidden rounded-[4px]"
        style={{ height: TILE_H - 72 }}
      >
        <div className="absolute inset-0 bg-white/[0.03] z-10 pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
        <Image
          src={item.src}
          alt={project.name}
          fill
          sizes={`${TILE_W}px`}
          className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
          unoptimized={item.src.endsWith(".gif")}
          loading="lazy"
        />
      </div>

      {/* Bottom metadata */}
      <div className="flex items-center justify-between px-0.5 mt-1.5 h-[24px]">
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
        <span className="font-mono text-[9px] uppercase tracking-[0.08em] text-white/30 shrink-0 ml-2">
          {project.year}
        </span>
      </div>
    </div>
  );
});

/* ── Infinite Canvas ───────────────────────────────────────────────────────── */
export function InfiniteCanvas() {
  const containerRef = useRef<HTMLDivElement>(null);
  const worldRef = useRef<HTMLDivElement>(null);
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
  const lastRangeRef = useRef({ sc: 0, ec: 0, sr: 0, er: 0 });

  // Only this state triggers React re-render — updated when tile range changes
  const [tiles, setTiles] = useState<
    { key: string; tx: number; ty: number; idx: number; worldX: number; worldY: number }[]
  >([]);

  /* Move the world div (GPU-only, zero React re-render) */
  const applyTransform = useCallback(() => {
    if (!worldRef.current) return;
    const ox = offsetRef.current.x;
    const oy = offsetRef.current.y;
    worldRef.current.style.transform = `translate3d(${-ox}px, ${-oy}px, 0)`;
  }, []);

  /* Recalculate which tiles should exist — only called when range shifts */
  const syncTiles = useCallback(() => {
    const container = containerRef.current;
    if (!container) return;

    const cw = container.clientWidth;
    const ch = container.clientHeight;
    const ox = offsetRef.current.x;
    const oy = offsetRef.current.y;

    const margin = Math.max(COL_STRIDE, ROW_STRIDE);
    const sc = Math.floor((ox - cw / 2 - margin) / COL_STRIDE);
    const ec = Math.ceil((ox + cw / 2 + margin) / COL_STRIDE);
    const sr = Math.floor((oy - ch / 2 - margin) / ROW_STRIDE);
    const er = Math.ceil((oy + ch / 2 + margin) / ROW_STRIDE);

    const last = lastRangeRef.current;
    if (sc === last.sc && ec === last.ec && sr === last.sr && er === last.er) {
      return; // range hasn't changed — skip React update
    }
    lastRangeRef.current = { sc, ec, sr, er };

    // Bio cull in world coordinates
    const bioW = Math.min(cw - 24, 530);
    const bioH = Math.min(ch - 120, 620);
    const bioCull = {
      l: ox - bioW / 2 - GAP,
      t: oy - bioH / 2 - GAP,
      r: ox + bioW / 2 + GAP,
      b: oy + bioH / 2 + GAP,
    };

    const next: typeof tiles = [];
    for (let ty = sr; ty <= er; ty++) {
      for (let tx = sc; tx <= ec; tx++) {
        const worldX = tx * COL_STRIDE;
        const worldY = ty * ROW_STRIDE;

        // Cull behind bio
        if (
          worldX + TILE_W > bioCull.l &&
          worldX < bioCull.r &&
          worldY + TILE_H > bioCull.t &&
          worldY < bioCull.b
        ) {
          continue;
        }

        next.push({
          key: `${tx},${ty}`,
          tx,
          ty,
          idx: tileHash(tx, ty),
          worldX,
          worldY,
        });
      }
    }

    setTiles(next);
  }, []);

  /* ── RAF loop: apply transform + momentum, sync tiles when range changes ── */
  useEffect(() => {
    let running = true;

    const tick = () => {
      if (!running) return;

      if (!dragRef.current.active) {
        const vx = velRef.current.x;
        const vy = velRef.current.y;
        if (Math.abs(vx) > 0.05 || Math.abs(vy) > 0.05) {
          offsetRef.current.x += vx;
          offsetRef.current.y += vy;
          velRef.current.x *= FRICTION;
          velRef.current.y *= FRICTION;
          if (Math.abs(velRef.current.x) < 0.05) velRef.current.x = 0;
          if (Math.abs(velRef.current.y) < 0.05) velRef.current.y = 0;
          applyTransform();
          syncTiles();
        }
      }

      rafRef.current = requestAnimationFrame(tick);
    };

    // Initial
    applyTransform();
    syncTiles();
    rafRef.current = requestAnimationFrame(tick);

    return () => {
      running = false;
      cancelAnimationFrame(rafRef.current);
    };
  }, [applyTransform, syncTiles]);

  /* ── Pointer events ──────────────────────────────────────────────────── */
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const onDown = (e: PointerEvent) => {
      if (e.button !== 0) return;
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
      // GPU-only update — no React re-render
      applyTransform();
      syncTiles();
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
      applyTransform();
      syncTiles();
    };

    container.addEventListener("pointerdown", onDown);
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
    container.addEventListener("wheel", onWheel, { passive: false });

    const onResize = () => {
      lastRangeRef.current = { sc: 0, ec: 0, sr: 0, er: 0 }; // force recalc
      syncTiles();
    };
    window.addEventListener("resize", onResize);

    return () => {
      container.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      container.removeEventListener("wheel", onWheel);
      window.removeEventListener("resize", onResize);
    };
  }, [applyTransform, syncTiles]);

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
      applyTransform();
      syncTiles();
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
      {/* World container — translated via ref, never triggers React re-render */}
      <div
        ref={worldRef}
        className="absolute top-1/2 left-1/2"
        style={{ willChange: "transform" }}
      >
        {tiles.map(({ key, idx, worldX, worldY }) => (
          <ProjectCard
            key={key}
            item={FLAT[idx]}
            worldX={worldX}
            worldY={worldY}
          />
        ))}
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
