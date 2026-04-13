"use client";

import { useParams, useRouter, useSearchParams } from "next/navigation";
import { projects, getProjectColors } from "@/lib/projects";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useLayoutEffect, useRef, useState, useMemo, Suspense } from "react";

/* ── FitText ─────────────────────────────────────────────────────────────── */

function FitText({ children, className }: { children: string; className?: string }) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const [fontSize, setFontSize] = useState<number | null>(null);

  useLayoutEffect(() => {
    function fit() {
      const wrap = wrapRef.current;
      if (!wrap) return;
      // Ghost element outside layout to measure true intrinsic text width
      const ghost = document.createElement("span");
      if (className) ghost.className = className;
      ghost.style.cssText = "position:fixed;top:-9999px;left:-9999px;visibility:hidden;white-space:nowrap;font-size:100px";
      ghost.textContent = children;
      document.body.appendChild(ghost);
      const textWidth = ghost.offsetWidth;
      document.body.removeChild(ghost);
      if (textWidth === 0) return;
      setFontSize(Math.floor((wrap.offsetWidth / textWidth) * 100));
    }
    fit();
    const ro = new ResizeObserver(fit);
    if (wrapRef.current) ro.observe(wrapRef.current);
    return () => ro.disconnect();
  }, [children, className]);

  return (
    <div ref={wrapRef} className="w-full overflow-hidden">
      <span
        className={className}
        style={fontSize !== null ? { fontSize } : { fontSize: "clamp(48px, 13.5vw, 195px)" }}
      >
        {children}
      </span>
    </div>
  );
}

/* ── Helpers ─────────────────────────────────────────────────────────────── */

function splitTags(raw: string | undefined): string[] {
  if (!raw) return [];
  return raw
    .split(/[,/]+/)
    .map((t) => t.trim())
    .filter(Boolean);
}

function getRelatedProjects(currentSlug: string, count = 3) {
  const others = projects.filter((p) => p.slug !== currentSlug);
  // Shuffle deterministically based on slug
  const seed = currentSlug.split("").reduce((a, c) => a + c.charCodeAt(0), 0);
  const shuffled = [...others].sort(
    (a, b) =>
      ((a.slug.charCodeAt(0) + seed) % 17) -
      ((b.slug.charCodeAt(0) + seed) % 17),
  );
  return shuffled.slice(0, count);
}

/* ── Project Content ─────────────────────────────────────────────────────── */

