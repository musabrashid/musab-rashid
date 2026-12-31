import { clamp, planeShape, wrapAngle, type Point, type Pose } from "@/lib/plane-shape";

/** Bubbles from an entry's button when that entry opens, so the plane knows where to land. */
export const ENTRY_OPENED = "entry-opened";

const TRAIL_SECONDS = 1.7;
const DASH = 4;
const GAP = 5;
const FLAKE_SECONDS = 2.8;
/** Distance flown between snowflakes. */
const FLAKE_SPACING = 44;
/** How long someone stays in one section before the plane lands on its title. */
const LANDING_DELAY = 2000;
const LANDED_SCALE = 0.55;
/** Margins narrower than this have no room to circle, so the plane slides along the edge instead. */
const NARROW_MARGIN = 84;
/** How far the mouse must move into the margin before a landed plane takes off again. */
const TAKEOFF_DISTANCE = 48;
const FIRST_LINE_CENTER = 13;

type Mode = "rest" | "follow" | "glide" | "land";
/** Somewhere to land: beside an opened entry, or on top of a section's title. */
type Berth = { kind: "entry" | "title"; element: Element; section: Element | null; heading: number };
type Landing = Pose & { spotY: number; scale: number; reach: number; progress: number; seconds: number };
type Dash = { born: number; points: Point[] };
type Flake = Point & { born: number; size: number; drift: number; fall: number; turn: number };

export type PaperPlaneControls = {
  /** Hides the plane and hands over its place on screen. */
  pause: () => Pose | null;
  /** Brings the plane back at a place on screen. */
  resume: (from: Pose) => void;
  stop: () => void;
};

/** A smooth path that leaves along `from.heading` and arrives along `to.heading`. */
function flightPath(from: Pose, to: Pose, reach: number, t: number): Point {
  const t2 = t * t;
  const t3 = t2 * t;
  const a = 2 * t3 - 3 * t2 + 1;
  const b = (t3 - 2 * t2 + t) * reach;
  const c = 3 * t2 - 2 * t3;
  const d = (t3 - t2) * reach;
  return {
    x: a * from.x + b * Math.cos(from.heading) + c * to.x + d * Math.cos(to.heading),
    y: a * from.y + b * Math.sin(from.heading) + c * to.y + d * Math.sin(to.heading),
  };
}

/**
 * Flies `craft` around the margins beside `column`. The craft is positioned in page
 * coordinates, so it scrolls natively with whatever it landed on. The trail canvas covers
 * the viewport only.
 */
