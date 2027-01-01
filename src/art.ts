import type { Enemy } from './logic.js';
type Ctx = CanvasRenderingContext2D;

function shape(ctx: Ctx, color: string, d: string) {
  const path = new Path2D(d);
  ctx.fillStyle = color;
  ctx.fill(path);
  ctx.stroke(path);
}

const LOOK = {
  guard: { size: 1, coat: '#3f5f9e', trim: '#8fb4ff', visor: '#6ff0ff', hair: '#2a2236' },
  brute: { size: 1.18, coat: '#6b4a3a', trim: '#e0a35a', visor: '#ffb347', hair: '#1d1a1a' },
  boss: { size: 1.35, coat: '#3a1f4f', trim: '#f2c94c', visor: '#ff4d6d', hair: '#e8e4f0' },
};

export function drawEnemy(ctx: Ctx, e: Enemy, ground: number, time: number) {
  const k = LOOK[e.kind];
  const dazed = e.stun > 0;
  const walk = dazed || e.ko ? 0 : Math.sin(time * 8 + e.x / 20) * 6;
  ctx.save();
  ctx.translate(e.x, ground);
  ctx.scale(e.dir * k.size, k.size);
  if (e.ko) { ctx.translate(30, -10); ctx.rotate(-Math.PI / 2); ctx.globalAlpha = 0.6; }
  else if (dazed) ctx.rotate(Math.sin(time * 5) * 0.06);
  ctx.strokeStyle = '#120d24';
  ctx.lineWidth = 2;
  ctx.lineJoin = 'round';
  shape(ctx, '#252238', `M-10 -40L${-14 - walk} -7L${-17 - walk} 0H${-3 - walk}L0 -36Z`);
  shape(ctx, '#332f4a', `M0 -40L${3 + walk} -7L${2 + walk} 0H${17 + walk}L11 -40Z`);
  if (e.kind === 'boss') shape(ctx, '#8e1f45', 'M-12 -72Q-34 -40 -28 -8L-8 -20Z');
  shape(ctx, k.coat, 'M-15 -72Q0 -80 15 -72L12 -38H-12Z');
  shape(ctx, k.trim, 'M-12 -44H12V-37H-12Z');
  shape(ctx, k.trim, 'M-20 -70Q-14 -82 -5 -73L-10 -64Z');
  shape(ctx, '#f0c3a0', 'M-9 -85Q-9 -96 2 -96Q12 -95 11 -84Q8 -74 0 -75Q-8 -77 -9 -85Z');
  shape(ctx, k.hair, 'M-12 -82Q-15 -104 3 -103Q16 -101 13 -91L0 -93L-6 -80Z');
  shape(ctx, k.visor, 'M0 -90H13L11 -84H1Z');
  shape(ctx, k.coat, dazed ? 'M5 -70L15 -48L8 -42L-1 -66Z' : 'M3 -70L22 -54L18 -47L-1 -62Z');
  if (!dazed && !e.ko) shape(ctx, '#d8dcea', 'M17 -52L36 -78L40 -75L22 -48Z');
  ctx.restore();

  if (e.ko) return;
  const top = ground - 110 * k.size;
  if (dazed) {
    ctx.fillStyle = '#ff7ab8';
    for (let i = 0; i < 3; i++) {
      const a = time * 4 + i * 2.1;
      ctx.fillText('♥', e.x + Math.cos(a) * 18 - 6, top + 8 + Math.sin(a) * 5);
    }
  }
  if (e.kind !== 'guard') {
    const max = e.kind === 'boss' ? 6 : 3;
    ctx.fillStyle = '#000a';
    ctx.fillRect(e.x - 25, top - 12, 50, 5);
    ctx.fillStyle = k.trim;
    ctx.fillRect(e.x - 25, top - 12, 50 * e.hp / max, 5);
  }
}
