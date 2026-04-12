/**
 * Type definitions for the Infinite Grid system
 */

import type { Texture, Vec3 } from "ogl";

/**
 * Represents the data structure for a single card/tile in the grid.
 * Extended with portfolio routing fields for Next.js.
 */
export interface CardData {
  title: string;
  badge: string;
  description?: string;
  tags: string[];
  date: string;
  image?: string;
  /** Portfolio: project slug for `/project/[slug]` */
  slug?: string;
  /** Original image path for query param (e.g. `/projects/foo.webp`) */
  imageSrc?: string;
}

/**
 * Configuration parameters for post-processing visual effects
 */
export interface PostProcessParams {
  distortionIntensity?: number;
  vignetteOffset?: number;
  vignetteDarkness?: number;
}

/**
 * Configuration options for initializing the infinite grid
 */
export interface InfiniteGridOptions {
  gridCols?: number;
  gridRows?: number;
  gridGap?: number;
  tileSize?: number;
  baseCameraZ?: number;
  enablePostProcessing?: boolean;
  postProcessParams?: PostProcessParams;
}

/**
 * Simple 2D coordinate structure
 */
export interface Position2D {
  x: number;
  y: number;
}

/**
 * Tracks the current scroll state and behavior
 */
export interface ScrollState {
  scale: number;
  current: Position2D;
  last: Position2D;
}

/**
 * Data structure for each group of tiles (3x3 groups create infinite effect)
 */
export interface TileGroupData {
  basePos: Vec3;
  offset: Position2D;
}

/**
 * User data attached to each tile mesh for identification
 */
export interface TileUserData {
  groupIndex: number;
  tileIndex: number;
  tileKey: string;
}

/**
 * Event detail passed when a tile is clicked
 */
export interface TileClickEventDetail {
  groupIndex: number;
  tileIndex: number;
  cardData: CardData;
}

/**
 * Pair of textures for each card (foreground content + background blur)
 */
export interface CardTexturePair {
  foreground: Texture | null;
  background: Texture | null;
}

/**
 * Camera viewport dimensions in world space
 */
export interface Viewport {
  width: number;
  height: number;
}

/** Screen-space bounds of the bio plane, relative to the grid container (for HTML hit overlay). */
export interface BioOverlayRect {
  left: number;
  top: number;
  width: number;
  height: number;
}

declare global {
  interface HTMLElementEventMap {
    tileClicked: CustomEvent<TileClickEventDetail>;
  }
}
