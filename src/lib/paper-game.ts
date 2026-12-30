import { clamp, planeShape, wrapAngle, type Point, type Pose } from "@/lib/plane-shape";

export type GameStatus = {
  phase: "ready" | "playing" | "over";
  score: number;
  best: number;
  lives: number;
};

type Mover = Point & { vx: number; vy: number };
type Paper = Mover & { size: number; radius: number; angle: number; spin: number; outline: Path2D; creases: Path2D };
type Shot = Mover & { left: number };
type Scrap = Mover & { angle: number; spin: number; left: number };

const BEST_KEY = "paper-plane-best";
/** Margins narrower than this are too tight to play in, so the game takes the whole screen. */
const MIN_MARGIN = 250;
const LIVES = 3;
const PAPER_SIZES = [
  { radius: 9, speed: 72, points: 100 },
  { radius: 16, speed: 50, points: 50 },
  { radius: 27, speed: 30, points: 20 },
];
const MAX_LARGE_PAPERS = 8;
const SHIP_RADIUS = 7;
const TURN_SPEED = 4.2;
const THRUST = 300;
const TOP_SPEED = 290;
const SHOT_SPEED = 430;
const SHOT_SECONDS = 0.85;
const SHOT_INTERVAL = 0.2;
/** Dragging aims and shoots on its own, so it shoots less often than the keys can. */
const DRAG_SHOT_INTERVAL = 0.36;
const WAVE_SPEEDUP = 0.12;
const SAFE_SECONDS = 2;
/** Stops someone still tapping the fire key from skipping past their score. */
const REPLAY_DELAY = 0.8;

const KEYS: Record<string, "left" | "right" | "thrust" | "fire" | "nothing"> = {
  ArrowLeft: "left",
  KeyA: "left",
  ArrowRight: "right",
  KeyD: "right",
  ArrowUp: "thrust",
  KeyW: "thrust",
  Space: "fire",
  // Easy to hit by accident while flying, and it would scroll the page.
  ArrowDown: "nothing",
};

const between = (low: number, high: number) => low + Math.random() * (high - low);

function readBest() {
  try {
    return Number(localStorage.getItem(BEST_KEY)) || 0;
  } catch {
    return 0;
  }
}

function saveBest(score: number) {
  try {
    localStorage.setItem(BEST_KEY, String(score));
  } catch {
    // Storage can be blocked; the best score then lasts for this visit only.
  }
}

/** A crumpled ball of paper: a jagged outline with a few creases across it. */
function crumple(size: number, at: Point, wave: number): Paper {
  const { radius, speed } = PAPER_SIZES[size];
  const sides = 6 + size * 2;
  const corners = Array.from({ length: sides }, (_, index) => {
    const angle = ((index + between(-0.25, 0.25)) / sides) * Math.PI * 2;
    const reach = radius * between(0.78, 1.08);
    return { x: Math.cos(angle) * reach, y: Math.sin(angle) * reach };
  });
  const outline = new Path2D();
  corners.forEach(({ x, y }) => outline.lineTo(x, y));
  outline.closePath();
  const creases = new Path2D();
  const middle = { x: between(-0.25, 0.25) * radius, y: between(-0.25, 0.25) * radius };
  for (let index = 0; index < corners.length; index += size === 0 ? 3 : 2) {
    const corner = corners[index];
    creases.moveTo(corner.x, corner.y);
    creases.lineTo(middle.x + corner.x * between(0.1, 0.35), middle.y + corner.y * between(0.1, 0.35));
    if (index % 4 === 0) creases.lineTo(middle.x, middle.y);
  }
  const course = between(0, Math.PI * 2);
  const pace = speed * between(0.75, 1.25) * (1 + (wave - 1) * WAVE_SPEEDUP);
  return {
    ...at,
    vx: Math.cos(course) * pace,
    vy: Math.sin(course) * pace,
    size,
    radius,
    angle: between(0, Math.PI * 2),
    spin: between(-0.7, 0.7),
    outline,
    creases,
  };
}

/**
 * Asteroids with the site's paper plane and crumpled paper. Plays in the margin right of
 * `column` when there is room, and full screen otherwise. Returns a function that stops the
 * game and reports where the plane was on screen.
 */
