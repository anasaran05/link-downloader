'use client';
import { useEffect, useRef } from 'react';

// Download arrows drifting down; they move away from the mouse or finger.
export default function Background() {
  const ref = useRef(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas.getContext('2d');
    const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const mouse = { x: -999, y: -999 };
    let arrows = [], frame;

    const draw = () => {
      ctx.clearRect(0, 0, innerWidth, innerHeight);
      for (const a of arrows) {
        const dx = a.x - mouse.x, dy = a.y - mouse.y, d = Math.hypot(dx, dy) || 1;
        const push = Math.max(0, 1 - d / 140);
        a.x += (dx / d) * push * 6 + (a.home - a.x) * 0.01;
        a.y += (dy / d) * push * 6 + (still ? 0 : a.speed);
        if (a.y > innerHeight + 20) a.y = -20;
        ctx.globalAlpha = 0.18 + push * 0.6;
        ctx.strokeStyle = a.color;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y - a.size);
        ctx.lineTo(a.x, a.y + a.size);
        ctx.moveTo(a.x - a.size * 0.7, a.y + a.size * 0.3);
        ctx.lineTo(a.x, a.y + a.size);
        ctx.lineTo(a.x + a.size * 0.7, a.y + a.size * 0.3);
        ctx.stroke();
      }
      if (!still) frame = requestAnimationFrame(draw);
    };

    const resize = () => {
      const scale = devicePixelRatio || 1;
      canvas.width = innerWidth * scale;
      canvas.height = innerHeight * scale;
      ctx.setTransform(scale, 0, 0, scale, 0, 0);
      ctx.lineWidth = 2;
      ctx.lineCap = ctx.lineJoin = 'round';
      arrows = Array.from({ length: Math.min(90, Math.round((innerWidth * innerHeight) / 11000)) }, (_, i) => {
        const x = Math.random() * innerWidth;
        return { x, home: x, y: Math.random() * innerHeight, size: 5 + Math.random() * 7,
          speed: 0.2 + Math.random() * 0.5, color: i % 2 ? '#c4122f' : '#123a8c' };
      });
      cancelAnimationFrame(frame);
      draw();
    };
    const move = (e) => { mouse.x = e.clientX; mouse.y = e.clientY; };
    const leave = () => { mouse.x = mouse.y = -999; };

    resize();
    addEventListener('resize', resize);
    if (!still) {
      addEventListener('pointermove', move);
      addEventListener('pointerdown', move);
      document.documentElement.addEventListener('pointerleave', leave);
    }
    return () => {
      cancelAnimationFrame(frame);
      removeEventListener('resize', resize);
      removeEventListener('pointermove', move);
      removeEventListener('pointerdown', move);
      document.documentElement.removeEventListener('pointerleave', leave);
    };
  }, []);

  return <canvas ref={ref} className="background" aria-hidden />;
}
