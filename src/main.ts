import { createGame, step, Controls, Fx, LEVELS, T, GROUND } from './logic.js';
import { drawEnemy } from './art.js';
import { drawBackground, drawNpcs, crate } from './scenery.js';
import { INTRO, ENDING, Line } from './story.js';

const canvas = document.querySelector('canvas')!;
const ctx = canvas.getContext('2d')!;
canvas.width = canvas.height = 720;
const controls: Controls = { left: false, right: false, jump: false, charm: false, hit: false };
let game = createGame();

const POSES = ['idle', 'wink', 'kiss', 'cast', 'lean', 'heart'] as const;
const sprites = Object.fromEntries(POSES.map(name => {
  const img = new Image();
  img.src = `sprites/${name}.png`;
  return [name, img];
})) as Record<typeof POSES[number], HTMLImageElement>;

let audio: AudioContext | null = null;
function beep(from: number, to: number, dur: number, type: OscillatorType = 'square') {
  if (!audio) return;
  const osc = audio.createOscillator(), gain = audio.createGain(), t = audio.currentTime;
  osc.type = type;
  osc.frequency.setValueAtTime(from, t);
  osc.frequency.exponentialRampToValueAtTime(to, t + dur);
  gain.gain.setValueAtTime(0.08, t);
  gain.gain.exponentialRampToValueAtTime(0.001, t + dur);
  osc.connect(gain).connect(audio.destination);
  osc.start();
  osc.stop(t + dur);
}

for (const button of Array.from(document.querySelectorAll<HTMLButtonElement>('[data-k]'))) {
  const key = button.dataset.k as keyof Controls;
  button.addEventListener('pointerdown', (e: PointerEvent) => {
    e.preventDefault();
    audio ??= new AudioContext();
    if (game.status !== 'play') { game = createGame(); parts = []; seenLevel = -1; ended = false; }
    controls[key] = true;
  });
  for (const type of ['pointerup', 'pointercancel', 'pointerleave']) {
    button.addEventListener(type, () => { controls[key] = false; });
  }
}

interface Part { x: number; y: number; vx: number; vy: number; life: number; color: string; heart: boolean }
let parts: Part[] = [];
let shake = 0, freeze = 0, squash = 0, time = 0, run = 0;

function burst(x: number, y: number, color: string, n: number, heart = false) {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * Math.PI * 2, v = 30 + Math.random() * 130;
    parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 40, life: 0.4 + Math.random() * 0.4, color, heart });
  }
}
function effect({ type, x, y }: Fx) {
  if (type === 'charm') { burst(x, y, '#ff7ab8', 14, true); beep(500, 1200, 0.3, 'sine'); }
  if (type === 'hit') { burst(x, y, '#ffd84d', 10); shake = 5; freeze = 0.06; beep(220, 70, 0.12); }
  if (type === 'ko') { burst(x, y, '#ffffff', 24); shake = 10; freeze = 0.1; beep(300, 40, 0.3, 'sawtooth'); }
  if (type === 'hurt') { burst(x, y, '#ff4d6d', 12); shake = 8; beep(160, 60, 0.25, 'sawtooth'); }
  if (type === 'jump') beep(250, 600, 0.12);
  if (type === 'land') { burst(x, y, '#b9aee0', 6); squash = 0.15; }
}

function drawNova() {
  const moving = controls.left !== controls.right && game.grounded;
  let img = sprites.idle;
  if (game.status === 'won') img = sprites.heart;
  else if (game.charm > 0) img = game.charm > 0.33 ? sprites.kiss : sprites.cast;
  else if (game.punch > 0.1) img = sprites.cast;
  else if (!game.grounded) img = game.vy < 0 ? sprites.wink : sprites.lean;
  else if (game.cooldown > 1.2) img = sprites.wink;
  if (!img.complete || !img.naturalWidth) return;
  if (game.safe > 0 && Math.floor(game.safe * 12) % 2) return;

  const h = img.naturalHeight * 110 / 270, w = img.naturalWidth * 110 / 270;
  const bob = moving ? -Math.abs(Math.sin(run)) * 5 : 0;
  const breathe = Math.sin(time * 2.5) * 0.008;
  const stretch = game.grounded ? 1 + breathe - squash : 1.05;
  ctx.save();
  ctx.translate(game.x, game.y + bob);
  ctx.scale(game.face, 1);
  ctx.rotate(moving ? 0.07 + Math.sin(run) * 0.03 : 0);
  if (game.punch > 0.15) ctx.translate(10, 0);
  ctx.scale(2 - stretch, stretch);
  ctx.drawImage(img, -w / 2, -h, w, h);
  ctx.restore();
}

