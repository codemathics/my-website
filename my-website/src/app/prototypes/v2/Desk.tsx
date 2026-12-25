"use client";

import { useRef, useState } from "react";
import { PORTRAIT, WORK } from "./content";

const START = [
  { x: 28, y: 28 },
  { x: 220, y: 64 },
  { x: 420, y: 24 },
  { x: 80, y: 220 },
  { x: 280, y: 250 },
  { x: 500, y: 210 },
];

export default function Desk() {
  const boardRef = useRef<HTMLDivElement>(null);
  const [pos, setPos] = useState(START);
  const [open, setOpen] = useState(0);
  const drag = useRef<{ i: number; dx: number; dy: number } | null>(null);

  function onPointerDown(i: number, e: React.PointerEvent<HTMLButtonElement>) {
    const board = boardRef.current;
    if (!board) return;
    const rect = board.getBoundingClientRect();
    drag.current = {
      i,
      dx: e.clientX - rect.left - pos[i].x,
      dy: e.clientY - rect.top - pos[i].y,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  }

  function onPointerMove(e: React.PointerEvent<HTMLDivElement>) {
    const active = drag.current;
    const board = boardRef.current;
    if (!active || !board) return;
    const rect = board.getBoundingClientRect();
    const x = Math.max(8, Math.min(rect.width - 176, e.clientX - rect.left - active.dx));
    const y = Math.max(8, Math.min(rect.height - 140, e.clientY - rect.top - active.dy));
    setPos((prev) => prev.map((p, i) => (i === active.i ? { x, y } : p)));
  }

  function onPointerUp() {
    drag.current = null;
  }

  const project = WORK[open];

  return (
    <div className="desk v2-enter">
      <div className="desk-top">
        <div>
          <p className="v2-kicker">desk</p>
          <h1 className="v2-title">clement hugbo</h1>
          <p className="v2-copy">
            drag the work around. click a card to open it.
          </p>
        </div>
        <img className="desk-portrait" src={PORTRAIT} alt="clement hugbo" />
      </div>
      <div
        className="desk-board"
        ref={boardRef}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
      >
        {WORK.map((item, i) => (
          <button
            key={item.slug}
            className="desk-card"
            style={{ left: pos[i].x, top: pos[i].y }}
            onPointerDown={(e) => onPointerDown(i, e)}
            onClick={() => setOpen(i)}
          >
            <img src={item.image} alt="" />
            <span>{item.name}</span>
          </button>
        ))}
        <aside className="desk-panel">
          <h2>{project.name}</h2>
          <p>{project.line}</p>
        </aside>
      </div>
    </div>
  );
}
