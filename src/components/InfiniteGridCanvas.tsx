"use client";

import {
  useEffect,
  useRef,
  forwardRef,
  useImperativeHandle,
} from "react";
import { useRouter } from "next/navigation";
import { projects, toPortfolioGridCard } from "@/lib/projects";
import { InfiniteGridClass } from "@/lib/infinite-grid";
import type {
  BioOverlayRect,
  CardData,
  TileClickEventDetail,
} from "@/lib/infinite-grid";

const CARDS: CardData[] = projects.flatMap((p) =>
  p.images.map((_, i) => toPortfolioGridCard(p, i)),
);

export type InfiniteGridCanvasHandle = {
  recenter: () => void;
  setBioRasterSource: (el: HTMLElement | null) => void;
  applyBioFromElement: (el: HTMLElement) => Promise<void>;
  resyncBioTexture: () => Promise<void>;
};

export type ScrollCssOffset = { x: number; y: number };

export const InfiniteGridCanvas = forwardRef<
  InfiniteGridCanvasHandle,
  {
    onScrollTransform?: (offset: ScrollCssOffset) => void;
    onBioOverlayRect?: (rect: BioOverlayRect | null) => void;
    /** Fires once WebGL + grid (and bio plane) are ready — use to run `applyBioFromElement` when the capture node exists. */
    onGridReady?: () => void;
  }
>(function InfiniteGridCanvas(
  { onScrollTransform, onBioOverlayRect, onGridReady },
  ref,
) {
  const containerRef = useRef<HTMLDivElement>(null);
  const gridRef = useRef<InfiniteGridClass | null>(null);
  const initRef = useRef(false);
  const router = useRouter();
  const onScrollTransformRef = useRef(onScrollTransform);
  onScrollTransformRef.current = onScrollTransform;
  const onBioOverlayRectRef = useRef(onBioOverlayRect);
  onBioOverlayRectRef.current = onBioOverlayRect;
  const onGridReadyRef = useRef(onGridReady);
  onGridReadyRef.current = onGridReady;

  useImperativeHandle(
    ref,
    () => ({
      recenter: () => {
        gridRef.current?.recenter();
      },
      setBioRasterSource: (el: HTMLElement | null) => {
        gridRef.current?.setBioRasterSource(el);
      },
      applyBioFromElement: (el: HTMLElement) =>
        gridRef.current?.applyBioFromElement(el) ?? Promise.resolve(),
      resyncBioTexture: () =>
        gridRef.current?.resyncBioTexture() ?? Promise.resolve(),
    }),
    [],
  );

  useEffect(() => {
    const container = containerRef.current;
    if (!container || initRef.current) return;
    initRef.current = true;

    const onTileClicked = (e: Event) => {
      const { cardData } = (e as CustomEvent<TileClickEventDetail>).detail;
      const src = cardData.imageSrc ?? cardData.image ?? "";
      const slug = cardData.slug;
      if (!slug) return;
      const imgName = src.split("/").pop()?.split(".")[0] ?? "";
      router.push(`/project/${slug}?image=${imgName}`);
    };

    container.addEventListener("tileClicked", onTileClicked);

    const grid = new InfiniteGridClass(container, CARDS, {
      enablePostProcessing: true,
      gridCols: 3,
      gridRows: 3,
      gridGap: 0,
      tileSize: 3,
      baseCameraZ: 10,
      postProcessParams: {
        distortionIntensity: 0,
        vignetteOffset: 0.3,
        vignetteDarkness: 1.25,
      },
    });

    gridRef.current = grid;
    grid.onScrollTransform = (offset) => {
      onScrollTransformRef.current?.(offset);
    };
    grid.onBioOverlayRect = (rect) => {
      onBioOverlayRectRef.current?.(rect);
    };

    grid
      .init()
      .then(() => {
        const canvas = container.querySelector("canvas");
        if (canvas instanceof HTMLCanvasElement) {
          canvas.style.position = "absolute";
          canvas.style.inset = "0";
          canvas.style.zIndex = "0";
        }
        onGridReadyRef.current?.();
      })
      .catch((err: unknown) =>
        console.error("[InfiniteGridCanvas] init error:", err),
      );

    return () => {
      container.removeEventListener("tileClicked", onTileClicked);
      grid.onScrollTransform = null;
      grid.onBioOverlayRect = null;
      grid.dispose();
      gridRef.current = null;
      initRef.current = false;
    };
  }, [router]);

  useEffect(() => {
    let t: ReturnType<typeof setTimeout> | undefined;
    const onResize = () => {
      if (t) clearTimeout(t);
      t = setTimeout(() => {
        void gridRef.current?.resyncBioTexture();
      }, 280);
    };
    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("resize", onResize);
      if (t) clearTimeout(t);
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className="absolute inset-0 h-full min-h-0 w-full overflow-hidden cursor-grab active:cursor-grabbing select-none"
      style={{ touchAction: "none", background: "#080808" }}
      role="img"
      aria-label="Interactive project gallery grid"
    >
      <nav className="sr-only" aria-label="Project gallery">
        {CARDS.map((card, i) => (
          <a
            key={`${card.slug ?? card.title}-${i}`}
            href={`/project/${card.slug ?? ""}`}
            tabIndex={0}
          >
            {card.title} — {card.tags[0] ?? ""} ({card.date})
          </a>
        ))}
      </nav>
    </div>
  );
});
