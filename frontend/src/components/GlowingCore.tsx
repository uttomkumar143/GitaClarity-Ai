import React, { useEffect, useRef } from 'react';

export default function GlowingCore({ size = 120, className = '' }: { size?: number; className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = size * dpr;
    canvas.height = size * dpr;
    ctx.scale(dpr, dpr);

    const cx = size / 2;
    const cy = size / 2;
    let rafId = 0;
    let t = 0;

    const draw = () => {
      ctx.clearRect(0, 0, size, size);
      const pulse = 0.85 + Math.sin(t) * 0.12;

      const outer = ctx.createRadialGradient(cx, cy, size * 0.08, cx, cy, size * 0.5 * pulse);
      outer.addColorStop(0, 'rgba(245, 197, 99, 0.55)');
      outer.addColorStop(0.55, 'rgba(34, 211, 238, 0.22)');
      outer.addColorStop(1, 'rgba(7, 11, 20, 0)');
      ctx.fillStyle = outer;
      ctx.fillRect(0, 0, size, size);

      ctx.beginPath();
      ctx.arc(cx, cy, size * 0.34, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(245, 197, 99, 0.65)';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      for (let i = 0; i < 3; i++) {
        const angle = t * 0.6 + (i * Math.PI * 2) / 3;
        const px = cx + Math.cos(angle) * size * 0.34;
        const py = cy + Math.sin(angle) * size * 0.34;
        const dot = ctx.createRadialGradient(px, py, 0, px, py, 8);
        dot.addColorStop(0, 'rgba(34, 211, 238, 0.95)');
        dot.addColorStop(1, 'rgba(34, 211, 238, 0)');
        ctx.fillStyle = dot;
        ctx.beginPath();
        ctx.arc(px, py, 8, 0, Math.PI * 2);
        ctx.fill();
      }

      t += 0.03;
      rafId = requestAnimationFrame(draw);
    };

    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      draw();
      cancelAnimationFrame(rafId);
    } else {
      rafId = requestAnimationFrame(draw);
    }

    return () => cancelAnimationFrame(rafId);
  }, [size]);

  return (
    <div
      className={`relative flex items-center justify-center shrink-0 ${className}`}
      style={{ width: size, height: size }}
    >
      <canvas ref={canvasRef} style={{ width: size, height: size }} className="absolute inset-0" />
      <span className="relative z-10 select-none" style={{ fontSize: Math.max(20, size * 0.34) }}>
        🪷
      </span>
    </div>
  );
}
