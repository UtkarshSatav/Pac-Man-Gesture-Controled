"use client";

import React, { useEffect, useRef } from 'react';

interface PacmanFloatingIconProps {
  onClick: () => void;
}

const PacmanFloatingIcon: React.FC<PacmanFloatingIconProps> = ({ onClick }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const cx = 25, cy = 25, r = 20;
    let angle = 0;
    let opening = true;
    let animationId: number;

    const drawIcon = () => {
      ctx.clearRect(0, 0, 50, 50);
      const mouthAngle = angle;

      ctx.fillStyle = '#F5C518';
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, r, mouthAngle, 2 * Math.PI - mouthAngle, false);
      ctx.lineTo(cx, cy);
      ctx.fill();

      // Eye
      ctx.fillStyle = '#111';
      ctx.beginPath();
      ctx.arc(cx + 4, cy - 8, 3, 0, Math.PI * 2);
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
      drawIcon();
      animationId = requestAnimationFrame(animate);
    };

    animate();

    return () => cancelAnimationFrame(animationId);
  }, []);

  return (
    <button
      onClick={onClick}
      className="fixed bottom-6 right-6 z-50 p-2 bg-[#111] border-2 border-[#222] rounded-full shadow-[0_0_20px_rgba(245,197,24,0.3)] hover:shadow-[0_0_30px_rgba(245,197,24,0.5)] transition-all duration-300 hover:scale-110 active:scale-95 group focus:outline-none"
      title="Play Pacman"
    >
      <div className="relative">
        <canvas ref={canvasRef} width="50" height="50" className="drop-shadow-[0_0_5px_rgba(245,197,24,0.5)]" />
        <div className="absolute -top-2 -right-2 bg-[#FF2D78] text-white text-[10px] font-bold px-1.5 py-0.5 rounded-md animate-bounce">
          WIN!
        </div>
      </div>
    </button>
  );
};

export default PacmanFloatingIcon;
