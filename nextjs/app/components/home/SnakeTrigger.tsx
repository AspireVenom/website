"use client";

import { useState, type ComponentType } from "react";

type GameProps = { onClose: () => void };

/** Loads the snake game only when someone asks for it. Zero first-load cost. */
export default function SnakeTrigger() {
  const [Game, setGame] = useState<ComponentType<GameProps> | null>(null);
  return (
    <>
      <button
        type="button"
        onClick={async () => {
          const mod = await import("./SnakeGame");
          setGame(() => mod.default);
        }}
      >
        insert coin ▸
      </button>
      {Game ? <Game onClose={() => setGame(null)} /> : null}
    </>
  );
}
