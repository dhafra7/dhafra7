"use client";
import { useCallback, useEffect, useRef, useState } from "react";

// A 40 second game version of a Dalma pearl dive.
// Hold to dive and gather oysters on the seabed. Let go and the crew pulls you up.
// Watch your breath: run out and you drop the basket.
// Dalma Island was a pearling centre of the Gulf; divers went down on a rope with a stone weight.

export const DIVE_SECONDS = 40;
const BREATH_DRAIN = 0.19;
const BREATH_FILL = 0.65;
const GATHER_EVERY = 0.7;
const BASKET_MAX = 6;

type Phase = "ready" | "countdown" | "play" | "done";

interface Sim {
  phase: Phase;
  t: number;
  countdown: number;
  depth: number; // 0 surface .. 1 seabed
  breath: number; // 0..1
  basket: number;
  landed: number;
  gather: number;
  holding: boolean;
  stunned: number; // seconds before the diver can go down again
  blackouts: number;
  flash: string;
  flashT: number;
  bubbles: { x: number; y: number; r: number }[];
}

const W = 960, H = 420;
const SURFACE = 110, SEABED = 372;
const DIVER_X = 470;

function fresh(): Sim {
  return { phase: "ready", t: 0, countdown: 3, depth: 0, breath: 1, basket: 0, landed: 0, gather: 0, holding: false, stunned: 0, blackouts: 0, flash: "", flashT: 0, bubbles: [] };
}

