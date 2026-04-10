import { InfiniteCanvas } from "@/components/InfiniteCanvas";
import { Header } from "@/components/Header";
import { BottomNav, GridListToggle, FilterButton } from "@/components/BottomNav";

export default function Home() {
  return (
    <main className="relative w-full h-screen bg-black overflow-hidden">
      {/* 3D Perspective Grid with Bio Panel */}
      <InfiniteCanvas />

      {/* Vignette overlay for depth */}
      <div
        className="fixed inset-0 pointer-events-none z-[500]"
        style={{
          background:
            "radial-gradient(ellipse 70% 60% at 50% 50%, transparent 30%, rgba(0,0,0,0.65) 100%)",
        }}
      />

      {/* Fixed UI Overlays */}
      <Header />
      <BottomNav />
      <GridListToggle />
      <FilterButton />
    </main>
  );
}
