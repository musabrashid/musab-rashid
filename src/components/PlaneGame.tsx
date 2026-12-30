"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import { startPaperGame, type GameStatus } from "@/lib/paper-game";
import type { PaperPlaneControls } from "@/lib/paper-plane";

/** The small button in the corner, and the game it opens. The page's plane becomes the player's. */
export function PlaneGame({ plane }: { plane: RefObject<PaperPlaneControls | null> }) {
  const [status, setStatus] = useState<GameStatus | null>(null);
  const fieldRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const gameRef = useRef<ReturnType<typeof startPaperGame> | null>(null);

  function quit() {
    if (!gameRef.current) return;
    const pose = gameRef.current.stop();
    gameRef.current = null;
    plane.current?.resume(pose);
    setStatus(null);
    buttonRef.current?.focus({ preventScroll: true });
  }

  function play() {
    const field = fieldRef.current;
    const canvas = canvasRef.current;
    const column = document.querySelector("#experience .section-grid");
    if (!field || !canvas || !column) return;
    gameRef.current = startPaperGame({
      field,
      canvas,
      column,
      from: plane.current?.pause() ?? null,
      onStatus: setStatus,
      onQuit: quit,
    });
    buttonRef.current?.blur();
  }

  useEffect(
    () => () => {
      gameRef.current?.stop();
      gameRef.current = null;
    },
    [],
  );

  return (
    <>
      <div ref={fieldRef} className="game-field" data-playing={status ? "" : undefined}>
        <canvas
          ref={canvasRef}
          className="game-canvas"
          role="img"
          aria-label="Paper plane game. Fly with the arrow keys and shoot crumpled paper with Space."
        />
        {status && (
          <>
            <div className="game-score">
              <span className="text-ink">{status.score.toLocaleString("en-US")}</span>
              <span>
                {status.lives} {status.lives === 1 ? "plane" : "planes"}
              </span>
            </div>
            {status.phase === "ready" && (
              <p className="game-note">
                <span className="game-keys">Arrow keys to fly, Space to shoot.</span>
                <span className="game-touch">Hold and drag to fly. It shoots for you.</span>
              </p>
            )}
            {status.phase === "over" && (
              <div className="game-note" role="status">
                <p className="text-ink">{status.score.toLocaleString("en-US")} points</p>
                <p>Your best is {status.best.toLocaleString("en-US")}</p>
                <button type="button" className="game-button mt-3" onClick={() => gameRef.current?.replay()}>
                  Play again
                </button>
              </div>
            )}
          </>
        )}
      </div>
      <button
        ref={buttonRef}
        type="button"
        className="game-button game-toggle"
        onClick={status ? quit : play}
      >
        {status ? "Quit game" : "Press to play"}
      </button>
    </>
  );
}
