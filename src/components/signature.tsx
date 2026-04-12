"use client";
import { useEffect, useId, useRef, useState } from "react";
import opentype from "opentype.js";

interface SignatureProps {
  text?: string;
  color?: string;
  fontSize?: number;
  duration?: number;
  delay?: number;
  className?: string;
  inView?: boolean;
  once?: boolean;
}

export function Signature({
  text = "Signature",
  color = "#000",
  fontSize = 14,
  duration = 1.5,
  delay = 0,
  className,
}: SignatureProps) {
  const [paths, setPaths] = useState<string[]>([]);
  const [pathLengths, setPathLengths] = useState<number[]>([]);
  const [animating, setAnimating] = useState(false);
  const [width, setWidth] = useState<number>(300);
  const svgRef = useRef<SVGSVGElement>(null);
  const height = 100;
  const horizontalPadding = fontSize * 0.1;
  const topMargin = Math.max(5, (height - fontSize) / 2);
  const baseline = Math.min(height - 5, topMargin + fontSize);
  const id = useId().replace(/:/g, "");

  useEffect(() => {
    async function load() {
      try {
        let font;
        const fontPaths = [
          "/LastoriaBoldRegular.otf",
          "./LastoriaBoldRegular.otf",
          `${window.location.origin}/LastoriaBoldRegular.otf`,
        ];

        for (const path of fontPaths) {
          try {
            font = await opentype.load(path);
            break;
          } catch {
            // Try next path
          }
        }

        if (!font) {
          throw new Error("Font could not be loaded from any path");
        }

        let x = horizontalPadding;
        const newPaths: string[] = [];

        for (const char of text) {
          const glyph = font.charToGlyph(char);
          const path = glyph.getPath(x, baseline, fontSize);
          newPaths.push(path.toPathData(3));
          const advanceWidth = glyph.advanceWidth ?? font.unitsPerEm;
          x += advanceWidth * (fontSize / font.unitsPerEm);
        }

        setPaths(newPaths);
        setWidth(x + horizontalPadding);
      } catch {
        setPaths([]);
        setWidth(text.length * fontSize * 0.6);
      }
    }

    load();
  }, [text, fontSize, baseline, horizontalPadding]);

  // Measure path lengths and start animation after paths render
  useEffect(() => {
    if (paths.length === 0 || !svgRef.current) return;

    requestAnimationFrame(() => {
      const svg = svgRef.current;
      if (!svg) return;
      const strokeEls = svg.querySelectorAll<SVGPathElement>("[data-stroke]");
      const lengths = Array.from(strokeEls).map((el) => el.getTotalLength());
      setPathLengths(lengths);
      setAnimating(true);
    });
  }, [paths]);

  const charDelay = 0.12;

  return (
    <svg
      ref={svgRef}
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      fill="none"
      className={className}
    >
      {/* Always-visible fill */}
      {paths.map((d, i) => (
        <path key={`fill-${id}-${i}`} d={d} fill={color} />
      ))}

      {/* Animated stroke overlay */}
      {paths.map((d, i) => {
        const len = pathLengths[i] ?? 0;
        return (
          <path
            key={`stroke-${id}-${i}`}
            data-stroke
            d={d}
            stroke={color}
            strokeWidth={2}
            fill="none"
            vectorEffect="non-scaling-stroke"
            strokeLinecap="butt"
            strokeLinejoin="round"
            style={
              animating && len > 0
                ? {
                    strokeDasharray: `${len}`,
                    strokeDashoffset: `${len}`,
                    animation: `sig-draw ${duration}s ease-in-out ${delay + i * charDelay}s forwards`,
                  }
                : { opacity: 0 }
            }
          />
        );
      })}

      <style>{`
        @keyframes sig-draw {
          to { stroke-dashoffset: 0; }
        }
      `}</style>
    </svg>
  );
}
