// '#' suelo · '.' hueco · 'B' bloque · 'E' guardia · 'H' bruto · 'J' jefe. La última baldosa es la meta.
export const LEVELS = [
  '######E####..####E#####',
  '#####E###..##B##H###..##E######',
  '####E##B#..###H##..##B#E##E#..#####J####',
];
export const T = 40, GROUND = 280;

export type Kind = 'guard' | 'brute' | 'boss';
export interface Enemy { x: number; dir: number; stun: number; ko: boolean; kind: Kind; hp: number; flash: number }
export interface Fx { type: 'charm' | 'hit' | 'ko' | 'hurt' | 'jump' | 'land'; x: number; y: number }
const KINDS: Record<string, [Kind, number]> = { E: ['guard', 1], H: ['brute', 3], J: ['boss', 6] };
export interface Controls { left: boolean; right: boolean; jump: boolean; charm: boolean; hit: boolean }

export function createGame() {
  const g = {
    level: 0, lives: 3, status: 'play' as 'play' | 'over' | 'won',
    x: 40, y: GROUND, vy: 0, face: 1, grounded: true,
    charm: 0, cooldown: 0, punch: 0, safe: 0,
    enemies: [] as Enemy[], events: [] as Fx[],
  };
  load(g);
  return g;
}
export type Game = ReturnType<typeof createGame>;

function load(g: Game) {
  Object.assign(g, { x: 40, y: GROUND, vy: 0, face: 1 });
  g.enemies = [...LEVELS[g.level]].flatMap((c, i) =>
    KINDS[c] ? [{ x: i * T + T / 2, dir: -1, stun: 0, ko: false, kind: KINDS[c][0], hp: KINDS[c][1], flash: 0 }] : []);
}

export function top(level: number, x: number): number {
  const c = LEVELS[level][Math.floor(x / T)];
  return c === undefined || c === '.' ? Infinity : c === 'B' ? GROUND - T : GROUND;
}
const floor = (level: number, x: number) => Math.min(top(level, x - 10), top(level, x + 10));

function hurt(g: Game) {
  g.lives--;
  g.events.push({ type: 'hurt', x: g.x, y: g.y - 60 });
  g.safe = 1.5;
  if (g.lives <= 0) g.status = 'over';
}

export function step(g: Game, c: Controls, dt: number) {
  if (g.status !== 'play') return;
  g.cooldown -= dt; g.charm -= dt; g.punch -= dt; g.safe -= dt;

  const move = Number(c.right) - Number(c.left);
  if (move) {
    g.face = move;
    const nx = Math.max(10, g.x + move * 150 * dt);
    if (floor(g.level, nx) >= g.y - 1) g.x = nx;
  }
  if (c.jump && g.grounded) { g.vy = -520; g.events.push({ type: 'jump', x: g.x, y: g.y }); }
  const air = !g.grounded;
  const before = g.y;
  g.vy += 1400 * dt;
  g.y += g.vy * dt;
  const f = floor(g.level, g.x);
  g.grounded = g.y >= f && before <= f + 1;
  if (g.grounded) {
    g.y = f; g.vy = 0;
    if (air) g.events.push({ type: 'land', x: g.x, y: f });
  }

  const reach = (e: Enemy, range: number) => {
    const d = (e.x - g.x) * g.face;
    return d > -10 && d < range && Math.abs(g.y - GROUND) < 60;
  };
  if (c.charm && g.cooldown <= 0) {
    g.cooldown = 2; g.charm = 0.5;
    g.events.push({ type: 'charm', x: g.x + g.face * 30, y: g.y - 75 });
    for (const e of g.enemies) if (!e.ko && reach(e, 130)) e.stun = e.kind === 'boss' ? 2 : 3;
  }
  if (c.hit && g.punch <= 0) {
    g.punch = 0.3;
    for (const e of g.enemies) {
      if (e.ko || e.stun <= 0 || !reach(e, 55)) continue;
      e.flash = 0.15;
      e.ko = --e.hp <= 0;
      g.events.push({ type: e.ko ? 'ko' : 'hit', x: e.x, y: GROUND - 55 });
    }
  }

  for (const e of g.enemies) {
    e.flash -= dt;
    if (e.ko) continue;
    if (e.stun > 0) { e.stun -= dt; continue; }
    const nx = e.x + e.dir * (e.kind === 'boss' ? 60 : e.kind === 'brute' ? 30 : 45) * dt;
    if (top(g.level, nx + e.dir * 12) === GROUND) e.x = nx; else e.dir *= -1;
    if (g.safe <= 0 && Math.abs(e.x - g.x) < 22 && g.y > GROUND - 35) hurt(g);
  }

  if (g.y > 400) { hurt(g); load(g); }
  if (g.x > (LEVELS[g.level].length - 1) * T && !g.enemies.some(e => e.kind === 'boss' && !e.ko)) {
    if (g.level === LEVELS.length - 1) g.status = 'won';
    else { g.level++; load(g); }
  }
}
