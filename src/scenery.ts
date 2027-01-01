type Ctx = CanvasRenderingContext2D;
const load = (src: string) => { const i = new Image(); i.src = src; return i; };
const beach = load('img/playa.jpg');
export const crate = load('img/caja.png');

export function drawBackground(ctx: Ctx, camera: number) {
  if (!beach.naturalWidth) return;
  const off = camera * 0.25;
  for (let i = Math.floor(off / 640); i <= Math.floor(off / 640) + 1; i++) {
    ctx.save();
    ctx.translate(i * 640 - off + (i % 2 ? 640 : 0), 0);
    ctx.scale(i % 2 ? -1 : 1, 1);
    ctx.drawImage(beach, 0, 0, 640, 360);
    ctx.restore();
  }
}

function stick(ctx: Ctx, x: number, y: number, color: string, points: number[][], head: number[]) {
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = ctx.fillStyle = color;
  ctx.lineWidth = 4;
  ctx.lineCap = ctx.lineJoin = 'round';
  for (const p of points) {
    ctx.beginPath();
    ctx.moveTo(p[0], p[1]);
    for (let i = 2; i < p.length; i += 2) ctx.lineTo(p[i], p[i + 1]);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.arc(head[0], head[1], 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/** NPCs sin colisión: sentado, pescador y cargador. */
export function drawNpcs(ctx: Ctx, camera: number, ground: number, time: number) {
  const repeat = 900, off = camera * 0.6;
  for (let i = Math.floor(off / repeat) - 1; i <= Math.floor(off / repeat) + 1; i++) {
    const x = i * repeat - off, b = Math.sin(time * 2), s = Math.sin(time * 5) * 7;
    stick(ctx, x + 150, ground, '#33566b', [[0, -14, 2, -30 + b], [0, -14, 14, -16, 14, 0], [2, -26 + b, 13, -17]], [4, -37 + b]);
    stick(ctx, x + 420, ground, '#7a5b1e', [[-6, 0, 0, -22, 6, 0], [0, -22, 0, -42], [0, -36, 14, -30], [10, -28, 44, -62 + b * 3, 48, -6]], [0, -49]);
    const w = x + 600 + ((time * 20) % 220);
    stick(ctx, w, ground, '#8a4a2a', [[-s, 0, 0, -22, s, 0], [0, -22, 0, -42], [0, -36, 11, -46], [-4, -55, 18, -55, 18, -45, -4, -45, -4, -55]], [-5, -44]);
  }
}
