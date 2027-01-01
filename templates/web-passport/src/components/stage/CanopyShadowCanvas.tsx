import React, { useEffect, useRef } from 'react';

interface CanopyShadowCanvasProps {
  enabled: boolean;
}

interface LeafBlob {
  x: number;
  y: number;
  rx: number;
  ry: number;
  angle: number;
  speed: number;
  phase: number;
  amp: number;
}

// Only subtle corner/margin foliage shadows — keeps the central reading spread crisp & clean
const CORNER_LEAVES: LeafBlob[] = [
  // Top-left edge
  { x: 0.04, y: 0.08, rx: 0.13, ry: 0.08, angle: 0.35, speed: 0.24, phase: 0.2, amp: 0.008 },
  { x: 0.12, y: 0.02, rx: 0.10, ry: 0.06, angle: -0.25, speed: 0.2, phase: 1.4, amp: 0.007 },
  { x: -0.01, y: 0.28, rx: 0.09, ry: 0.06, angle: -0.15, speed: 0.22, phase: 0.8, amp: 0.008 },
  // Bottom-left edge
  { x: 0.05, y: 0.90, rx: 0.12, ry: 0.075, angle: 0.45, speed: 0.21, phase: 2.2, amp: 0.007 },
  // Top-right edge
  { x: 0.92, y: 0.08, rx: 0.13, ry: 0.08, angle: -0.4, speed: 0.23, phase: 2.8, amp: 0.008 },
  { x: 0.98, y: 0.24, rx: 0.10, ry: 0.065, angle: 0.25, speed: 0.26, phase: 0.9, amp: 0.007 },
  // Bottom-right edge
  { x: 0.93, y: 0.88, rx: 0.13, ry: 0.085, angle: 0.5, speed: 0.22, phase: 1.6, amp: 0.008 },
  { x: 0.84, y: 0.96, rx: 0.11, ry: 0.065, angle: -0.3, speed: 0.25, phase: 3.1, amp: 0.007 },
];

export const CanopyShadowCanvas: React.FC<CanopyShadowCanvasProps> = ({ enabled }) => {
  const shadowRef = useRef<HTMLCanvasElement | null>(null);
  const lightRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const shadowCanvas = shadowRef.current;
    const lightCanvas = lightRef.current;
    if (!shadowCanvas || !lightCanvas) return;

    const sCtx = shadowCanvas.getContext('2d');
    const lCtx = lightCanvas.getContext('2d');
    if (!sCtx || !lCtx) return;

    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    let rafId = 0;

    const resize = () => {
      const w = Math.floor(window.innerWidth * 0.75);
      const h = Math.floor(window.innerHeight * 0.75);
      shadowCanvas.width = Math.max(480, w);
      shadowCanvas.height = Math.max(300, h);
      lightCanvas.width = Math.max(480, w);
      lightCanvas.height = Math.max(300, h);
    };

    const render = (timeMs: number) => {
      const t = reducedMotion ? 0 : timeMs * 0.001;
      const w = shadowCanvas.width;
      const h = shadowCanvas.height;

      // Layer 1: Very soft corner foliage shadows avoiding center reading area
      sCtx.clearRect(0, 0, w, h);
      sCtx.save();
      sCtx.filter = 'blur(24px)';
      sCtx.fillStyle = 'rgba(18, 38, 26, 0.20)';

      for (const leaf of CORNER_LEAVES) {
        const dx = Math.sin(t * leaf.speed + leaf.phase) * leaf.amp * w;
        const dy = Math.cos(t * leaf.speed * 0.8 + leaf.phase) * leaf.amp * h * 0.7;
        const cx = leaf.x * w + dx;
        const cy = leaf.y * h + dy;
        const rx = leaf.rx * w;
        const ry = leaf.ry * h;

        sCtx.save();
        sCtx.translate(cx, cy);
        sCtx.rotate(leaf.angle + Math.sin(t * leaf.speed + leaf.phase) * 0.03);

        sCtx.beginPath();
        sCtx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
        sCtx.fill();

        sCtx.beginPath();
        sCtx.ellipse(rx * 0.42, -ry * 0.3, rx * 0.55, ry * 0.46, 0.55, 0, Math.PI * 2);
        sCtx.fill();

        sCtx.restore();
      }
      sCtx.restore();

      // Layer 2: Gentle directional window sunlight gradient (replaces distracting bright spots)
      lCtx.clearRect(0, 0, w, h);
      const drift = Math.sin(t * 0.16) * w * 0.03;
      const windowGrad = lCtx.createLinearGradient(drift, 0, w * 0.72 + drift, h * 0.78);
      windowGrad.addColorStop(0, 'rgba(255, 251, 240, 0.22)');
      windowGrad.addColorStop(0.45, 'rgba(255, 248, 230, 0.06)');
      windowGrad.addColorStop(1, 'rgba(255, 248, 230, 0)');
      lCtx.fillStyle = windowGrad;
      lCtx.fillRect(0, 0, w, h);

      if (!reducedMotion && enabled) {
        rafId = requestAnimationFrame(render);
      }
    };

    resize();
    render(0);
    window.addEventListener('resize', resize);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
    };
  }, [enabled]);

  return (
    <>
      <canvas
        ref={shadowRef}
        className="stage-canvas-layer z-canopy-multiply"
        style={{ opacity: enabled ? 0.62 : 0 }}
        aria-hidden="true"
      />
      <canvas
        ref={lightRef}
        className="stage-canvas-layer z-canopy-light"
        style={{ opacity: enabled ? 0.5 : 0 }}
        aria-hidden="true"
      />
    </>
  );
};
