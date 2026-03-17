"use client";

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { X } from 'lucide-react';

interface PacmanModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const PacmanModal: React.FC<PacmanModalProps> = ({ isOpen, onClose }) => {
  const iconCanvasRef = useRef<HTMLCanvasElement>(null);
  const demoCanvasRef = useRef<HTMLCanvasElement>(null);

  // Icon Animation
  useEffect(() => {
    if (!isOpen) return;
    const canvas = iconCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const cx = 17, cy = 17, r = 15;
    let angle = 0;
    let opening = true;
    let animationId: number;

    const draw = () => {
      ctx.clearRect(0, 0, 34, 34);
      ctx.fillStyle = '#F5C518';
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, r, angle, 2 * Math.PI - angle, false);
      ctx.lineTo(cx, cy);
      ctx.fill();
      ctx.fillStyle = '#111';
      ctx.beginPath();
      ctx.arc(cx + 3, cy - 6, 2.5, 0, Math.PI * 2);
      ctx.fill();
    };

    const animate = () => {
      if (opening) {
        angle += 0.07;
        if (angle >= 0.85) opening = false;
      } else {
        angle -= 0.07;
        if (angle <= 0.05) opening = true;
      }
      draw();
      animationId = requestAnimationFrame(animate);
    };
    animate();
    return () => cancelAnimationFrame(animationId);
  }, [isOpen]);

  // Demo Game Animation
  useEffect(() => {
    if (!isOpen) return;
    const canvas = demoCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const TILE = 14, COLS = 17, ROWS = 17;
    canvas.width = COLS * TILE;
    canvas.height = ROWS * TILE;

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

    let map = BASE.map(r => r.slice());
    const U = { dc: 0, dr: -1 }, D = { dc: 0, dr: 1 }, L = { dc: -1, dr: 0 }, R = { dc: 1, dr: 0 }, ALL = [U, D, L, R];
    const opp = (d: any) => ({ dc: -d.dc, dr: -d.dr });
    const same = (a: any, b: any) => a.dc === b.dc && a.dr === b.dr;
    const tp = (c: number) => c * TILE + TILE / 2;
    const pass = (c: number, r: number) => { const cc = ((c % COLS) + COLS) % COLS; if (r < 0 || r >= ROWS) return false; return map[r][cc] !== 1; };

    let pac = { col: 8, row: 13, x: tp(8), y: tp(13), dir: L, spd: 1.2, moving: false, mouth: 0.05, mO: true };
    const GCOL = ['#FF2D78', '#F5C518', '#00E5FF', '#ff88ff'];
    let ghosts: any[] = [];
    const mkG = () => {
      ghosts = [
        { col: 7, row: 8, x: tp(7), y: tp(8), dir: R, c: GCOL[0], mv: false, rel: 0 },
        { col: 9, row: 8, x: tp(9), y: tp(8), dir: L, c: GCOL[1], mv: false, rel: 100 },
        { col: 8, row: 9, x: tp(8), y: tp(9), dir: U, c: GCOL[2], mv: false, rel: 200 },
        { col: 8, row: 7, x: tp(8), y: tp(7), dir: D, c: GCOL[3], mv: false, rel: 300 },
      ];
    };
    mkG();

    const aiPick = () => {
      const rev = opp(pac.dir);
      let o = ALL.filter(d => !same(d, rev) && pass(pac.col + d.dc, pac.row + d.dr));
      if (!o.length) o = ALL.filter(d => pass(pac.col + d.dc, pac.row + d.dr));
      const dots = o.filter(d => { const nc = ((pac.col + d.dc) % COLS + COLS) % COLS, nr = pac.row + d.dr; return nr >= 0 && nr < ROWS && (map[nr][nc] === 0 || map[nr][nc] === 2); });
      const pool = dots.length ? dots : o;
      return pool[Math.floor(Math.random() * pool.length)] || pac.dir;
    };

    let animationId: number;
    const loop = () => {
      // update pac
      if (!pac.moving) { pac.dir = aiPick(); pac.moving = true; }
      const tc = ((pac.col + pac.dir.dc) % COLS + COLS) % COLS, tr = pac.row + pac.dir.dr;
      const dx = tp(tc) - pac.x, dy = tp(tr) - pac.y, dist = Math.hypot(dx, dy);
      if (dist <= pac.spd) {
        pac.x = tp(tc); pac.y = tp(tr); pac.col = tc; pac.row = tr; pac.moving = false;
        if (map[tr][tc] === 0 || map[tr][tc] === 2) map[tr][tc] = 3;
      } else { pac.x += pac.spd * (dx / dist); pac.y += pac.spd * (dy / dist); }
      pac.mouth += (pac.mO ? .07 : -.07);
      if (pac.mouth >= 0.35) pac.mO = false; if (pac.mouth <= 0.02) pac.mO = true;

      // update ghosts
      ghosts.forEach(g => {
        if (g.rel > 0) { g.rel--; return; }
        if (!g.mv) {
          const rev = opp(g.dir);
          let o = ALL.filter(d => !same(d, rev) && pass(g.col + d.dc, g.row + d.dr));
          if (!o.length) o = ALL.filter(d => pass(g.col + d.dc, g.row + d.dr));
          g.dir = o.length ? o[Math.floor(Math.random() * o.length)] : g.dir; g.mv = true;
        }
        const gtc = g.col + g.dir.dc, gtr = g.row + g.dir.dr;
        const gdx = tp(gtc) - g.x, gdy = tp(gtr) - g.y, gdist = Math.hypot(gdx, gdy);
        if (gdist <= 1) { g.x = tp(gtc); g.y = tp(gtr); g.col = gtc; g.row = gtr; g.mv = false; }
        else { g.x += 1 * (gdx / gdist); g.y += 1 * (gdy / gdist); }
      });

      // draw
      ctx.fillStyle = '#000'; ctx.fillRect(0, 0, canvas.width, canvas.height);
      for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
        const x = c * TILE, y = r * TILE, t = map[r][c];
        if (t === 1) { ctx.fillStyle = '#1a1aee'; ctx.fillRect(x, y, TILE, TILE); ctx.strokeStyle = '#2222aa'; ctx.lineWidth = 0.5; ctx.strokeRect(x + .5, y + .5, TILE - 1, TILE - 1); }
        else if (t === 0) { ctx.fillStyle = '#ffcc88'; ctx.beginPath(); ctx.arc(x + TILE / 2, y + TILE / 2, 1.8, 0, Math.PI * 2); ctx.fill(); }
        else if (t === 2) { const p = 3.5 + 1.2 * Math.sin(Date.now() / 160); ctx.fillStyle = '#ffcc88'; ctx.beginPath(); ctx.arc(x + TILE / 2, y + TILE / 2, p, 0, Math.PI * 2); ctx.fill(); }
      }
      const rot = same(pac.dir, R) ? 0 : same(pac.dir, L) ? Math.PI : same(pac.dir, D) ? Math.PI / 2 : -Math.PI / 2;
      ctx.fillStyle = '#F5C518'; ctx.beginPath(); ctx.moveTo(pac.x, pac.y); ctx.arc(pac.x, pac.y, TILE / 2 - 1, rot + pac.mouth * Math.PI, rot + Math.PI * 2 - pac.mouth * Math.PI); ctx.closePath(); ctx.fill();
      ghosts.forEach(g => {
        if (g.rel > 30) return;
        const gx = g.x, gy = g.y, gr = TILE / 2 - 1;
        ctx.fillStyle = g.c; ctx.beginPath(); ctx.arc(gx, gy - 1, gr, Math.PI, 0); ctx.lineTo(gx + gr, gy + gr);
        const s = (2 * gr) / 3; for (let i = 2; i >= 0; i--) ctx.quadraticCurveTo(gx - gr + (i + .5) * s, gy + gr + (i % 2 === 0 ? -3 : 1), gx - gr + i * s, gy + gr);
        ctx.lineTo(gx - gr, gy - 1); ctx.closePath(); ctx.fill();
        ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(gx - 2.5, gy - 1.5, 2, 0, Math.PI * 2); ctx.fill(); ctx.beginPath(); ctx.arc(gx + 2.5, gy - 1.5, 2, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#00e'; ctx.beginPath(); ctx.arc(gx - 2.5, gy - 1.5, 1, 0, Math.PI * 2); ctx.fill(); ctx.beginPath(); ctx.arc(gx + 2.5, gy - 1.5, 1, 0, Math.PI * 2); ctx.fill();
      });

      animationId = requestAnimationFrame(loop);
    };
    loop();
    return () => cancelAnimationFrame(animationId);
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-300">
      <div 
        className="relative bg-[#111] border-2 border-[#222] w-full max-w-[560px] max-h-[95vh] overflow-hidden shadow-[0_0_50px_rgba(245,197,24,0.2)] rounded-lg flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="h-[3px] flex-shrink-0 bg-gradient-to-r from-[#FF2D78] via-[#F5C518] to-[#00E5FF]"></div>
        
        <div className="p-4 md:p-6 border-b border-[#222] flex items-center justify-between flex-shrink-0">
          <div className="flex items-center gap-4">
            <canvas ref={iconCanvasRef} width="34" height="34" className="flex-shrink-0" />
            <div>
              <h2 className="text-[#fff] text-sm md:text-base font-bold tracking-[2px] uppercase">Summer Hacks Pac-Man</h2>
              <p className="text-[#555] text-[10px] tracking-[1px] mt-1">TOP 3 SCORES WIN EXCLUSIVE GOODIES</p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="text-[#555] hover:text-[#fff] transition-colors p-1"
          >
            <X size={20} />
          </button>
        </div>

        <div className="grid md:grid-cols-[1fr_180px] overflow-hidden">
          {/* Game Demo Column */}
          <div className="relative bg-[#000] border-r border-[#222]">
            <canvas ref={demoCanvasRef} className="w-full aspect-square block" />
            <div className="absolute bottom-0 left-0 right-0 p-1.5 px-3 flex items-center gap-2 bg-black/70 border-t border-[#1a1a1a]">
              <div className="w-[7px] h-[7px] rounded-full bg-[#FF2D78] animate-pulse"></div>
              <span className="text-[9px] text-[#555] tracking-[2px]">DEMO</span>
              <span className="ml-auto text-[11px] text-[#F5C518] tracking-[1px]">SCORE: <b id="demo-score">0</b></span>
            </div>
          </div>

          {/* Right Info Column */}
          <div className="flex flex-col bg-[#0d0d0d]">
            {/* Score HUD */}
            <div className="p-3.5 px-4 border-b border-[#222]">
              <div className="text-[9px] text-[#555] tracking-[2px] mb-1">YOUR BEST</div>
              <div className="text-[26px] text-[#F5C518] font-bold tracking-[1px] leading-none">0</div>
              <div className="flex gap-3.5 mt-2.5">
                <div className="flex flex-col gap-0.5">
                  <span className="text-[8px] text-[#444] tracking-[1px]">RANK</span>
                  <span className="text-xs text-white font-bold">—</span>
                </div>
                <div className="flex flex-col gap-0.5">
                  <span className="text-[8px] text-[#444] tracking-[1px]">TO #1</span>
                  <span className="text-xs text-white font-bold">9,840</span>
                </div>
              </div>
            </div>

            {/* Leaderboard Section */}
            <div className="p-3 px-4 border-b border-[#222] flex-1 overflow-hidden">
              <div className="text-[9px] text-[#555] tracking-[2px] mb-2">LEADERBOARD</div>
              <div className="space-y-1">
                <div className="flex items-center gap-1.5 py-1.5 border-b border-[#161616] text-[10px]">
                  <span className="w-4 text-center text-[#F5C518]">1</span>
                  <span className="flex-1 text-[#888] tracking-[1px] truncate uppercase">TEAM_NEXUS</span>
                  <span className="text-[#00E5FF]">9,840</span>
                </div>
                <div className="flex items-center gap-1.5 py-1.5 border-b border-[#161616] text-[10px]">
                  <span className="w-4 text-center text-[#aaa]">2</span>
                  <span className="flex-1 text-[#888] tracking-[1px] truncate uppercase">BYTEWOLVES</span>
                  <span className="text-[#00E5FF]">8,210</span>
                </div>
                <div className="flex items-center gap-1.5 py-1.5 text-[10px]">
                  <span className="w-4 text-center text-[#cd7f32]">3</span>
                  <span className="flex-1 text-[#888] tracking-[1px] truncate uppercase">SUDO_GANG</span>
                  <span className="text-[#00E5FF]">7,650</span>
                </div>
              </div>
            </div>

            {/* Goodies Section */}
            <div className="p-3 px-4 bg-[#080808] border-t border-[#222]">
              <div className="text-[9px] text-[#FF2D78] mb-2 tracking-[2px] uppercase flex items-center gap-1.5">
                TOP 3 WIN
                <div className="flex-1 h-px bg-[#1e1e1e]"></div>
              </div>
              <div className="space-y-1.5">
                <div className="flex items-center gap-2 text-[10px]">
                  <div className="w-3.5 h-3.5 rounded-full bg-[#F5C518] text-[#5a3d00] flex items-center justify-center text-[8px] font-bold">1</div>
                  <span className="flex-1 text-[#888]">1st place</span>
                  <span className="text-[9px] text-[#F5C518] border border-[#2a2200] px-1.5 py-0.5 tracking-[1px]">MERCH BOX</span>
                </div>
                <div className="flex items-center gap-2 text-[10px]">
                  <div className="w-3.5 h-3.5 rounded-full bg-[#aaa] text-[#222] flex items-center justify-center text-[8px] font-bold">2</div>
                  <span className="flex-1 text-[#888]">2nd place</span>
                  <span className="text-[9px] text-[#aaa] border border-[#2a2a2a] px-1.5 py-0.5 tracking-[1px]">SUMMER KIT</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="p-3.5 px-5 flex items-center gap-3 border-t border-[#222] bg-[#111] flex-shrink-0">
          <Link 
            href="/play"
            onClick={onClose}
            className="px-5 py-2.5 bg-[#FF2D78] text-white text-[11px] font-bold tracking-[2px] uppercase hover:bg-[#ff5599] transition-all animate-pulse"
          >
            PLAY NOW
          </Link>
          <span className="text-[9px] text-[#333] tracking-[1px] ml-auto">
            beat the board. claim your goodies
            <span className="text-[#FF2D78] animate-pulse ml-0.5">|</span>
          </span>
        </div>

      </div>
    </div>
  );
};

export default PacmanModal;
