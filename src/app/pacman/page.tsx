"use client";

import React, { useEffect, useRef } from 'react';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import LeaderboardPrizes from '@/components/LeaderboardPrizes';
import Navbar from '@/components/Navbar';

export default function PacmanPage() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const scoreElRef = useRef<HTMLElement>(null);
  const livesElRef = useRef<HTMLElement>(null);
  const levelElRef = useRef<HTMLElement>(null);
  const msgElRef = useRef<HTMLDivElement>(null);
  const restartBtnRef = useRef<HTMLButtonElement>(null);
  const startBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const TILE = 26;
    const COLS = 21;
    const ROWS = 21;
    const dpr = window.devicePixelRatio || 1;
    
    canvas.width = (COLS * TILE) * dpr;
    canvas.height = (ROWS * TILE) * dpr;
    canvas.style.width = `${COLS * TILE}px`;
    canvas.style.height = `${ROWS * TILE}px`;
    ctx.scale(dpr, dpr);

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

    const HOUSE_COL = 10, HOUSE_ROW = 10;
    const EXIT_COL = 10, EXIT_ROW = 8;
    const UP = { dc: 0, dr: -1 }, DOWN = { dc: 0, dr: 1 }, LEFT = { dc: -1, dr: 0 }, RIGHT = { dc: 1, dr: 0 };
    const ALL_DIRS = [UP, DOWN, LEFT, RIGHT];

    const opp = (d: any) => ({ dc: -d.dc, dr: -d.dr });
    const eq = (a: any, b: any) => a.dc === b.dc && a.dr === b.dr;

    let map: any, score: number, lives: number, level: number, dotsLeft: number;
    let running: boolean, isOver: boolean, frighTimer: number, dyingLock: boolean, animId: number;
    let pac: any, ghosts: any[];

    const cloneMap = () => BASE.map(r => r.slice());
    const countDots = (m: any) => {
      let n = 0;
      for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++)
        if (m[r][c] === 0 || m[r][c] === 2) n++;
      return n;
    };

    const tpx = (col: number) => col * TILE + TILE / 2;
    const tpy = (row: number) => row * TILE + TILE / 2;
    const pacOpen = (c: number, r: number) => {
      if (r < 0 || r >= ROWS || c < 0 || c >= COLS) return false;
      return map[r][c] !== 1;
    };
    const ghostOpen = (c: number, r: number) => {
      if (r < 0 || r >= ROWS || c < 0 || c >= COLS) return false;
      return map[r][c] !== 1;
    };

    let AC: AudioContext | null = null;
    const beep = (f: number, d: number, type: OscillatorType = 'square', v = 0.08) => {
      try {
        if (!AC) AC = new (window.AudioContext || (window as any).webkitAudioContext)();
        if (AC.state === 'suspended') AC.resume();
        const o = AC.createOscillator(), g = AC.createGain();
        o.connect(g); g.connect(AC.destination);
        o.type = type; o.frequency.value = f;
        g.gain.setValueAtTime(v, AC.currentTime);
        g.gain.linearRampToValueAtTime(0, AC.currentTime + d);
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

    const makePac = () => {
      const startC = 10, startR = 16;
      return {
        col: startC, row: startR,
        x: tpx(startC), y: tpy(startR),
        dir: RIGHT, next: RIGHT,
        speed: 2.5, moving: false,
        mouth: 0.05, mOpen: true,
      };
    };

    const GHOST_CFG = [
      { col: 9, row: 10, dir: RIGHT, color: '#FF2222', name: 'C' },
      { col: 11, row: 10, dir: LEFT, color: '#FFB8FF', name: 'A' },
      { col: 10, row: 10, dir: RIGHT, color: '#FFB852', name: 'F' },
      { col: 10, row: 9, dir: UP, color: '#00FFFF', name: 'S' },
    ];

    const makeGhosts = () => {
      return GHOST_CFG.map((cfg, i) => ({
        col: cfg.col, row: cfg.row,
        x: tpx(cfg.col), y: tpy(cfg.row),
        dir: cfg.dir,
        color: cfg.color, name: cfg.name,
        variant: i,
        frightened: false, dead: false,
        exiting: true,
        release: i * 150,
        moving: false,
        speed: 1.8,
      }));
    };

    const hud = () => {
      if (scoreElRef.current) scoreElRef.current.textContent = score.toString();
      if (livesElRef.current) livesElRef.current.textContent = lives.toString();
      if (levelElRef.current) levelElRef.current.textContent = level.toString();
    };

    const setMsg = (t: string) => {
      if (msgElRef.current) msgElRef.current.textContent = t;
    };

    const killPac = () => {
      if (dyingLock) return;
      dyingLock = true; lives--; sfx.death(); hud();
      if (lives <= 0) {
        setMsg('GAME OVER'); running = false; isOver = true;
        if (restartBtnRef.current) restartBtnRef.current.style.display = 'inline-block';
        dyingLock = false; return;
      }
      running = false;
      setTimeout(() => { pac = makePac(); frighTimer = 0; running = true; dyingLock = false; }, 1000);
    };

    const winLevel = () => {
      running = false; sfx.win(); setMsg('LEVEL CLEAR ★');
      setTimeout(() => {
        level++; map = cloneMap(); dotsLeft = countDots(map);
        pac = makePac(); ghosts = makeGhosts(); frighTimer = 0;
        running = true; setMsg(''); hud();
      }, 1600);
    };

    const eatTile = (c: number, r: number) => {
      const t = map[r][c];
      if (t === 0) { map[r][c] = 3; score += 10; dotsLeft--; sfx.dot(); hud(); }
      else if (t === 2) {
        map[r][c] = 3; score += 50; dotsLeft--;
        const ft = Math.max(180, 320 - (level - 1) * 30);
        frighTimer = ft;
        ghosts.forEach(g => { if (!g.dead && !g.exiting) { g.frightened = true; g.dir = opp(g.dir); } });
        sfx.power(); hud();
      }
      if (dotsLeft <= 0) winLevel();
    };

    const updatePac = () => {
      const p = pac;
      if (!p.moving) {
        let chosen = null;
        for (const d of [p.next, p.dir]) {
          const nc = p.col + d.dc, nr = p.row + d.dr;
          if (pacOpen(nc, nr)) { chosen = d; break; }
        }
        if (!chosen) return;
        p.dir = chosen; p.moving = true;
      }
      const tc = p.col + p.dir.dc, tr = p.row + p.dir.dr;
      const tx = tpx(tc), ty = tpy(tr);
      const dx = tx - p.x, dy = ty - p.y, dist = Math.sqrt(dx * dx + dy * dy);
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
      if (g.variant === 2) {
        const dist = Math.abs(g.col - pc) + Math.abs(g.row - pr);
        if (dist > 8) return { tc: 1, tr: ROWS - 2 };
        return { tc: pc, tr: pr };
      }
      if (g.variant === 3) {
        const chaser = ghosts[0];
        const pivot = { tc: pc + pac.dir.dc * 2, tr: pr + pac.dir.dr * 2 };
        return { tc: 2 * pivot.tc - chaser.col, tr: 2 * pivot.tr - chaser.row };
      }
      return { tc: pc, tr: pr };
    };

    const pickGhostDir = (g: any) => {
      const reverse = opp(g.dir);
      const options = ALL_DIRS.filter(d => {
        if (eq(d, reverse)) return false;
        const nc = g.col + d.dc, nr = g.row + d.dr;
        return ghostOpen(nc, nr);
      });
      const candidates = options.length ? options : ALL_DIRS.filter(d => ghostOpen(g.col + d.dc, g.row + d.dr));
      if (!candidates.length) return g.dir;
      if (g.frightened) return candidates[Math.floor(Math.random() * candidates.length)];
      if (g.dead) {
        const tc = HOUSE_COL, tr = HOUSE_ROW;
        return candidates.reduce((best, d) => {
          const ac = (g.col + d.dc - tc) ** 2 + (g.row + d.dr - tr) ** 2;
          const bc = (g.col + best.dc - tc) ** 2 + (g.row + best.dr - tr) ** 2;
          return ac < bc ? d : best;
        });
      }
      const tgt = ghostTarget(g);
      return candidates.reduce((best, d) => {
        const ac = (g.col + d.dc - tgt.tc) ** 2 + (g.row + d.dr - tgt.tr) ** 2;
        const bc = (g.col + best.dc - tgt.tc) ** 2 + (g.row + best.dr - tgt.tr) ** 2;
        return ac < bc ? d : best;
      });
    };

    const updateGhost = (g: any) => {
      if (g.release > 0) { g.release--; return; }
      if (g.exiting) {
        const spd = 1.5;
        const tx = tpx(EXIT_COL), ty = tpy(EXIT_ROW);
        const dx = tx - g.x, dy = ty - g.y, dist = Math.sqrt(dx * dx + dy * dy);
        if (dist <= spd) { g.x = tx; g.y = ty; g.col = EXIT_COL; g.row = EXIT_ROW; g.exiting = false; g.dir = LEFT; g.moving = false; }
        else { if (Math.abs(g.x - tx) > spd) g.x += (g.x < tx ? 1 : -1) * spd; else { g.x = tx; g.y -= spd; } }
        return;
      }
      const speed = g.dead ? 2.8 : g.frightened ? 1.2 : 1.8 + (level - 1) * 0.12;
      if (!g.moving) { g.dir = pickGhostDir(g); g.moving = true; }
      const tc = g.col + g.dir.dc, tr = g.row + g.dir.dr;
      const tx = tpx(tc), ty = tpy(tr);
      const dx = tx - g.x, dy = ty - g.y, dist = Math.sqrt(dx * dx + dy * dy);
      if (dist <= speed) {
        g.x = tx; g.y = ty; g.col = tc; g.row = tr; g.moving = false;
        if (g.col < 0) { g.col = COLS - 1; g.x = tpx(g.col); }
        if (g.col >= COLS) { g.col = 0; g.x = tpx(g.col); }
        if (g.dead && g.col === HOUSE_COL && g.row === HOUSE_ROW) { g.dead = false; g.frightened = false; g.exiting = true; g.dir = UP; }
      } else { g.x += speed * (dx / dist); g.y += speed * (dy / dist); }
      const ddx = g.x - pac.x, ddy = g.y - pac.y;
      if (Math.sqrt(ddx * ddx + ddy * ddy) < TILE * 0.75) {
        if (g.frightened) { g.frightened = false; g.dead = true; score += 200; hud(); sfx.ghost(); }
        else if (!g.dead && !dyingLock) killPac();
      }
    };

    const drawMaze = () => {
      for (let r = 0; r < ROWS; r++) {
        for (let c = 0; c < COLS; c++) {
          const x = c * TILE, y = r * TILE, t = map[r][c];
          if (t === 1) { ctx.fillStyle = '#1a1aee'; ctx.fillRect(x, y, TILE, TILE); ctx.strokeStyle = '#4444cc'; ctx.lineWidth = 1; ctx.strokeRect(x + 1, y + 1, TILE - 2, TILE - 2); }
          else if (t === 0) { ctx.fillStyle = '#ffcc88'; ctx.beginPath(); ctx.arc(x + TILE / 2, y + TILE / 2, 2.5, 0, Math.PI * 2); ctx.fill(); }
          else if (t === 2) { ctx.fillStyle = '#ffcc88'; ctx.beginPath(); ctx.arc(x + TILE / 2, y + TILE / 2, 5 + 2 * Math.sin(Date.now() / 160), 0, Math.PI * 2); ctx.fill(); }
        }
      }
    };

    const drawPac = () => {
      const p = pac;
      const mo = p.mouth * Math.PI;
      let rot = 0;
      if (eq(p.dir, RIGHT)) rot = 0; else if (eq(p.dir, LEFT)) rot = Math.PI; else if (eq(p.dir, DOWN)) rot = Math.PI / 2; else if (eq(p.dir, UP)) rot = -Math.PI / 2;
      ctx.fillStyle = '#FFD700'; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.arc(p.x, p.y, TILE / 2 - 2, rot + mo, rot + Math.PI * 2 - mo); ctx.closePath(); ctx.fill();
    };

    const drawGhost = (g: any) => {
      if (g.release > 20) return;
      const x = g.x, y = g.y, r = TILE / 2 - 2;
      let col;
      if (g.dead) col = '#444'; else if (g.frightened) col = (frighTimer < 80 && Math.floor(frighTimer / 8) % 2 === 0) ? '#fff' : '#2222cc'; else col = g.color;
      ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y - 1, r, Math.PI, 0); ctx.lineTo(x + r, y + r);
      const seg = (2 * r) / 3; for (let i = 2; i >= 0; i--) ctx.quadraticCurveTo(x - r + (i + 0.5) * seg, y + r + (i % 2 === 0 ? -5 : 1), x - r + i * seg, y + r);
      ctx.lineTo(x - r, y - 1); ctx.closePath(); ctx.fill();
      if (!g.dead) { ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(x - 4, y - 2, 3, 0, Math.PI * 2); ctx.fill(); ctx.beginPath(); ctx.arc(x + 4, y - 2, 3, 0, Math.PI * 2); ctx.fill(); if (!g.frightened) { ctx.fillStyle = '#00f'; ctx.beginPath(); ctx.arc(x - 4, y - 2, 1.5, 0, Math.PI * 2); ctx.fill(); ctx.beginPath(); ctx.arc(x + 4, y - 2, 1.5, 0, Math.PI * 2); ctx.fill(); } }
    };

    const init = () => {
      map = cloneMap(); score = 0; lives = 3; level = 1; dotsLeft = countDots(map); frighTimer = 0; running = false; isOver = false; dyingLock = false; pac = makePac(); ghosts = makeGhosts(); hud(); setMsg('READY?'); if (restartBtnRef.current) restartBtnRef.current.style.display = 'none';
    };

    const loop = () => {
      ctx.fillStyle = '#000'; ctx.fillRect(0, 0, canvas.width, canvas.height);
      drawMaze(); drawPac(); ghosts.forEach(drawGhost);
      if (running) { updatePac(); ghosts.forEach(updateGhost); if (frighTimer > 0) { frighTimer--; if (frighTimer === 0) ghosts.forEach(g => g.frightened = false); } }
      animId = requestAnimationFrame(loop);
    };

    const startGame = (e?: React.MouseEvent) => {
      if (e) e.preventDefault();
      if (startBtnRef.current) startBtnRef.current.style.display = 'none';
      running = true;
      setMsg('');
    };

    const togglePause = (e?: React.MouseEvent) => {
      if (e) e.preventDefault();
      if (isOver) return;
      running = !running;
      setMsg(running ? '' : 'PAUSED');
      return running;
    };

    const restartGame = (e?: React.MouseEvent) => {
      if (e) e.preventDefault();
      if (startBtnRef.current) startBtnRef.current.style.display = 'none';
      cancelAnimationFrame(animId);
      init();
      running = true;
      setMsg('');
      loop();
    };

    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'p' || e.key === 'P' || e.key === ' ') {
        e.preventDefault();
        togglePause();
        return;
      }
      const m: any = { ArrowUp: UP, ArrowDown: DOWN, ArrowLeft: LEFT, ArrowRight: RIGHT, w: UP, s: DOWN, a: LEFT, d: RIGHT };
      const d = m[e.key]; if (d) { e.preventDefault(); if (!isOver) pac.next = d; }
    };
    window.addEventListener('keydown', handleKey);

    const restartBtn = restartBtnRef.current;
    if (restartBtn) restartBtn.onclick = (e) => restartGame(e as any);

    // Expose controls to window for react buttons
    (window as any).pacmanControls = {
      togglePause,
      restartGame,
      startGame
    };

    init();
    loop();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('keydown', handleKey);
    };
  }, []);

  return (
    <div className="min-h-screen bg-[#0d0d0d] font-mono text-white flex flex-col">
      <Navbar />
      
      <div className="flex-1 pt-24 px-4 flex flex-col items-center">
        <Link 
          href="/" 
          className="self-start mb-6 flex items-center gap-2 text-[#555] hover:text-[#fff] transition-colors uppercase tracking-widest text-[10px]"
        >
          <ArrowLeft size={14} /> Back to Hub
        </Link>

        {/* HUD */}
        <div className="flex gap-8 mb-4 text-xs tracking-[2px] uppercase">
          <span>Score <b ref={scoreElRef} className="text-[#F5C518]">0</b></span>
          <span>Lives <b ref={livesElRef} className="text-[#F5C518]">3</b></span>
          <span>Level <b ref={levelElRef} className="text-[#F5C518]">1</b></span>
        </div>

        {/* Game Area */}
        <div className="relative group">
          <canvas 
            ref={canvasRef} 
            className="border-2 border-[#222] bg-black shadow-[0_0_50px_rgba(245,197,24,0.1)] [image-rendering:pixelated]" 
          />
          <div ref={msgElRef} className="absolute inset-0 flex items-center justify-center text-3xl font-bold text-[#F5C518] pointer-events-none tracking-widest uppercase italic bg-black/20 backdrop-blur-[1px]"></div>
          <button 
            ref={restartBtnRef} 
            className="hidden absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-10 px-8 py-3 bg-[#F5C518] text-black font-bold tracking-[2px] hover:scale-105 active:scale-95 transition-all shadow-[0_0_30px_rgba(245,197,24,0.5)]"
          >
            RESTART
          </button>
          <button 
            ref={startBtnRef} 
            onClick={() => (window as any).pacmanControls?.startGame()}
            className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-10 px-8 py-3 bg-[#F5C518] text-black font-bold tracking-[2px] hover:scale-105 active:scale-95 transition-all shadow-[0_0_30px_rgba(245,197,24,0.5)]"
          >
            START GAME
          </button>
        </div>

        {/* Game Controls */}
        <div className="mt-6 flex flex-wrap justify-center gap-4">
          <button 
            onClick={() => (window as any).pacmanControls?.togglePause()}
            className="px-6 py-2 bg-[#1a1a1a] border border-[#333] hover:border-[#F5C518] text-white text-[10px] font-bold tracking-[2px] uppercase transition-all flex items-center gap-2 rounded-md"
          >
            <span className="w-2 h-2 bg-[#F5C518] rounded-full"></span>
            Pause / Cont
          </button>
          <button 
            onClick={() => (window as any).pacmanControls?.restartGame()}
            className="px-6 py-2 bg-[#1a1a1a] border border-[#333] hover:border-[#FF2D78] text-white text-[10px] font-bold tracking-[2px] uppercase transition-all rounded-md"
          >
            Restart
          </button>
          <Link 
            href="/play"
            className="px-6 py-2 bg-red-900/20 border border-red-900/40 hover:bg-red-900/40 text-red-400 text-[10px] font-bold tracking-[2px] uppercase transition-all rounded-md"
          >
            Exit Game
          </Link>
        </div>

        {/* Controls Hint */}
        <div className="mt-8 grid grid-cols-3 gap-4 text-[#333] mb-12">
          <div className="flex flex-col items-center gap-2">
            <span className="p-2 border border-[#222] rounded w-10 text-center">W</span>
            <span className="text-[8px] uppercase tracking-tighter">UP</span>
          </div>
          <div className="flex flex-col items-center gap-2">
            <div className="flex gap-2">
              <span className="p-2 border border-[#222] rounded w-10 text-center">A</span>
              <span className="p-2 border border-[#222] rounded w-10 text-center">S</span>
              <span className="p-2 border border-[#222] rounded w-10 text-center">D</span>
            </div>
            <span className="text-[8px] uppercase tracking-tighter text-center">NAVIGATE</span>
          </div>
          <div className="flex flex-col items-center gap-2">
            <span className="p-2 border border-[#222] rounded w-10 text-center">↑</span>
            <span className="text-[8px] uppercase tracking-tighter">ARROW</span>
          </div>
        </div>

        {/* Dynamic Leaderboard & Prizes */}
        <LeaderboardPrizes />
      </div>
    </div>
  );
}
