import type { CardData } from "./infinite-grid/types";

export interface Project {
  name: string;
  slug: string;
  year: string;
  category: string;
  role?: string;
  tools?: string;
  images: string[];
  /** Brand background color for the project hero (hex) */
  color?: string;
  /** Foreground/title color on the brand background (hex) */
  accent?: string;
  /** One-line tagline shown under the hero */
  tagline?: string;
  /** Long-form description for the about column */
  description?: string;
  /** Optional client name */
  client?: string;
}

export const projects: Project[] = [
  {
    name: "Blue Hour",
    slug: "blue-hour",
    year: "2023",
    category: "VIDEO GAME",
    role: "Game Designer, Artist",
    tools: "Unity, Blender, Photoshop",
    images: [
      "/projects/blue-hour-2.gif",
      "/projects/blue-hour-4.webp",
    ],
    color: "#0a1a3a",
    accent: "#e8ecff",
    tagline: "A meditative narrative game about dusk, memory, and the worlds in between.",
    description:
      "Blue Hour is a short atmospheric experience set in the fleeting moments between day and night. Built in Unity with hand-painted environments and a custom dialogue system.",
    client: "Personal Project",
  },
  {
    name: "Mecha",
    slug: "mecha",
    year: "2024",
    category: "XR & GRAPHICS",
    role: "XR Designer",
    tools: "Blender, Unity, Unreal Engine",
    images: [
      "/projects/mecha-video-thumb.webp",
    ],
  },
  {
    name: "Superstack",
    slug: "superstack",
    year: "2025",
    category: "UI/UX & BRANDING",
    role: "Product Designer",
    tools: "Figma, React, Tailwind CSS",
    images: [
      "/projects/superstack-1.webp",
      "/projects/superstack-11.gif",
    ],
  },
  {
    name: "Debugger",
    slug: "debugger",
    year: "2023",
    category: "VIDEO GAME",
    role: "Game Designer",
    tools: "Unity, C#",
    images: ["/projects/debugger-3.webp"],
  },
  {
    name: "Advent Calendar",
    slug: "advent-calendar",
    year: "2025",
    category: "PRODUCT",
    role: "Designer & Developer",
    tools: "Next.js, Three.js",
    images: [
      "/projects/advent-9.webp",
      "/projects/advent-17.gif",
    ],
  },
  {
    name: "Orbit",
    slug: "orbit",
    year: "2025",
    category: "PRODUCT",
    role: "Product Designer",
    tools: "Figma, React",
    images: ["/projects/orbit-3.webp"],
  },
  {
    name: "Heat",
    slug: "heat",
    year: "2025",
    category: "UI/UX & BRANDING",
    role: "Product Designer",
    tools: "Figma, React, Tailwind CSS",
    images: ["/projects/heat-10.webp"],
  },
  {
    name: "Glance",
    slug: "glance",
    year: "2024",
    category: "PRODUCT",
    role: "Product Designer",
    tools: "Figma, React",
    images: ["/projects/glance-1.gif"],
  },
  {
    name: "Data Journal",
    slug: "data-journal",
    year: "2024",
    category: "P5.JS",
    role: "Creative Coder",
    tools: "p5.js, JavaScript",
    images: ["/projects/data-journal-4.webp"],
  },
  {
    name: "Kojo",
    slug: "kojo",
    year: "2023",
    category: "VIDEO GAME",
    role: "Game Designer, Artist",
    tools: "Unity, Blender",
    images: ["/projects/kojo-3.webp"],
  },
  {
    name: "Pocket Grove",
    slug: "pocket-grove",
    year: "2025",
    category: "WEBGL & THREE.JS",
    role: "Creative Developer",
    tools: "Three.js, WebGL, React",
    images: ["/projects/pocket-grove-4.webp"],
  },
  {
    name: "Phynite",
    slug: "phynite",
    year: "2024",
    category: "GRAPHICS",
    role: "Graphic Designer",
    tools: "Blender, Graphic Design, Illustration",
    images: ["/projects/phynite-3.gif"],
  },
  {
    name: "ASCII Generator",
    slug: "ascii-generator",
    year: "2025",
    category: "PRODUCT",
    role: "Designer & Developer",
    tools: "JavaScript, Canvas API",
    images: ["/projects/ascii-7.gif"],
  },
];

