"use client";

import { Suspense, useLayoutEffect, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Desk from "./Desk";
import Walk from "./Walk";
import Arcade from "./Arcade";
import Scrub from "./Scrub";
import "./prototype.css";

const VARIANTS = [
  { name: "Desk", render: () => <Desk /> },
  { name: "Scrub", render: () => <Scrub /> },
  { name: "Walk", render: () => <Walk /> },
  { name: "Arcade", render: () => <Arcade /> },
];

function Harness() {
  const params = useSearchParams();
  const router = useRouter();
  const initial = Math.min(
    VARIANTS.length - 1,
    Math.max(0, (parseInt(params.get("v") || "1", 10) || 1) - 1)
  );
  const [current, setCurrent] = useState(initial);
  const [mountKey, setMountKey] = useState(0);
  const pickerRef = useRef<HTMLElement>(null);
  const highlightRef = useRef<HTMLSpanElement>(null);
  const itemRefs = useRef<Array<HTMLButtonElement | null>>([]);

  function moveHighlight() {
    const el = itemRefs.current[current];
    const highlight = highlightRef.current;
    if (!el || !highlight) return;
    highlight.style.width = `${el.offsetWidth}px`;
    highlight.style.transform = `translateX(${el.offsetLeft}px)`;
  }

  useLayoutEffect(() => {
    moveHighlight();
  }, [current]);

  useLayoutEffect(() => {
    const picker = pickerRef.current;
    const id = requestAnimationFrame(() => {
      requestAnimationFrame(() => picker?.setAttribute("data-ready", ""));
    });
    const onResize = () => moveHighlight();
    window.addEventListener("resize", onResize);
    return () => {
      cancelAnimationFrame(id);
      window.removeEventListener("resize", onResize);
    };
  }, [current]);

  function setActive(i: number) {
    if (i < 0 || i >= VARIANTS.length) return;
    setCurrent(i);
    setMountKey((k) => k + 1);
    const url = new URL(window.location.href);
    url.searchParams.set("v", String(i + 1));
    router.replace(`${url.pathname}${url.search}`, { scroll: false });
  }

  function replay() {
    setMountKey((k) => k + 1);
  }

  useLayoutEffect(() => {
    function onKey(e: KeyboardEvent) {
      const target = e.target as HTMLElement;
      if (/^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName) || target.isContentEditable) return;
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const num = parseInt(e.key, 10);
      if (num >= 1 && num <= VARIANTS.length) setActive(num - 1);
      else if (e.key === "ArrowRight") setActive((current + 1) % VARIANTS.length);
      else if (e.key === "ArrowLeft") setActive((current - 1 + VARIANTS.length) % VARIANTS.length);
      else if (e.key === "r" || e.key === "R") replay();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [current]);

  const Variant = VARIANTS[current];

  return (
    <div className="v2-stage">
      <div key={mountKey}>{Variant.render()}</div>
      <nav ref={pickerRef} className="proto-picker" data-position="top" aria-label="Prototype variants">
        <span ref={highlightRef} className="proto-picker-highlight" aria-hidden="true" />
        {VARIANTS.map((variant, i) => (
          <button
            key={variant.name}
            ref={(el) => {
              itemRefs.current[i] = el;
            }}
            className="proto-picker-item"
            data-active={i === current ? "" : undefined}
            aria-current={i === current ? "true" : undefined}
            onClick={() => setActive(i)}
          >
            {variant.name}
          </button>
        ))}
        <span className="proto-picker-divider" aria-hidden="true" />
        <button className="proto-picker-item proto-picker-replay" aria-label="Replay animation (R)" onClick={replay}>
          ↻
        </button>
      </nav>
    </div>
  );
}

export default function PrototypeV2Page() {
  return (
    <Suspense fallback={null}>
      <Harness />
    </Suspense>
  );
}