function ProjectContent() {
  const params = useParams();
  const router = useRouter();
  const searchParams = useSearchParams();
  const slug = params.slug as string;
  const imageParam = searchParams.get("image");

  const project = projects.find((p) => p.slug === slug);
  const related = useMemo(
    () => getRelatedProjects(slug),
    [slug],
  );

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") router.push("/");
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [router]);

  // Restore scroll to top on route change
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [slug]);

  if (!project) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#ecf2ff]">
        <p className="text-[#32395b]/50 font-sans">Project not found.</p>
      </div>
    );
  }

  const { color } = getProjectColors(project);
  const tags = [
    project.category,
    ...splitTags(project.tools),
  ];
  const heroImg = project.images[0];
  const galleryImgs = project.images.slice(1);

  return (
    <div
      className="fixed inset-0 overflow-y-auto overflow-x-hidden"
      style={{ backgroundColor: "#ecf2ff" }}
    >
      {/* ── Back button ────────────────────────────────────────────────── */}
      <button
        onClick={() => router.push("/")}
        className="fixed top-6 left-6 z-50 flex items-center gap-2 text-[#32395b] hover:text-[#32395b]/70 transition-colors duration-200 cursor-pointer group"
        aria-label="Back to home"
      >
        <svg
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="transition-transform duration-200 group-hover:-translate-x-1"
        >
          <path d="M19 12H5" />
          <path d="m12 19-7-7 7-7" />
        </svg>
        <span className="font-mono text-[11px] uppercase tracking-[0.08em] hidden sm:inline">
          Back
        </span>
      </button>

      {/* ── Title Section ──────────────────────────────────────────────── */}
      <section className="px-6 pt-28 sm:pt-36 pb-8 sm:pb-12">
        <div className="max-w-[1500px] mx-auto">
          <h1
            className="font-sans font-extrabold uppercase leading-[0.88] tracking-[-0.04em] text-[#32395b]"
            style={{ fontSize: "clamp(48px, 12vw, 200px)" }}
          >
            {project.name}
          </h1>
        </div>
      </section>

      {/* ── Tags bar ───────────────────────────────────────────────────── */}
      <section className="px-6 pb-10 sm:pb-16">
        <div className="max-w-[1500px] mx-auto">
          <div className="border-t border-[#32395b]/15 pt-5">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-mono text-[11px] uppercase tracking-[0.06em] text-[#32395b]/50 mr-1">
                Category & Tools
              </span>
              {tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-full bg-[#32395b]/8 px-3 py-1 font-mono text-[10px] uppercase tracking-[0.06em] text-[#32395b]/70"
                >
                  {tag}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── Hero Image ─────────────────────────────────────────────────── */}
      {heroImg && (
        <section className="px-6 pb-6">
          <div className="max-w-[1500px] mx-auto">
            <div
              className="relative w-full overflow-hidden rounded-lg"
              style={{ backgroundColor: color }}
            >
              <Image
                src={heroImg}
                alt={`${project.name} — hero`}
                width={1500}
                height={900}
                sizes="(max-width: 768px) 100vw, 1500px"
                className="w-full h-auto object-cover"
                unoptimized={heroImg.endsWith(".gif")}
                priority
                fetchPriority="high"
              />
            </div>
          </div>
        </section>
      )}

      {/* ── About Section ──────────────────────────────────────────────── */}
      <section className="px-6 py-16 sm:py-24">
        <div className="max-w-[1500px] mx-auto grid grid-cols-1 md:grid-cols-12 gap-10 md:gap-6">
          {/* Left column — About */}
          <div className="md:col-span-5">
            <p className="font-mono text-[11px] uppercase tracking-[0.06em] text-[#32395b]/50 mb-5">
              About
            </p>
            {project.description ? (
              <p className="font-sans text-[18px] sm:text-[20px] leading-[1.4] text-[#32395b] max-w-[500px]">
                {project.description}
              </p>
            ) : project.tagline ? (
              <p className="font-sans text-[18px] sm:text-[20px] leading-[1.4] text-[#32395b] max-w-[500px]">
                {project.tagline}
              </p>
            ) : (
              <p className="font-sans text-[18px] sm:text-[20px] leading-[1.4] text-[#32395b]/40 max-w-[500px] italic">
                No description available.
              </p>
            )}
          </div>

          {/* Right column — Details */}
          <div className="md:col-span-4 md:col-start-8">
            <p className="font-mono text-[11px] uppercase tracking-[0.06em] text-[#32395b]/50 mb-5">
              Details
            </p>
            <div className="flex flex-col gap-4">
              {project.year && (
                <DetailRow label="Year" value={project.year} />
              )}
              {project.role && (
                <DetailRow label="Role" value={project.role} />
              )}
              {project.tools && (
                <DetailRow label="Tools" value={project.tools} />
              )}
              {project.client && (
                <DetailRow label="Client" value={project.client} />
              )}
            </div>
          </div>
        </div>
      </section>

      {/* ── Gallery Images ─────────────────────────────────────────────── */}
      {galleryImgs.length > 0 && (
        <section className="flex flex-col gap-6 px-6 pb-6">
          {galleryImgs.map((img, i) => {
            const imgName = img.split("/").pop()?.split(".")[0] ?? "";
            const isTarget = imageParam === imgName;
            return (
              <div
                key={imgName}
                id={imgName}
                className="max-w-[1500px] mx-auto w-full"
                style={{ scrollMarginTop: "100px" }}
              >
                <div
                  className="relative w-full overflow-hidden rounded-lg"
                  style={{ backgroundColor: color }}
                >
                  <Image
                    src={img}
                    alt={`${project.name} — ${i + 2}`}
                    width={1500}
                    height={900}
                    sizes="(max-width: 768px) 100vw, 1500px"
                    className="w-full h-auto object-cover"
                    unoptimized={img.endsWith(".gif")}
                    priority={isTarget}
                    loading={isTarget ? "eager" : "lazy"}
                    fetchPriority={isTarget ? "high" : "auto"}
                  />
                </div>
              </div>
            );
          })}
        </section>
      )}

      {/* ── Related Work ───────────────────────────────────────────────── */}
      <section className="bg-[#1a1a1a] mt-12 overflow-hidden">
        <div className="max-w-[1500px] mx-auto px-6 py-16 sm:py-24">
          <h2 className="font-sans text-[40px] sm:text-[56px] font-extrabold text-white leading-none tracking-tight mb-12">
            Related work
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {related.map((rp) => {
              const rpColors = getProjectColors(rp);
              return (
                <Link
                  key={rp.slug}
                  href={`/project/${rp.slug}`}
                  className="group block"
                >
                  <div
                    className="relative w-full aspect-[4/3] overflow-hidden rounded-lg"
                    style={{ backgroundColor: rpColors.color }}
                  >
                    {rp.images[0] && (
                      <Image
                        src={rp.images[0]}
                        alt={rp.name}
                        fill
                        sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                        className="object-cover transition-transform duration-500 group-hover:scale-105"
                        unoptimized={rp.images[0].endsWith(".gif")}
                        loading="lazy"
                      />
                    )}
                  </div>
                  <div className="flex items-center justify-between mt-4">
                    <div className="flex items-center gap-2.5">
                      <span className="w-2 h-2 rounded-full bg-white/60 shrink-0" />
                      <span className="font-mono text-[11px] uppercase tracking-[0.06em] text-white">
                        {rp.name}
                      </span>
                    </div>
                    <span className="font-mono text-[10px] uppercase tracking-[0.06em] text-white/40">
                      {rp.client ?? rp.category}
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>

        {/* ── Giant "See all work" link ─────────────────────────────────── */}
        <div className="max-w-[1500px] mx-auto px-6 pb-16 sm:pb-24">
          <Link href="/" className="group block">
            <FitText className="block whitespace-nowrap font-sans font-extrabold uppercase leading-[0.85] tracking-[-0.04em] text-white/15 transition-colors duration-500 group-hover:text-white/30">
              See all work
            </FitText>
          </Link>
        </div>
      </section>
    </div>
  );
}

/* ── Detail Row ──────────────────────────────────────────────────────────── */

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-start gap-6">
      <span className="font-mono text-[11px] uppercase tracking-[0.06em] text-[#32395b]/40 w-16 shrink-0 pt-0.5">
        {label}
      </span>
      <span className="font-sans text-[15px] text-[#32395b] leading-snug">
        {value}
      </span>
    </div>
  );
}

/* ── Page Wrapper ────────────────────────────────────────────────────────── */

export default function ProjectPage() {
  return (
    <Suspense
      fallback={
        <div
          className="min-h-screen flex items-center justify-center"
          style={{ backgroundColor: "#ecf2ff" }}
        >
          <p className="text-[#32395b]/40 font-sans">Loading...</p>
        </div>
      }
    >
      <ProjectContent />
    </Suspense>
  );
}
