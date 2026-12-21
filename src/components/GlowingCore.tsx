import { useEffect, useRef } from 'react';
import type { ThemeMode } from '../types/gita';

interface GlowingCoreProps {
  theme: ThemeMode;
  size?: number;
}

/**
 * Calm Canvas 2D contemplative aura + minimalist lotus centerpiece.
 * Respects prefers-reduced-motion by rendering a single static serene frame.
 */
export function GlowingCore({ theme, size = 216 }: GlowingCoreProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = size * dpr;
    canvas.height = size * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let rafId = 0;
    const start = performance.now();

    const drawLotus = (cx: number, cy: number, radius: number, breathe: number) => {
      const isDark = theme === 'dark';
      const stroke = isDark ? 'rgba(245, 197, 99, 0.88)' : 'rgba(31, 29, 26, 0.78)';
      const accent = isDark ? 'rgba(34, 211, 238, 0.62)' : 'rgba(154, 74, 28, 0.42)';
      const fillPetal = isDark ? 'rgba(245, 197, 99, 0.16)' : 'rgba(154, 74, 28, 0.10)';

      // Outer concentric rings
      ctx.save();
      ctx.strokeStyle = isDark ? 'rgba(34, 211, 238, 0.24)' : 'rgba(154, 74, 28, 0.16)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(cx, cy, radius * (0.9 + breathe * 0.03), 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = isDark ? 'rgba(245, 197, 99, 0.18)' : 'rgba(31, 29, 26, 0.1)';
      ctx.beginPath();
      ctx.arc(cx, cy, radius * 0.68, 0, Math.PI * 2);
      ctx.stroke();

      // Delicate rotating axis ticks
      const tickCount = 12;
      for (let i = 0; i < tickCount; i++) {
        const a = (i / tickCount) * Math.PI * 2 + breathe * 0.04;
        const r1 = radius * 0.86;
        const r2 = radius * 0.94;
        ctx.strokeStyle = i % 3 === 0 ? accent : stroke;
        ctx.globalAlpha = i % 3 === 0 ? 0.65 : 0.18;
        ctx.beginPath();
        ctx.moveTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1);
        ctx.lineTo(cx + Math.cos(a) * r2, cy + Math.sin(a) * r2);
        ctx.stroke();
      }
      ctx.globalAlpha = 1;

      // Lotus petals centered
      ctx.translate(cx, cy + radius * 0.12);
      const scale = (radius / 100) * (1 + breathe * 0.025);
      ctx.scale(scale, scale);

      ctx.lineWidth = 1.6;
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';

      // Side outer petals
      ctx.strokeStyle = stroke;
      ctx.fillStyle = fillPetal;
      ctx.beginPath();
      ctx.moveTo(0, 6);
      ctx.bezierCurveTo(-24, 2, -46, -10, -56, -24);
      ctx.bezierCurveTo(-34, -24, -14, -12, 0, 6);
      ctx.fill();
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(0, 6);
      ctx.bezierCurveTo(24, 2, 46, -10, 56, -24);
      ctx.bezierCurveTo(34, -24, 14, -12, 0, 6);
      ctx.fill();
      ctx.stroke();

      // Side inner petals
      ctx.beginPath();
      ctx.moveTo(0, 4);
      ctx.bezierCurveTo(-22, -10, -36, -26, -40, -48);
      ctx.bezierCurveTo(-20, -40, -8, -24, 0, 4);
      ctx.fill();
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(0, 4);
      ctx.bezierCurveTo(22, -10, 36, -26, 40, -48);
      ctx.bezierCurveTo(20, -40, 8, -24, 0, 4);
      ctx.fill();
      ctx.stroke();

      // Center crown petal
      ctx.fillStyle = isDark ? 'rgba(245, 197, 99, 0.28)' : 'rgba(154, 74, 28, 0.16)';
      ctx.strokeStyle = stroke;
      ctx.beginPath();
      ctx.moveTo(0, -60);
      ctx.bezierCurveTo(16, -34, 18, -10, 0, 8);
      ctx.bezierCurveTo(-18, -10, -16, -34, 0, -60);
      ctx.fill();
      ctx.stroke();

      // Still water reflection line
      ctx.strokeStyle = accent;
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(-42, 22);
      ctx.quadraticCurveTo(0, 14, 42, 22);
      ctx.stroke();

      ctx.restore();
    };

    const renderFrame = (now: number) => {
      const elapsed = (now - start) / 1000;
      const breathe = prefersReduced ? 0 : Math.sin(elapsed * 0.9);

      ctx.clearRect(0, 0, size, size);
      const cx = size / 2;
      const cy = size / 2;

      // Soft ambient aura glow
      const auraR = size * (0.42 + breathe * 0.03);
      const grad = ctx.createRadialGradient(cx, cy, size * 0.05, cx, cy, auraR);
      if (theme === 'dark') {
        grad.addColorStop(0, 'rgba(245, 197, 99, 0.24)');
        grad.addColorStop(0.45, 'rgba(34, 211, 238, 0.10)');
        grad.addColorStop(1, 'rgba(7, 11, 20, 0)');
      } else {
        grad.addColorStop(0, 'rgba(154, 74, 28, 0.16)');
        grad.addColorStop(0.55, 'rgba(154, 74, 28, 0.05)');
        grad.addColorStop(1, 'rgba(249, 247, 242, 0)');
      }
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, size, size);

      drawLotus(cx, cy, size * 0.42, breathe);

      // Gentle orbiting energy particles (Sacred Gold & Electric Cyan)
      const particleCount = 12;
      for (let i = 0; i < particleCount; i++) {
        const angle = (i / particleCount) * Math.PI * 2 + (prefersReduced ? 0 : elapsed * (i % 2 === 0 ? 0.28 : -0.22));
        const orbitR = size * (i % 3 === 0 ? 0.44 : 0.37) + breathe * (i % 2 === 0 ? 3 : -2);
        const px = cx + Math.cos(angle) * orbitR;
        const py = cy + Math.sin(angle) * orbitR;
        const pr = i % 3 === 0 ? 2.1 : 1.35;
        ctx.save();
        ctx.fillStyle =
          theme === 'dark'
            ? i % 2 === 0
              ? 'rgba(245, 197, 99, 0.72)'
              : 'rgba(34, 211, 238, 0.65)'
            : i % 2 === 0
              ? 'rgba(154, 74, 28, 0.45)'
              : 'rgba(34, 130, 155, 0.4)';
        ctx.shadowColor =
          theme === 'dark'
            ? i % 2 === 0
              ? 'rgba(245, 197, 99, 0.9)'
              : 'rgba(34, 211, 238, 0.85)'
            : 'transparent';
        ctx.shadowBlur = theme === 'dark' ? 8 : 0;
        ctx.beginPath();
        ctx.arc(px, py, pr, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      if (!prefersReduced) {
        rafId = window.requestAnimationFrame(renderFrame);
      }
    };

    renderFrame(performance.now());

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [theme, size]);

  return (
    <canvas
      ref={canvasRef}
      data-testid="glowing-core-canvas"
      style={{ width: size, height: size }}
      className="block shrink-0"
      aria-label="Contemplative lotus aura"
      role="img"
    />
  );
}
