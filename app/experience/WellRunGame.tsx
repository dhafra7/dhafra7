"use client";
import { useCallback, useEffect, useRef, useState } from "react";

// A 30 to 60 second game version of The Well Run.
// Pull the bucket up (tap). Carry the can up the dune (hold to run).
// Running fast makes the water slosh: too much and you spill; at the top of the meter you drop the can.
// Rules match the real challenge, scaled down: spilled water is lost, a dropped can costs time.

export const TARGET_L = 60;
const CAN_L = 10;
const TAPS_PER_CAN = 4;
const TIME_LIMIT = 90;
const DROP_PENALTY = 5;

type Phase = "ready" | "countdown" | "haul" | "carry" | "pour" | "return" | "done";

interface Sim {
  phase: Phase;
  t: number; // seconds since start of play
  countdown: number;
  bucket: number; // 0..1 haul progress
  pos: number; // 0..1 along the dune path
  slosh: number; // 0..1
  can: number; // litres in the can
  tank: number; // litres in the tank
  drops: number;
  penalty: number;
  holding: boolean;
  phaseT: number;
  flash: string;
  flashT: number;
  step: number;
}

const W = 960, H = 420;
const GROUND = 340;
const PATH = { x0: 215, y0: GROUND, x1: 770, y1: 168 };

function fresh(): Sim {
  return { phase: "ready", t: 0, countdown: 3, bucket: 0, pos: 0, slosh: 0, can: 0, tank: 0, drops: 0, penalty: 0, holding: false, phaseT: 0, flash: "", flashT: 0, step: 0 };
}