export default function PearlDiveGame({ onFinish }: { onFinish: (oysters: number, blackouts: number) => void }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const sim = useRef<Sim>(fresh());
  const finished = useRef(false);
  const [hud, setHud] = useState({ phase: "ready" as Phase, left: DIVE_SECONDS, breath: 1, basket: 0, landed: 0 });

  const press = useCallback(() => {
    const s = sim.current;
    if (s.phase === "ready") { s.phase = "countdown"; return; }
    if (s.phase === "play") s.holding = true;
  }, []);
  const release = useCallback(() => { sim.current.holding = false; }, []);

  useEffect(() => {
    const down = (e: KeyboardEvent) => { if (e.code === "Space" || e.code === "Enter") { e.preventDefault(); if (!e.repeat) press(); } };
    const up = (e: KeyboardEvent) => { if (e.code === "Space" || e.code === "Enter") release(); };
    window.addEventListener("keydown", down);
    window.addEventListener("keyup", up);
    return () => { window.removeEventListener("keydown", down); window.removeEventListener("keyup", up); };
  }, [press, release]);

  useEffect(() => {
    const ctx = canvas.current!.getContext("2d")!;
    let last = performance.now(), raf = 0, hudT = 0;
    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const s = sim.current;
      update(s, dt);
      draw(ctx, s, now / 1000);
      hudT += dt;
      if (hudT > 0.08 || s.phase === "done") {
        hudT = 0;
        setHud({ phase: s.phase, left: Math.max(0, DIVE_SECONDS - s.t), breath: s.breath, basket: s.basket, landed: s.landed });
      }
      if (s.phase === "done" && !finished.current) {
        finished.current = true;
        setTimeout(() => onFinish(s.landed, s.blackouts), 900);
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [onFinish]);

  const label =
    hud.phase === "ready" ? "Start" :
    hud.phase === "countdown" ? "Get ready" :
    hud.phase === "done" ? "Finished" : "Hold to dive";

  return (
    <div className="game">
      <div className="game-hud">
        <span><small>Time left</small><strong>{hud.left.toFixed(1)}s</strong></span>
        <span><small>Oysters landed</small><strong>{hud.landed}</strong></span>
        <span><small>In basket</small><strong>{hud.basket} / {BASKET_MAX}</strong></span>
        <span className="game-slosh" aria-label="Breath meter">
          <small>Breath</small>
          <span className="game-slosh-bar game-breath-bar"><span style={{ width: `${Math.round(hud.breath * 100)}%` }} data-hot={hud.breath < 0.28 ? "true" : undefined} /></span>
        </span>
      </div>
      <canvas
        ref={canvas}
        width={W}
        height={H}
        className="game-canvas"
        aria-label="Pearl Dive game. Hold Space or the button to dive."
        onPointerDown={(e) => { e.preventDefault(); press(); }}
        onPointerUp={release}
        onPointerLeave={release}
      />
      <div className="game-controls">
        <button
          type="button"
          className="btn game-btn"
          disabled={hud.phase === "countdown" || hud.phase === "done"}
          onPointerDown={(e) => { e.preventDefault(); press(); }}
          onPointerUp={release}
          onPointerLeave={release}
          onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") e.preventDefault(); }}
        >
          {label}
        </button>
        <p className="game-tip">
          Hold to dive and gather oysters on the seabed. Let go to come up and land them. If your breath runs out, you drop the basket. Keyboard: Space.
        </p>
      </div>
    </div>
  );
}

function update(s: Sim, dt: number) {
  if (s.flashT > 0) s.flashT -= dt;
  for (const b of s.bubbles) { b.y -= 60 * dt; b.x += Math.sin(b.y / 9) * 0.4; }
  s.bubbles = s.bubbles.filter((b) => b.y > SURFACE);
  if (s.phase === "ready" || s.phase === "done") return;
  if (s.phase === "countdown") {
    s.countdown -= dt;
    if (s.countdown <= 0) { s.phase = "play"; s.flash = "Dive!"; s.flashT = 0.8; }
    return;
  }
  s.t += dt;
  if (s.t >= DIVE_SECONDS) { s.phase = "done"; s.flash = "Time!"; s.flashT = 2; s.holding = false; return; }
  if (s.stunned > 0) s.stunned -= dt;
  const down = s.holding && s.stunned <= 0;
  s.depth = Math.max(0, Math.min(1, s.depth + (down ? 0.95 : -1.5) * dt));
  const underwater = s.depth > 0.02;
  if (underwater) {
    s.breath = Math.max(0, s.breath - BREATH_DRAIN * dt);
    if (Math.random() < dt * 4) s.bubbles.push({ x: DIVER_X + 6, y: SURFACE + 20 + s.depth * (SEABED - SURFACE - 70), r: 2 + Math.random() * 3 });
  } else {
    s.breath = Math.min(1, s.breath + BREATH_FILL * dt);
    if (s.basket > 0) {
      s.landed += s.basket;
      s.flash = `+${s.basket} oyster${s.basket > 1 ? "s" : ""}`;
      s.flashT = 0.9;
      s.basket = 0;
    }
  }
  if (s.depth >= 1 && down) {
    s.gather += dt;
    if (s.gather >= GATHER_EVERY && s.basket < BASKET_MAX) { s.basket += 1; s.gather = 0; }
  } else s.gather = 0;
  if (s.breath <= 0 && underwater && s.stunned <= 0) {
    s.blackouts += 1;
    s.basket = 0;
    s.stunned = 1.6;
    s.holding = false;
    s.flash = "Out of breath! Basket lost";
    s.flashT = 1.6;
  }
}

function draw(c: CanvasRenderingContext2D, s: Sim, now: number) {
  // Sky
  const sky = c.createLinearGradient(0, 0, 0, SURFACE);
  sky.addColorStop(0, "#fbe2c9");
  sky.addColorStop(1, "#f6efe6");
  c.fillStyle = sky; c.fillRect(0, 0, W, SURFACE);
  c.fillStyle = "#f7b58e"; c.beginPath(); c.arc(170, 52, 28, 0, Math.PI * 2); c.fill();
  // Island on the horizon
  c.fillStyle = "#e3c08f";
  c.beginPath(); c.moveTo(700, SURFACE); c.quadraticCurveTo(800, SURFACE - 30, 920, SURFACE); c.fill();
  c.strokeStyle = "#7d8f5a"; c.lineWidth = 3;
  for (const px of [770, 805, 850]) { c.beginPath(); c.moveTo(px, SURFACE - 14); c.lineTo(px + 2, SURFACE - 34); c.stroke(); c.beginPath(); c.arc(px + 2, SURFACE - 36, 7, Math.PI, 0); c.stroke(); }
  // Sea
  const sea = c.createLinearGradient(0, SURFACE, 0, H);
  sea.addColorStop(0, "#5fb3c9");
  sea.addColorStop(1, "#1f5d73");
  c.fillStyle = sea; c.fillRect(0, SURFACE, W, H - SURFACE);
  // Light rays
  c.fillStyle = "#ffffff10";
  for (let i = 0; i < 5; i++) { const x = 120 + i * 190 + Math.sin(now * 0.4 + i) * 20; c.beginPath(); c.moveTo(x, SURFACE); c.lineTo(x + 50, SURFACE); c.lineTo(x - 30, H); c.lineTo(x - 90, H); c.fill(); }
  // Waves
  c.strokeStyle = "#ffffff80"; c.lineWidth = 2; c.beginPath();
  for (let x = 0; x <= W; x += 12) c.lineTo(x, SURFACE + Math.sin(x / 30 + now * 2) * 2.5);
  c.stroke();
  // Seabed and oysters
  c.fillStyle = "#d9b98a";
  c.beginPath(); c.moveTo(0, SEABED); for (let x = 0; x <= W; x += 40) c.lineTo(x, SEABED + Math.sin(x / 70) * 6); c.lineTo(W, H); c.lineTo(0, H); c.fill();
  for (let i = 0; i < 9; i++) {
    const ox = 330 + i * 32, oy = SEABED + 6 + (i % 2) * 6;
    c.fillStyle = "#8b7b6a"; c.beginPath(); c.ellipse(ox, oy, 11, 6, -0.3, 0, Math.PI * 2); c.fill();
    c.strokeStyle = "#6c5d4f"; c.lineWidth = 1; c.beginPath(); c.ellipse(ox, oy, 7, 3, -0.3, 0, Math.PI * 2); c.stroke();
  }
  // Dhow
  const bob = Math.sin(now * 1.6) * 2;
  c.save(); c.translate(DIVER_X - 10, SURFACE - 4 + bob);
  c.fillStyle = "#7a4a28";
  c.beginPath(); c.moveTo(-120, -14); c.lineTo(110, -18); c.quadraticCurveTo(70, 14, -90, 10); c.closePath(); c.fill();
  c.strokeStyle = "#5a3a22"; c.lineWidth = 4; c.beginPath(); c.moveTo(-10, -16); c.lineTo(-4, -96); c.stroke();
  c.fillStyle = "#f6f1ea"; c.beginPath(); c.moveTo(-2, -92); c.quadraticCurveTo(60, -60, 50, -22); c.lineTo(-2, -24); c.closePath(); c.fill();
  // Crew puller (seib)
  c.fillStyle = "#ffffff"; c.fillRect(20, -44, 12, 28);
  c.fillStyle = "#c58c5c"; c.beginPath(); c.arc(26, -50, 7, 0, Math.PI * 2); c.fill();
  c.restore();
  // Rope and diver
  const dy = SURFACE + 18 + s.depth * (SEABED - SURFACE - 60);
  c.strokeStyle = "#e8d3a6"; c.lineWidth = 2; c.beginPath(); c.moveTo(DIVER_X, SURFACE - 8 + bob); c.lineTo(DIVER_X, dy - 20); c.stroke();
  drawDiver(c, dy, s, now);
  for (const b of s.bubbles) { c.strokeStyle = "#ffffffb0"; c.lineWidth = 1.5; c.beginPath(); c.arc(b.x, b.y, b.r, 0, Math.PI * 2); c.stroke(); }

  if (s.flashT > 0 && s.flash) {
    c.globalAlpha = Math.min(1, s.flashT * 2);
    c.fillStyle = s.flash.startsWith("Out") || s.flash === "Time!" ? "#b23d13" : "#2a0f06";
    c.font = "800 40px Montserrat, sans-serif"; c.textAlign = "center";
    c.fillText(s.flash, W / 2, 70);
    c.globalAlpha = 1;
  }
  if (s.phase === "ready") overlay(c, "Pearl Dive", "Press Start to play");
  if (s.phase === "countdown") overlay(c, String(Math.max(1, Math.ceil(s.countdown))), "Get ready");
}

function drawDiver(c: CanvasRenderingContext2D, y: number, s: Sim, now: number) {
  const kick = Math.sin(now * 8) * (s.depth > 0.02 && s.depth < 1 ? 6 : 2);
  c.save(); c.translate(DIVER_X, y);
  // Legs
  c.strokeStyle = "#a36d45"; c.lineWidth = 6; c.lineCap = "round";
  c.beginPath(); c.moveTo(-3, 14); c.lineTo(-6 + kick, 40); c.moveTo(3, 14); c.lineTo(6 - kick, 40); c.stroke();
  // Body (short wizar), arms on rope
  c.fillStyle = "#f6f1ea"; c.beginPath(); c.roundRect(-9, 4, 18, 14, 3); c.fill();
  c.fillStyle = "#b07a50"; c.beginPath(); c.roundRect(-9, -16, 18, 22, 6); c.fill();
  c.strokeStyle = "#b07a50"; c.lineWidth = 5; c.beginPath(); c.moveTo(-7, -12); c.lineTo(-2, -28); c.moveTo(7, -12); c.lineTo(2, -26); c.stroke();
  // Head with nose clip
  c.fillStyle = "#b07a50"; c.beginPath(); c.arc(0, -24, 8, 0, Math.PI * 2); c.fill();
  c.fillStyle = "#2a0f06"; c.fillRect(5, -25, 4, 3);
  // Basket at the waist
  c.fillStyle = "#c9a24b"; c.beginPath(); c.roundRect(8, 2, 14, 16, 3); c.fill();
  c.fillStyle = "#6c5d4f";
  for (let i = 0; i < Math.min(s.basket, 6); i++) { c.beginPath(); c.arc(12 + (i % 2) * 6, 6 + Math.floor(i / 2) * 4, 2.4, 0, Math.PI * 2); c.fill(); }
  c.restore();
}

function overlay(c: CanvasRenderingContext2D, big: string, small: string) {
  c.fillStyle = "#2a0f06cc"; c.fillRect(0, 0, W, H);
  c.fillStyle = "#fff"; c.textAlign = "center";
  c.font = "800 64px Montserrat, sans-serif"; c.fillText(big, W / 2, H / 2 + 6);
  c.fillStyle = "#ffd7b7"; c.font = "600 22px Inter, sans-serif"; c.fillText(small, W / 2, H / 2 + 48);
}