export function startPaperGame({
  field,
  canvas,
  column,
  from,
  onStatus,
  onQuit,
}: {
  field: HTMLElement;
  canvas: HTMLCanvasElement;
  column: Element;
  from: Pose | null;
  onStatus: (status: GameStatus) => void;
  onQuit: () => void;
}): { replay: () => void; stop: () => Pose } {
  const ink = canvas.getContext("2d")!;
  const held = new Set<string>();
  const ship = { x: 0, y: 0, vx: 0, vy: 0, heading: -Math.PI / 2, bank: 0 };
  let status: GameStatus = { phase: "ready", score: 0, best: readBest(), lives: LIVES };
  let left = 0;
  let top = 0;
  let width = 0;
  let height = 0;
  let papers: Paper[] = [];
  let shots: Shot[] = [];
  let scraps: Scrap[] = [];
  let wave = 0;
  let finger: Point | null = null;
  let sinceShot = 0;
  let safeFor = 0;
  let gone = 0;
  let sinceOver = 0;
  let clock = 0;
  let previous = performance.now();
  let frame = 0;

  function report(change: Partial<GameStatus>) {
    status = { ...status, ...change };
    onStatus(status);
  }

  function layOut() {
    const viewWidth = document.documentElement.clientWidth;
    const viewHeight = window.innerHeight;
    const margin = viewWidth - column.getBoundingClientRect().right;
    const fullScreen = margin < MIN_MARGIN;
    left = fullScreen ? 0 : viewWidth - margin + 32;
    top = fullScreen ? 0 : 24;
    width = fullScreen ? viewWidth : margin - 56;
    height = fullScreen ? viewHeight : viewHeight - 24 - 64;
    field.toggleAttribute("data-full", fullScreen);
    document.documentElement.style.overflow = fullScreen ? "hidden" : "";
    Object.assign(field.style, {
      left: `${left}px`,
      top: `${top}px`,
      width: `${width}px`,
      height: `${height}px`,
    });
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
    ink.setTransform(ratio, 0, 0, ratio, 0, 0);
  }

  function dropPapers() {
    wave += 1;
    const room = (width * height) / 60_000;
    const count = Math.min(MAX_LARGE_PAPERS, Math.round(clamp(room, 2, 4)) + wave - 1);
    for (let index = 0; index < count; index += 1) {
      const alongTop = Math.random() < width / (width + height);
      const at = alongTop ? { x: between(0, width), y: 0 } : { x: 0, y: between(0, height) };
      // Everything enters at an edge, so only a plane near one needs papers moved to the far side.
      if (alongTop && ship.y < 130) at.y = height;
      if (!alongTop && ship.x < 130) at.x = width;
      papers.push(crumple(2, at, wave));
    }
  }

  function reset() {
    papers = [];
    shots = [];
    scraps = [];
    wave = 0;
    gone = 0;
    Object.assign(ship, { vx: 0, vy: 0 });
    report({ phase: "ready", score: 0, lives: LIVES });
    dropPapers();
  }

  function begin() {
    if (status.phase !== "ready") return;
    safeFor = SAFE_SECONDS;
    report({ phase: "playing" });
  }

  function replay() {
    if (status.phase !== "over" || sinceOver < REPLAY_DELAY) return;
    Object.assign(ship, { x: width / 2, y: height / 2, heading: -Math.PI / 2 });
    reset();
  }

  function shoot() {
    if (sinceShot < (finger ? DRAG_SHOT_INTERVAL : SHOT_INTERVAL)) return;
    sinceShot = 0;
    const cos = Math.cos(ship.heading);
    const sin = Math.sin(ship.heading);
    shots.push({
      x: ship.x + cos * 12,
      y: ship.y + sin * 12,
      vx: ship.vx * 0.4 + cos * SHOT_SPEED,
      vy: ship.vy * 0.4 + sin * SHOT_SPEED,
      left: SHOT_SECONDS,
    });
  }

  function scatter({ x, y }: Point, count: number) {
    for (let index = 0; index < count; index += 1) {
      const course = between(0, Math.PI * 2);
      const pace = between(25, 110);
      scraps.push({
        x,
        y,
        vx: Math.cos(course) * pace,
        vy: Math.sin(course) * pace,
        angle: course,
        spin: between(-6, 6),
        left: between(0.35, 0.8),
      });
    }
  }

  function drift(thing: Mover, dt: number, edge: number) {
    thing.x += thing.vx * dt;
    thing.y += thing.vy * dt;
    if (thing.x < -edge) thing.x = width + edge;
    else if (thing.x > width + edge) thing.x = -edge;
    if (thing.y < -edge) thing.y = height + edge;
    else if (thing.y > height + edge) thing.y = -edge;
  }

  function steer(dt: number) {
    let turn = Number(held.has("right")) - Number(held.has("left"));
    let thrust = held.has("thrust");
    if (finger) {
      const dx = finger.x - ship.x;
      const dy = finger.y - ship.y;
      turn = clamp(wrapAngle(Math.atan2(dy, dx) - ship.heading) * 4, -1.4, 1.4);
      thrust = Math.hypot(dx, dy) > 60;
    }
    ship.heading += turn * TURN_SPEED * dt;
    ship.bank += (clamp(turn, -1, 1) - ship.bank) * Math.min(1, dt * 9);
    if (thrust) {
      ship.vx += Math.cos(ship.heading) * THRUST * dt;
      ship.vy += Math.sin(ship.heading) * THRUST * dt;
    }
    const slow = Math.exp(-dt * 0.9);
    const speed = Math.hypot(ship.vx, ship.vy);
    const limit = speed > TOP_SPEED ? TOP_SPEED / speed : 1;
    ship.vx *= slow * limit;
    ship.vy *= slow * limit;
    drift(ship, dt, 10);
    if (held.has("fire") || finger) shoot();
  }

  function tear(paper: Paper) {
    papers = papers.filter((other) => other !== paper);
    scatter(paper, 3 + paper.size * 2);
    if (paper.size > 0) papers.push(crumple(paper.size - 1, paper, wave), crumple(paper.size - 1, paper, wave));
  }

  function crash() {
    scatter(ship, 12);
    Object.assign(ship, { vx: 0, vy: 0 });
    const lives = status.lives - 1;
    if (lives > 0) {
      gone = 0.9;
      report({ lives });
      return;
    }
    sinceOver = 0;
    held.clear();
    finger = null;
    const best = Math.max(status.best, status.score);
    if (best > status.best) saveBest(best);
    report({ phase: "over", lives, best });
  }

  function step(dt: number) {
    clock += dt;
    sinceShot += dt;
    sinceOver += dt;
    for (const paper of papers) {
      drift(paper, dt, paper.radius);
      paper.angle += paper.spin * dt;
    }
    for (const scrap of scraps) {
      drift(scrap, dt, 10);
      scrap.angle += scrap.spin * dt;
      scrap.left -= dt;
    }
    scraps = scraps.filter(({ left: remaining }) => remaining > 0);
    for (const shot of shots) {
      drift(shot, dt, 2);
      shot.left -= dt;
    }
    shots = shots.filter(({ left: remaining }) => remaining > 0);

    if (status.phase === "ready") {
      const ease = Math.min(1, dt * 3);
      ship.x += (width / 2 - ship.x) * ease;
      ship.y += (height / 2 - ship.y) * ease;
      ship.heading += wrapAngle(-Math.PI / 2 - ship.heading) * ease;
      ship.bank *= 1 - ease;
      return;
    }
    if (status.phase === "over") return;

    if (gone > 0) {
      gone -= dt;
      if (gone > 0) return;
      Object.assign(ship, { x: width / 2, y: height / 2, heading: -Math.PI / 2, bank: 0 });
      safeFor = SAFE_SECONDS;
    }
    steer(dt);
    safeFor = Math.max(0, safeFor - dt);

    for (const shot of [...shots]) {
      const hit = papers.find((paper) => Math.hypot(paper.x - shot.x, paper.y - shot.y) < paper.radius + 2);
      if (!hit) continue;
      shots = shots.filter((other) => other !== shot);
      tear(hit);
      report({ score: status.score + PAPER_SIZES[hit.size].points });
    }
    if (papers.length === 0) dropPapers();
    if (safeFor > 0) return;
    const struck = papers.find(
      (paper) => Math.hypot(paper.x - ship.x, paper.y - ship.y) < paper.radius * 0.9 + SHIP_RADIUS,
    );
    if (struck) {
      tear(struck);
      crash();
    }
  }

  function draw() {
    const line = getComputedStyle(canvas).color;
    const paperColor = getComputedStyle(field).getPropertyValue("--paper");
    ink.clearRect(0, 0, width, height);
    ink.strokeStyle = line;
    ink.lineJoin = "round";
    ink.lineCap = "round";
    ink.lineWidth = 1;

    for (const paper of papers) {
      ink.save();
      ink.translate(paper.x, paper.y);
      ink.rotate(paper.angle);
      ink.fillStyle = paperColor;
      ink.fill(paper.outline);
      ink.stroke(paper.outline);
      ink.globalAlpha = 0.45;
      ink.stroke(paper.creases);
      ink.restore();
    }
    for (const scrap of scraps) {
      ink.globalAlpha = clamp(scrap.left * 2, 0, 1);
      ink.beginPath();
      ink.moveTo(scrap.x - Math.cos(scrap.angle) * 2.5, scrap.y - Math.sin(scrap.angle) * 2.5);
      ink.lineTo(scrap.x + Math.cos(scrap.angle) * 2.5, scrap.y + Math.sin(scrap.angle) * 2.5);
      ink.stroke();
    }
    ink.globalAlpha = 1;
    ink.lineWidth = 1.5;
    for (const shot of shots) {
      const course = Math.atan2(shot.vy, shot.vx);
      ink.beginPath();
      ink.moveTo(shot.x, shot.y);
      ink.lineTo(shot.x - Math.cos(course) * 5, shot.y - Math.sin(course) * 5);
      ink.stroke();
    }

    if (status.phase === "over" || gone > 0) return;
    const shape = planeShape(ship.bank);
    const body = new Path2D(shape.body);
    ink.save();
    ink.globalAlpha = safeFor > 0 && Math.floor(clock * 7) % 2 === 0 ? 0.35 : 1;
    ink.translate(ship.x, ship.y);
    ink.rotate(ship.heading);
    ink.scale(1.1, 1.1);
    ink.lineWidth = 1;
    ink.fillStyle = paperColor;
    ink.fill(body);
    ink.stroke(body);
    ink.stroke(new Path2D(shape.folds));
    ink.restore();
  }

  function tick(now: number) {
    const dt = clamp((now - previous) / 1000, 0, 0.034);
    previous = now;
    step(dt);
    draw();
    frame = requestAnimationFrame(tick);
  }

  function onKeyDown(event: KeyboardEvent) {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    if (event.key === "Escape") return onQuit();
    const action = KEYS[event.code];
    if (!action) return;
    // Otherwise the page scrolls, or Space presses whichever button has focus.
    event.preventDefault();
    if (event.repeat || action === "nothing") return;
    if (status.phase === "over") {
      if (action === "fire") replay();
      return;
    }
    begin();
    held.add(action);
  }

  function onKeyUp(event: KeyboardEvent) {
    const action = KEYS[event.code];
    if (!action) return;
    event.preventDefault();
    held.delete(action);
  }

  function onPointer(event: PointerEvent) {
    if (event.type === "pointerdown") {
      if (status.phase === "over") return;
      event.preventDefault();
      canvas.setPointerCapture(event.pointerId);
      begin();
    } else if (!finger) return;
    finger = { x: event.clientX - left, y: event.clientY - top };
  }

  function letGo() {
    finger = null;
  }

  function dropControls() {
    held.clear();
    finger = null;
  }

  layOut();
  Object.assign(ship, {
    x: clamp((from?.x ?? left + width / 2) - left, 12, width - 12),
    y: clamp((from?.y ?? top + height / 2) - top, 12, height - 12),
    heading: from?.heading ?? -Math.PI / 2,
  });
  reset();
  frame = requestAnimationFrame(tick);

  window.addEventListener("keydown", onKeyDown, true);
  window.addEventListener("keyup", onKeyUp, true);
  window.addEventListener("blur", dropControls);
  window.addEventListener("resize", layOut);
  canvas.addEventListener("pointerdown", onPointer);
  canvas.addEventListener("pointermove", onPointer);
  canvas.addEventListener("pointerup", letGo);
  canvas.addEventListener("pointercancel", letGo);

  return {
    replay,
    stop() {
      cancelAnimationFrame(frame);
      window.removeEventListener("keydown", onKeyDown, true);
      window.removeEventListener("keyup", onKeyUp, true);
      window.removeEventListener("blur", dropControls);
      window.removeEventListener("resize", layOut);
      canvas.removeEventListener("pointerdown", onPointer);
      canvas.removeEventListener("pointermove", onPointer);
      canvas.removeEventListener("pointerup", letGo);
      canvas.removeEventListener("pointercancel", letGo);
      document.documentElement.style.overflow = "";
      return { x: ship.x + left, y: ship.y + top, heading: ship.heading };
    },
  };
}
