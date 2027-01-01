import test from 'node:test';
import assert from 'node:assert/strict';
import { createGame, step, GROUND } from '../public/js/logic.js';

const nada = { left: false, right: false, jump: false, charm: false, hit: false };

test('solo se puede noquear a un enemigo distraído', () => {
  const g = createGame();
  const e = g.enemies[0];
  e.x = g.x + 40;
  step(g, { ...nada, hit: true }, 0.001);
  assert.equal(e.ko, false);
  g.punch = 0;
  step(g, { ...nada, charm: true, hit: true }, 0.001);
  assert.equal(e.ko, true);
});

test('chocar con un enemigo armado quita una vida', () => {
  const g = createGame();
  g.enemies[0].x = g.x;
  step(g, nada, 0.001);
  assert.equal(g.lives, 2);
});

test('el salto despega del suelo', () => {
  const g = createGame();
  step(g, { ...nada, jump: true }, 0.02);
  assert.ok(g.y < GROUND);
});

test('el nivel final exige vencer al jefe', () => {
  const g = createGame();
  g.level = 2;
  g.enemies = [{ x: 0, dir: 1, stun: 0, ko: false, kind: 'boss', hp: 6, flash: 0 }];
  g.x = 100000;
  step(g, nada, 0);
  assert.equal(g.status, 'play');
});
