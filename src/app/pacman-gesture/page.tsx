"use client";

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import Script from 'next/script';
import { ArrowLeft, Camera, Hand } from 'lucide-react';
import LeaderboardPrizes from '@/components/LeaderboardPrizes';
import Navbar from '@/components/Navbar';

export default function PacmanGesturePage() {
  const gcRef = useRef<HTMLCanvasElement>(null);
  const hcRef = useRef<HTMLCanvasElement>(null);
  const vidRef = useRef<HTMLVideoElement>(null);
  const scoreElRef = useRef<HTMLElement>(null);
  const livesElRef = useRef<HTMLElement>(null);
  const levelElRef = useRef<HTMLElement>(null);
  const statusElRef = useRef<HTMLDivElement>(null);
  const msgElRef = useRef<HTMLDivElement>(null);
  const confBarRef = useRef<HTMLDivElement>(null);
  const dirArrowRef = useRef<HTMLDivElement>(null);
  
   const [isCameraActive, setIsCameraActive] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isGameStarted, setIsGameStarted] = useState(false);

  useEffect(() => {
    // Game Logic
    const GC = gcRef.current;
    const HC = hcRef.current;
    if (!GC || !HC) return;
    const GTX = GC.getContext('2d');
    const HCTX = HC.getContext('2d');
    if (!GTX || !HCTX) return;

    const T = 24, COLS = 17, ROWS = 17;
    const dpr = window.devicePixelRatio || 1;

    GC.width = (COLS * T) * dpr;
    GC.height = (ROWS * T) * dpr;
    GC.style.width = `${COLS * T}px`;
    GC.style.height = `${ROWS * T}px`;
    GTX.scale(dpr, dpr);
    
    HC.width = 260;
    HC.height = 195;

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
      [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
      [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1],
      [1, 0, 1, 1, 0, 1, 1, 0, 1, 0, 1, 1, 0, 1, 1, 0, 1],
      [1, 2, 1, 1, 0, 1, 1, 0, 1, 0, 1, 1, 0, 1, 1, 2, 1],
      [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1],
      [1, 0, 1, 1, 0, 1, 0, 1, 1, 1, 0, 1, 0, 1, 1, 0, 1],
      [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1],
      [1, 1, 1, 1, 0, 1, 1, 3, 3, 3, 1, 1, 0, 1, 1, 1, 1],
      [3, 3, 3, 1, 0, 1, 3, 3, 3, 3, 3, 1, 0, 1, 3, 3, 3],
      [1, 1, 1, 1, 0, 1, 3, 3, 3, 3, 3, 1, 0, 1, 1, 1, 1],
      [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1],
      [1, 0, 1, 1, 0, 1, 0, 1, 1, 1, 0, 1, 0, 1, 1, 0, 1],
      [1, 2, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 2, 1],
      [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1],
      [1, 0, 1, 1, 0, 1, 1, 0, 1, 0, 1, 1, 0, 1, 1, 0, 1],
      [1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1],
      [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
    ];

    let map: any, score: number, lives: number, level: number, dotsLeft: number;
    let running: boolean, isOverGame: boolean, frighTimer: number, dyingLock: boolean, animId: number;
    let pac: any, ghosts: any[];

    const cloneMap = () => BASE.map(r => r.slice());
    const countDots = (m: any) => {
      let n = 0;
      for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++)
        if (m[r][c] === 0 || m[r][c] === 2) n++;
      return n;
    };
    const passable = (col: number, row: number) => {
      const cc = ((col % COLS) + COLS) % COLS;
      if (row < 0 || row >= ROWS) return false;
      return map[row][cc] !== 1;
    };

    const hud = () => {
      if (scoreElRef.current) scoreElRef.current.textContent = score.toString();
      if (livesElRef.current) livesElRef.current.textContent = lives.toString();
      if (levelElRef.current) levelElRef.current.textContent = level.toString();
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
      frightened: false, dead: false, exiting: true,
      release: i * 200, moving: false,
    }));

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

    const killPac = () => {
      if (dyingLock) return; dyingLock = true; lives--; sfx.death(); hud();
      if (lives <= 0) {
        if (msgElRef.current) msgElRef.current.textContent = 'GAME OVER';
        running = false; isOverGame = true; dyingLock = false; return;
      }
      running = false;
      setTimeout(() => { pac = mkPac(); frighTimer = 0; running = true; dyingLock = false; if (msgElRef.current) msgElRef.current.textContent = ''; }, 900);
    };

    const levelUp = () => {
      running = false; sfx.win(); if (msgElRef.current) msgElRef.current.textContent = 'LEVEL CLEAR!';
      setTimeout(() => {
        level++; map = cloneMap(); dotsLeft = countDots(map);
        pac = mkPac(); ghosts = mkGhosts(); frighTimer = 0;
        running = true; if (msgElRef.current) msgElRef.current.textContent = ''; hud();
      }, 1400);
    };

    const updPac = () => {
      const p = pac;
      // Read from gesture buffer
      if ((window as any).pacNext) {
        p.next = (window as any).pacNext;
      }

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
      const tx = px(tc), ty = py(tr);
      const dx = tx - p.x, dy = ty - p.y, dist = Math.hypot(dx, dy);
      if (dist <= p.spd) {
        p.x = tx; p.y = ty; p.col = tc; p.row = tr; p.moving = false;
        const t = map[tr][tc]; if (t === 0) { map[tr][tc] = 3; score += 10; dotsLeft--; sfx.dot(); hud(); } else if (t === 2) { map[tr][tc] = 3; score += 50; dotsLeft--; frighTimer = Math.max(200, 380 - (level - 1) * 30); ghosts.forEach(g => { if (!g.dead && !g.exiting) { g.frightened = true; g.dir = opp(g.dir); } }); sfx.power(); hud(); }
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
      if (dist <= spd) { g.x = tx; g.y = ty; g.col = tc; g.row = tr; g.moving = false; if (g.dead && g.col === HC_C && g.row === HC_R) { g.dead = false; g.frightened = false; g.exiting = true; g.dir = UP; } } else { g.x += spd * (dx / dist); g.y += spd * (dy / dist); }
      if (!g.dead && Math.hypot(g.x - pac.x, g.y - pac.y) < T * 0.75) { if (g.frightened) { g.frightened = false; g.dead = true; score += 200; hud(); sfx.ghost(); } else if (!dyingLock) killPac(); }
    };

    const drawMaze = () => {
      for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
        const x = c * T, y = r * T, t = map[r][c];
        if (t === 1) { GTX.fillStyle = '#1a1aee'; GTX.fillRect(x, y, T, T); GTX.strokeStyle = '#3333aa'; GTX.lineWidth = 1; GTX.strokeRect(x + 1, y + 1, T - 2, T - 2); } else if (t === 0) { GTX.fillStyle = '#ffcc88'; GTX.beginPath(); GTX.arc(x + T / 2, y + T / 2, 2, 0, Math.PI * 2); GTX.fill(); } else if (t === 2) { const p = 4.5 + 1.5 * Math.sin(Date.now() / 150); GTX.fillStyle = '#ffcc88'; GTX.beginPath(); GTX.arc(x + T / 2, y + T / 2, p, 0, Math.PI * 2); GTX.fill(); }
      }
    };

    const drawPac = () => {
      const p = pac, mo = p.mouth * Math.PI;
      let rot = same(p.dir, RIGHT) ? 0 : same(p.dir, LEFT) ? Math.PI : same(p.dir, DOWN) ? Math.PI / 2 : -Math.PI / 2;
      GTX.fillStyle = '#FFD700'; GTX.beginPath(); GTX.moveTo(p.x, p.y); GTX.arc(p.x, p.y, T / 2 - 1, rot + mo, rot + Math.PI * 2 - mo); GTX.closePath(); GTX.fill();
    };

    const drawGhost = (g: any) => {
      if (g.release > 30) return;
      const x = g.x, y = g.y, r = T / 2 - 1;
      let col = g.dead ? '#333' : g.frightened ? (frighTimer < 80 && Math.floor(frighTimer / 8) % 2 === 0 ? '#fff' : '#2233cc') : g.color;
      GTX.fillStyle = col; GTX.beginPath(); GTX.arc(x, y - 1, r, Math.PI, 0); GTX.lineTo(x + r, y + r);
      const s = (2 * r) / 3; for (let i = 2; i >= 0; i--) GTX.quadraticCurveTo(x - r + (i + 0.5) * s, y + r + (i % 2 === 0 ? -4 : 1), x - r + i * s, y + r);
      GTX.lineTo(x - r, y - 1); GTX.closePath(); GTX.fill();
      if (!g.dead) { GTX.fillStyle = '#fff'; GTX.beginPath(); GTX.arc(x - 3, y - 2, 2.5, 0, Math.PI * 2); GTX.fill(); GTX.beginPath(); GTX.arc(x + 3, y - 2, 2.5, 0, Math.PI * 2); GTX.fill(); if (!g.frightened) { GTX.fillStyle = '#00e'; GTX.beginPath(); GTX.arc(x - 3, y - 2, 1.2, 0, Math.PI * 2); GTX.fill(); GTX.beginPath(); GTX.arc(x + 3, y - 2, 1.2, 0, Math.PI * 2); GTX.fill(); } }
    };

    const initGame = () => {
      map = cloneMap(); score = 0; lives = 3; level = 1; dotsLeft = countDots(map); frighTimer = 0; 
      running = isCameraActive && isGameStarted; // Only start running when camera is live and game started
      isOverGame = false; dyingLock = false; pac = mkPac(); ghosts = mkGhosts(); hud();
      if (msgElRef.current) {
        if (!isCameraActive) msgElRef.current.textContent = 'ALLOW CAMERA TO START';
        else if (!isGameStarted) msgElRef.current.textContent = 'READY?';
        else msgElRef.current.textContent = '';
      }
    };

    let lastGL = 0;
    const gameLoop = (ts: number) => {
      if (ts - lastGL >= 20) {
        lastGL = ts;
        GTX.fillStyle = '#000'; GTX.fillRect(0, 0, GC.width, GC.height);
        drawMaze(); drawPac(); ghosts.forEach(drawGhost);
        if (running) { updPac(); ghosts.forEach(updGhost); if (frighTimer > 0) { frighTimer--; if (frighTimer === 0) ghosts.forEach(g => g.frightened = false); } }
      }
      animId = requestAnimationFrame(gameLoop);
    };

    const togglePause = () => {
      if (isOverGame) return;
      running = !running;
      if (msgElRef.current) msgElRef.current.textContent = running ? '' : 'PAUSED';
    };

    const restartGame = () => {
      cancelAnimationFrame(animId);
      initGame();
      animId = requestAnimationFrame(gameLoop);
    };

    (window as any).gestureControls = {
      togglePause,
      restartGame
    };

    // Initial Start
    initGame();
    animId = requestAnimationFrame(gameLoop);

    return () => { cancelAnimationFrame(animId); };
  }, [isCameraActive, isGameStarted]);

  const startCamera = async () => {
    setIsLoading(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { width: 260, height: 195, facingMode: 'user', frameRate: { ideal: 30 } },
        audio: false
      });
      if (vidRef.current) {
        vidRef.current.srcObject = stream;
        await new Promise(res => { if (vidRef.current) vidRef.current.onloadedmetadata = res; });
        vidRef.current.play();
      }
      setupMediaPipe();
    } catch (err) {
      console.error(err);
      setIsLoading(false);
    }
  };

  const setupMediaPipe = () => {
    const Hands = (window as any).Hands;
    if (!Hands) return;

    const mpHands = new Hands({
      locateFile: (f: string) => `https://cdn.jsdelivr.net/npm/@mediapipe/hands@0.4.1646424915/${f}`
    });

    mpHands.setOptions({
      maxNumHands: 1,
      modelComplexity: 1,
      minDetectionConfidence: 0.7,
      minTrackingConfidence: 0.6,
    });

    const FINGER_SEGS = [
      { idx: [[0, 1], [1, 2], [2, 3], [3, 4]], col: '#ff6666' },
      { idx: [[0, 5], [5, 6], [6, 7], [7, 8]], col: '#FFD700' },
      { idx: [[0, 9], [9, 10], [10, 11], [11, 12]], col: '#66ff88' },
      { idx: [[0, 13], [13, 14], [14, 15], [15, 16]], col: '#66aaff' },
      { idx: [[0, 17], [17, 18], [18, 19], [19, 20]], col: '#ff88ff' },
      { idx: [[5, 9], [9, 13], [13, 17]], col: 'rgba(255,255,255,0.2)' },
    ];

    const HC = hcRef.current;
    if (!HC) return;
    const HCTX = HC.getContext('2d');
    if (!HCTX) return;

    const lm2c = (lm: any) => ({ x: (1 - lm.x) * HC.width, y: lm.y * HC.height });

    const UP = { dc: 0, dr: -1, sym: '↑', label: 'UP' };
    const DOWN = { dc: 0, dr: 1, sym: '↓', label: 'DOWN' };
    const LEFT = { dc: -1, dr: 0, sym: '←', label: 'LEFT' };
    const RIGHT = { dc: 1, dr: 0, sym: '→', label: 'RIGHT' };
    const DIRS = [UP, DOWN, LEFT, RIGHT];

    let gBuf: any[] = [];
    const BUF = 6, NEED = 4;

    mpHands.onResults((results: any) => {
      if (results.multiHandLandmarks && results.multiHandLandmarks.length > 0) {
        const lms = results.multiHandLandmarks[0];
        
        // draw hand
        HCTX.clearRect(0,0,HC.width,HC.height);
        FINGER_SEGS.forEach(({idx, col})=>{ HCTX.strokeStyle=col; HCTX.lineWidth=2.5; HCTX.lineCap='round'; idx.forEach(([a,b])=>{ const pa=lm2c(lms[a]), pb=lm2c(lms[b]); HCTX.beginPath(); HCTX.moveTo(pa.x,pa.y); HCTX.lineTo(pb.x,pb.y); HCTX.stroke(); }); });
        lms.forEach((lm:any,i:number)=>{ const p=lm2c(lm); const isTip=[4,8,12,16,20].includes(i); HCTX.fillStyle=i<=4?'#ff6666':i<=8?'#FFD700':i<=12?'#66ff88':i<=16?'#66aaff':'#ff88ff'; HCTX.beginPath(); HCTX.arc(p.x,p.y,isTip?6:4,0,Math.PI*2); HCTX.fill(); });
        const tip=lm2c(lms[8]); HCTX.fillStyle='#FFD700'; HCTX.beginPath(); HCTX.arc(tip.x,tip.y,9,0,Math.PI*2); HCTX.fill(); HCTX.strokeStyle='#000'; HCTX.lineWidth=2; HCTX.stroke();

        // detect gesture
        const wrist = lms[0], mcp = lms[5], pip = lms[6], tipRaw = lms[8];
        const dTip = Math.hypot(tipRaw.x-wrist.x, tipRaw.y-wrist.y);
        const dPip = Math.hypot(pip.x-wrist.x, pip.y-wrist.y);
        
        let raw = null;
        if(dTip > dPip * 1.1) {
          const dx = -(tipRaw.x - mcp.x);
          const dy = tipRaw.y - mcp.y;
          if(Math.hypot(dx,dy) > 0.04) {
            const deg = Math.atan2(dy,dx)*180/Math.PI;
            if(deg>-135&&deg<=-45) raw=UP; else if(deg>-45 &&deg<= 45) raw=RIGHT; else if(deg> 45 &&deg<=135) raw=DOWN; else raw=LEFT;
          }
        }

        gBuf.push(raw); if(gBuf.length>BUF) gBuf.shift();
        const cnt:any={}; gBuf.forEach(x=>{ if(x) cnt[x.label]=(cnt[x.label]||0)+1; });
        let best=null,bN=0; for(const [l,n] of Object.entries(cnt)) if(n as number>bN){bN=n as number;best=l;}
        const confirmed = bN>=NEED ? DIRS.find(d=>d.label===best)||null : null;

        // UI
        if(dirArrowRef.current) {
          dirArrowRef.current.textContent = confirmed ? (confirmed as any).sym : raw ? (raw as any).sym : '—';
          dirArrowRef.current.style.color = confirmed ? '#FFD700' : raw ? '#555' : '#333';
        }
        if(confBarRef.current) {
          const conf = gBuf.filter(x=>x&&confirmed&&(x as any).label===(confirmed as any).label).length;
          confBarRef.current.style.width = confirmed ? `${(conf/BUF)*100}%` : raw ? '15%' : '0%';
        }

        // Send to game
        // We'll use a globally available direction variable for the game loop
        (window as any).pacNext = confirmed;
      } else {
        HCTX.clearRect(0,0,HC.width,HC.height);
        gBuf=[];
        if(dirArrowRef.current) dirArrowRef.current.textContent='—';
        if(confBarRef.current) confBarRef.current.style.width='0%';
      }
    });

    const processFrame = async () => {
      if(vidRef.current) {
        try { await mpHands.send({image:vidRef.current}); } catch(e){}
      }
      requestAnimationFrame(processFrame);
    };
    
    setIsLoading(false);
    setIsCameraActive(true);
    requestAnimationFrame(processFrame);
  };

  return (
    <div className="min-h-screen bg-[#0d0d0d] font-mono text-white flex flex-col">
      <Navbar />
      
      <Script 
        src="https://cdn.jsdelivr.net/npm/@mediapipe/hands@0.4.1646424915/hands.js" 
        strategy="beforeInteractive"
      />

      <div className="flex-1 pt-24 px-4 flex flex-col items-center">
        <Link 
          href="/" 
          className="self-start mb-6 flex items-center gap-2 text-[#555] hover:text-[#fff] transition-colors uppercase tracking-widest text-[10px]"
        >
          <ArrowLeft size={14} /> Back to Hub
        </Link>

        <div className="text-center mb-8">
          <h1 className="text-2xl md:text-3xl font-bold tracking-[4px] text-[#F5C518] uppercase">Gesture Pac-Man</h1>
          <p className="text-[10px] text-[#555] mt-2 tracking-[2px]">USE YOUR INDEX FINGER TO CONTROL</p>
        </div>

        <div className="flex flex-col lg:flex-row gap-8 items-start justify-center w-full max-w-6xl">
          {/* Game Side */}
          <div className="flex flex-col items-center gap-4 flex-1">
            <div className="flex gap-6 text-[10px] tracking-[2px] uppercase">
              <span>Score <b ref={scoreElRef} className="text-[#F5C518]">0</b></span>
              <span>Lives <b ref={livesElRef} className="text-[#F5C518]">3</b></span>
              <span>Level <b ref={levelElRef} className="text-[#F5C518]">1</b></span>
            </div>
            
            <div className="relative group">
              <canvas 
                ref={gcRef} 
                className="border-2 border-[#222] bg-black shadow-[0_0_50px_rgba(245,197,24,0.1)] [image-rendering:pixelated]" 
              />
              <div ref={msgElRef} className="absolute inset-0 flex items-center justify-center text-sm md:text-base font-bold text-[#F5C518] pointer-events-none tracking-widest uppercase italic text-center px-8 bg-black/20 backdrop-blur-[1px]">
                {!isCameraActive ? "press the button below to start" : !isGameStarted ? "Camera Active! Click START" : ""}
              </div>
            </div>

            {isCameraActive && !isGameStarted && (
              <button 
                onClick={() => setIsGameStarted(true)}
                className="mt-4 px-10 py-4 bg-[#F5C518] text-black font-bold tracking-[2px] hover:scale-105 active:scale-95 transition-all shadow-[0_0_30px_rgba(245,197,24,0.4)]"
              >
                START GAME
              </button>
            )}

            {/* Gesture Controls */}
            <div className="flex flex-wrap justify-center gap-4 w-full">
              <button 
                onClick={() => (window as any).gestureControls?.togglePause()}
                className="px-6 py-2 bg-[#1a1a1a] border border-[#333] hover:border-[#F5C518] text-white text-[10px] font-bold tracking-[2px] uppercase transition-all flex items-center gap-2 rounded-md"
              >
                <div className="w-2 h-2 bg-[#F5C518] rounded-full"></div>
                Pause / Cont
              </button>
              <button 
                onClick={() => (window as any).gestureControls?.restartGame()}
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

            {!isCameraActive && (
              <button 
                onClick={startCamera}
                disabled={isLoading}
                className="mt-4 px-10 py-4 bg-[#F5C518] text-black font-bold tracking-[2px] hover:scale-105 active:scale-95 transition-all shadow-[0_0_30px_rgba(245,197,24,0.4)] disabled:opacity-50"
              >
                {isLoading ? "LOADING..." : "ALLOW CAMERA + PLAY"}
              </button>
            )}
          </div>

          {/* Camera Side */}
          <div className="flex flex-col items-center gap-6 w-[300px] mx-auto">
            <div className={`px-4 py-1.5 rounded-full text-[10px] tracking-widest uppercase ${isCameraActive ? 'bg-green-900/30 text-green-400' : 'bg-gray-900 text-gray-600'}`}>
              {isCameraActive ? "HAND TRACKING ACTIVE" : "WAITING FOR CAMERA"}
            </div>

            <div className="relative w-[260px] h-[195px] bg-[#111] border-2 border-[#222] rounded-lg overflow-hidden group">
              <video 
                ref={vidRef} 
                className="absolute inset-0 w-full h-full object-cover scale-x-[-1]" 
                autoPlay 
                muted 
                playsInline 
              />
              <canvas ref={hcRef} className="absolute inset-0 w-full h-full pointer-events-none z-10" />
              {!isCameraActive && (
                <div className="absolute inset-0 flex items-center justify-center">
                  <Camera size={40} className="text-[#222]" />
                </div>
              )}
            </div>

            <div className="w-[260px] bg-[#111] border border-[#222] rounded-lg p-6 flex flex-col items-center gap-4">
              <div ref={dirArrowRef} className="text-5xl text-[#F5C518] font-bold h-12 flex items-center justify-center">—</div>
              <div className="text-[10px] text-[#555] tracking-[4px] uppercase text-center">Detected Direction</div>
              <div className="w-full h-1.5 bg-[#222] rounded-full overflow-hidden">
                <div ref={confBarRef} className="h-full bg-[#F5C518] w-0 transition-all duration-100" />
              </div>
            </div>

            <div className="w-[260px] bg-[#111] border border-[#222] rounded-lg p-5">
              <h4 className="flex items-center gap-2 text-[10px] text-[#F5C518] font-bold tracking-[2px] uppercase mb-4">
                <Hand size={14} /> Control Guide
              </h4>
              <ul className="text-[10px] text-[#888] space-y-3 leading-relaxed">
                <li className="flex justify-between"><span>Point finger <b className="text-[#fff]">UP</b></span> <span>Move Up</span></li>
                <li className="flex justify-between"><span>Point finger <b className="text-[#fff]">DOWN</b></span> <span>Move Down</span></li>
                <li className="flex justify-between"><span>Point finger <b className="text-[#fff]">LEFT</b></span> <span>Move Left</span></li>
                <li className="flex justify-between"><span>Point finger <b className="text-[#fff]">RIGHT</b></span> <span>Move Right</span></li>
              </ul>
            </div>
          </div>
        </div>

        {/* Dynamic Leaderboard & Prizes */}
        <LeaderboardPrizes />
      </div>
    </div>
  );
}
