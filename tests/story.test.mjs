import test from 'node:test';
import assert from 'node:assert/strict';
import { INTRO } from '../public/js/story.js';
import { LEVELS } from '../public/js/logic.js';

test('cada nivel tiene su diálogo', () => assert.equal(INTRO.length, LEVELS.length));
