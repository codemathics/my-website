"use client";

import { useEffect, useState } from "react";
import { WORK } from "./content";

type Room = {
  id: string;
  label: string;
  x: number;
  y: number;
  w: number;
  h: number;
  copy: string;
};

const ROOMS: Room[] = [
  { id: "studio", label: "studio", x: 8, y: 10, w: 34, h: 36, copy: "product designer and creative director. san francisco and dubai." },
  { id: "work", label: "work", x: 50, y: 8, w: 42, h: 40, copy: "the shipped work. walk in, then open a project." },
  { id: "films", label: "films", x: 8, y: 54, w: 38, h: 36, copy: "short films, reels, and talks live on youtube." },
  { id: "shelf", label: "shelf", x: 54, y: 56, w: 38, h: 34, copy: "books on design, product, film, and taste." },
];

function center(room: Room) {
  return { x: room.x + room.w / 2, y: room.y + room.h / 2 };
}

export default function Walk() {
  const [here, setHere] = useState("studio");
  const [picked, setPicked] = useState<string | null>(null);
  const room = ROOMS.find((r) => r.id === here) ?? ROOMS[0];
  const pos = center(room);
  const project = WORK.find((w) => w.slug === picked);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (/^(INPUT|TEXTAREA|SELECT)$/.test((e.target as HTMLElement).tagName)) return;
      const order = ROOMS.map((r) => r.id);
      const i = order.indexOf(here);
      const key = e.key.toLowerCase();
      if (key === "d" || key === "s") {
        e.preventDefault();
        setHere(order[(i + 1) % order.length]);
        setPicked(null);
      } else if (key === "a" || key === "w") {
        e.preventDefault();
        setHere(order[(i - 1 + order.length) % order.length]);
        setPicked(null);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [here]);

  return (
    <div className="walk v2-enter">
      <div className="walk-hud">
        <div>
          <p className="v2-kicker">walk</p>
          <h1 className="v2-title">two cities, four rooms</h1>
        </div>
        <p className="v2-copy">wasd or click a room. you are in {room.label}.</p>
      </div>
      <div className="walk-map">
        {ROOMS.map((r) => (
          <button
            key={r.id}
            className="walk-room"
            data-here={r.id === here ? "" : undefined}
            style={{ left: `${r.x}%`, top: `${r.y}%`, width: `${r.w}%`, height: `${r.h}%` }}
            onClick={() => {
              setHere(r.id);
              setPicked(null);
            }}
          >
            {r.label}
          </button>
        ))}
        <span className="walk-player" style={{ left: `${pos.x}%`, top: `${pos.y}%` }} />
      </div>
      <div className="walk-room-panel">
        <p className="v2-copy">{project ? project.line : room.copy}</p>
        {here === "work" && (
          <div className="walk-links">
            {WORK.map((item) => (
              <button key={item.slug} onClick={() => setPicked(item.slug)}>
                {item.name}
              </button>
            ))}
          </div>
        )}
        {here === "films" && (
          <div className="walk-links">
            <button onClick={() => window.open("https://youtube.com/@codemathics", "_blank")}>
              open youtube
            </button>
          </div>
        )}
        {here === "shelf" && (
          <div className="walk-links">
            <button onClick={() => { window.location.href = "/books"; }}>open the shelf</button>
          </div>
        )}
      </div>
    </div>
  );
}
