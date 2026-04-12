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
      <div className="mx-auto w-full px-8">
        {/* ── Header ── */}
        <header className="flex items-baseline gap-8 border-b border-white/20 pb-10 mb-[88px]">
          <h2 className="font-sans text-[56px] font-bold leading-none tracking-tight text-white">
            All projects
          </h2>
          <p className="font-sans text-[16px] font-normal text-white/40">
            {total} projects
          </p>
        </header>

        {/* ── Year sections ── */}
        {sections.map(({ year, projects: group }, sectionIdx) => (
          <section
            key={year}
            className={cn(
              "grid grid-cols-1 md:grid-cols-[minmax(200px,1fr)_minmax(0,3fr)] md:items-start",
              sectionIdx > 0 && "border-t border-white/20",
              "pt-10 mb-[88px]",
              sectionIdx === sections.length - 1 && "mb-24",
            )}
          >
            {/* Year label */}
            <div className="mb-4 md:mb-0 md:pt-[10px]">
              <span className="font-sans text-[24px] font-bold text-white">
                {year}
              </span>
            </div>

            {/* Project rows */}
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
                      {/* 2-column row: ProjectInfo | MetaInfo */}
                      <div className="grid w-full items-center grid-cols-[minmax(0,1fr)_minmax(0,1.4fr)]">
                        {/* Col 1: Project name */}
                        <h3 className="min-w-0 font-sans text-[18px] font-bold leading-snug text-white">
                          {p.name}
                        </h3>

                        {/* Col 2: Tags + Client */}
                        <div className="flex items-center gap-8">
                          {/* Tags */}
                          <div className="flex min-w-0 flex-wrap items-center gap-2">
                            {tags.map((t, i) => (
                              <span
                                key={`${p.slug}-tag-${i}-${t}`}
                                className="rounded-full border border-white/[0.12] bg-white/[0.06] px-2.5 py-0.5 font-mono text-[9px] font-medium uppercase tracking-[0.06em] text-white/90"
                              >
                                {t}
                              </span>
                            ))}
                          </div>

                          {/* Client */}
                          <span className="ml-auto shrink-0 font-sans text-[16px] font-medium leading-snug text-white">
                            {clientLabel(p)}
                          </span>
                        </div>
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
