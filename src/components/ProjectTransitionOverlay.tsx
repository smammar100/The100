"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import Image from "next/image";
import {
  getTransition,
  setTransition,
  subscribeTransition,
} from "@/lib/transition-store";

/**
 * Full-screen fixed overlay that drives the home → project transition.
 *
 * Lifecycle:
 *  1. Home grid calls `setTransition({ phase: "expand", fromRect, ... })`
 *     and waits ~600ms before router.push.
 *  2. While expanding: the clicked card image grows from its grid rect to fill
 *     the viewport, with the brand color washing in from underneath.
 *  3. Project page mounts and calls `setTransition({ ..., phase: "settle" })`,
 *     which fades the overlay's image away to reveal the rendered project hero.
 *  4. After the fade completes, the store is cleared.
 */
export function ProjectTransitionOverlay() {
  const transition = useSyncExternalStore(
    subscribeTransition,
    getTransition,
    () => null
  );
  const [vw, setVw] = useState(0);
  const [vh, setVh] = useState(0);

  useEffect(() => {
    const update = () => {
      setVw(window.innerWidth);
      setVh(window.innerHeight);
    };
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  // Auto-clear after settle phase finishes
  useEffect(() => {
    if (transition?.phase === "settle") {
      const t = setTimeout(() => setTransition(null), 700);
      return () => clearTimeout(t);
    }
  }, [transition?.phase]);

  if (!transition || vw === 0) return null;

  const expanding = transition.phase === "expand";
  const settling = transition.phase === "settle";

  // Target rect for the image during expand: full viewport
  // Initial rect: the clicked card's bounding rect in viewport coords
  const start = transition.fromRect;
  const target = { x: 0, y: 0, w: vw, h: vh };

  const imageRect = expanding ? target : settling ? target : start;
  // During expand we transition from start → target with CSS transition.
  // We use absolute positioning + transition on top/left/width/height.

  return (
    <div
      aria-hidden
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 9999,
        pointerEvents: "none",
        // The brand color background fades in during expand and out during settle
        backgroundColor: transition.color,
        opacity: settling ? 0 : 1,
        transition: settling
          ? "opacity 600ms ease-in-out"
          : "opacity 350ms ease-out",
      }}
    >
      {/* The expanding card image */}
      <div
        style={{
          position: "absolute",
          left: expanding || settling ? 0 : start.x,
          top: expanding || settling ? 0 : start.y,
          width: expanding || settling ? vw : start.w,
          height: expanding || settling ? vh : start.h,
          transition:
            "left 700ms cubic-bezier(0.7, 0, 0.2, 1), top 700ms cubic-bezier(0.7, 0, 0.2, 1), width 700ms cubic-bezier(0.7, 0, 0.2, 1), height 700ms cubic-bezier(0.7, 0, 0.2, 1), opacity 600ms ease-out",
          opacity: settling ? 0 : 1,
          overflow: "hidden",
          willChange: "left, top, width, height, opacity",
        }}
      >
        <Image
          src={transition.src}
          alt=""
          fill
          sizes="100vw"
          priority
          unoptimized={transition.src.endsWith(".gif")}
          style={{ objectFit: "cover" }}
        />
      </div>
    </div>
  );
}