export function startPaperPlane({
  craft,
  trail,
  column,
  sections,
  still,
  isSnowing,
}: {
  craft: SVGSVGElement;
  trail: HTMLCanvasElement;
  column: Element;
  sections: Element[];
  still: boolean;
  /** While this is true, the plane leaves snowflakes along its trail. */
  isSnowing: () => boolean;
}): PaperPlaneControls | null {
  const context = trail.getContext("2d");
  const [body, folds] = craft.querySelectorAll("path");
  if (!context || !body || !folds) return null;
  const ink = context;
  const canHover = window.matchMedia("(any-hover: hover)");

  const plane = { x: 0, y: 0, heading: 0, speed: 0, bank: 0, scale: 1.1 };
  let mode: Mode = "rest";
  let viewWidth = 0;
  let viewHeight = 0;
  let left = 0;
  let right = 0;
  let margin = 0;
  let side: "left" | "right" = "left";
  let radius = 28;
  let target: Point = { x: 0, y: 0 };
  let glideHeight = 0;
  let spin = 1;
  let settling = false;
  let landing: Landing | null = null;
  let berth: Berth | null = null;
  let waitingIn: Element | null = null;
  let landingTimer = 0;
  let pointer: Point | null = null;
  let takeoffFrom: Point | null = null;
  let dashes: Dash[] = [];
  let flakes: Flake[] = [];
  let untilFlake = FLAKE_SPACING;
  let travelled = 0;
  let clock = 0;
  let previous = 0;
  let frame = 0;
  let paused = false;

  function measure() {
    const width = document.documentElement.clientWidth;
    const height = window.innerHeight;
    const box = column.getBoundingClientRect();
    left = box.left;
    right = box.right;
    margin = Math.max(0, width - right);
    radius = clamp(margin / 2 - 26, 14, 30);
    if (width === viewWidth && height === viewHeight) return false;
    viewWidth = width;
    viewHeight = height;
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    trail.width = Math.round(width * ratio);
    trail.height = Math.round(height * ratio);
    trail.style.width = `${width}px`;
    trail.style.height = `${height}px`;
    ink.setTransform(ratio, 0, 0, ratio, 0, 0);
    return true;
  }

  const isNarrow = () => margin < NARROW_MARGIN;
  const cruiseScale = () => (isNarrow() ? 0.75 : 1.1);
  const edgeX = () => right + Math.min(margin / 2, 60);

  function berthPose({ kind, element, heading }: Berth): Pose {
    if (kind === "entry") {
      const { top } = element.getBoundingClientRect();
      return {
        x: right + Math.min(margin * 0.6, 26),
        y: top + window.scrollY + FIRST_LINE_CENTER,
        heading,
      };
    }
    const words = document.createRange();
    words.selectNodeContents(element);
    const box = words.getBoundingClientRect();
    return { x: box.left + 6, y: box.top + window.scrollY - 6, heading };
  }

  const isOnScreen = (at: Berth) => {
    const y = berthPose(at).y - window.scrollY;
    return y > 8 && y < viewHeight - 8;
  };

  /** Where on the screen a reader without a mouse is looking: near the top at first, lower towards the end. */
  function readingHeight() {
    const length = document.documentElement.scrollHeight - viewHeight;
    const progress = length > 0 ? clamp(window.scrollY / length, 0, 1) : 0;
    return viewHeight * (0.25 + 0.55 * progress);
  }

  function currentSection(): Element | null {
    const y = pointer ? pointer.y : readingHeight();
    const above = sections.filter((section) => section.getBoundingClientRect().top <= y);
    return above.at(-1) ?? sections[0] ?? null;
  }

  function besidePointer({ x, y }: Point): Point {
    if (x < left) side = "left";
    if (x > right) side = "right";
    const pad = radius + 14;
    const start = side === "left" ? 0 : right;
    const end = side === "left" ? left : viewWidth;
    const overText = x >= left && x <= right;
    const nearText = Math.min(margin / 2, 90);
    const wanted = overText ? (side === "left" ? left - nearText : right + nearText) : x;
    return {
      x: clamp(wanted, start + pad, end - pad),
      y: window.scrollY + clamp(y, pad, viewHeight - pad),
    };
  }

  /** After a long scroll, re-enter from the edge of the screen instead of crossing the whole page. */
  function bringIntoReach() {
    const y = clamp(plane.y, window.scrollY - 30, window.scrollY + viewHeight + 30);
    if (y === plane.y) return;
    plane.y = y;
    travelled = DASH + GAP - 0.5;
  }

  function followPointer(at: Point) {
    bringIntoReach();
    target = besidePointer(at);
    settling = false;
    if (mode !== "follow") {
      const bearing = Math.atan2(target.y - plane.y, target.x - plane.x);
      spin = wrapAngle(bearing - plane.heading) >= 0 ? 1 : -1;
      plane.speed = Math.max(Math.abs(plane.speed), 40);
    }
    mode = "follow";
    berth = null;
    landing = null;
    wake();
  }

  function glideTo(viewportY: number) {
    bringIntoReach();
    if (mode !== "glide") plane.speed = 0;
    glideHeight = clamp(viewportY, 24, viewHeight - 24);
    mode = "glide";
    berth = null;
    landing = null;
    wake();
  }

  function landAt(place: Berth) {
    window.clearTimeout(landingTimer);
    waitingIn = null;
    berth = place;
    takeoffFrom = pointer;
    const spot = berthPose(place);
    if (still) {
      Object.assign(plane, spot, { scale: cruiseScale() });
      craft.style.visibility = "visible";
      draw();
      return;
    }
    bringIntoReach();
    const distance = Math.hypot(spot.x - plane.x, spot.y - plane.y);
    const onTitle = place.kind === "title";
    let reach = clamp(distance * 1.1, 70, 320);
    if (onTitle) reach = clamp(distance * 0.9, 24, 240);
    else if (isNarrow()) reach = clamp(distance * 0.5, 12, 40);
    else if (plane.x > right) reach = clamp(distance * 0.9, 36, 110);
    landing = {
      x: plane.x,
      y: plane.y,
      heading: plane.heading,
      spotY: spot.y,
      scale: plane.scale,
      reach,
      progress: 0,
      seconds: onTitle ? clamp(distance / 170, 1.5, 3) : clamp(distance / 260, 1, 2.4),
    };
    mode = "land";
    wake();
  }

  /**
   * Lands on the current section's title once the reader has stayed there long enough.
   * `restart` starts the wait over even if the section hasn't changed.
   */
  function waitToLand(restart: boolean) {
    const section = currentSection();
    if (!restart && waitingIn === section) return;
    window.clearTimeout(landingTimer);
    waitingIn = section;
    landingTimer = window.setTimeout(() => {
      waitingIn = null;
      const title = section?.querySelector("h2");
      if (section && title) {
        const place: Berth = { kind: "title", element: title, section, heading: 0 };
        // Come in from whichever side the plane is on, so it never has to turn over the text.
        if (plane.x > berthPose(place).x) place.heading = Math.PI;
        if (isOnScreen(place)) return landAt(place);
      }
      settling = true;
    }, LANDING_DELAY);
  }

  function rest() {
    plane.speed = 0;
    landing = null;
    mode = "rest";
  }

  function layTrail(from: Point, to: Point) {
    const length = Math.hypot(to.x - from.x, to.y - from.y);
    const steps = Math.ceil(length);
    for (let step = 1; step <= steps; step += 1) {
      const before = travelled % (DASH + GAP);
      travelled += length / steps;
      const now = travelled % (DASH + GAP);
      const point = {
        x: from.x + ((to.x - from.x) * step) / steps,
        y: from.y + ((to.y - from.y) * step) / steps,
      };
      if (now < before || dashes.length === 0) dashes.push({ born: clock, points: [point] });
      else if (now <= DASH) dashes[dashes.length - 1].points.push(point);
    }
    untilFlake -= length;
    if (untilFlake <= 0) {
      untilFlake = FLAKE_SPACING * (0.7 + Math.random() * 0.6);
      if (isSnowing()) flakes.push(flakeAt(to));
    }
  }

  function flakeAt({ x, y }: Point): Flake {
    return {
      x: x + (Math.random() - 0.5) * 16,
      y: y + (Math.random() - 0.5) * 16,
      born: clock,
      size: 3.2 + Math.random() * 1.6,
      drift: (Math.random() - 0.5) * 8,
      fall: 10 + Math.random() * 8,
      turn: Math.random() * Math.PI,
    };
  }

  function drawFlake({ x, y, born, size, drift, fall, turn }: Flake) {
    const age = clock - born;
    const centerX = x + drift * age;
    const centerY = y + fall * age - window.scrollY;
    ink.globalAlpha = clamp(1 - age / FLAKE_SECONDS, 0, 1) * 0.9;
    ink.beginPath();
    for (let arm = 0; arm < 3; arm += 1) {
      const angle = turn + age * 0.5 + (arm * Math.PI) / 3;
      const dx = Math.cos(angle) * size;
      const dy = Math.sin(angle) * size;
      ink.moveTo(centerX - dx, centerY - dy);
      ink.lineTo(centerX + dx, centerY + dy);
    }
    ink.stroke();
  }

  const tail = (): Point => ({
    x: plane.x - Math.cos(plane.heading) * 8 * plane.scale,
    y: plane.y - Math.sin(plane.heading) * 8 * plane.scale,
  });

  function moveTo({ x, y }: Point, heading: number, dt: number) {
    const from = tail();
    const turnRate = wrapAngle(heading - plane.heading) / dt;
    plane.x = x;
    plane.y = y;
    plane.heading = heading;
    plane.bank += (clamp(turnRate / 4.2, -1, 1) - plane.bank) * Math.min(1, dt * 7);
    if (mode !== "land") plane.scale += (cruiseScale() - plane.scale) * Math.min(1, dt * 3);
    layTrail(from, tail());
  }

  function stepFollow(dt: number) {
    const dx = plane.x - target.x;
    const dy = plane.y - target.y;
    const distance = Math.hypot(dx, dy);
    // Far away this points at the target; at `radius` it points along the circle around it.
    const course =
      Math.atan2(dy, dx) +
      spin * (Math.PI / 2 + Math.atan((1.4 * (distance - radius)) / radius));
    const stopping = settling && distance < radius * 1.7;
    const cruise = stopping ? 0 : clamp(70 + (distance - radius) * 2.1, 76, 620);
    plane.speed += (cruise - plane.speed) * Math.min(1, dt * (stopping ? 2.4 : 3.6));
    const limit = Math.min(7, Math.max(plane.speed, 24) / (radius * 0.62));
    const turn = clamp(wrapAngle(course - plane.heading) * 7, -limit, limit) * dt;
    const heading = plane.heading + turn;
    moveTo(
      {
        x: plane.x + Math.cos(heading) * plane.speed * dt,
        y: plane.y + Math.sin(heading) * plane.speed * dt,
      },
      heading,
      dt,
    );
    if (stopping && plane.speed < 3) rest();
  }

  function stepGlide(dt: number) {
    const gap = window.scrollY + glideHeight - plane.y;
    plane.speed = clamp(plane.speed + (gap * 14 - plane.speed * 7.5) * dt, -700, 700);
    const y = plane.y + plane.speed * dt;
    const sway = edgeX() + Math.sin(y / 46) * 2.5;
    const x = plane.x + (sway - plane.x) * Math.min(1, dt * 4);
    let heading = plane.heading;
    if (Math.abs(plane.speed) > 12) {
      const course = Math.atan2(y - plane.y, x - plane.x);
      heading += clamp(wrapAngle(course - heading) * 8, -7, 7) * dt;
    }
    moveTo({ x, y }, heading, dt);
    if (Math.abs(plane.speed) < 2 && Math.abs(gap) < 1) rest();
  }

  function stepLand(dt: number) {
    if (!landing || !berth) return rest();
    landing.progress = Math.min(1, landing.progress + dt / landing.seconds);
    const spot = berthPose(berth);
    // Another entry closing can move this one on the page mid-landing, so take the whole flight along.
    const shift = spot.y - landing.spotY;
    if (shift !== 0) {
      landing.spotY = spot.y;
      landing.y += shift;
      plane.y += shift;
      for (const { points } of dashes) for (const point of points) point.y += shift;
      for (const flake of flakes) flake.y += shift;
    }
    const t = 1 - Math.pow(1 - landing.progress, 2.2);
    const finalScale = berth.kind === "title" ? LANDED_SCALE : cruiseScale();
    plane.scale = landing.scale + (finalScale - landing.scale) * t;
    const here = flightPath(landing, spot, landing.reach, t);
    const ahead = flightPath(landing, spot, landing.reach, Math.min(1, t + 0.004));
    const course =
      t < 0.995 ? Math.atan2(ahead.y - here.y, ahead.x - here.x) : spot.heading;
    moveTo(here, course, dt);
    if (landing.progress === 1) rest();
  }

  function draw() {
    const shape = planeShape(plane.bank);
    body.setAttribute("d", shape.body);
    folds.setAttribute("d", shape.folds);
    craft.style.transform = `translate(${plane.x}px, ${plane.y}px) rotate(${plane.heading}rad) scale(${plane.scale})`;

    ink.clearRect(0, 0, viewWidth, viewHeight);
    if (dashes.length === 0 && flakes.length === 0) return;
    ink.lineCap = "round";
    ink.lineWidth = 1;
    ink.strokeStyle = getComputedStyle(trail).color;
    for (const { born, points } of dashes) {
      if (points.length < 2) continue;
      ink.globalAlpha = clamp(1 - (clock - born) / TRAIL_SECONDS, 0, 1) * 0.7;
      ink.beginPath();
      for (const point of points) ink.lineTo(point.x, point.y - window.scrollY);
      ink.stroke();
    }
    flakes.forEach(drawFlake);
  }

  function tick(now: number) {
    const dt = clamp((now - previous) / 1000, 0.001, 0.034);
    previous = now;
    clock += dt;
    if (mode === "follow") stepFollow(dt);
    else if (mode === "glide") stepGlide(dt);
    else if (mode === "land") stepLand(dt);
    else plane.bank *= 1 - Math.min(1, dt * 7);
    dashes = dashes.filter((dash) => clock - dash.born < TRAIL_SECONDS);
    flakes = flakes.filter((flake) => clock - flake.born < FLAKE_SECONDS);
    draw();
    const faded = dashes.length === 0 && flakes.length === 0;
    const done = mode === "rest" && faded && Math.abs(plane.bank) < 0.01;
    frame = done ? 0 : requestAnimationFrame(tick);
  }

  function wake() {
    if (frame) return;
    previous = performance.now();
    frame = requestAnimationFrame(tick);
  }

  function onPointerMove(event: PointerEvent) {
    // After a touch scroll, WebKit reports a mouse move at the last tap even with no mouse attached.
    if (event.pointerType === "touch" || !canHover.matches) return;
    pointer = { x: event.clientX, y: event.clientY };
    if (paused) return;
    const overText = pointer.x >= left && pointer.x <= right;
    if (berth) {
      takeoffFrom ??= pointer;
      const moved = Math.hypot(pointer.x - takeoffFrom.x, pointer.y - takeoffFrom.y);
      if (currentSection() === berth.section && (overText || moved < TAKEOFF_DISTANCE)) return;
    }
    if (isNarrow()) glideTo(pointer.y);
    else followPointer(pointer);
    // Over text any stay in the section counts. In the margin the mouse has to stop first.
    waitToLand(!overText);
  }

  function onScroll() {
    if (paused) return;
    if (berth && isOnScreen(berth)) {
      const landingOnEntry = mode === "land" && berth.kind === "entry";
      if (landingOnEntry || currentSection() === berth.section) return;
    }
    if (pointer && !isNarrow()) followPointer(pointer);
    else glideTo(pointer ? pointer.y : readingHeight());
    waitToLand(true);
  }

  function onEntryOpened({ target: element }: Event) {
    if (paused || !(element instanceof Element)) return;
    landAt({ kind: "entry", element, section: element.closest("section"), heading: Math.PI });
  }

  function onLayoutChange() {
    const resized = measure();
    if (paused) return;
    if (mode === "rest") {
      if (berth) Object.assign(plane, berthPose(berth));
      else if (resized) {
        plane.x = isNarrow()
          ? edgeX()
          : besidePointer({ x: plane.x, y: plane.y - window.scrollY }).x;
      }
    }
    draw();
  }

  measure();
  document.addEventListener(ENTRY_OPENED, onEntryOpened);
  const layout = new ResizeObserver(onLayoutChange);
  layout.observe(document.body);
  window.addEventListener("resize", onLayoutChange);

  if (!still) {
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    if (isNarrow() || !canHover.matches) {
      Object.assign(plane, { x: edgeX(), y: window.scrollY - 20, heading: Math.PI / 2 });
      glideTo(viewHeight * 0.25);
    } else {
      Object.assign(plane, {
        x: -14,
        y: window.scrollY + viewHeight * 0.8,
        heading: -0.6,
        speed: 150,
      });
      followPointer({ x: left - Math.min(margin / 2, 90), y: viewHeight * 0.45 });
    }
    craft.style.visibility = "visible";
    waitToLand(true);
  }

  function halt() {
    cancelAnimationFrame(frame);
    frame = 0;
    window.clearTimeout(landingTimer);
    waitingIn = null;
    berth = null;
    dashes = [];
    flakes = [];
    rest();
    craft.style.visibility = "hidden";
    ink.clearRect(0, 0, viewWidth, viewHeight);
  }

  return {
    pause() {
      const shown = craft.style.visibility === "visible";
      paused = true;
      halt();
      return shown ? { x: plane.x, y: plane.y - window.scrollY, heading: plane.heading } : null;
    },
    resume({ x, y, heading }) {
      paused = false;
      if (still) return;
      Object.assign(plane, { x, y: y + window.scrollY, heading, bank: 0, scale: cruiseScale() });
      craft.style.visibility = "visible";
      if (isNarrow()) glideTo(readingHeight());
      else followPointer({ x, y });
      waitToLand(true);
    },
    stop() {
      halt();
      layout.disconnect();
      document.removeEventListener(ENTRY_OPENED, onEntryOpened);
      window.removeEventListener("resize", onLayoutChange);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("scroll", onScroll);
    },
  };
}
