"use client";

import { useMemo, useState } from "react";
import { WORK } from "./content";

function shuffle<T>(items: T[]) {
  const next = [...items];
  for (let i = next.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [next[i], next[j]] = [next[j], next[i]];
  }
  return next;
}

export default function Arcade() {
  const [round, setRound] = useState(0);
  const [score, setScore] = useState(0);
  const [miss, setMiss] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  const target = WORK[round % WORK.length];
  const choices = useMemo(() => {
    const others = shuffle(WORK.filter((w) => w.slug !== target.slug)).slice(0, 3);
    return shuffle([target, ...others]);
  }, [round, target]);

  function choose(slug: string) {
    if (done) return;
    if (slug !== target.slug) {
      setMiss(slug);
      window.setTimeout(() => setMiss(null), 180);
      return;
    }
    const nextScore = score + 1;
    setScore(nextScore);
    if (nextScore >= 5) {
      setDone(true);
      return;
    }
    setRound((r) => r + 1);
  }

  function replay() {
    setRound(0);
    setScore(0);
    setMiss(null);
    setDone(false);
  }

  return (
    <div className="arcade v2-enter">
      <p className="v2-kicker">arcade</p>
      <h1 className="v2-title">{done ? "five shipped" : `find ${target.name}`}</h1>
      <p className="v2-copy">
        {done
          ? "you found five projects. open any of them, or play the round again."
          : "click the project that matches the name. five correct opens the set."}
      </p>
      <div className="arcade-score">
        <span>score {score}</span>
        <span>round {Math.min(score + 1, 5)} / 5</span>
      </div>
      {!done && (
        <div className="arcade-grid">
          {choices.map((item) => (
            <button
              key={item.slug}
              className="arcade-card"
              data-miss={miss === item.slug ? "" : undefined}
              onClick={() => choose(item.slug)}
            >
              <img src={item.image} alt="" />
              <span>{item.name}</span>
            </button>
          ))}
        </div>
      )}
      {done && (
        <div className="arcade-grid">
          {WORK.map((item) => (
            <button key={item.slug} className="arcade-card" onClick={() => window.open(`/projects/${item.slug}`, "_self")}>
              <img src={item.image} alt="" />
              <span>{item.name}</span>
            </button>
          ))}
        </div>
      )}
      <div className="scrub-controls" style={{ paddingLeft: 0 }}>
        <button onClick={replay}>play again</button>
      </div>
    </div>
  );
}