const box = document.querySelector<HTMLElement>('#dialog')!;
let talk: Line[] = [], seenLevel = -1, ended = false;

function showLine() {
  const line = talk[0];
  box.hidden = !line;
  if (!line) return;
  Object.assign(controls, { left: false, right: false, jump: false, charm: false, hit: false });
  const img = box.querySelector('img')!;
  img.src = line.who === 'Nova' ? 'sprites/wink.png' : `img/${line.who.toLowerCase()}.jpg`;
  box.querySelector('b')!.textContent = line.who;
  box.querySelector('span')!.textContent = line.text;
}
box.addEventListener('pointerdown', () => { talk.shift(); showLine(); });

function story() {
  if (game.level !== seenLevel) { seenLevel = game.level; talk = [...INTRO[game.level]]; showLine(); }
  if (game.status === 'won' && !ended) { ended = true; talk = [...ENDING]; showLine(); }
}

function draw() {
  const camera = Math.max(0, game.x - 120);
  ctx.setTransform(2, 0, 0, 2, 0, 0);
  drawBackground(ctx, camera);
  drawNpcs(ctx, camera, GROUND, time);
  ctx.translate(-camera + (Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake);
  ctx.font = '16px sans-serif';
  const level = LEVELS[game.level];
  [...level].forEach((c, i) => {
    if (c === '.') return;
    const y = c === 'B' ? GROUND - T : GROUND;
    ctx.fillStyle = '#d9b377';
    ctx.fillRect(i * T, GROUND, T, 370 - GROUND);
    ctx.fillStyle = '#f3d9a4';
    ctx.fillRect(i * T, GROUND, T, 6);
    if (y < GROUND) ctx.drawImage(crate, i * T, y, T, T);
  });
  ctx.fillStyle = '#ffd84d';
  ctx.fillRect(level.length * T - 30, GROUND - 100, 6, 100);

  for (const e of game.enemies) drawEnemy(ctx, e, GROUND, time);
  drawNova();
  for (const p of parts) {
    ctx.globalAlpha = Math.max(0, Math.min(1, p.life * 2));
    ctx.fillStyle = p.color;
    if (p.heart) ctx.fillText('♥', p.x, p.y);
    else ctx.fillRect(p.x, p.y, 4, 4);
  }
  ctx.globalAlpha = 1;

  ctx.setTransform(2, 0, 0, 2, 0, 0);
  ctx.fillStyle = '#000a';
  ctx.fillRect(4, 6, 180, 40);
  ctx.fillStyle = '#fff';
  ctx.font = '16px sans-serif';
  ctx.fillText(`Nivel ${game.level + 1}  Vidas ${'♥'.repeat(Math.max(0, game.lives))}`, 10, 24);
  ctx.fillStyle = '#ff7ab8';
  ctx.fillRect(10, 34, 80 * (1 - Math.max(0, game.cooldown) / 2), 6);
  if (game.status !== 'play') {
    ctx.fillStyle = '#000b';
    ctx.fillRect(0, 100, 360, 90);
    ctx.fillStyle = '#fff';
    ctx.textAlign = 'center';
    ctx.fillText(game.status === 'won' ? '¡Ganaste!' : 'Fin del juego', 180, 135);
    ctx.fillText('Tocá un botón para reiniciar', 180, 165);
    ctx.textAlign = 'left';
  }
}

let last = performance.now();
function frame(now: number) {
  const dt = Math.min((now - last) / 1000, 1 / 30);
  last = now;
  story();
  if (talk.length) { /* pausa durante el diálogo */ }
  else if (freeze > 0) freeze -= dt;
  else {
    time += dt;
    run += dt * 11;
    step(game, controls, dt);
    game.events.splice(0).forEach(effect);
    for (const p of parts) { p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 220 * dt; p.life -= dt; }
    parts = parts.filter(p => p.life > 0);
    squash = Math.max(0, squash - dt);
  }
  shake = Math.max(0, shake - dt * 30);
  draw();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
