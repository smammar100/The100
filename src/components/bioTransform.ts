/**
 * Single transform string for the bio shell so 3D works even when ancestors use
 * overflow: hidden (preserve-3d is often flattened). Using perspective() inside
 * the same transform as rotateX avoids that issue.
 */
export const BIO_PANEL_PERSPECTIVE_PX = 880;
export const BIO_PANEL_ROTATE_X_DEG = 14;

export function getBioPanelTransform(offset: { x: number; y: number }): string {
  return `perspective(${BIO_PANEL_PERSPECTIVE_PX}px) translate3d(${offset.x}px, ${offset.y}px, 0) rotateX(${BIO_PANEL_ROTATE_X_DEG}deg)`;
}
