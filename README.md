# rubiks-cube-solver

[![make.fun · rubiks-cube-solver-01-run-20261206](https://make.fun/badge/rubiks-cube-solver-01-run-20261206.svg)](https://make.fun/bounty/rubiks-cube-solver-01-run-20261206?utm_source=github&utm_medium=readme&utm_campaign=rubiks-cube-solver-01-run-20261206)
[![rank](https://make.fun/badge/rubiks-cube-solver-01-run-20261206/imologi-creator/rubiks-cube-solver/rank.svg)](https://make.fun/bounty/rubiks-cube-solver-01-run-20261206/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=rubiks-cube-solver-01-run-20261206)
[![reward](https://make.fun/badge/rubiks-cube-solver-01-run-20261206/imologi-creator/rubiks-cube-solver/reward.svg)](https://make.fun/bounty/rubiks-cube-solver-01-run-20261206?utm_source=github&utm_medium=readme&utm_campaign=rubiks-cube-solver-01-run-20261206)

Deterministic Kociemba two-phase Rubik's Cube solver for the make.fun bounty "Build the best Rubik's Cube solver, 6 December 2026". Solves 10 scrambled cubes in under 60 seconds total, with byte-identical outputs on every run.

Practice set: **702,992** vs house baseline two-phase 1.0.0 at 585,405. Average 19.1 moves per cube.

## How it works

- Kociemba two-phase search with a fixed deterministic node budget (20M nodes per orientation) — no clock, no randomness, so both runs do identical work.
- Each cube is also solved via its inverse; the shorter of the two solutions wins.
- Every solution is verified by replaying it on the scrambled cube before writing.

## Run it

```sh
node main.ts
```

Reads `cube.txt` (54-letter facelet string, Kociemba order U, R, F, D, L, B) per instance from the input dir and writes `solution.txt` (whitespace-separated moves, half-turn metric) per instance to the output dir. Runs as `node /bot/main.ts` under the make.fun program/v1 harness.
