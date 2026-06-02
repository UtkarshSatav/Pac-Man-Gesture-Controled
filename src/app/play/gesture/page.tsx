"use client";

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { ArrowLeft, Camera, Hand } from 'lucide-react';
import { useAuth } from '@/lib/useAuth';
import GameNavbar from '@/components/GameNavbar';
import GameOverOverlay from '@/components/GameOverOverlay';

export default function GesturePacmanPage() {
  const { user, loading } = useAuth();

  if (loading || !user) {
    return <div className="min-h-screen bg-[#080808] flex items-center justify-center"><div className="w-6 h-6 bg-[#F5C518] rounded-full animate-pulse" /></div>;
  }

  return <GestureGame />;
}

function GestureGame() {
  const gcRef = useRef<HTMLCanvasElement>(null);
  const hcRef = useRef<HTMLCanvasElement>(null);
  const vidRef = useRef<HTMLVideoElement>(null);
  const dirArrowRef = useRef<HTMLDivElement>(null);
  const confBarRef = useRef<HTMLDivElement>(null);

  const [gameState, setGameState] = useState({ over: false, died: false, score: 0, level: 1, livesLeft: 3 });
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [camLoading, setCamLoading] = useState(false);
  const [gameStarted, setGameStarted] = useState(false);

  useEffect(() => {
    const GC = gcRef.current;
    const HC = hcRef.current;
    if (!GC || !HC) return;
    const GTX = GC.getContext('2d');
    const HCTX = HC.getContext('2d');
    if (!GTX || !HCTX) return;

    const T = 38, COLS = 17, ROWS = 17;
    GC.width = COLS * T;
    GC.height = ROWS * T;
    HC.width = 260; HC.height = 195;

    const UP = { dc: 0, dr: -1, sym: '↑', label: 'UP' };
    const DOWN = { dc: 0, dr: 1, sym: '↓', label: 'DOWN' };
    const LEFT = { dc: -1, dr: 0, sym: '←', label: 'LEFT' };
    const RIGHT = { dc: 1, dr: 0, sym: '→', label: 'RIGHT' };
    const DIRS = [UP, DOWN, LEFT, RIGHT];
    const opp = (d: any) => ({ dc: -d.dc, dr: -d.dr });
    const same = (a: any, b: any) => a.dc === b.dc && a.dr === b.dr;
    const px = (c: number) => c * T + T / 2;
    const py = (r: number) => r * T + T / 2;

    const BASE = [
      [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
      [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
      [1,0,1,1,0,1,1,0,1,0,1,1,0,1,1,0,1],
      [1,2,1,1,0,1,1,0,1,0,1,1,0,1,1,2,1],
      [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
      [1,0,1,1,0,1,0,1,1,1,0,1,0,1,1,0,1],
      [1,0,0,0,0,1,0,0,0,0,0,1,0,0,0,0,1],
      [1,1,1,1,0,1,1,3,3,3,1,1,0,1,1,1,1],
      [3,3,3,1,0,1,3,3,3,3,3,1,0,1,3,3,3],
      [1,1,1,1,0,1,3,3,3,3,3,1,0,1,1,1,1],
      [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
      [1,0,1,1,0,1,0,1,1,1,0,1,0,1,1,0,1],
      [1,2,0,1,0,0,0,0,0,0,0,0,0,1,0,2,1],
      [1,0,0,0,0,1,0,0,0,0,0,1,0,0,0,0,1],
      [1,0,1,1,0,1,1,0,1,0,1,1,0,1,1,0,1],
      [1,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1],
      [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
    ];

    let map: number[][], score: number, lives: number, level: number, dotsLeft: number;
    let running: boolean, isOverGame: boolean, frighTimer: number, dyingLock: boolean, animId: number;
    let pac: any, ghosts: any[];

    const cloneMap = () => BASE.map(r => r.slice());
    const countDots = (m: number[][]) => { let n = 0; for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) if (m[r][c] === 0 || m[r][c] === 2) n++; return n; };
    const passable = (col: number, row: number) => { const cc = ((col % COLS) + COLS) % COLS; if (row < 0 || row >= ROWS) return false; return map[row][cc] !== 1; };

    let AC: AudioContext | null = null;
    const beep = (f: number, d: number, t: OscillatorType = 'square', v = 0.07) => {
      try { if (!AC) AC = new (window.AudioContext || (window as any).webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); const o = AC.createOscillator(), g = AC.createGain(); o.connect(g); g.connect(AC.destination); o.type = t; o.frequency.value = f; g.gain.setValueAtTime(v, AC.currentTime); g.gain.linearRampToValueAtTime(0, AC.currentTime + d); o.start(); o.stop(AC.currentTime + d + 0.01); } catch (e) { }
    };
    const sfx = {
      dot: () => beep(880, 0.04, 'square', 0.05),
      power: () => { beep(330, 0.1, 'sawtooth', 0.09); setTimeout(() => beep(660, 0.09, 'square', 0.06), 65); },
      ghost: () => { beep(200, 0.07, 'square', 0.13); setTimeout(() => beep(400, 0.06, 'square', 0.09), 55); },
      death: () => [400, 320, 240, 180, 100].forEach((f, i) => setTimeout(() => beep(f, 0.09, 'sawtooth', 0.12), i * 55)),
      win: () => [523, 659, 784, 1047].forEach((f, i) => setTimeout(() => beep(f, 0.1, 'square', 0.1), i * 70)),
    };

    const hudScore = document.getElementById('g-hud-score');
    const hudLives = document.getElementById('g-hud-lives');
    const hudLevel = document.getElementById('g-hud-level');
    const hud = () => {
      if (hudScore) hudScore.textContent = score.toString();
      if (hudLives) hudLives.textContent = lives.toString();
      if (hudLevel) hudLevel.textContent = level.toString();
    };

    const mkPac = () => ({ col: 8, row: 13, x: px(8), y: py(13), dir: LEFT, next: LEFT, spd: 1.3, moving: false, mouth: 0.05, mOpen: true });

    const GCFG = [
      { col: 7, row: 8, dir: RIGHT, color: '#FF3333', v: 0 },
      { col: 9, row: 8, dir: LEFT, color: '#FFB8FF', v: 1 },
    ];
    const HC_C = 8, HC_R = 8, EX_C = 8, EX_R = 6;
    const mkGhosts = () => GCFG.map((g, i) => ({
      col: g.col, row: g.row, x: px(g.col), y: py(g.row),
      dir: g.dir, color: g.color, v: g.v,
      frightened: false, dead: false, exiting: true, release: i * 200, moving: false,
    }));

    const killPac = () => {
      if (dyingLock) return; dyingLock = true; lives--; sfx.death(); hud();
      running = false;
      if (lives <= 0) {
        isOverGame = true;
        setGameState({ over: true, died: false, score, level, livesLeft: 0 });
      } else {
        setGameState(prev => ({ ...prev, died: true, score, level, livesLeft: lives }));
      }
      dyingLock = false;
    };

    const continuePac = () => {
      pac = mkPac(); ghosts = mkGhosts(); frighTimer = 0; running = true;
    };

    const levelUp = () => {
      running = false; sfx.win();
      setTimeout(() => {
        level++; map = cloneMap(); dotsLeft = countDots(map);
        pac = mkPac(); ghosts = mkGhosts(); frighTimer = 0;
        running = true; hud();
      }, 1400);
    };

    const updPac = () => {
      const p = pac;
      if ((window as any).__gestureDir) p.next = (window as any).__gestureDir;
      if (!p.moving) {
        for (const d of [p.next, p.dir]) {
          const nc = ((p.col + d.dc) % COLS + COLS) % COLS, nr = p.row + d.dr;
          if (passable(nc, nr)) { p.dir = d; break; }
        }
        const nc = ((p.col + p.dir.dc) % COLS + COLS) % COLS;
        if (!passable(nc, p.row + p.dir.dr)) return;
        p.moving = true;
      }
      const tc = ((p.col + p.dir.dc) % COLS + COLS) % COLS, tr = p.row + p.dir.dr;
      const tx = px(tc), ty = py(tr), dx = tx - p.x, dy = ty - p.y, dist = Math.hypot(dx, dy);
      if (dist <= p.spd) {
        p.x = tx; p.y = ty; p.col = tc; p.row = tr; p.moving = false;
        const t = map[tr][tc];
        if (t === 0) { map[tr][tc] = 3; score += 10; dotsLeft--; sfx.dot(); hud(); }
        else if (t === 2) { map[tr][tc] = 3; score += 50; dotsLeft--; frighTimer = Math.max(200, 380 - (level - 1) * 30); ghosts.forEach(g => { if (!g.dead && !g.exiting) { g.frightened = true; g.dir = opp(g.dir); } }); sfx.power(); hud(); }
        if (dotsLeft <= 0) levelUp();
      } else { p.x += p.spd * (dx / dist); p.y += p.spd * (dy / dist); }
      p.mouth += (p.mOpen ? 0.06 : -0.06); if (p.mouth >= 0.35) p.mOpen = false; if (p.mouth <= 0.02) p.mOpen = true;
    };

    const ghostPick = (g: any) => {
      const rev = opp(g.dir);
      let opts = DIRS.filter(d => !same(d, rev) && passable(g.col + d.dc, g.row + d.dr));
      if (!opts.length) opts = DIRS.filter(d => passable(g.col + d.dc, g.row + d.dr));
      if (!opts.length) return g.dir;
      if (g.frightened) return opts[Math.floor(Math.random() * opts.length)];
      let tc = pac.col, tr = pac.row;
      if (g.v === 1) { tc = pac.col + pac.dir.dc * 3; tr = pac.row + pac.dir.dr * 3; }
      if (g.dead) { tc = HC_C; tr = HC_R; }
      return opts.reduce((b, d) => Math.hypot(g.col + d.dc - tc, g.row + d.dr - tr) < Math.hypot(g.col + b.dc - tc, g.row + b.dr - tr) ? d : b);
    };

    const updGhost = (g: any) => {
      if (g.release > 0) { g.release--; return; }
      if (g.exiting) {
        const tx = px(EX_C), ty = py(EX_R), spd = 1.2;
        const dx = tx - g.x, dy = ty - g.y, dist = Math.hypot(dx, dy);
        if (dist <= spd) { g.x = tx; g.y = ty; g.col = EX_C; g.row = EX_R; g.exiting = false; g.dir = LEFT; g.moving = false; }
        else { if (Math.abs(g.x - tx) > spd) g.x += (g.x < tx ? 1 : -1) * spd; else { g.x = tx; g.y -= spd; } }
        return;
      }
      const spd = g.dead ? 2.0 : g.frightened ? 0.9 : 1.2 + (level - 1) * 0.08;
      if (!g.moving) { g.dir = ghostPick(g); g.moving = true; }
      const tc = g.col + g.dir.dc, tr = g.row + g.dir.dr;
      const tx = px(tc), ty = py(tr), dx = tx - g.x, dy = ty - g.y, dist = Math.hypot(dx, dy);
      if (dist <= spd) { g.x = tx; g.y = ty; g.col = tc; g.row = tr; g.moving = false; if (g.dead && g.col === HC_C && g.row === HC_R) { g.dead = false; g.frightened = false; g.exiting = true; g.dir = UP; } }
      else { g.x += spd * (dx / dist); g.y += spd * (dy / dist); }
      if (!g.dead && Math.hypot(g.x - pac.x, g.y - pac.y) < T * 0.75) {
        if (g.frightened) { g.frightened = false; g.dead = true; score += 200; hud(); sfx.ghost(); }
        else if (!dyingLock) killPac();
      }
    };

    const drawMaze = () => {
      for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
        const x = c * T, y = r * T, t = map[r][c];
        if (t === 1) { GTX.fillStyle = '#1a1aee'; GTX.fillRect(x, y, T, T); GTX.strokeStyle = '#3333aa'; GTX.lineWidth = 1; GTX.strokeRect(x + 1, y + 1, T - 2, T - 2); }
        else if (t === 0) { GTX.fillStyle = '#ffcc88'; GTX.beginPath(); GTX.arc(x + T / 2, y + T / 2, 5, 0, Math.PI * 2); GTX.fill(); }
        else if (t === 2) { const p = 8 + 3 * Math.sin(Date.now() / 150); GTX.fillStyle = '#ffcc88'; GTX.beginPath(); GTX.arc(x + T / 2, y + T / 2, p, 0, Math.PI * 2); GTX.fill(); }
      }
    };
    const drawPac = () => {
      const p = pac, mo = p.mouth * Math.PI;
      let rot = same(p.dir, RIGHT) ? 0 : same(p.dir, LEFT) ? Math.PI : same(p.dir, DOWN) ? Math.PI / 2 : -Math.PI / 2;
      GTX.fillStyle = '#FFD700'; GTX.beginPath(); GTX.moveTo(p.x, p.y); GTX.arc(p.x, p.y, T / 2 - 1, rot + mo, rot + Math.PI * 2 - mo); GTX.closePath(); GTX.fill();
    };
    const drawGhost = (g: any) => {
      if (g.release > 30) return;
      const x = g.x, y = g.y, r = T / 2 - 2;
      let col = g.dead ? '#444' : g.frightened ? (frighTimer < 80 && Math.floor(frighTimer / 8) % 2 === 0 ? '#fff' : '#2233cc') : g.color;
      // Body
      GTX.fillStyle = col;
      GTX.beginPath();
      GTX.arc(x, y - r * 0.1, r, Math.PI, 0);
      GTX.lineTo(x + r, y + r);
      const teeth = 4, tw = (2 * r) / teeth;
      for (let i = teeth - 1; i >= 0; i--) GTX.quadraticCurveTo(x - r + (i + 0.5) * tw, y + r + (i % 2 === 0 ? -r * 0.35 : r * 0.1), x - r + i * tw, y + r);
      GTX.lineTo(x - r, y - r * 0.1); GTX.closePath(); GTX.fill();
      // Eyes
      const eyeSpread = r * 0.38, eyeY = y - r * 0.2, eyeR = r * 0.28, pupilR = r * 0.14;
      if (!g.dead) {
        GTX.fillStyle = '#fff';
        GTX.beginPath(); GTX.arc(x - eyeSpread, eyeY, eyeR, 0, Math.PI * 2); GTX.fill();
        GTX.beginPath(); GTX.arc(x + eyeSpread, eyeY, eyeR, 0, Math.PI * 2); GTX.fill();
        if (!g.frightened) {
          const pdx = pac.x - x, pdy = pac.y - y, pa = Math.atan2(pdy, pdx), po = pupilR * 0.5;
          GTX.fillStyle = '#00e';
          GTX.beginPath(); GTX.arc(x - eyeSpread + Math.cos(pa) * po, eyeY + Math.sin(pa) * po, pupilR, 0, Math.PI * 2); GTX.fill();
          GTX.beginPath(); GTX.arc(x + eyeSpread + Math.cos(pa) * po, eyeY + Math.sin(pa) * po, pupilR, 0, Math.PI * 2); GTX.fill();
        }
      } else {
        GTX.fillStyle = '#fff';
        GTX.beginPath(); GTX.arc(x - eyeSpread, eyeY, eyeR * 0.9, 0, Math.PI * 2); GTX.fill();
        GTX.beginPath(); GTX.arc(x + eyeSpread, eyeY, eyeR * 0.9, 0, Math.PI * 2); GTX.fill();
        const pdx = pac.x - x, pdy = pac.y - y, pa = Math.atan2(pdy, pdx), po = pupilR * 0.5;
        GTX.fillStyle = '#00e';
        GTX.beginPath(); GTX.arc(x - eyeSpread + Math.cos(pa) * po, eyeY + Math.sin(pa) * po, pupilR, 0, Math.PI * 2); GTX.fill();
        GTX.beginPath(); GTX.arc(x + eyeSpread + Math.cos(pa) * po, eyeY + Math.sin(pa) * po, pupilR, 0, Math.PI * 2); GTX.fill();
      }
    };

    const initGame = () => {
      map = cloneMap(); score = 0; lives = 3; level = 1; dotsLeft = countDots(map);
      frighTimer = 0; running = false; isOverGame = false; dyingLock = false;
      pac = mkPac(); ghosts = mkGhosts(); hud();
    };

    let lastGL = 0;
    const gameLoop = (ts: number) => {
      if (ts - lastGL >= 20) {
        lastGL = ts;
        GTX.fillStyle = '#000'; GTX.fillRect(0, 0, COLS * T, ROWS * T);
        drawMaze(); drawPac(); ghosts.forEach(drawGhost);
        if (running) { updPac(); ghosts.forEach(updGhost); if (frighTimer > 0) { frighTimer--; if (frighTimer === 0) ghosts.forEach(g => g.frightened = false); } }
      }
      animId = requestAnimationFrame(gameLoop);
    };

    (window as any).__gestureGame = {
      start: () => { running = true; },
      continue: () => { continuePac(); },
      restart: () => { cancelAnimationFrame(animId); initGame(); running = true; setGameState({ over: false, died: false, score: 0, level: 1, livesLeft: 3 }); animId = requestAnimationFrame(gameLoop); },
    };

    initGame();
    animId = requestAnimationFrame(gameLoop);

    return () => { cancelAnimationFrame(animId); delete (window as any).__gestureGame; delete (window as any).__gestureDir; };
  }, []);

  // Load MediaPipe script dynamically and wait for it
  const loadMediaPipe = (): Promise<void> => {
    return new Promise((resolve, reject) => {
      if ((window as any).Hands) { resolve(); return; }
      const script = document.createElement('script');
      script.src = 'https://cdn.jsdelivr.net/npm/@mediapipe/hands@0.4.1646424915/hands.js';
      script.crossOrigin = 'anonymous';
      script.onload = () => resolve();
      script.onerror = () => reject(new Error('Failed to load MediaPipe'));
      document.head.appendChild(script);
    });
  };

  // Camera + MediaPipe
  const startCamera = async () => {
    setCamLoading(true);
    try {
      // Start camera and load MediaPipe in parallel
      const [stream] = await Promise.all([
        navigator.mediaDevices.getUserMedia({
          video: { width: 260, height: 195, facingMode: 'user', frameRate: { ideal: 30 } },
          audio: false,
        }),
        loadMediaPipe(),
      ]);
      if (vidRef.current) {
        vidRef.current.srcObject = stream;
        await new Promise(res => { if (vidRef.current) vidRef.current.onloadedmetadata = res; });
        vidRef.current.play();
      }
      setupMediaPipe();
    } catch (err) {
      console.error('Camera/MediaPipe error:', err);
      setCamLoading(false);
    }
  };

  const setupMediaPipe = () => {
    const Hands = (window as any).Hands;
    if (!Hands) { console.error('MediaPipe Hands not loaded'); setCamLoading(false); return; }

    const HC = hcRef.current;
    if (!HC) return;
    const HCTX = HC.getContext('2d');
    if (!HCTX) return;

    const mpHands = new Hands({ locateFile: (f: string) => `https://cdn.jsdelivr.net/npm/@mediapipe/hands@0.4.1646424915/${f}` });
    mpHands.setOptions({ maxNumHands: 1, modelComplexity: 1, minDetectionConfidence: 0.7, minTrackingConfidence: 0.6 });

    const UP = { dc: 0, dr: -1, sym: '↑', label: 'UP' };
    const DOWN = { dc: 0, dr: 1, sym: '↓', label: 'DOWN' };
    const LEFT = { dc: -1, dr: 0, sym: '←', label: 'LEFT' };
    const RIGHT = { dc: 1, dr: 0, sym: '→', label: 'RIGHT' };
    const DIRS = [UP, DOWN, LEFT, RIGHT];

    const FINGER_SEGS = [
      { idx: [[0,1],[1,2],[2,3],[3,4]], col: '#ff6666' },
      { idx: [[0,5],[5,6],[6,7],[7,8]], col: '#FFD700' },
      { idx: [[0,9],[9,10],[10,11],[11,12]], col: '#66ff88' },
      { idx: [[0,13],[13,14],[14,15],[15,16]], col: '#66aaff' },
      { idx: [[0,17],[17,18],[18,19],[19,20]], col: '#ff88ff' },
      { idx: [[5,9],[9,13],[13,17]], col: 'rgba(255,255,255,0.2)' },
    ];

    const lm2c = (lm: any) => ({ x: (1 - lm.x) * HC.width, y: lm.y * HC.height });
    let gBuf: any[] = [];
    const BUF = 6, NEED = 4;

    mpHands.onResults((results: any) => {
      if (results.multiHandLandmarks && results.multiHandLandmarks.length > 0) {
        const lms = results.multiHandLandmarks[0];

        // Draw hand skeleton
        HCTX.clearRect(0, 0, HC.width, HC.height);
        FINGER_SEGS.forEach(({ idx, col }) => { HCTX.strokeStyle = col; HCTX.lineWidth = 2.5; HCTX.lineCap = 'round'; idx.forEach(([a, b]) => { const pa = lm2c(lms[a]), pb = lm2c(lms[b]); HCTX.beginPath(); HCTX.moveTo(pa.x, pa.y); HCTX.lineTo(pb.x, pb.y); HCTX.stroke(); }); });
        lms.forEach((lm: any, i: number) => { const p = lm2c(lm); const isTip = [4, 8, 12, 16, 20].includes(i); HCTX.fillStyle = i <= 4 ? '#ff6666' : i <= 8 ? '#FFD700' : i <= 12 ? '#66ff88' : i <= 16 ? '#66aaff' : '#ff88ff'; HCTX.beginPath(); HCTX.arc(p.x, p.y, isTip ? 6 : 4, 0, Math.PI * 2); HCTX.fill(); });
        const tip = lm2c(lms[8]); HCTX.fillStyle = '#FFD700'; HCTX.beginPath(); HCTX.arc(tip.x, tip.y, 9, 0, Math.PI * 2); HCTX.fill(); HCTX.strokeStyle = '#000'; HCTX.lineWidth = 2; HCTX.stroke();

        // Detect direction
        const wrist = lms[0], mcp = lms[5], pip = lms[6], tipRaw = lms[8];
        const dTip = Math.hypot(tipRaw.x - wrist.x, tipRaw.y - wrist.y);
        const dPip = Math.hypot(pip.x - wrist.x, pip.y - wrist.y);
        let raw = null;
        if (dTip > dPip * 1.1) {
          const dx = -(tipRaw.x - mcp.x), dy = tipRaw.y - mcp.y;
          if (Math.hypot(dx, dy) > 0.04) {
            const deg = Math.atan2(dy, dx) * 180 / Math.PI;
            if (deg > -135 && deg <= -45) raw = UP; else if (deg > -45 && deg <= 45) raw = RIGHT; else if (deg > 45 && deg <= 135) raw = DOWN; else raw = LEFT;
          }
        }

        gBuf.push(raw); if (gBuf.length > BUF) gBuf.shift();
        const cnt: any = {}; gBuf.forEach(x => { if (x) cnt[x.label] = (cnt[x.label] || 0) + 1; });
        let best: string | null = null, bN = 0;
        for (const [l, n] of Object.entries(cnt)) if ((n as number) > bN) { bN = n as number; best = l; }
        const confirmed = bN >= NEED ? DIRS.find(d => d.label === best) || null : null;

        if (dirArrowRef.current) { dirArrowRef.current.textContent = confirmed ? confirmed.sym : raw ? raw.sym : '—'; dirArrowRef.current.style.color = confirmed ? '#FFD700' : raw ? '#555' : '#333'; }
        if (confBarRef.current) { const conf = gBuf.filter(x => x && confirmed && x.label === confirmed.label).length; confBarRef.current.style.width = confirmed ? `${(conf / BUF) * 100}%` : raw ? '15%' : '0%'; }

        if (confirmed) (window as any).__gestureDir = confirmed;
      } else {
        HCTX.clearRect(0, 0, HC.width, HC.height);
        gBuf = [];
        if (dirArrowRef.current) dirArrowRef.current.textContent = '—';
        if (confBarRef.current) confBarRef.current.style.width = '0%';
      }
    });

    const processFrame = async () => {
      if (vidRef.current) { try { await mpHands.send({ image: vidRef.current }); } catch (e) { } }
      requestAnimationFrame(processFrame);
    };

    setCamLoading(false);
    setIsCameraActive(true);
    requestAnimationFrame(processFrame);
  };

  const handleStartGame = () => {
    setGameStarted(true);
    (window as any).__gestureGame?.start();
  };

  const handleContinue = () => {
    setGameState(prev => ({ ...prev, died: false }));
    (window as any).__gestureGame?.continue();
  };

  const handleRestart = () => {
    setGameStarted(true);
    setGameState({ over: false, died: false, score: 0, level: 1, livesLeft: 3 });
    (window as any).__gestureGame?.restart();
  };

  return (
    <div className="min-h-screen bg-[#080808] flex flex-col">
      <GameNavbar />
      <main className="flex-1 pt-16 sm:pt-20 pb-8 px-4 flex flex-col items-center">
        <Link href="/play" className="self-start mb-3 flex items-center gap-2 text-[9px] text-[#444] hover:text-white tracking-[2px] uppercase transition-colors">
          <ArrowLeft size={12} /> Back
        </Link>

        <h2 className="font-pixel text-xs sm:text-sm text-[#FF2D78] tracking-wider mb-4 glow-magenta">GESTURE MODE</h2>

        {/* HUD */}
        <div className="flex gap-6 sm:gap-8 mb-3 text-[10px] tracking-[2px] uppercase">
          <span>Score <b id="g-hud-score" className="text-[#F5C518]">0</b></span>
          <span>Lives <b id="g-hud-lives" className="text-[#F5C518]">3</b></span>
          <span>Level <b id="g-hud-level" className="text-[#F5C518]">1</b></span>
        </div>

        <div className="flex flex-col lg:flex-row gap-6 items-start justify-center w-full max-w-5xl">
          {/* Game Side */}
          <div className="flex flex-col items-center gap-3 flex-1">
            <div className="relative">
              <canvas ref={gcRef} className="border-2 border-[#222] bg-black shadow-[0_0_40px_rgba(255,45,120,0.06)] [image-rendering:pixelated] max-w-full" />

              {/* State overlays */}
              {!isCameraActive && !gameState.over && (
                <div className="absolute inset-0 z-20 flex items-center justify-center bg-black/70 backdrop-blur-[1px]">
                  <button onClick={startCamera} disabled={camLoading} className="px-8 py-3 bg-[#F5C518] text-black font-bold text-[10px] tracking-[2px] uppercase hover:scale-105 active:scale-95 transition-all disabled:opacity-50 shadow-[0_0_20px_rgba(245,197,24,0.3)]">
                    {camLoading ? 'LOADING...' : 'ALLOW CAMERA + PLAY'}
                  </button>
                </div>
              )}

              {isCameraActive && !gameStarted && !gameState.over && (
                <div className="absolute inset-0 z-20 flex items-center justify-center bg-black/60">
                  <button onClick={handleStartGame} className="px-10 py-4 bg-[#F5C518] text-black font-pixel text-xs tracking-wider hover:scale-105 active:scale-95 transition-all shadow-[0_0_30px_rgba(245,197,24,0.4)]">
                    START
                  </button>
                </div>
              )}

              {/* DIED overlay */}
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
                  <button onClick={handleContinue} className="px-12 py-3 bg-[#F5C518] text-black font-bold text-xs tracking-[2px] uppercase hover:scale-105 active:scale-95 transition-all rounded-lg">
                    CONTINUE
                  </button>
                </div>
              )}

              <GameOverOverlay visible={gameState.over} score={gameState.score} level={gameState.level} mode="gesture" onRestart={handleRestart} />
            </div>
          </div>

          {/* Camera Side */}
          <div className="flex flex-col items-center gap-4 w-full lg:w-[280px] mx-auto">
            <div className={`px-3 py-1 rounded-full text-[9px] tracking-[2px] uppercase ${isCameraActive ? 'bg-green-900/30 text-green-400' : 'bg-[#111] text-[#555]'}`}>
              {isCameraActive ? 'TRACKING ACTIVE' : 'CAMERA OFF'}
            </div>

            <div className="relative w-[260px] h-[195px] bg-[#111] border-2 border-[#222] rounded-lg overflow-hidden">
              <video ref={vidRef} className="absolute inset-0 w-full h-full object-cover scale-x-[-1]" autoPlay muted playsInline />
              <canvas ref={hcRef} className="absolute inset-0 w-full h-full pointer-events-none z-10" />
              {!isCameraActive && (
                <div className="absolute inset-0 flex items-center justify-center"><Camera size={32} className="text-[#222]" /></div>
              )}
            </div>

            <div className="w-[260px] bg-[#111] border border-[#222] rounded-lg p-4 flex flex-col items-center gap-3">
              <div ref={dirArrowRef} className="text-4xl text-[#333] font-bold h-10 flex items-center justify-center">—</div>
              <div className="text-[9px] text-[#555] tracking-[3px] uppercase">Detected Direction</div>
              <div className="w-full h-1.5 bg-[#1a1a1a] rounded-full overflow-hidden">
                <div ref={confBarRef} className="h-full bg-[#F5C518] w-0 transition-all duration-100" />
              </div>
            </div>

            <div className="w-[260px] bg-[#111] border border-[#222] rounded-lg p-4">
              <h4 className="flex items-center gap-2 text-[9px] text-[#F5C518] tracking-[2px] uppercase mb-3">
                <Hand size={12} /> Controls
              </h4>
              <ul className="text-[9px] text-[#666] space-y-2">
                <li>Point finger <b className="text-white">UP</b> → Move Up</li>
                <li>Point finger <b className="text-white">DOWN</b> → Move Down</li>
                <li>Point finger <b className="text-white">LEFT</b> → Move Left</li>
                <li>Point finger <b className="text-white">RIGHT</b> → Move Right</li>
              </ul>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
