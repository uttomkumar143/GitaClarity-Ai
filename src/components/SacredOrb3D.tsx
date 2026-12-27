import { useEffect, useState, type PointerEvent } from 'react';

interface SacredOrb3DProps {
  size?: number;
  className?: string;
}

/**
 * Lightweight CSS 3D + SVG lotus-mandala glowing sacred orb.
 * Golden orbital rings, soft radial bloom, subtle pointer tilt parallax.
 * Respects `prefers-reduced-motion` cleanly (renders static serene frame).
 */
export function SacredOrb3D({ size = 148, className = '' }: SacredOrb3DProps) {
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener?.('change', onChange);
    return () => mq.removeEventListener?.('change', onChange);
  }, []);

  const handleMove = (e: PointerEvent<HTMLDivElement>) => {
    if (reducedMotion) return;
    const rect = e.currentTarget.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ x: Math.max(-14, Math.min(14, -ny * 24)), y: Math.max(-14, Math.min(14, nx * 24)) });
  };

  const resetTilt = () => setTilt({ x: 0, y: 0 });

  return (
    <div
      className={`relative select-none flex items-center justify-center ${className}`}
      style={{ width: size, height: size, perspective: '620px' }}
      onPointerMove={handleMove}
      onPointerLeave={resetTilt}
      aria-hidden="true"
    >
      {/* Ambient radial bloom */}
      <div
        className={`absolute inset-0 rounded-full ${reducedMotion ? '' : 'gc-orb-pulse'}`}
        style={{
          background:
            'radial-gradient(circle, rgba(233,200,122,0.34) 0%, rgba(200,155,60,0.14) 42%, rgba(7,11,20,0) 72%)',
        }}
      />

      {/* 3D tilt group */}
      <div
        className="relative w-full h-full flex items-center justify-center"
        style={{
          transformStyle: 'preserve-3d',
          transform: reducedMotion
            ? 'none'
            : `rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`,
          transition: 'transform 220ms cubic-bezier(0.16, 1, 0.3, 1)',
        }}
      >
        {/* Outer orbital golden ring */}
        <div
          className={`absolute rounded-full border border-[#E9C87A]/45 ${reducedMotion ? '' : 'gc-orb-ring-1'}`}
          style={{
            width: '92%',
            height: '92%',
            boxShadow: '0 0 18px rgba(200,155,60,0.28), inset 0 0 12px rgba(233,200,122,0.16)',
            transform: reducedMotion ? 'rotateX(68deg)' : undefined,
          }}
        />

        {/* Second inclined orbital ring */}
        <div
          className={`absolute rounded-full border border-[#C89B3C]/40 ${reducedMotion ? '' : 'gc-orb-ring-2'}`}
          style={{
            width: '80%',
            height: '80%',
            boxShadow: '0 0 14px rgba(233,200,122,0.2)',
            transform: reducedMotion ? 'rotateY(68deg) rotateX(18deg)' : undefined,
          }}
        />

        {/* Inner frosted golden core sphere */}
        <div
          className="relative rounded-full flex items-center justify-center border border-[#E9C87A]/50"
          style={{
            width: '56%',
            height: '56%',
            background:
              'radial-gradient(circle at 35% 30%, rgba(255,244,209,0.52) 0%, rgba(200,155,60,0.22) 48%, rgba(7,11,20,0.86) 100%)',
            boxShadow:
              'inset 0 2px 10px rgba(255,240,198,0.45), 0 0 32px rgba(200,155,60,0.38)',
          }}
        >
          {/* Sacred Lotus-Mandala SVG */}
          <svg
            viewBox="0 0 100 100"
            className="w-[74%] h-[74%]"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <circle cx="50" cy="50" r="42" stroke="#E9C87A" strokeOpacity="0.35" strokeWidth="1" />
            <circle cx="50" cy="50" r="28" stroke="#C89B3C" strokeOpacity="0.45" strokeWidth="1" strokeDasharray="3 4" />
            {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
              <path
                key={deg}
                d="M50 14 C57 28, 57 38, 50 50 C43 38, 43 28, 50 14 Z"
                fill="#E9C87A"
                fillOpacity="0.24"
                stroke="#E9C87A"
                strokeOpacity="0.82"
                strokeWidth="1.2"
                transform={`rotate(${deg} 50 50)`}
              />
            ))}
            <circle cx="50" cy="50" r="7" fill="#FFF3C4" fillOpacity="0.92" />
          </svg>
        </div>
      </div>
    </div>
  );
}
