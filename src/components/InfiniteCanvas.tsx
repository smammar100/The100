"use client";

import { useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { projects, type Project } from "@/lib/projects";
import { BioPanel } from "./BioPanel";

/* ──────────────────────────────────────────────────────────────────────────────
 * WebGL concave-bulge gallery
 * Adapted from the reference InfinitePortraitGallery (codepen "&Toc"):
 * a 32x32 subdivided quad per tile, vertex shader applies a radial lens
 * distortion (sphere-projected delta scaling) to push edges back, creating
 * the concave/fish-eye look that matches Phantom Labs' canvas.
 * ────────────────────────────────────────────────────────────────────────── */

const TILE_SIZE = 280;          // CSS px per tile
const GAP = 28;                 // CSS px gap between tiles
const STRIDE = TILE_SIZE + GAP;
const BULGE_STRENGTH = 0.42;    // matches reference "feel"
const BULGE_RADIUS = 1.55;
const FRICTION = 0.94;

interface FlatImage {
  src: string;
  project: Project;
  imageIndex: number;
}

const FLAT: FlatImage[] = projects.flatMap((p) =>
  p.images.map((src, i) => ({ src, project: p, imageIndex: i }))
);

export function InfiniteCanvas() {
  const router = useRouter();
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const bioOverlayRef = useRef<HTMLDivElement>(null);

  // Pan state in CSS-pixel world coordinates (offset = world coord at viewport center)
  const offsetRef = useRef({ x: 0, y: 0 });
  const velRef = useRef({ x: 0, y: 0 });
  const dragRef = useRef({
    active: false,
    lastX: 0,
    lastY: 0,
    moved: false,
    pointerId: 0,
  });

  useEffect(() => {
    const container = containerRef.current;
    const canvas = canvasRef.current;
    if (!container || !canvas) return;

    const gl = canvas.getContext("webgl", {
      alpha: true,
      premultipliedAlpha: false,
      antialias: true,
    });
    if (!gl) {
      console.warn("WebGL unsupported");
      return;
    }

    /* ── Resize ─────────────────────────────────────────────────────── */
    const dpr = () => Math.min(window.devicePixelRatio || 1, 2);
    const resize = () => {
      const w = container.clientWidth;
      const h = container.clientHeight;
      const r = dpr();
      canvas.width = Math.floor(w * r);
      canvas.height = Math.floor(h * r);
      canvas.style.width = w + "px";
      canvas.style.height = h + "px";
      gl.viewport(0, 0, canvas.width, canvas.height);
    };
    resize();
    window.addEventListener("resize", resize);

    /* ── Shaders ────────────────────────────────────────────────────── */
    const VS = `
      attribute vec2 aPosition;
      attribute vec2 aTexCoord;
      varying vec2 vTexCoord;

      uniform vec2 uResolution;
      uniform vec2 uOffset;
      uniform vec2 uImagePosition;
      uniform float uTileSize;
      uniform float uBulgeStrength;
      uniform float uBulgeRadius;

      vec2 applyBulge(vec2 pos) {
        vec2 normalized = pos / uResolution;
        vec2 center = vec2(0.5, 0.5);
        vec2 delta = normalized - center;

        float aspect = uResolution.x / uResolution.y;
        delta.x *= aspect;

        float dist = length(delta);
        if (dist < uBulgeRadius) {
          float t = dist / uBulgeRadius;
          float z = sqrt(0.5 - t * t);
          delta *= 0.35 + uBulgeStrength / z;
          delta.x /= aspect;
          normalized = center + delta;
          pos = normalized * uResolution;
        }
        return pos;
      }

      void main() {
        vec2 pos = aPosition * vec2(uTileSize);
        pos += uImagePosition;
        pos -= uOffset;
        pos += uResolution * 0.5;

        pos = applyBulge(pos);

        vec2 clip = (pos / uResolution) * 2.0 - 1.0;
        clip.y = -clip.y;
        gl_Position = vec4(clip, 0.0, 1.0);
        vTexCoord = aTexCoord;
      }
    `;

    const FS = `
      precision mediump float;
      varying vec2 vTexCoord;
      uniform sampler2D uSampler;
      uniform float uOpacity;
      void main() {
        vec4 color = texture2D(uSampler, vTexCoord);
        if (color.a < 0.01) discard;
        gl_FragColor = vec4(color.rgb, color.a * uOpacity);
      }
    `;

    const compile = (type: number, src: string) => {
      const sh = gl.createShader(type)!;
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
        console.error("shader error:", gl.getShaderInfoLog(sh));
      }
      return sh;
    };

    const program = gl.createProgram()!;
    gl.attachShader(program, compile(gl.VERTEX_SHADER, VS));
    gl.attachShader(program, compile(gl.FRAGMENT_SHADER, FS));
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      console.error("program link error:", gl.getProgramInfoLog(program));
      return;
    }

    /* ── Subdivided quad geometry (32x32) ──────────────────────────── */
    const SUB = 32;
    const positions: number[] = [];
    const texCoords: number[] = [];
    const indices: number[] = [];
    for (let y = 0; y <= SUB; y++) {
      for (let x = 0; x <= SUB; x++) {
        positions.push(x / SUB, y / SUB);
        texCoords.push(x / SUB, y / SUB);
      }
    }
    for (let y = 0; y < SUB; y++) {
      for (let x = 0; x < SUB; x++) {
        const i = y * (SUB + 1) + x;
        indices.push(i, i + 1, i + SUB + 1);
        indices.push(i + 1, i + SUB + 2, i + SUB + 1);
      }
    }
    const indexCount = indices.length;

    const posBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, posBuf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(positions), gl.STATIC_DRAW);

    const texBuf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, texBuf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(texCoords), gl.STATIC_DRAW);

    const idxBuf = gl.createBuffer();
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, idxBuf);
    gl.bufferData(
      gl.ELEMENT_ARRAY_BUFFER,
      new Uint16Array(indices),
      gl.STATIC_DRAW
    );

    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);

    /* ── Texture loading (each project image → 1 texture) ─────────── */
    const textures: WebGLTexture[] = [];
    FLAT.forEach((item, i) => {
      const tex = gl.createTexture()!;
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texImage2D(
        gl.TEXTURE_2D,
        0,
        gl.RGBA,
        1,
        1,
        0,
        gl.RGBA,
        gl.UNSIGNED_BYTE,
        new Uint8Array([12, 12, 12, 255])
      );
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      textures[i] = tex;

      const img = new Image();
      img.decoding = "async";
      img.onload = () => {
        gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
        gl.texImage2D(
          gl.TEXTURE_2D,
          0,
          gl.RGBA,
          gl.RGBA,
          gl.UNSIGNED_BYTE,
          img
        );
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
      };
      img.src = item.src;
    });

    /* ── Uniform / attribute locations ─────────────────────────────── */
    const locPos = gl.getAttribLocation(program, "aPosition");
    const locTex = gl.getAttribLocation(program, "aTexCoord");
    const uRes = gl.getUniformLocation(program, "uResolution");
    const uOff = gl.getUniformLocation(program, "uOffset");
    const uImgPos = gl.getUniformLocation(program, "uImagePosition");
    const uTileSize = gl.getUniformLocation(program, "uTileSize");
    const uBulgeS = gl.getUniformLocation(program, "uBulgeStrength");
    const uBulgeR = gl.getUniformLocation(program, "uBulgeRadius");
    const uSampler = gl.getUniformLocation(program, "uSampler");
    const uOpacity = gl.getUniformLocation(program, "uOpacity");

    /* ── Render loop ───────────────────────────────────────────────── */
    const startTime = performance.now();
    const INTRO_MS = 800;
    let raf = 0;

    const tileHash = (tx: number, ty: number) => {
      const h = tx * 7919 + ty * 7307;
      return ((h % FLAT.length) + FLAT.length) % FLAT.length;
    };

    const render = () => {
      // Momentum (when not actively dragging)
      if (!dragRef.current.active) {
        offsetRef.current.x += velRef.current.x;
        offsetRef.current.y += velRef.current.y;
        velRef.current.x *= FRICTION;
        velRef.current.y *= FRICTION;
        if (Math.abs(velRef.current.x) < 0.02) velRef.current.x = 0;
        if (Math.abs(velRef.current.y) < 0.02) velRef.current.y = 0;
      }

      const r = canvas.width / container.clientWidth; // effective dpr
      const cw = container.clientWidth;
      const ch = container.clientHeight;

      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.useProgram(program);

      gl.bindBuffer(gl.ARRAY_BUFFER, posBuf);
      gl.enableVertexAttribArray(locPos);
      gl.vertexAttribPointer(locPos, 2, gl.FLOAT, false, 0, 0);

      gl.bindBuffer(gl.ARRAY_BUFFER, texBuf);
      gl.enableVertexAttribArray(locTex);
      gl.vertexAttribPointer(locTex, 2, gl.FLOAT, false, 0, 0);

      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, idxBuf);

      gl.uniform2f(uRes, canvas.width, canvas.height);
      gl.uniform1f(uTileSize, TILE_SIZE * r);
      gl.uniform1f(uBulgeS, BULGE_STRENGTH);
      gl.uniform1f(uBulgeR, BULGE_RADIUS);
      gl.uniform2f(uOff, offsetRef.current.x * r, offsetRef.current.y * r);

      const elapsed = performance.now() - startTime;
      const introT = Math.min(1, elapsed / INTRO_MS);
      const opacity = introT * introT * (3 - 2 * introT); // smoothstep
      gl.uniform1f(uOpacity, opacity);

      // Visible tile range in world (CSS px) coords
      const margin = STRIDE;
      const left = offsetRef.current.x - cw / 2 - margin;
      const right = offsetRef.current.x + cw / 2 + margin;
      const top = offsetRef.current.y - ch / 2 - margin;
      const bottom = offsetRef.current.y + ch / 2 + margin;
      const startX = Math.floor(left / STRIDE);
      const endX = Math.ceil(right / STRIDE);
      const startY = Math.floor(top / STRIDE);
      const endY = Math.ceil(bottom / STRIDE);

      // Bio cull rect — in container-local screen coords (CSS px).
      // Tiles fully contained within this rect (after unwarped projection) are skipped.
      let bioCull: { l: number; t: number; r: number; b: number } | null = null;
      const bioEl = bioOverlayRef.current;
      if (bioEl) {
        const cRect = container.getBoundingClientRect();
        const bRect = bioEl.getBoundingClientRect();
        bioCull = {
          l: bRect.left - cRect.left,
          t: bRect.top - cRect.top,
          r: bRect.right - cRect.left,
          b: bRect.bottom - cRect.top,
        };
      }

      for (let ty = startY; ty <= endY; ty++) {
        for (let tx = startX; tx <= endX; tx++) {
          // Unwarped tile screen rect (CSS px, container-local)
          const tileWorldX = tx * STRIDE;
          const tileWorldY = ty * STRIDE;
          const tileScreenL = tileWorldX - offsetRef.current.x + cw / 2;
          const tileScreenT = tileWorldY - offsetRef.current.y + ch / 2;
          const tileScreenR = tileScreenL + TILE_SIZE;
          const tileScreenB = tileScreenT + TILE_SIZE;

          if (
            bioCull &&
            tileScreenR > bioCull.l &&
            tileScreenL < bioCull.r &&
            tileScreenB > bioCull.t &&
            tileScreenT < bioCull.b
          ) {
            continue;
          }

          const idx = tileHash(tx, ty);
          gl.uniform2f(uImgPos, tileWorldX * r, tileWorldY * r);
          gl.activeTexture(gl.TEXTURE0);
          gl.bindTexture(gl.TEXTURE_2D, textures[idx]);
          gl.uniform1i(uSampler, 0);
          gl.drawElements(gl.TRIANGLES, indexCount, gl.UNSIGNED_SHORT, 0);
        }
      }

      raf = requestAnimationFrame(render);
    };
    raf = requestAnimationFrame(render);

    /* ── Drag, wheel, click ────────────────────────────────────────── */
    const onDown = (e: PointerEvent) => {
      if (e.button !== 0) return;
      dragRef.current.active = true;
      dragRef.current.lastX = e.clientX;
      dragRef.current.lastY = e.clientY;
      dragRef.current.moved = false;
      dragRef.current.pointerId = e.pointerId;
      velRef.current = { x: 0, y: 0 };
      try {
        canvas.setPointerCapture(e.pointerId);
      } catch {}
    };

    const onMove = (e: PointerEvent) => {
      if (!dragRef.current.active) return;
      const dx = e.clientX - dragRef.current.lastX;
      const dy = e.clientY - dragRef.current.lastY;
      if (Math.abs(dx) > 3 || Math.abs(dy) > 3) dragRef.current.moved = true;
      offsetRef.current.x -= dx;
      offsetRef.current.y -= dy;
      // Smoothed velocity used for inertia after release
      velRef.current.x = -dx * 0.35 + velRef.current.x * 0.65;
      velRef.current.y = -dy * 0.35 + velRef.current.y * 0.65;
      dragRef.current.lastX = e.clientX;
      dragRef.current.lastY = e.clientY;
    };

    const onUp = (e: PointerEvent) => {
      if (!dragRef.current.active) return;
      dragRef.current.active = false;
      try {
        canvas.releasePointerCapture(e.pointerId);
      } catch {}

      // Click → resolve which tile was clicked, navigate to that project
      if (!dragRef.current.moved) {
        const rect = canvas.getBoundingClientRect();
        const cx = e.clientX - rect.left - rect.width / 2;
        const cy = e.clientY - rect.top - rect.height / 2;
        const wx = offsetRef.current.x + cx;
        const wy = offsetRef.current.y + cy;
        const tx = Math.floor(wx / STRIDE);
        const ty = Math.floor(wy / STRIDE);
        const idx = tileHash(tx, ty);
        const item = FLAT[idx];
        const imgName = item.src.split("/").pop()?.split(".")[0] ?? "";
        router.push(`/project/${item.project.slug}?image=${imgName}`);
      }
    };

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      offsetRef.current.x += e.deltaX;
      offsetRef.current.y += e.deltaY;
    };

    canvas.addEventListener("pointerdown", onDown);
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
    canvas.addEventListener("wheel", onWheel, { passive: false });

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      canvas.removeEventListener("pointerdown", onDown);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      canvas.removeEventListener("wheel", onWheel);
      textures.forEach((t) => gl.deleteTexture(t));
      gl.deleteBuffer(posBuf);
      gl.deleteBuffer(texBuf);
      gl.deleteBuffer(idxBuf);
      gl.deleteProgram(program);
    };
  }, [router]);

  /* ── Recenter to world origin ─────────────────────────────────────── */
  const recenter = () => {
    // Animate back to (0,0)
    const start = { ...offsetRef.current };
    const startTime = performance.now();
    const dur = 600;
    const tick = () => {
      const t = Math.min(1, (performance.now() - startTime) / dur);
      const e = 1 - Math.pow(1 - t, 3);
      offsetRef.current = { x: start.x * (1 - e), y: start.y * (1 - e) };
      if (t < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };

  return (
    <div
      ref={containerRef}
      className="relative w-full h-screen overflow-hidden cursor-grab active:cursor-grabbing select-none"
    >
      <canvas
        ref={canvasRef}
        className="absolute inset-0 block"
        style={{ touchAction: "none" }}
      />

      {/* Bio panel — fixed overlay at viewport center, never moves with canvas */}
      <div
        ref={bioOverlayRef}
        onPointerDown={(e) => e.stopPropagation()}
        onPointerMove={(e) => e.stopPropagation()}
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
