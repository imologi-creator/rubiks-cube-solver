// Rubik's Cube solver entry for rubiks-cube-solver-01-run-20261206.
//
// Two-phase (Kociemba / cubejs, MIT) with a fixed deterministic node budget per cube,
// run on the cube and on its inverse; the shorter solution wins. No clock, no randomness:
// every search is bounded by a node count, so two runs produce identical bytes.
//
// The inverse trick: solving the inverse cube and inverting its moves gives a different
// (sometimes shorter) solution for the original cube, so the entry takes the best of both.

import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { Cube, moveName } from './cube.mjs';
import { initTables, solve } from './twophase.mjs';

const NODES_PER_ORIENTATION = 20000000;
const MAX_LENGTH = 22;

const I = process.env.MAKEFUN_INPUT_DIR ?? '/input';
const O = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

/** The inverse cube: solving it and inverting the moves solves the original. */
function invertCube(c) {
  const inv = new Cube();
  for (let i = 0; i < 8; i++) {
    inv.cp[c.cp[i]] = i;
    inv.co[c.cp[i]] = (3 - c.co[i]) % 3;
  }
  for (let i = 0; i < 12; i++) {
    inv.ep[c.ep[i]] = i;
    inv.eo[c.ep[i]] = c.eo[i];
  }
  return inv;
}

/** Invert a move list: reverse the order, invert each move (U <-> U', U2 stays). */
function invertMoves(moves) {
  return moves.slice().reverse().map((m) => {
    const f = (m / 3) | 0;
    const p = m % 3;
    return f * 3 + (p === 0 ? 2 : p === 2 ? 0 : 1);
  });
}

/** Shortest solution found for `cube` within the fixed node budget, or throw. */
function solveCube(cube) {
  let best = solve(cube, { maxLength: MAX_LENGTH, nodes: NODES_PER_ORIENTATION }).moves;
  if (best === null) best = solve(cube, { maxLength: MAX_LENGTH, nodes: 10000000, first: true }).moves;
  const inv = invertCube(cube);
  let alt = solve(inv, { maxLength: MAX_LENGTH, nodes: NODES_PER_ORIENTATION }).moves;
  if (alt === null) alt = solve(inv, { maxLength: MAX_LENGTH, nodes: 10000000, first: true }).moves;
  if (alt !== null) {
    const back = invertMoves(alt);
    if (best === null || back.length < best.length) best = back;
  }
  if (best === null) throw new Error('no solution found');
  return best;
}

initTables();
for (const id of readdirSync(I).sort()) {
  const facelets = readFileSync(join(I, id, 'cube.txt'), 'utf8').trim();
  const cube = Cube.fromFacelets(facelets);
  if (cube === null) throw new Error(`${id}/cube.txt names no cube`);
  const moves = solveCube(cube);
  // Verify by replay before writing: a wrong answer scores 0.
  const check = Cube.fromFacelets(facelets);
  if (!check.apply(moves).isSolved()) throw new Error(`${id}: solution does not solve the cube`);
  mkdirSync(join(O, id), { recursive: true });
  writeFileSync(join(O, id, 'solution.txt'), moves.map(moveName).join(' ') + '\n');
}
