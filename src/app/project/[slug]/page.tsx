"use client";

import { useParams, useRouter, useSearchParams } from "next/navigation";
import { projects } from "@/lib/projects";
import Image from "next/image";
import { useEffect, Suspense } from "react";

function ProjectContent() {
  const params = useParams();
  const router = useRouter();
  const searchParams = useSearchParams();
  const slug = params.slug as string;
  const imageParam = searchParams.get("image");

  const project = projects.find((p) => p.slug === slug);

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") router.push("/");
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [router]);

  if (!project) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#fafafa]">
        <p className="text-neutral-500 font-serif">Project not found.</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#fafafa]">
      {/* Close button */}
      <button
        onClick={() => router.push("/")}
        className="fixed top-6 right-6 z-50 w-12 h-12 flex items-center justify-center bg-neutral-800 rounded-full hover:bg-black transition-colors duration-200"
        aria-label="Close"
      >
        <svg
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="white"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <line x1="18" y1="6" x2="6" y2="18" />
          <line x1="6" y1="6" x2="18" y2="18" />
        </svg>
      </button>

      {/* Project header */}
      <div className="max-w-[1140px] mx-auto px-6 pt-32 pb-8">
        <div className="flex items-start justify-between border-b border-neutral-200 pb-6">
          <div className="text-[14px] font-serif text-neutral-500">
            {project.year}
          </div>
          <div className="text-[14px] font-serif text-neutral-700">
            {project.role}
          </div>
          <div className="text-[14px] font-serif text-neutral-500">
            {project.tools}
          </div>
        </div>
      </div>

      {/* Project images */}
      <div className="max-w-[1140px] mx-auto px-6 pb-32">
        <div className="flex flex-col gap-6">
          {project.images.map((img, i) => {
            const imgName = img.split("/").pop()?.split(".")[0] ?? "";
            const isActive = imageParam === imgName || (!imageParam && i === 0);
            return (
              <div
                key={i}
                className="relative w-full rounded-xl overflow-hidden bg-black"
                style={{
                  scrollMarginTop: "100px",
                }}
                id={imgName}
              >
                <div className="relative w-full" style={{ minHeight: "400px" }}>
                  <Image
                    src={img}
                    alt={`${project.name} - ${i + 1}`}
                    width={1200}
                    height={800}
                    className="w-full h-auto object-contain"
                    unoptimized={img.endsWith(".gif")}
                    priority={isActive}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default function ProjectPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-[#fafafa]">
          <p className="text-neutral-400 font-serif">Loading...</p>
        </div>
      }
    >
      <ProjectContent />
    </Suspense>
  );
}
