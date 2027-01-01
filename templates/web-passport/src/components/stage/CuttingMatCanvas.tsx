import React, { useEffect, useRef } from 'react';
import { REVIEW_DATA } from '../../data/reviewData';
import type { ThemePalette } from '../../data/themes';

interface CuttingMatCanvasProps {
  theme: ThemePalette;
}

export const CuttingMatCanvas: React.FC<CuttingMatCanvasProps> = ({ theme }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const draw = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = window.innerWidth;
      const h = window.innerHeight;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      // Gentle matte green cutting mat base (no harsh center hotspot)
      const grad = ctx.createRadialGradient(w * 0.5, h * 0.48, Math.min(w, h) * 0.12, w * 0.5, h * 0.5, Math.max(w, h) * 0.78);
      grad.addColorStop(0, theme.matCenter);
      grad.addColorStop(0.58, theme.matMid);
      grad.addColorStop(1, theme.matEdge);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      // Subtle matte surface grain
      ctx.save();
      ctx.fillStyle = 'rgba(255, 255, 255, 0.018)';
      const grainCount = Math.min(4500, Math.floor((w * h) / 280));
      let seed = 42;
      const rand = () => {
        seed = (seed * 16807) % 2147483647;
        return (seed - 1) / 2147483646;
      };
      for (let i = 0; i < grainCount; i++) {
        const x = rand() * w;
        const y = rand() * h;
        ctx.fillRect(x, y, 1.3, 1.3);
      }
      ctx.restore();

      // Grid area: responsive portrait 8×15 on mobile, landscape 18×10 on desktop
      const isPortrait = h > w;
      const cols = isPortrait ? 8 : 18;
      const rows = isPortrait ? 15 : 10;
      const marginX = isPortrait ? Math.max(22, w * 0.055) : Math.max(46, Math.min(110, w * 0.068));
      const marginY = isPortrait ? Math.max(60, h * 0.075) : Math.max(44, Math.min(82, h * 0.095));
      const availW = w - marginX * 2;
      const availH = h - marginY * 2;
      const cell = Math.min(availW / cols, availH / rows);
      const gridW = cell * cols;
      const gridH = cell * rows;
      const startX = (w - gridW) / 2;
      const startY = (h - gridH) / 2;

      // Sub-grid fine lines
      ctx.strokeStyle = 'rgba(235, 246, 236, 0.08)';
      ctx.lineWidth = 0.75;
      ctx.beginPath();
      for (let c = 0; c <= cols * 2; c++) {
        const x = startX + (c * cell) / 2;
        ctx.moveTo(x, startY);
        ctx.lineTo(x, startY + gridH);
      }
      for (let r = 0; r <= rows * 2; r++) {
        const y = startY + (r * cell) / 2;
        ctx.moveTo(startX, y);
        ctx.lineTo(startX + gridW, y);
      }
      ctx.stroke();

      // Main grid lines
      ctx.strokeStyle = 'rgba(235, 246, 236, 0.22)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let c = 0; c <= cols; c++) {
        const x = Math.round(startX + c * cell) + 0.5;
        ctx.moveTo(x, startY);
        ctx.lineTo(x, startY + gridH);
      }
      for (let r = 0; r <= rows; r++) {
        const y = Math.round(startY + r * cell) + 0.5;
        ctx.moveTo(startX, y);
        ctx.lineTo(startX + gridW, y);
      }
      ctx.stroke();

      // Outer heavier border
      ctx.strokeStyle = 'rgba(235, 246, 236, 0.36)';
      ctx.lineWidth = 1.4;
      ctx.strokeRect(startX, startY, gridW, gridH);

      // Tick marks along all four outer borders
      ctx.strokeStyle = 'rgba(235, 246, 236, 0.32)';
      ctx.lineWidth = 0.9;
      ctx.beginPath();
      for (let c = 0; c <= cols * 4; c++) {
        const x = startX + (c * cell) / 4;
        const len = c % 4 === 0 ? 8 : c % 2 === 0 ? 5 : 3;
        ctx.moveTo(x, startY);
        ctx.lineTo(x, startY - len);
        ctx.moveTo(x, startY + gridH);
        ctx.lineTo(x, startY + gridH + len);
      }
      for (let r = 0; r <= rows * 4; r++) {
        const y = startY + (r * cell) / 4;
        const len = r % 4 === 0 ? 8 : r % 2 === 0 ? 5 : 3;
        ctx.moveTo(startX, y);
        ctx.lineTo(startX - len, y);
        ctx.moveTo(startX + gridW, y);
        ctx.lineTo(startX + gridW + len, y);
      }
      ctx.stroke();

      // Center subtle crosshair marks
      ctx.strokeStyle = 'rgba(235, 246, 236, 0.42)';
      ctx.lineWidth = 1.2;
      const midX = startX + gridW / 2;
      const midY = startY + gridH / 2;
      ctx.beginPath();
      ctx.moveTo(midX - 10, startY - 10);
      ctx.lineTo(midX + 10, startY - 10);
      ctx.moveTo(startX - 10, midY - 10);
      ctx.lineTo(startX - 10, midY + 10);
      ctx.stroke();

      // Scale numbers (1-18 horizontal, 1-10 vertical)
      ctx.fillStyle = 'rgba(235, 246, 236, 0.56)';
      ctx.font = '600 10px "Space Mono", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'bottom';
      for (let c = 1; c <= cols; c++) {
        const x = startX + (c - 0.5) * cell;
        ctx.fillText(String(c), x, startY - 10);
      }
      ctx.textBaseline = 'top';
      for (let c = 1; c <= cols; c++) {
        const x = startX + (c - 0.5) * cell;
        ctx.fillText(String(c), x, startY + gridH + 10);
      }

      ctx.textBaseline = 'middle';
      ctx.textAlign = 'right';
      for (let r = 1; r <= rows; r++) {
        const y = startY + (r - 0.5) * cell;
        ctx.fillText(String(r), startX - 11, y);
      }
      ctx.textAlign = 'left';
      for (let r = 1; r <= rows; r++) {
        const y = startY + (r - 0.5) * cell;
        ctx.fillText(String(r), startX + gridW + 11, y);
      }

      // Corner brand signature
      ctx.fillStyle = 'rgba(235, 246, 236, 0.45)';
      ctx.font = `600 ${isPortrait ? 9 : 10}px "Space Mono", monospace`;
      ctx.textAlign = 'left';
      ctx.textBaseline = 'top';
      const sigY = isPortrait ? startY + gridH + 22 : startY + gridH + 30;
      const { year, ownerEn } = REVIEW_DATA.meta;
      ctx.fillText(isPortrait ? `${year} REVIEW · ${ownerEn}` : `${year} ANNUAL REVIEW · ${ownerEn}`, startX, sigY);

      ctx.textAlign = 'right';
      ctx.fillText(isPortrait ? `MAT ${cols}×${rows}` : 'MAT 18×10 · SELF-HEALING', startX + gridW, sigY);
    };

    draw();
    window.addEventListener('resize', draw);
    return () => window.removeEventListener('resize', draw);
  }, [theme]);

  return <canvas ref={canvasRef} className="stage-canvas-layer z-mat" aria-hidden="true" />;
};
