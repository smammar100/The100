"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";

import { FlowingProjectRow } from "@/components/FlowingProjectRow";
import type { Project } from "@/lib/projects";
import { projects } from "@/lib/projects";
import { cn } from "@/lib/utils";

function groupByYear(items: Project[]): { year: string; projects: Project[] }[] {
  const map = new Map<string, Project[]>();
  for (const p of items) {
    const y = p.year ?? "—";
    if (!map.has(y)) map.set(y, []);
    map.get(y)!.push(p);
  }
  return [...map.entries()]
    .sort((a, b) => {
      const na = Number.parseInt(a[0], 10);
      const nb = Number.parseInt(b[0], 10);
      if (!Number.isNaN(na) && !Number.isNaN(nb)) return nb - na;
      return b[0].localeCompare(a[0]);
    })
    .map(([year, list]) => ({
      year,
      projects: list.sort((x, y) => x.name.localeCompare(y.name)),
    }));
}

function tagsForProject(p: Project): string[] {
  const raw = [p.category, ...(p.tools?.split(/,\s*/).filter(Boolean) ?? [])]
    .map((s) => s.trim().toUpperCase())
    .filter(Boolean);
  const seen = new Set<string>();
  const unique: string[] = [];
  for (const tag of raw) {
    if (seen.has(tag)) continue;
    seen.add(tag);
    unique.push(tag);
    if (unique.length >= 6) break;
  }
  return unique;
}

function clientLabel(p: Project): string {
  if (p.client?.trim()) return p.client;
  return "Personal";
}

export function ProjectListView() {
  const sections = useMemo(() => groupByYear(projects), []);
  const total = projects.length;
  const [activeSlug, setActiveSlug] = useState<string | null>(null);
  const leaveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const clearLeaveTimer = () => {
    if (leaveTimerRef.current) {
      clearTimeout(leaveTimerRef.current);
      leaveTimerRef.current = null;
    }
  };

  const handleRowEnter = useCallback((p: Project) => {
    clearLeaveTimer();
    setActiveSlug(p.slug);
  }, []);

  const handleRowLeave = useCallback(() => {
    clearLeaveTimer();
    leaveTimerRef.current = setTimeout(() => {
      setActiveSlug(null);
    }, 80);
  }, []);

  const handleContainerLeave = useCallback(() => {
    clearLeaveTimer();
    setActiveSlug(null);
  }, []);

  useEffect(() => {
    return () => clearLeaveTimer();
  }, []);

  return (
    <div
      className={cn(
        "fixed inset-0 z-[15] overflow-y-auto bg-black pt-[9rem] pb-32 sm:pb-28",
        activeSlug !== null && "has-active",
      )}
      onMouseLeave={handleContainerLeave}
    >
      {/* Wider usable width — less empty margin on large screens */}
      <div className="mx-auto w-full max-w-[min(100rem,calc(100vw-1.25rem))] px-3 sm:px-4 md:px-6 lg:px-8">
        <header className="grid grid-cols-3 items-center border-b border-white/10 pb-6 mb-24">
          <h2 className="font-sans text-[clamp(1.65rem,3.4vw,2.25rem)] font-semibold leading-none tracking-tight text-white">
            All projects
          </h2>
          <p className="justify-self-center font-mono text-[10px] uppercase tracking-[0.14em] text-white/45 tabular-nums">
            {total} projects
          </p>
          <span className="min-w-0" aria-hidden />
        </header>

        {sections.map(({ year, projects: group }) => (
          <section
            key={year}
            className={cn(
              "grid grid-cols-1 gap-5 border-b border-white/10 pb-12 mb-12 md:grid-cols-[6rem_minmax(0,1fr)] md:items-start md:gap-x-8 lg:gap-x-12 xl:gap-x-16",
              "last:mb-24 last:border-b-0 last:pb-0",
            )}
          >
            <div className="w-24 shrink-0 md:pt-0.5">
              <span className="font-mono text-[11px] uppercase tracking-[0.1em] text-white/40">
                {year}
              </span>
            </div>

            <ul className="m-0 min-w-0 list-none p-0" role="list">
              {group.map((p) => {
                const tags = tagsForProject(p);
                const isActive = activeSlug === p.slug;
                const dimmed = activeSlug !== null && !isActive;
                return (
                  <li key={p.slug} className="m-0 p-0">
                    <FlowingProjectRow
                      href={`/project/${p.slug}`}
                      marqueeText={p.name}
                      imageUrl={p.images[0] ?? null}
                      onRowMouseEnter={() => handleRowEnter(p)}
                      onRowMouseLeave={handleRowLeave}
                      className={cn(
                        "transition-opacity duration-300",
                        dimmed && "opacity-30",
                        isActive && "opacity-100",
                      )}
                    >
                      <div
                        className={cn(
                          "grid w-full items-center gap-x-4 gap-y-2",
                          "grid-cols-1 sm:grid-cols-[minmax(0,2fr)_auto_100px]",
                        )}
                      >
                        <span className="min-w-0 font-sans text-[15px] font-medium leading-snug text-white lg:text-[16px]">
                          {p.name}
                        </span>
                        <div className="flex min-w-0 flex-wrap content-center justify-start gap-x-1 gap-y-1 sm:justify-self-start">
                          {tags.map((t, i) => (
                            <span
                              key={`${p.slug}-tag-${i}-${t}`}
                              className="rounded-full border border-white/[0.08] bg-white/[0.06] px-2 py-0.5 font-mono text-[9px] font-medium uppercase tracking-[0.06em] text-white/90"
                            >
                              {t}
                            </span>
                          ))}
                        </div>
                        <span className="font-sans text-[12px] leading-snug text-white/45 sm:w-[100px] sm:shrink-0 sm:text-right sm:text-[13px]">
                          {clientLabel(p)}
                        </span>
                      </div>
                    </FlowingProjectRow>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}