/* ── Brand color defaults by category (used when a project doesn't override) ── */
const CATEGORY_PALETTE: Record<string, { color: string; accent: string }> = {
  "VIDEO GAME": { color: "#0a1a3a", accent: "#e8ecff" },
  "XR & GRAPHICS": { color: "#1a1a1a", accent: "#fafafa" },
  "UI/UX & BRANDING": { color: "#2b2521", accent: "#fcf6e9" },
  PRODUCT: { color: "#1c2826", accent: "#e6f0ec" },
  "P5.JS": { color: "#11142a", accent: "#f0e8ff" },
  "WEBGL & THREE.JS": { color: "#0d1f1a", accent: "#dff5ea" },
  GRAPHICS: { color: "#3a2418", accent: "#ffe9d6" },
};

export function getProjectColors(p: Project): { color: string; accent: string } {
  if (p.color && p.accent) return { color: p.color, accent: p.accent };
  const fallback =
    CATEGORY_PALETTE[p.category] ?? { color: "#171717", accent: "#fafafa" };
  return {
    color: p.color ?? fallback.color,
    accent: p.accent ?? fallback.accent,
  };
}

export const CELL_SIZE = 320;
export const CELL_GAP = 0;
const CELL_STRIDE = CELL_SIZE; // no gap — grid lines provide separation

// The grid: 11 columns x 9 rows, with center area reserved for bio
export const GRID_COLS = 11;
export const GRID_ROWS = 9;

export interface GridCard {
  project: Project;
  imageIndex: number;
  gridX: number; // pixel position
  gridY: number;
}

// Bio occupies 2 cols x 2 rows in the center (must match WebGL `getBioWorldAnchor`)
export const BIO_COLS = 2;
export const BIO_ROWS = 2;

/** Top-left indices of the reserved bio block (same rule as WebGL bio anchor). */
export function getBioGridIndices(
  gridCols: number,
  gridRows: number,
): { bioColStart: number; bioRowStart: number } {
  const cx = Math.floor(gridCols / 2);
  const cy = Math.floor(gridRows / 2);
  return { bioColStart: cx - 1, bioRowStart: cy - 1 };
}

export function buildGrid(): GridCard[] {
  const cards: GridCard[] = [];
  const { bioColStart, bioRowStart } = getBioGridIndices(GRID_COLS, GRID_ROWS);

  // Flatten project images into a repeating pool
  const pool: { project: Project; imageIndex: number }[] = [];
  for (const project of projects) {
    for (let i = 0; i < project.images.length; i++) {
      pool.push({ project, imageIndex: i });
    }
  }

  let poolIdx = 0;
  // Bio occupies columns [cx-1, cx] and rows [cy-1, cy]

  for (let row = 0; row < GRID_ROWS; row++) {
    for (let col = 0; col < GRID_COLS; col++) {
      if (
        col >= bioColStart &&
        col < bioColStart + BIO_COLS &&
        row >= bioRowStart &&
        row < bioRowStart + BIO_ROWS
      )
        continue;

      const item = pool[poolIdx % pool.length];
      cards.push({
        ...item,
        gridX: col * CELL_STRIDE,
        gridY: row * CELL_STRIDE,
      });
      poolIdx++;
    }
  }

  return cards;
}

// Bio panel dimensions — narrower width to match desired layout
export const BIO_W = 530;
export const BIO_H = CELL_STRIDE * BIO_ROWS - CELL_GAP - 32;

/** Maps a project image to safakdinc-style grid card data (+ routing fields). */
export function toPortfolioGridCard(project: Project, imageIndex: number): CardData {
  const src = project.images[imageIndex] ?? project.images[0] ?? "";
  const toolTags = project.tools?.split(/,\s*/).filter(Boolean) ?? [];
  const tags = [project.category, ...toolTags].slice(0, 8);
  return {
    title: project.name,
    badge: project.category,
    description: project.tagline ?? project.description,
    tags,
    date: project.year,
    image: src,
    imageSrc: src,
    slug: project.slug,
  };
}

export function getBioPosition() {
  const { bioColStart, bioRowStart } = getBioGridIndices(GRID_COLS, GRID_ROWS);
  // Center of the 2x2 cell area
  const areaCenterX = bioColStart * CELL_STRIDE + (CELL_STRIDE * BIO_COLS - CELL_GAP) / 2;
  const areaCenterY = bioRowStart * CELL_STRIDE + (CELL_STRIDE * BIO_ROWS - CELL_GAP) / 2;
  return {
    x: areaCenterX - BIO_W / 2,
    y: areaCenterY - BIO_H / 2,
    w: BIO_W,
    h: BIO_H,
    centerX: areaCenterX,
    centerY: areaCenterY,
  };
}
