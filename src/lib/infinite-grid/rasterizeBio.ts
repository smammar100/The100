import { toCanvas } from "html-to-image";

/**
 * Rasterizes the bio panel DOM subtree to a canvas for use as a WebGL texture.
 * The source element should be laid out off-screen but with real dimensions.
 */
export async function rasterizeBioElement(el: HTMLElement): Promise<HTMLCanvasElement> {
  return toCanvas(el, {
    pixelRatio: Math.min(2, typeof window !== "undefined" ? window.devicePixelRatio || 1 : 1),
    backgroundColor: "#080808",
    cacheBust: true,
  });
}
