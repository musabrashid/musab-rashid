let release = () => {};

/**
 * Scrolls along with layout changes above `element` so it stays where it is on screen.
 * Lets go after `milliseconds`, or as soon as the reader scrolls or presses a key.
 */
export function holdInPlace(element: Element, milliseconds: number) {
  release();
  const { top } = element.getBoundingClientRect();
  const until = performance.now() + milliseconds;
  const interruptions = ["wheel", "touchmove", "keydown"];
  let frame = requestAnimationFrame(function follow() {
    const moved = element.getBoundingClientRect().top - top;
    if (Math.abs(moved) > 0.5) window.scrollBy({ top: moved, behavior: "instant" });
    if (performance.now() < until) frame = requestAnimationFrame(follow);
    else release();
  });
  const stop = () => {
    cancelAnimationFrame(frame);
    interruptions.forEach((type) => window.removeEventListener(type, stop));
  };
  release = stop;
  interruptions.forEach((type) => window.addEventListener(type, stop, { passive: true }));
}
