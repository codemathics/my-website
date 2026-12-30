"use client";

import { useEffect, useRef, useState } from "react";
import { WORK } from "./content";

export default function Scrub() {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const dragX = useRef<number | null>(null);
  const project = WORK[index];

  useEffect(() => {
    if (!playing) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setPlaying(false);
      return;
    }
    const id = window.setInterval(() => {
      setIndex((i) => (i + 1) % WORK.length);
    }, 1400);
    return () => window.clearInterval(id);
  }, [playing]);

  return (
    <div className="scrub v2-enter">
      <div className="scrub-head">
        <p className="v2-kicker">scrub</p>
        <h1 className="v2-title">the work, as a reel</h1>
        <p className="v2-copy">drag the frame sideways, or press play. the open frame is the project.</p>
      </div>
      <div className="scrub-stage">
        <div
          className="scrub-frame"
          onPointerDown={(e) => {
            dragX.current = e.clientX;
            setPlaying(false);
          }}
          onPointerUp={(e) => {
            if (dragX.current == null) return;
            const dx = e.clientX - dragX.current;
            dragX.current = null;
            if (Math.abs(dx) < 40) return;
            setIndex((i) => (dx < 0 ? (i + 1) % WORK.length : (i - 1 + WORK.length) % WORK.length));
          }}
        >
          <img src={project.image} alt={project.name} draggable={false} />
          <div className="scrub-meta">
            <h2 className="v2-title" style={{ fontSize: 22 }}>{project.name}</h2>
            <p className="v2-copy">{project.line}</p>
          </div>
        </div>
      </div>
      <div className="scrub-controls">
        <button onClick={() => setPlaying((p) => !p)}>{playing ? "pause" : "play"}</button>
        <button onClick={() => setIndex((i) => (i - 1 + WORK.length) % WORK.length)}>previous</button>
        <button onClick={() => setIndex((i) => (i + 1) % WORK.length)}>next</button>
      </div>
      <div className="scrub-rail">
        {WORK.map((item, i) => (
          <button
            key={item.slug}
            className="scrub-thumb"
            data-active={i === index ? "" : undefined}
            onClick={() => {
              setPlaying(false);
              setIndex(i);
            }}
          >
            <img src={item.image} alt="" />
            <span>{item.name}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
