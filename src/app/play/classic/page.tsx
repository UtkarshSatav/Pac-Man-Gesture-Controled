"use client";

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { useAuth } from '@/lib/useAuth';
import GameNavbar from '@/components/GameNavbar';
import GameOverOverlay from '@/components/GameOverOverlay';

export default function ClassicPacmanPage() {
  const { user, loading } = useAuth();
  if (loading || !user) {
    return <div className="min-h-screen bg-[#080808] flex items-center justify-center"><div className="w-6 h-6 bg-[#F5C518] rounded-full animate-pulse" /></div>;
  }
  return <ClassicGame />;
}

function ClassicGame() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [gameState, setGameState] = useState({ over: false, died: false, score: 0, level: 1, livesLeft: 3 });
  const [started, setStarted] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const TILE = 38;
    const COLS = 21;
    const ROWS = 21;

    canvas.width = COLS * TILE;
    canvas.height = ROWS * TILE;

    const BASE = [
      [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
      [1,0,0,0,0,0,0,0,0,0,1,0,0,0,0,0,0,0,0,0,1],
      [1,2,1,1,0,1,1,1,0,1,1,1,0,1,1,1,0,1,1,2,1],
      [1,0,1,1,0,1,1,1,0,1,1,1,0,1,1,1,0,1,1,0,1],
      [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
      [1,0,1,1,0,1,0,1,1,1,1,1,1,1,0,1,0,1,1,0,1],
      [1,0,0,0,0,1,0,0,0,1,1,1,0,0,0,1,0,0,0,0,1],
      [1,1,1,1,0,1,1,1,3,1,1,1,3,1,1,1,0,1,1,1,1],
      [3,3,3,1,0,1,3,3,3,3,3,3,3,3,3,1,0,1,3,3,3],
      [1,1,1,1,0,1,3,1,1,4,3,4,1,1,3,1,0,1,1,1,1],
      [3,3,3,3,0,3,3,1,3,3,3,3,3,1,3,3,0,3,3,3,3],
      [1,1,1,1,0,1,3,1,1,1,1,1,1,1,3,1,0,1,1,1,1],
      [3,3,3,1,0,1,3,3,3,3,3,3,3,3,3,1,0,1,3,3,3],
      [1,1,1,1,0,1,1,1,3,1,1,1,3,1,1,1,0,1,1,1,1],
      [1,0,0,0,0,0,0,0,0,1,1,1,0,0,0,0,0,0,0,0,1],
      [1,0,1,1,0,1,1,1,0,1,1,1,0,1,1,1,0,1,1,0,1],
      [1,2,0,1,0,0,0,0,0,3,3,3,0,0,0,0,0,1,0,2,1],
      [1,1,0,0,0,1,0,0,0,1,1,1,0,0,0,1,0,0,0,1,1],
      [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
      [1,0,1,1,1,1,0,1,1,1,1,1,1,1,0,1,1,1,1,0,1],
      [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
    ];

    const HOUSE_COL = 10, HOUSE_ROW = 10, EXIT_COL = 10, EXIT_ROW = 8;
    const UP = { dc: 0, dr: -1 }, DOWN = { dc: 0, dr: 1 }, LEFT = { dc: -1, dr: 0 }, RIGHT = { dc: 1, dr: 0 };
    const ALL_DIRS = [UP, DOWN, LEFT, RIGHT];
    const opp = (d: any) => ({ dc: -d.dc, dr: -d.dr });
    const eq = (a: any, b: any) => a.dc === b.dc && a.dr === b.dr;

    let map: number[][], score: number, lives: number, level: number, dotsLeft: number;
    let running: boolean, isOver: boolean, frighTimer: number, dyingLock: boolean, animId: number;
    let pac: any, ghosts: any[];

    const cloneMap = () => BASE.map(r => r.slice());
    const countDots = (m: number[][]) => { let n = 0; for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) if (m[r][c] === 0 || m[r][c] === 2) n++; return n; };
    const tpx = (col: number) => col * TILE + TILE / 2;
    const tpy = (row: number) => row * TILE + TILE / 2;
    const pacOpen = (c: number, r: number) => { if (r < 0 || r >= ROWS || c < 0 || c >= COLS) return false; return map[r][c] !== 1; };
    const ghostOpen = (c: number, r: number) => { if (r < 0 || r >= ROWS || c < 0 || c >= COLS) return false; return map[r][c] !== 1; };

    // Sound
    let AC: AudioContext | null = null;
    const beep = (f: number, d: number, type: OscillatorType = 'square', v = 0.08) => {
      try {
        if (!AC) AC = new (window.AudioContext || (window as any).webkitAudioContext)();
        if (AC.state === 'suspended') AC.resume();
        const o = AC.createOscillator(), g = AC.createGain();
        o.connect(g); g.connect(AC.destination); o.type = type; o.frequency.value = f;
        g.gain.setValueAtTime(v, AC.currentTime); g.gain.linearRampToValueAtTime(0, AC.currentTime + d);
        o.start(); o.stop(AC.currentTime + d + 0.01);
      } catch (e) { }
    };
    const sfx = {
      dot: () => beep(880, 0.04, 'square', 0.06),
      power: () => { beep(330, 0.12, 'sawtooth', 0.1); setTimeout(() => beep(660, 0.1, 'square', 0.07), 70); },
      ghost: () => { beep(200, 0.07, 'square', 0.14); setTimeout(() => beep(400, 0.07, 'square', 0.1), 60); },
      death: () => [400, 330, 260, 180, 100].forEach((f, i) => setTimeout(() => beep(f, 0.09, 'sawtooth', 0.13), i * 60)),
      win: () => [523, 659, 784, 1047, 1319].forEach((f, i) => setTimeout(() => beep(f, 0.11, 'square', 0.11), i * 75)),
    };

    const makePac = () => ({ col: 10, row: 16, x: tpx(10), y: tpy(16), dir: RIGHT, next: RIGHT, speed: 3, moving: false, mouth: 0.05, mOpen: true });
    const GHOST_CFG = [
      { col: 9, row: 10, dir: RIGHT, color: '#FF2222', name: 'C' },
      { col: 11, row: 10, dir: LEFT, color: '#FFB8FF', name: 'A' },
      { col: 10, row: 10, dir: RIGHT, color: '#FFB852', name: 'F' },
      { col: 10, row: 9, dir: UP, color: '#00FFFF', name: 'S' },
    ];
    const makeGhosts = () => GHOST_CFG.map((cfg, i) => ({
      col: cfg.col, row: cfg.row, x: tpx(cfg.col), y: tpy(cfg.row),
      dir: cfg.dir, color: cfg.color, name: cfg.name, variant: i,
      frightened: false, dead: false, exiting: true, release: i * 150, moving: false, speed: 2.2,
    }));

    // HUD via DOM
    const hudScore = document.getElementById('hud-score');
    const hudLives = document.getElementById('hud-lives');
    const hudLevel = document.getElementById('hud-level');
    const hud = () => {
      if (hudScore) hudScore.textContent = score.toString();
      if (hudLives) hudLives.textContent = lives.toString();
      if (hudLevel) hudLevel.textContent = level.toString();
    };

    // Death: pause and show continue overlay
    const killPac = () => {
      if (dyingLock) return;
      dyingLock = true; lives--; sfx.death(); hud();
      running = false;
      if (lives <= 0) {
        isOver = true;
        setGameState({ over: true, died: false, score, level, livesLeft: 0 });
      } else {
        setGameState(prev => ({ ...prev, died: true, score, level, livesLeft: lives }));
      }
      dyingLock = false;
    };

    const continuePac = () => {
      pac = makePac();
      ghosts = makeGhosts();
      frighTimer = 0;
      running = true;
    };

    const winLevel = () => {
      running = false; sfx.win();
      setTimeout(() => {
        level++; map = cloneMap(); dotsLeft = countDots(map);
        pac = makePac(); ghosts = makeGhosts(); frighTimer = 0;
        running = true; hud();
        setGameState(prev => ({ ...prev, level }));
      }, 1600);
    };

    const eatTile = (c: number, r: number) => {
      const t = map[r][c];
      if (t === 0) { map[r][c] = 3; score += 10; dotsLeft--; sfx.dot(); hud(); }
      else if (t === 2) {
        map[r][c] = 3; score += 50; dotsLeft--;
        frighTimer = Math.max(180, 320 - (level - 1) * 30);
        ghosts.forEach(g => { if (!g.dead && !g.exiting) { g.frightened = true; g.dir = opp(g.dir); } });
        sfx.power(); hud();
      }
      if (dotsLeft <= 0) winLevel();
    };

    const updatePac = () => {
      const p = pac;
      if (!p.moving) {
        let chosen = null;
        for (const d of [p.next, p.dir]) { if (pacOpen(p.col + d.dc, p.row + d.dr)) { chosen = d; break; } }
        if (!chosen) return;
        p.dir = chosen; p.moving = true;
      }
      const tc = p.col + p.dir.dc, tr = p.row + p.dir.dr;
      const tx = tpx(tc), ty = tpy(tr), dx = tx - p.x, dy = ty - p.y, dist = Math.sqrt(dx * dx + dy * dy);
      if (dist <= p.speed) {
        p.x = tx; p.y = ty; p.col = tc; p.row = tr; p.moving = false;
        eatTile(tc, tr);
        if (p.col < 0) { p.col = COLS - 1; p.x = tpx(p.col); }
        if (p.col >= COLS) { p.col = 0; p.x = tpx(p.col); }
      } else { p.x += p.speed * (dx / dist); p.y += p.speed * (dy / dist); }
      p.mouth += (p.mOpen ? 0.05 : -0.05);
      if (p.mouth >= 0.35) p.mOpen = false; if (p.mouth <= 0.02) p.mOpen = true;
    };

    const ghostTarget = (g: any) => {
      const pc = pac.col, pr = pac.row;
      if (g.variant === 0) return { tc: pc, tr: pr };
      if (g.variant === 1) return { tc: pc + pac.dir.dc * 4, tr: pr + pac.dir.dr * 4 };
      if (g.variant === 2) { const dist = Math.abs(g.col - pc) + Math.abs(g.row - pr); if (dist > 8) return { tc: 1, tr: ROWS - 2 }; return { tc: pc, tr: pr }; }
      if (g.variant === 3) { const chaser = ghosts[0]; const pivot = { tc: pc + pac.dir.dc * 2, tr: pr + pac.dir.dr * 2 }; return { tc: 2 * pivot.tc - chaser.col, tr: 2 * pivot.tr - chaser.row }; }
      return { tc: pc, tr: pr };
    };

    const pickGhostDir = (g: any) => {
      const reverse = opp(g.dir);
      const options = ALL_DIRS.filter(d => { if (eq(d, reverse)) return false; return ghostOpen(g.col + d.dc, g.row + d.dr); });
      const candidates = options.length ? options : ALL_DIRS.filter(d => ghostOpen(g.col + d.dc, g.row + d.dr));
      if (!candidates.length) return g.dir;
      if (g.frightened) return candidates[Math.floor(Math.random() * candidates.length)];
      if (g.dead) { const tc = HOUSE_COL, tr = HOUSE_ROW; return candidates.reduce((best, d) => { const ac = (g.col + d.dc - tc) ** 2 + (g.row + d.dr - tr) ** 2; const bc = (g.col + best.dc - tc) ** 2 + (g.row + best.dr - tr) ** 2; return ac < bc ? d : best; }); }
      const tgt = ghostTarget(g);
      return candidates.reduce((best, d) => { const ac = (g.col + d.dc - tgt.tc) ** 2 + (g.row + d.dr - tgt.tr) ** 2; const bc = (g.col + best.dc - tgt.tc) ** 2 + (g.row + best.dr - tgt.tr) ** 2; return ac < bc ? d : best; });
    };

    const updateGhost = (g: any) => {
      if (g.release > 0) { g.release--; return; }
      if (g.exiting) {
        const spd = 1.8, tx = tpx(EXIT_COL), ty = tpy(EXIT_ROW), dx = tx - g.x, dy = ty - g.y, dist = Math.sqrt(dx * dx + dy * dy);
        if (dist <= spd) { g.x = tx; g.y = ty; g.col = EXIT_COL; g.row = EXIT_ROW; g.exiting = false; g.dir = LEFT; g.moving = false; }
        else { if (Math.abs(g.x - tx) > spd) g.x += (g.x < tx ? 1 : -1) * spd; else { g.x = tx; g.y -= spd; } }
        return;
      }
      const speed = g.dead ? 3.2 : g.frightened ? 1.4 : 2.2 + (level - 1) * 0.12;
      if (!g.moving) { g.dir = pickGhostDir(g); g.moving = true; }
      const tc = g.col + g.dir.dc, tr = g.row + g.dir.dr, tx = tpx(tc), ty = tpy(tr);
      const dx = tx - g.x, dy = ty - g.y, dist = Math.sqrt(dx * dx + dy * dy);
      if (dist <= speed) {
        g.x = tx; g.y = ty; g.col = tc; g.row = tr; g.moving = false;
        if (g.col < 0) { g.col = COLS - 1; g.x = tpx(g.col); }
        if (g.col >= COLS) { g.col = 0; g.x = tpx(g.col); }
        if (g.dead && g.col === HOUSE_COL && g.row === HOUSE_ROW) { g.dead = false; g.frightened = false; g.exiting = true; g.dir = UP; }
      } else { g.x += speed * (dx / dist); g.y += speed * (dy / dist); }
      const ddx = g.x - pac.x, ddy = g.y - pac.y;
      if (Math.sqrt(ddx * ddx + ddy * ddy) < TILE * 0.7) {
        if (g.frightened) { g.frightened = false; g.dead = true; score += 200; hud(); sfx.ghost(); }
        else if (!g.dead && !dyingLock) killPac();
      }
    };

    // Drawing
    const drawMaze = () => {
      for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
        const x = c * TILE, y = r * TILE, t = map[r][c];
        if (t === 1) {
          ctx.fillStyle = '#1a1aee'; ctx.fillRect(x, y, TILE, TILE);
          ctx.strokeStyle = '#4444cc'; ctx.lineWidth = 1.5; ctx.strokeRect(x + 1.5, y + 1.5, TILE - 3, TILE - 3);
        }
        else if (t === 0) { ctx.fillStyle = '#ffcc88'; ctx.beginPath(); ctx.arc(x + TILE / 2, y + TILE / 2, 5, 0, Math.PI * 2); ctx.fill(); }
        else if (t === 2) { const p = 8 + 3 * Math.sin(Date.now() / 160); ctx.fillStyle = '#ffcc88'; ctx.beginPath(); ctx.arc(x + TILE / 2, y + TILE / 2, p, 0, Math.PI * 2); ctx.fill(); }
      }
    };
    const drawPac = () => {
      const p = pac, mo = p.mouth * Math.PI;
      let rot = 0;
      if (eq(p.dir, RIGHT)) rot = 0; else if (eq(p.dir, LEFT)) rot = Math.PI; else if (eq(p.dir, DOWN)) rot = Math.PI / 2; else rot = -Math.PI / 2;
      ctx.fillStyle = '#FFD700'; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.arc(p.x, p.y, TILE / 2 - 2, rot + mo, rot + Math.PI * 2 - mo); ctx.closePath(); ctx.fill();
    };
    const drawGhost = (g: any) => {
      if (g.release > 20) return;
      const x = g.x, y = g.y, r = TILE / 2 - 2;
      let col: string;
      if (g.dead) col = '#444'; else if (g.frightened) col = (frighTimer < 80 && Math.floor(frighTimer / 8) % 2 === 0) ? '#fff' : '#2222cc'; else col = g.color;
      // Body: dome top + wavy skirt
      ctx.fillStyle = col;
      ctx.beginPath();
      ctx.arc(x, y - r * 0.1, r, Math.PI, 0);
      ctx.lineTo(x + r, y + r);
      const teeth = 4;
      const tw = (2 * r) / teeth;
      for (let i = teeth - 1; i >= 0; i--) {
        ctx.quadraticCurveTo(x - r + (i + 0.5) * tw, y + r + (i % 2 === 0 ? -r * 0.35 : r * 0.1), x - r + i * tw, y + r);
      }
      ctx.lineTo(x - r, y - r * 0.1);
      ctx.closePath();
      ctx.fill();
      // Eyes
      if (!g.dead) {
        const eyeSpread = r * 0.38;
        const eyeY = y - r * 0.2;
        const eyeR = r * 0.28;
        const pupilR = r * 0.14;
        ctx.fillStyle = '#fff';
        ctx.beginPath(); ctx.arc(x - eyeSpread, eyeY, eyeR, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(x + eyeSpread, eyeY, eyeR, 0, Math.PI * 2); ctx.fill();
        if (!g.frightened) {
          // Pupils look toward pac-man
          const pdx = pac.x - x, pdy = pac.y - y;
          const pa = Math.atan2(pdy, pdx);
          const po = pupilR * 0.5;
          ctx.fillStyle = '#00e';
          ctx.beginPath(); ctx.arc(x - eyeSpread + Math.cos(pa) * po, eyeY + Math.sin(pa) * po, pupilR, 0, Math.PI * 2); ctx.fill();
          ctx.beginPath(); ctx.arc(x + eyeSpread + Math.cos(pa) * po, eyeY + Math.sin(pa) * po, pupilR, 0, Math.PI * 2); ctx.fill();
        } else {
          // Frightened: small worried eyes
          ctx.fillStyle = '#fff';
          ctx.beginPath(); ctx.arc(x - eyeSpread, eyeY, pupilR, 0, Math.PI * 2); ctx.fill();
          ctx.beginPath(); ctx.arc(x + eyeSpread, eyeY, pupilR, 0, Math.PI * 2); ctx.fill();
        }
      } else {
        // Dead: just floating eyes
        const eyeSpread = r * 0.38, eyeY = y - r * 0.2, eyeR = r * 0.25, pupilR = r * 0.13;
        ctx.fillStyle = '#fff';
        ctx.beginPath(); ctx.arc(x - eyeSpread, eyeY, eyeR, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(x + eyeSpread, eyeY, eyeR, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#00e';
        const pdx = pac.x - x, pdy = pac.y - y, pa = Math.atan2(pdy, pdx), po = pupilR * 0.5;
        ctx.beginPath(); ctx.arc(x - eyeSpread + Math.cos(pa) * po, eyeY + Math.sin(pa) * po, pupilR, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(x + eyeSpread + Math.cos(pa) * po, eyeY + Math.sin(pa) * po, pupilR, 0, Math.PI * 2); ctx.fill();
      }
    };

    // Init & Loop
    const init = () => {
      map = cloneMap(); score = 0; lives = 3; level = 1; dotsLeft = countDots(map);
      frighTimer = 0; running = false; isOver = false; dyingLock = false;
      pac = makePac(); ghosts = makeGhosts(); hud();
    };

    const loop = () => {
      ctx.fillStyle = '#000'; ctx.fillRect(0, 0, COLS * TILE, ROWS * TILE);
      drawMaze(); drawPac(); ghosts.forEach(drawGhost);
      if (running) {
        updatePac(); ghosts.forEach(updateGhost);
        if (frighTimer > 0) { frighTimer--; if (frighTimer === 0) ghosts.forEach(g => g.frightened = false); }
      }
      animId = requestAnimationFrame(loop);
    };

    // Controls
    const setDir = (d: any) => { if (!isOver) pac.next = d; };
    const handleKey = (e: KeyboardEvent) => {
      const m: any = { ArrowUp: UP, ArrowDown: DOWN, ArrowLeft: LEFT, ArrowRight: RIGHT, w: UP, s: DOWN, a: LEFT, d: RIGHT };
      const d = m[e.key]; if (d) { e.preventDefault(); setDir(d); }
    };
    window.addEventListener('keydown', handleKey);

    let sx = 0, sy = 0;
    canvas.addEventListener('touchstart', e => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
    canvas.addEventListener('touchend', e => {
      const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
      if (Math.abs(dx) < 10 && Math.abs(dy) < 10) return;
      setDir(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? RIGHT : LEFT) : (dy > 0 ? DOWN : UP));
    }, { passive: true });

    // Expose controls to React
    (window as any).__pacman = {
      start: () => { if (!isOver) running = true; },
      continue: () => { continuePac(); },
      restart: () => {
        cancelAnimationFrame(animId);
        init(); running = true;
        setGameState({ over: false, died: false, score: 0, level: 1, livesLeft: 3 });
        loop();
      },
      setDir, UP, DOWN, LEFT, RIGHT,
    };

    init();
    loop();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('keydown', handleKey);
      delete (window as any).__pacman;
    };
  }, []);

  const handleStart = () => {
    setStarted(true);
    (window as any).__pacman?.start();
  };

  const handleContinue = () => {
    setGameState(prev => ({ ...prev, died: false }));
    (window as any).__pacman?.continue();
  };

  const handleRestart = () => {
    setStarted(true);
    setGameState({ over: false, died: false, score: 0, level: 1, livesLeft: 3 });
    (window as any).__pacman?.restart();
  };

  return (
    <div className="min-h-screen bg-[#080808] flex flex-col">
      <GameNavbar />

      <main className="flex-1 pt-20 pb-8 px-4 flex flex-col items-center">
        <Link href="/play" className="self-start mb-3 flex items-center gap-2 text-xs text-[#555] hover:text-white tracking-[2px] uppercase transition-colors">
          <ArrowLeft size={14} /> Back
        </Link>

        {/* HUD */}
        <div className="flex gap-8 mb-4 text-sm tracking-[3px] uppercase">
          <span>Score <b id="hud-score" className="text-[#F5C518] text-lg">{gameState.score}</b></span>
          <span>Lives <b id="hud-lives" className="text-[#F5C518] text-lg">{gameState.livesLeft}</b></span>
          <span>Level <b id="hud-level" className="text-[#F5C518] text-lg">{gameState.level}</b></span>
        </div>

        {/* Game Canvas */}
        <div className="relative">
          <canvas
            ref={canvasRef}
            className="border-2 border-[#333] bg-black shadow-[0_0_60px_rgba(245,197,24,0.1)] max-w-full"
          />

          {/* START overlay */}
          {!started && !gameState.over && !gameState.died && (
            <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-black/80">
              <h2 className="font-pixel text-2xl text-[#F5C518] mb-3 glow-yellow">PAC-MAN</h2>
              <p className="text-sm text-[#888] mb-8 tracking-widest uppercase">Classic Mode</p>
              <button
                onClick={handleStart}
                className="px-14 py-4 bg-[#F5C518] text-black font-pixel text-sm tracking-wider hover:scale-105 active:scale-95 transition-all shadow-[0_0_40px_rgba(245,197,24,0.4)] rounded-lg"
              >
                START
              </button>
              <p className="text-[10px] text-[#555] mt-6 tracking-widest">WASD / Arrow Keys to move</p>
            </div>
          )}

          {/* DIED overlay — continue */}
          {gameState.died && !gameState.over && (
            <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-black/85 animate-slide-in">
              <div className="font-pixel text-lg text-[#FF2D78] mb-2 glow-magenta">CAUGHT!</div>
              <div className="flex gap-2 my-4">
                {Array.from({ length: gameState.livesLeft }).map((_, i) => (
                  <div key={i} className="w-5 h-5 bg-[#F5C518] rounded-full" />
                ))}
                {Array.from({ length: 3 - gameState.livesLeft }).map((_, i) => (
                  <div key={i} className="w-5 h-5 bg-[#333] rounded-full" />
                ))}
              </div>
              <p className="text-sm text-[#888] mb-6 tracking-wider">
                {gameState.livesLeft} {gameState.livesLeft === 1 ? 'life' : 'lives'} remaining
              </p>
              <button
                onClick={handleContinue}
                className="px-12 py-3 bg-[#F5C518] text-black font-bold text-xs tracking-[2px] uppercase hover:scale-105 active:scale-95 transition-all rounded-lg shadow-[0_0_30px_rgba(245,197,24,0.3)]"
              >
                CONTINUE
              </button>
            </div>
          )}

          {/* GAME OVER overlay */}
          <GameOverOverlay
            visible={gameState.over}
            score={gameState.score}
            level={gameState.level}
            mode="classic"
            onRestart={handleRestart}
          />
        </div>

        {/* D-Pad */}
        <div className="mt-5" style={{
          display: 'grid',
          gridTemplateAreas: '". u ." "l d r"',
          gridTemplateColumns: '56px 56px 56px',
          gridTemplateRows: '56px 56px',
          gap: '4px',
        }}>
          <button style={{ gridArea: 'u' }} onPointerDown={() => (window as any).__pacman?.setDir((window as any).__pacman?.UP)} className="bg-[#1a1a1a] border border-[#333] active:bg-[#F5C518] active:text-black text-white text-xl rounded-lg select-none touch-manipulation">↑</button>
          <button style={{ gridArea: 'l' }} onPointerDown={() => (window as any).__pacman?.setDir((window as any).__pacman?.LEFT)} className="bg-[#1a1a1a] border border-[#333] active:bg-[#F5C518] active:text-black text-white text-xl rounded-lg select-none touch-manipulation">←</button>
          <button style={{ gridArea: 'd' }} onPointerDown={() => (window as any).__pacman?.setDir((window as any).__pacman?.DOWN)} className="bg-[#1a1a1a] border border-[#333] active:bg-[#F5C518] active:text-black text-white text-xl rounded-lg select-none touch-manipulation">↓</button>
          <button style={{ gridArea: 'r' }} onPointerDown={() => (window as any).__pacman?.setDir((window as any).__pacman?.RIGHT)} className="bg-[#1a1a1a] border border-[#333] active:bg-[#F5C518] active:text-black text-white text-xl rounded-lg select-none touch-manipulation">→</button>
        </div>

        <p className="mt-3 text-[10px] text-[#444] tracking-[2px] uppercase">WASD / Arrows / Swipe / D-Pad</p>
      </main>
    </div>
  );
}
