export type Point = { x: number; y: number };
export type Pose = Point & { heading: number };

export const clamp = (value: number, low: number, high: number) =>
  Math.max(low, Math.min(high, value));

export const wrapAngle = (angle: number) => Math.atan2(Math.sin(angle), Math.cos(angle));

/** SVG path data for the plane, nose to the right. `bank` runs from -1 to 1 and folds in the wing on the inside of the turn. */
export function planeShape(bank: number) {
  const inner = 7.5 * (1 - 0.62 * Math.max(0, bank));
  const outer = 7.5 * (1 - 0.62 * Math.max(0, -bank));
  return {
    body: `M11 0L-8 ${-outer}L-5 -1.7L-8.5 0L-5 1.7L-8 ${inner}Z`,
    folds: "M-5 -1.7L11 0L-5 1.7",
  };
}