export default function WellRunGame({ onFinish }: { onFinish: (seconds: number, drops: number) => void }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const sim = useRef<Sim>(fresh());
  const [hud, setHud] = useState({ phase: "ready" as Phase, time: 0, tank: 0, slosh: 0, drops: 0, countdown: 3, can: 0 });
  const finished = useRef(false);

  const press = useCallback(() => {
    const s = sim.current;
    if (s.phase === "ready") { s.phase = "countdown"; s.countdown = 3; return; }
    if (s.phase === "haul") {
      s.bucket = Math.min(1, s.bucket + 1 / TAPS_PER_CAN);
      if (s.bucket >= 1) { s.can = CAN_L; s.phase = "carry"; s.pos = 0; s.slosh = 0; s.bucket = 0; }
    }
    if (s.phase === "carry") s.holding = true;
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
    let last = performance.now();
    let raf = 0;
    let hudT = 0;
    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      update(sim.current, dt);
      draw(ctx, sim.current, now / 1000);
      hudT += dt;
      const s = sim.current;
      if (hudT > 0.08 || s.phase === "done") {
        hudT = 0;
        setHud({ phase: s.phase, time: s.t + s.penalty, tank: s.tank, slosh: s.slosh, drops: s.drops, countdown: s.countdown, can: s.can });
      }
      if (s.phase === "done" && !finished.current) {
        finished.current = true;
        const missing = Math.max(0, TARGET_L - s.tank);
        const total = Math.round((Math.min(s.t, TIME_LIMIT) + s.penalty + missing) * 10) / 10;
        setTimeout(() => onFinish(total, s.drops), 900);
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [onFinish]);

  const label =
    hud.phase === "ready" ? "Start" :
    hud.phase === "countdown" ? `${Math.ceil(hud.countdown)}` :
    hud.phase === "haul" ? "Tap to pull" :
    hud.phase === "carry" ? "Hold to run" :
    hud.phase === "done" ? "Finished" : "Pouring…";

  return (
    <div className="game">
      <div className="game-hud" aria-live="off">
        <span><small>Time</small><strong>{hud.time.toFixed(1)}s</strong></span>
        <span><small>Tank</small><strong>{Math.floor(hud.tank)} / {TARGET_L} L</strong></span>
        <span><small>Dropped cans</small><strong>{hud.drops}</strong></span>
        <span className="game-slosh" aria-label="Slosh meter">
          <small>Slosh</small>
          <span className="game-slosh-bar"><span style={{ width: `${Math.round(hud.slosh * 100)}%` }} data-hot={hud.slosh > 0.72 ? "true" : undefined} /></span>
        </span>
      </div>
      <canvas
        ref={canvas}
        width={W}
        height={H}
        className="game-canvas"
        aria-label="The Well Run game. Press Space or the button to play."
        onPointerDown={(e) => { e.preventDefault(); press(); }}
        onPointerUp={release}
        onPointerLeave={release}
      />
      <div className="game-controls">
        <button
          type="button"
          className="btn game-btn"
          disabled={hud.phase === "countdown" || hud.phase === "pour" || hud.phase === "return" || hud.phase === "done"}
          onPointerDown={(e) => { e.preventDefault(); press(); }}
          onPointerUp={release}
          onPointerLeave={release}
          onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") e.preventDefault(); }}
        >
          {label}
        </button>
        <p className="game-tip">
          {hud.phase === "carry"
            ? "Run fast, but watch the slosh meter. Spilled water is lost. A dropped can costs 5 seconds."
            : "Tap 4 times to pull up a can of water. Then hold to carry it up the dune. Fill the tank to 60 litres."}
          {" "}Keyboard: Space.
        </p>
      </div>
    </div>
  );
}

function update(s: Sim, dt: number) {
  if (s.flashT > 0) s.flashT -= dt;
  if (s.phase === "ready" || s.phase === "done") return;
  if (s.phase === "countdown") {
    s.countdown -= dt;
    if (s.countdown <= 0) { s.phase = "haul"; s.flash = "Go!"; s.flashT = 0.8; }
    return;
  }
  s.t += dt;
  s.phaseT += dt;
  if (s.t >= TIME_LIMIT) { s.phase = "done"; s.flash = "Time!"; s.flashT = 2; return; }
  if (s.phase === "carry") {
    const speed = s.holding ? 0.5 : 0.1;
    s.pos = Math.min(1, s.pos + speed * dt);
    s.step += speed * dt * 14;
    // Slosh builds while running and settles while walking.
    const wobble = 0.15 * Math.sin(s.t * 7.3) + 0.1 * Math.sin(s.t * 3.1);
    s.slosh = Math.max(0, Math.min(1, s.slosh + (s.holding ? 0.62 + wobble : -0.8) * dt));
    if (s.slosh > 0.72) s.can = Math.max(0, s.can - 3 * dt);
    if (s.slosh >= 1) {
      s.drops += 1;
      s.penalty += DROP_PENALTY;
      s.can = 0;
      s.slosh = 0;
      s.flash = `Can dropped! +${DROP_PENALTY}s`;
      s.flashT = 1.4;
      s.phase = "return";
      s.phaseT = 0;
      return;
    }
    if (s.pos >= 1) { s.phase = "pour"; s.phaseT = 0; }
  } else if (s.phase === "pour") {
    if (s.phaseT >= 0.55) {
      s.tank = Math.min(TARGET_L, s.tank + s.can);
      s.flash = s.can >= CAN_L - 0.01 ? "+10 L" : `+${s.can.toFixed(1)} L`;
      s.flashT = 0.9;
      s.can = 0;
      if (s.tank >= TARGET_L - 0.01) { s.phase = "done"; s.flash = "Tank full!"; s.flashT = 2; return; }
      s.phase = "return";
      s.phaseT = 0;
    }
  } else if (s.phase === "return") {
    s.pos = Math.max(0, s.pos - 1.5 * dt);
    s.step += 1.5 * dt * 14;
    s.slosh = Math.max(0, s.slosh - dt);
    if (s.pos <= 0) { s.phase = "haul"; s.phaseT = 0; }
  }
}

// ---------- drawing ----------
function draw(c: CanvasRenderingContext2D, s: Sim, now: number) {
  // Sky
  const sky = c.createLinearGradient(0, 0, 0, GROUND);
  sky.addColorStop(0, "#fbe2c9");
  sky.addColorStop(1, "#f6f1ea");
  c.fillStyle = sky;
  c.fillRect(0, 0, W, H);
  // Sun
  c.fillStyle = "#f7b58e";
  c.beginPath(); c.arc(600, 78, 34, 0, Math.PI * 2); c.fill();
  // Far dunes
  c.fillStyle = "#f1d3ad";
  c.beginPath(); c.moveTo(0, 250);
  c.bezierCurveTo(180, 205, 330, 230, 470, 215); c.bezierCurveTo(620, 200, 760, 230, 960, 205);
  c.lineTo(960, H); c.lineTo(0, H); c.fill();
  // Race dune
  c.fillStyle = "#e7bf8c";
  c.beginPath(); c.moveTo(150, GROUND);
  c.bezierCurveTo(380, GROUND - 20, 560, PATH.y1 + 40, PATH.x1 - 20, PATH.y1);
  c.lineTo(960, PATH.y1 - 6); c.lineTo(960, H); c.lineTo(150, H); c.fill();
  // Lane line
  c.strokeStyle = "#d9531e55"; c.setLineDash([10, 10]); c.lineWidth = 3;
  c.beginPath(); c.moveTo(PATH.x0, PATH.y0); c.lineTo(PATH.x1, PATH.y1); c.stroke(); c.setLineDash([]);
  // Ground
  c.fillStyle = "#dcae78"; c.fillRect(0, GROUND, W, H - GROUND);

  drawWell(c, s);
  drawTank(c, s, now);
  drawRunner(c, s, now);

  // Flash text
  if (s.flashT > 0 && s.flash) {
    c.globalAlpha = Math.min(1, s.flashT * 2);
    c.fillStyle = s.flash.startsWith("Can") || s.flash === "Time!" ? "#b23d13" : "#2a0f06";
    c.font = "800 44px Montserrat, sans-serif"; c.textAlign = "center";
    c.fillText(s.flash, W / 2, 120);
    c.globalAlpha = 1;
  }
  if (s.phase === "ready") overlay(c, "The Well Run", "Press Start to play");
  if (s.phase === "countdown") overlay(c, String(Math.max(1, Math.ceil(s.countdown))), "Get ready");
}

function overlay(c: CanvasRenderingContext2D, big: string, small: string) {
  c.fillStyle = "#2a0f06cc"; c.fillRect(0, 0, W, H);
  c.fillStyle = "#fff"; c.textAlign = "center";
  c.font = "800 64px Montserrat, sans-serif"; c.fillText(big, W / 2, H / 2 + 6);
  c.fillStyle = "#ffd7b7"; c.font = "600 22px Inter, sans-serif"; c.fillText(small, W / 2, H / 2 + 48);
}

function drawWell(c: CanvasRenderingContext2D, s: Sim) {
  const x = 110, y = GROUND;
  // Posts and beam
  c.strokeStyle = "#6b4a2f"; c.lineWidth = 8; c.lineCap = "round";
  c.beginPath(); c.moveTo(x - 46, y - 10); c.lineTo(x - 46, y - 120); c.moveTo(x + 46, y - 10); c.lineTo(x + 46, y - 120);
  c.moveTo(x - 56, y - 120); c.lineTo(x + 56, y - 120); c.stroke();
  // Rope and bucket
  const by = y - 20 - s.bucket * 80;
  c.strokeStyle = "#a88559"; c.lineWidth = 3;
  c.beginPath(); c.moveTo(x, y - 120); c.lineTo(x, by - 14); c.stroke();
  c.fillStyle = "#7d8b99"; c.fillRect(x - 13, by - 14, 26, 22);
  if (s.bucket > 0) { c.fillStyle = "#4aa3c8"; c.fillRect(x - 11, by - 11, 22, 6); }
  // Stone ring (front)
  c.fillStyle = "#b08a68"; c.beginPath(); c.roundRect(x - 60, y - 44, 120, 46, 6); c.fill();
  c.strokeStyle = "#8e6c4f"; c.lineWidth = 2;
  for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(x - 60 + i * 30 + 15, y - 44); c.lineTo(x - 60 + i * 30 + 15, y - 22); c.moveTo(x - 60 + i * 30, y - 22); c.lineTo(x - 60 + i * 30, y); c.stroke(); }
  c.beginPath(); c.moveTo(x - 60, y - 22); c.lineTo(x + 60, y - 22); c.stroke();
  // Haul progress ticks
  if (s.phase === "haul") {
    for (let i = 0; i < TAPS_PER_CAN; i++) {
      c.fillStyle = i < Math.round(s.bucket * TAPS_PER_CAN) ? "#d9531e" : "#ffffffaa";
      c.beginPath(); c.arc(x - 27 + i * 18, y - 150, 6, 0, Math.PI * 2); c.fill();
    }
  }
}

function drawTank(c: CanvasRenderingContext2D, s: Sim, now: number) {
  const x = 815, top = 40, w = 100, h = PATH.y1 - 14 - top;
  const level = s.tank / TARGET_L;
  // Water
  const wy = top + h * (1 - level);
  c.fillStyle = "#4aa3c8";
  c.beginPath(); c.moveTo(x, top + h);
  c.lineTo(x, wy + Math.sin(now * 3) * 2);
  c.quadraticCurveTo(x + w / 2, wy + Math.sin(now * 3 + 1) * 4, x + w, wy + Math.sin(now * 3 + 2) * 2);
  c.lineTo(x + w, top + h); c.closePath(); c.fill();
  // Glass
  c.fillStyle = "#ffffff40"; c.fillRect(x, top, w, h);
  c.strokeStyle = "#2a0f06"; c.lineWidth = 3; c.strokeRect(x, top, w, h);
  c.fillStyle = "#2a0f06"; c.font = "600 13px Inter, sans-serif"; c.textAlign = "right";
  for (const l of [20, 40, 60]) {
    const ly = top + h * (1 - l / TARGET_L);
    c.fillRect(x + w - 14, ly, 14, 2);
    c.fillText(`${l} L`, x - 6, ly + 5);
  }
  // Stand
  c.fillStyle = "#6b4a2f"; c.fillRect(x + 10, top + h, 10, 14); c.fillRect(x + w - 20, top + h, 10, 14);
  // Pour stream
  if (s.phase === "pour") {
    c.strokeStyle = "#4aa3c8"; c.lineWidth = 6;
    c.beginPath(); c.moveTo(x + 6, top - 4); c.quadraticCurveTo(x + 30, top - 10, x + 40, wy); c.stroke();
  }
}

function drawRunner(c: CanvasRenderingContext2D, s: Sim, now: number) {
  const atWell = s.phase === "haul" || s.phase === "ready" || s.phase === "countdown";
  const p = atWell ? 0 : s.pos;
  const x = PATH.x0 + (PATH.x1 - PATH.x0) * p + (atWell ? -10 : 0);
  const y = PATH.y0 + (PATH.y1 - PATH.y0) * p;
  const facing = s.phase === "return" ? -1 : 1;
  const moving = s.phase === "carry" || s.phase === "return";
  const swing = moving ? Math.sin(s.step) * 9 : 0;
  const lean = s.phase === "carry" && s.holding ? 0.18 : 0.05;
  c.save();
  c.translate(x, y);
  c.scale(facing, 1);
  // Legs
  c.strokeStyle = "#5a3a22"; c.lineWidth = 6; c.lineCap = "round";
  c.beginPath(); c.moveTo(0, -30); c.lineTo(swing, 0); c.moveTo(0, -30); c.lineTo(-swing, 0); c.stroke();
  c.rotate(lean);
  // Kandura
  c.fillStyle = "#ffffff"; c.strokeStyle = "#2a0f0630"; c.lineWidth = 1.5;
  c.beginPath(); c.moveTo(-13, -26); c.lineTo(-10, -78); c.quadraticCurveTo(0, -84, 10, -78); c.lineTo(15, -26); c.closePath(); c.fill(); c.stroke();
  // Ghutra (back), face, agal
  c.fillStyle = "#ffffff"; c.beginPath(); c.moveTo(-13, -96); c.quadraticCurveTo(-2, -114, 11, -100); c.lineTo(-4, -72); c.lineTo(-16, -78); c.closePath(); c.fill(); c.stroke();
  c.fillStyle = "#c58c5c"; c.beginPath(); c.ellipse(4, -91, 8, 10, 0, 0, Math.PI * 2); c.fill();
  c.fillStyle = "#2a0f06"; c.beginPath(); c.arc(8, -93, 1.4, 0, Math.PI * 2); c.fill();
  c.strokeStyle = "#2a0f06"; c.lineWidth = 3; c.beginPath(); c.moveTo(-12, -101); c.quadraticCurveTo(0, -106, 12, -101); c.stroke();
  // Can (carried in front)
  if (s.phase === "carry" || s.phase === "pour") {
    const tilt = (s.slosh - 0.3) * 0.5 * Math.sin(now * 12);
    c.save(); c.translate(20, -48); c.rotate(tilt);
    c.fillStyle = "#d9531e"; c.beginPath(); c.roundRect(-8, -12, 22, 28, 3); c.fill();
    c.fillStyle = "#b23d13"; c.fillRect(-2, -17, 10, 6);
    // Water level window
    c.fillStyle = "#ffffffaa"; c.fillRect(8, -8, 4, 20);
    c.fillStyle = "#4aa3c8"; c.fillRect(8, -8 + 20 * (1 - s.can / CAN_L), 4, 20 * (s.can / CAN_L));
    c.restore();
    if (s.slosh > 0.72 && s.phase === "carry") {
      c.fillStyle = "#4aa3c8";
      for (let i = 0; i < 3; i++) { const t = (now * 3 + i / 3) % 1; c.beginPath(); c.arc(28 + i * 4, -50 + t * 50, 2.5, 0, Math.PI * 2); c.fill(); }
    }
  }
  c.restore();
}
