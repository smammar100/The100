/**
 * Tiny module-level store for the project page transition.
 * The home grid pushes a transition payload (clicked card rect + image + brand color)
 * before navigating, then the project page consumes it on mount.
 */

export interface TransitionPayload {
  src: string;
  fromRect: { x: number; y: number; w: number; h: number };
  color: string;
  accent: string;
  slug: string;
  /** Phase of the animation: "expand" while the image grows to fill the viewport,
   *  "settle" once the project page is mounted and the overlay should reveal it. */
  phase: "expand" | "settle" | "idle";
  startedAt: number;
}

let state: TransitionPayload | null = null;
const listeners = new Set<() => void>();

export function getTransition(): TransitionPayload | null {
  return state;
}

export function setTransition(next: TransitionPayload | null) {
  state = next;
  listeners.forEach((l) => l());
}

export function subscribeTransition(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
