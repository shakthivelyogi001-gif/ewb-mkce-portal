"use client";

import { useEffect, useRef } from "react";

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  phase: number;
  tint: string;
}

// Geometric constellation strokes forming a subtle abstract "EWB" node pattern (normalized 0..1)
const EWB_SEGMENTS: Array<[[number, number], [number, number]]> = [
  // E
  [[0.00, 0.00], [0.00, 1.00]],
  [[0.00, 0.00], [0.22, 0.00]],
  [[0.00, 0.50], [0.18, 0.50]],
  [[0.00, 1.00], [0.22, 1.00]],
  // W
  [[0.33, 0.00], [0.40, 1.00]],
  [[0.40, 1.00], [0.50, 0.36]],
  [[0.50, 0.36], [0.60, 1.00]],
  [[0.60, 1.00], [0.67, 0.00]],
  // B
  [[0.78, 0.00], [0.78, 1.00]],
  [[0.78, 0.00], [0.95, 0.08]],
  [[0.95, 0.08], [0.98, 0.25]],
  [[0.98, 0.25], [0.92, 0.45]],
  [[0.92, 0.45], [0.78, 0.50]],
  [[0.78, 0.50], [0.96, 0.58]],
  [[0.96, 0.58], [1.00, 0.78]],
  [[1.00, 0.78], [0.94, 0.94]],
  [[0.94, 0.94], [0.78, 1.00]],
];

const EWB_NODES: Array<[number, number]> = Array.from(
  new Map(
    EWB_SEGMENTS.flatMap(([a, b]) => [
      [`${a[0]},${a[1]}`, a],
      [`${b[0]},${b[1]}`, b],
    ])
  ).values()
);

export function ConstellationCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const prefersReduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let rafId = 0;
    let particles: Particle[] = [];

    const tints = ["rgba(129,140,248,", "rgba(167,139,250,", "rgba(52,211,153,"];

    const initParticles = () => {
      const count = width < 768 ? 30 : 62;
      particles = Array.from({ length: count }, (_, i) => ({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.28,
        vy: (Math.random() - 0.5) * 0.28,
        r: Math.random() * 1.4 + 0.8,
        phase: Math.random() * Math.PI * 2,
        tint: tints[i % tints.length],
      }));
    };

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      initParticles();
    };

    const drawEwbConstellation = (t: number) => {
      // Positioned cleanly in the upper-left quadrant on desktop; centered subtle watermark on mobile
      const isDesktop = width >= 1024;
      const boxW = isDesktop ? Math.min(width * 0.38, 460) : Math.min(width * 0.72, 280);
      const boxH = boxW * 0.28;
      const originX = isDesktop ? Math.max(48, width * 0.065) : (width - boxW) / 2;
      const originY = isDesktop ? Math.max(110, height * 0.17) : 92;

      const mapPt = ([nx, ny]: [number, number]): [number, number] => [
        originX + nx * boxW,
        originY + ny * boxH,
      ];

      ctx.save();
      ctx.lineWidth = 1;
      for (let i = 0; i < EWB_SEGMENTS.length; i++) {
        const [a, b] = EWB_SEGMENTS[i];
        const [ax, ay] = mapPt(a);
        const [bx, by] = mapPt(b);
        const pulse = 0.11 + 0.06 * Math.sin(t * 0.0012 + i * 0.45);
        ctx.strokeStyle = `rgba(129, 140, 248, ${pulse.toFixed(3)})`;
        ctx.beginPath();
        ctx.moveTo(ax, ay);
        ctx.lineTo(bx, by);
        ctx.stroke();
      }

      for (let i = 0; i < EWB_NODES.length; i++) {
        const [nx, ny] = mapPt(EWB_NODES[i]);
        const glow = 0.35 + 0.25 * Math.sin(t * 0.0018 + i * 0.7);
        ctx.fillStyle =
          i % 4 === 0
            ? `rgba(52, 211, 153, ${glow.toFixed(3)})`
            : `rgba(165, 180, 252, ${glow.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(nx, ny, 2.2, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = `rgba(129, 140, 248, ${(glow * 0.18).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(nx, ny, 6.5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    };

    const drawFrame = (t: number) => {
      ctx.clearRect(0, 0, width, height);

      drawEwbConstellation(t);

      const maxDist = width < 768 ? 105 : 135;

      // Update positions
      if (!prefersReduced) {
        for (const p of particles) {
          p.x += p.vx;
          p.y += p.vy;
          if (p.x < -20) p.x = width + 20;
          if (p.x > width + 20) p.x = -20;
          if (p.y < -20) p.y = height + 20;
          if (p.y > height + 20) p.y = -20;
        }
      }

      // Faint connecting mesh lines
      ctx.lineWidth = 0.75;
      for (let i = 0; i < particles.length; i++) {
        for (let j = i + 1; j < particles.length; j++) {
          const dx = particles[i].x - particles[j].x;
          const dy = particles[i].y - particles[j].y;
          const dist = Math.hypot(dx, dy);
          if (dist < maxDist) {
            const alpha = (1 - dist / maxDist) * 0.14;
            ctx.strokeStyle = `rgba(129, 140, 248, ${alpha.toFixed(3)})`;
            ctx.beginPath();
            ctx.moveTo(particles[i].x, particles[i].y);
            ctx.lineTo(particles[j].x, particles[j].y);
            ctx.stroke();
          }
        }
      }

      // Draw glowing particle nodes
      for (const p of particles) {
        const twinkle = 0.35 + 0.35 * Math.sin(t * 0.0015 + p.phase);
        ctx.fillStyle = `${p.tint}${twinkle.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    resize();
    window.addEventListener("resize", resize);

    if (prefersReduced) {
      drawFrame(0);
    } else {
      const loop = (t: number) => {
        drawFrame(t);
        rafId = requestAnimationFrame(loop);
      };
      rafId = requestAnimationFrame(loop);
    }

    return () => {
      window.removeEventListener("resize", resize);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 opacity-90"
    />
  );
}

