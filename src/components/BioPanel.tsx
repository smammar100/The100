"use client";

import { forwardRef } from "react";

import { Signature } from "@/components/signature";
import { cn } from "@/lib/utils";

/**
 * Outer `ref` receives the full 3D transform from the page (perspective + pan + rotateX).
 * Do not put separate rotateX on children — overflow ancestors flatten preserve-3d.
 */
export const BioPanelWrapper = forwardRef<
  HTMLDivElement,
  { children: React.ReactNode }
>(function BioPanelWrapper({ children }, ref) {
  const stop = (e: React.SyntheticEvent) => e.stopPropagation();

  return (
    <div className="pointer-events-none absolute inset-0 z-10 flex items-start justify-center px-3 pt-[5vh] pb-20 sm:px-4 sm:pt-[7vh] sm:pb-24">
      <div
        ref={ref}
        className="pointer-events-none w-full max-w-full flex justify-center will-change-transform [transform-origin:center_center]"
      >
        <div
          onPointerDown={stop}
          onPointerMove={stop}
          onPointerUp={stop}
          onMouseDown={stop}
          onTouchStart={stop}
          onTouchMove={stop}
          onWheel={stop}
          className="pointer-events-auto relative z-10 max-h-[min(calc(100dvh-5vh-5.5rem),90dvh)] sm:max-h-[min(calc(100dvh-7vh-6rem),92dvh)] overflow-y-auto no-scrollbar w-full flex justify-center touch-pan-y rounded-sm bg-[#080808] shadow-[0_0_80px_20px_rgba(0,0,0,0.92)] [backface-visibility:hidden]"
          style={{ maxWidth: "min(calc(100vw - 24px), 530px)" }}
        >
          <div className="relative w-full">
            <div className="relative z-10 w-full overflow-hidden px-4 sm:px-6 pt-6 sm:pt-8 pb-6">
              {children}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
});

export function BioPanel({
  variant = "default",
}: {
  variant?: "default" | "raster";
} = {}) {
  const isRaster = variant === "raster";

  return (
    <div
      className={cn(
        "flex flex-col items-start gap-5 w-full",
        isRaster
          ? "text-white/90"
          : "text-transparent selection:bg-white/35 selection:text-white [&_p]:text-transparent [&_span]:text-transparent",
      )}
    >
      <h1 className="sr-only">
        The Hundred Project. Numbered breakdown from premise to output, process
        tags, and manifesto.
      </h1>

      {/* Header: project title (matches raster + hit layer) */}
      <Signature
        text="The Hundred Project"
        color={isRaster ? "#ffffff" : "transparent"}
        fontSize={42}
        duration={2}
        delay={0.3}
        className="max-w-full"
      />

      <div className="flex flex-col gap-3 text-[14px] leading-[1.55] font-serif">
        <BioLine num="01" isRaster={isRaster}>
          The Premise: Show up day after day. This is a 100-part commitment to
          bridging static Figma concepts with production-ready code.
        </BioLine>
        <BioLine num="02" isRaster={isRaster}>
          The Process: &ldquo;Authenticity is invaluable; originality is
          non-existent.&rdquo; This grid is about taking existing design patterns,
          breaking them down, and rebuilding them with code.
        </BioLine>
        <BioLine num="03" isRaster={isRaster}>
          The Routine: Start making stuff, even when not &ldquo;ready.&rdquo;
          Whether it&apos;s a deep 2-hour shader build or a 20-minute layout
          experiment, the goal is relentless execution.
        </BioLine>
        <BioLine num="04" isRaster={isRaster}>
          The Motivation: Escaping the &ldquo;likes trap.&rdquo; This project
          isn&apos;t for the algorithm; it&apos;s a space to learn, fail, and
          purely focus on the friction between design and logic.
        </BioLine>
        <BioLine num="05" isRaster={isRaster}>
          The Output: 100 public iterations. A live, breathing canvas
          documenting the daily transition from Product Designer to technical
          Design Engineer.
        </BioLine>
      </div>

      <div className="mt-1 flex flex-col gap-4 sm:flex-row sm:gap-8">
        <div
          className={cn(
            "flex flex-col gap-0 text-[10px] font-mono uppercase leading-[1.9] tracking-[0.12em] whitespace-nowrap",
            isRaster && "text-white/30",
          )}
        >
          <span>SHOW UP DAILY</span>
          <span>EMBRACE FRICTION</span>
          <span>ITERATE IN PUBLIC</span>
          <span>SHIP TO LEARN</span>
          <span>DESIGN WITH CODE</span>
        </div>
        <p
          className={cn(
            "max-w-[280px] text-[13px] font-serif leading-[1.6] italic",
            isRaster && "text-white/40",
          )}
        >
          &ldquo;Getting started is the scariest part. I am fascinated by the
          intersection of how interfaces look and how they are mathematically
          built. This grid is a creative refresh&mdash;a hundred attempts to blur
          that line, reignite the passion for making things, and celebrate the
          process.&rdquo;
        </p>
      </div>
    </div>
  );
}

function BioLine({
  num,
  children,
  isRaster,
}: {
  num: string;
  children: React.ReactNode;
  isRaster: boolean;
}) {
  return (
    <div className="flex gap-4">
      <span
        className={cn(
          "mt-[3px] shrink-0 text-[11px] font-mono",
          isRaster && "text-white/30",
        )}
      >
        [{num}]
      </span>
      <p>{children}</p>
    </div>
  );
}
