---
name: Bio gap padding shrink
overview: Set bioPadding to 0 and expose bioExclusionShrink on GridManagerHost/InfiniteGridClass; apply shrink to AABB limits in createTileMeshes with documented grid-quantization compensation; optional bio Z nudge if tiles clip through the curved bio.
todos:
  - id: host-interface
    content: Add bioExclusionShrink to GridManagerHost (GridManager.ts); bioPadding + bioExclusionShrink on InfiniteGridClass
    status: pending
  - id: mesh-loop
    content: Update createTileMeshes limit math + Grid Quantization Compensation comment block
    status: pending
  - id: optional-z
    content: "Optional: if tiles clip through bio, nudge bioMesh.position.z forward ~0.01–0.05"
    status: pending
isProject: false
---

# Reduce bio–tile gap (padding + quantization shrink) — elevated spec

## Architecture

Tuning dials live on **`GridManagerHost`**, implemented by **`InfiniteGridClass`**. **`GridManager`** keeps spatial math pure and reads **`this.host.bioPadding`**, **`this.host.bioExclusionShrink`**, **`bioWorldW` / `bioWorldH`**, etc. No magic numbers buried in the manager beyond **`BIO_EXCLUSION_MARGIN_SCALE`**.

**Note:** In this repo, **`GridManagerHost`** is defined in [`GridManager.ts`](temp-clone/src/lib/infinite-grid/GridManager.ts), not `types.ts`. Add **`bioExclusionShrink: number`** next to existing **`bioPadding`**, **`bioWorldW`**, **`bioWorldH`**.

---

## 1. Update the host interface

```ts
export interface GridManagerHost {
  // ...existing...
  bioPadding: number;
  bioExclusionShrink: number;
  bioWorldW: number;
  bioWorldH: number;
  TILE_SIZE: number;
  // bioExclusion, GRID_*, etc.
}
```

---

## 2. Expose tuning dials on `InfiniteGridClass`

[`InfiniteGridClass.ts`](temp-clone/src/lib/infinite-grid/InfiniteGridClass.ts):

```ts
public bioPadding = 0;
public bioExclusionShrink = -0.3;
```

- **`bioPadding = 0`**: removes the explicit buffer from the margin term (still leaves **`TILE_SIZE/2`** and **`BIO_EXCLUSION_MARGIN_SCALE`**).
- **`bioExclusionShrink = -0.3`**: negative value pulls the AABB half-boundary inward so the innermost grid column can spawn closer (addresses **grid quantization**).

---

## 3. Update math in `createTileMeshes`

[`GridManager.ts`](temp-clone/src/lib/infinite-grid/GridManager.ts) — inside the center-group + exclusion branch (use existing **`centerGroupIndex`** check; this codebase uses **`this.host.bioExclusion.enabled`**, not **`this.host.options.bioExclusion`**):

```ts
const margin =
  (this.host.TILE_SIZE / 2 + this.host.bioPadding) *
  GridManager.BIO_EXCLUSION_MARGIN_SCALE;

// --- Grid Quantization Compensation ---
// Tile centers strictly snap to k * TILE_SPACE.
// Adding a negative bioExclusionShrink trades a slight visual overlap with the bio card
// to force the innermost column to spawn, closing the quantization gap.
const limitX = this.host.bioWorldW / 2 + margin + this.host.bioExclusionShrink;
const limitY = this.host.bioWorldH / 2 + margin + this.host.bioExclusionShrink;

const overlaps = Math.abs(x) < limitX && Math.abs(y) < limitY;
if (overlaps) {
  continue;
}
```

---

## 4. Visual intersection / Z-depth (optional)

**Risk:** Aggressive negative shrink can make tile quads **intersect** the bio plane, especially with **rotateX / curved** projection: bio edges may sit **further back in Z** than the center.

**Mitigation (only if needed):** Nudge **`bioMesh.position.z`** (or **`bioRoot`**) slightly **forward** (e.g. **`+0.01`** to **`+0.05`**) in [`InfiniteGridClass`](temp-clone/src/lib/infinite-grid/InfiniteGridClass.ts) where the bio mesh is parented, to add Z separation before tuning **`bioExclusionShrink`** further.

---

## 5. Verification

- After changes, **`refreshBioWorldSize`** still triggers **`rebuildTileMeshes`** when the grid is initialized — hole updates automatically.
- Tune **`bioExclusionShrink`**: more negative → tiles closer (more overlap risk); toward **`0`** → safer, wider hole.

---

## Files to touch

| File | Change |
|------|--------|
| [`GridManager.ts`](temp-clone/src/lib/infinite-grid/GridManager.ts) | `GridManagerHost.bioExclusionShrink`; `createTileMeshes` limit lines + comment block |
| [`InfiniteGridClass.ts`](temp-clone/src/lib/infinite-grid/InfiniteGridClass.ts) | `bioPadding = 0`; `bioExclusionShrink = -0.3`; optional Z nudge on bio mesh/root |
