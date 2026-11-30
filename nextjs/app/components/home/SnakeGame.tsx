"use client";

import { useEffect, useRef, useState } from "react";

const CELLS = 20;
const SIZE = 400;
const CELL = SIZE / CELLS;
type Pt = { x: number; y: number };

function css(name: string, fallback: string) {
  if (typeof window === "undefined") return fallback;
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim() || fallback;
}

export default function SnakeGame({ onClose }: { onClose: () => void }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [score, setScore] = useState(0);
  const [over, setOver] = useState(false);
  const [round, setRound] = useState(0);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    const opener = document.activeElement as HTMLElement | null;
    dialog.showModal();
    const handleClose = () => {
      onClose();
      opener?.focus();
    };
    dialog.addEventListener("close", handleClose);
    return () => dialog.removeEventListener("close", handleClose);
  }, [onClose]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const ink = css("--ink", "#16140f");
    const accent = css("--accent", "#c2410c");
    const rule = css("--rule", "#d9d1c2");
    const paper = css("--paper", "#f4f0e8");

    let snake: Pt[] = [{ x: 10, y: 10 }];
    let dir: Pt = { x: 1, y: 0 };
    let pending: Pt | null = null;
    const rand = () => ({ x: Math.floor(Math.random() * CELLS), y: Math.floor(Math.random() * CELLS) });
    let food = rand();
    let pts = 0;
    let started = false;
    setScore(0);
    setOver(false);

    const draw = () => {
      ctx.fillStyle = paper;
      ctx.fillRect(0, 0, SIZE, SIZE);
      ctx.strokeStyle = rule;
      ctx.lineWidth = 1;
      for (let i = 0; i <= CELLS; i++) {
        ctx.beginPath();
        ctx.moveTo(i * CELL, 0); ctx.lineTo(i * CELL, SIZE);
        ctx.moveTo(0, i * CELL); ctx.lineTo(SIZE, i * CELL);
        ctx.stroke();
      }
      ctx.fillStyle = accent;
      ctx.fillRect(food.x * CELL + 3, food.y * CELL + 3, CELL - 6, CELL - 6);
      snake.forEach((s, i) => {
        ctx.fillStyle = ink;
        ctx.globalAlpha = i === 0 ? 1 : 0.8;
        ctx.fillRect(s.x * CELL + 1, s.y * CELL + 1, CELL - 2, CELL - 2);
      });
      ctx.globalAlpha = 1;
    };

    const tick = () => {
      if (!started) return;
      if (pending && !(pending.x === -dir.x && pending.y === -dir.y)) dir = pending;
      pending = null;
      const head = { x: snake[0].x + dir.x, y: snake[0].y + dir.y };
      if (head.x < 0 || head.y < 0 || head.x >= CELLS || head.y >= CELLS || snake.some((s) => s.x === head.x && s.y === head.y)) {
        clearInterval(timer);
        setOver(true);
        return;
      }
      snake = [head, ...snake];
      if (head.x === food.x && head.y === food.y) {
        pts += 1;
        setScore(pts);
        food = rand();
      } else {
        snake.pop();
      }
      draw();
    };

    const keys: Record<string, Pt> = {
      arrowup: { x: 0, y: -1 }, w: { x: 0, y: -1 },
      arrowdown: { x: 0, y: 1 }, s: { x: 0, y: 1 },
      arrowleft: { x: -1, y: 0 }, a: { x: -1, y: 0 },
      arrowright: { x: 1, y: 0 }, d: { x: 1, y: 0 },
    };
    const onKey = (e: KeyboardEvent) => {
      const next = keys[e.key.toLowerCase()];
      if (next) {
        e.preventDefault();
        pending = next;
        started = true;
      }
    };
    let sx: number | null = null;
    let sy: number | null = null;
    const onStart = (e: TouchEvent) => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; };
    const onEnd = (e: TouchEvent) => {
      if (sx === null || sy === null) return;
      const dx = e.changedTouches[0].clientX - sx;
      const dy = e.changedTouches[0].clientY - sy;
      if (Math.max(Math.abs(dx), Math.abs(dy)) > 24) {
        pending = Math.abs(dx) > Math.abs(dy) ? { x: Math.sign(dx), y: 0 } : { x: 0, y: Math.sign(dy) };
        started = true;
      }
      sx = sy = null;
    };

    draw();
    const timer = setInterval(tick, 110);
    window.addEventListener("keydown", onKey);
    canvas.addEventListener("touchstart", onStart, { passive: true });
    canvas.addEventListener("touchend", onEnd);
    return () => {
      clearInterval(timer);
      window.removeEventListener("keydown", onKey);
      canvas.removeEventListener("touchstart", onStart);
      canvas.removeEventListener("touchend", onEnd);
    };
  }, [round]);

  return (
    <dialog
      ref={dialogRef}
      className="snake-dialog"
      aria-labelledby="snake-title"
      onClick={(e) => {
        if (e.target === dialogRef.current) dialogRef.current?.close();
      }}
    >
      <button type="button" className="snake-close" aria-label="Close game" onClick={() => dialogRef.current?.close()}>
        ×
      </button>
      <h2 id="snake-title">Snake</h2>
      <canvas ref={canvasRef} width={SIZE} height={SIZE} aria-label={`Snake game. Score ${score}.`} />
      <p aria-live="polite" className="tnum">
        {over ? `Game over · score ${score}` : `Score ${score}`}
      </p>
      {over ? (
        <button type="button" className="btn snake-again" onClick={() => setRound((n) => n + 1)}>
          Play again
        </button>
      ) : null}
      <p>Press an arrow key, WASD, or swipe to start. Esc to close.</p>
    </dialog>
  );
}
