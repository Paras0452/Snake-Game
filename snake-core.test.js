import test from "node:test";
import assert from "node:assert/strict";

import {
  GRID_SIZE,
  createInitialState,
  listEmptyCells,
  placeFood,
  queueDirection,
  stepGame,
} from "./snake-core.js";

test("moves the snake one cell in the queued direction", () => {
  const nextState = stepGame({
    gridSize: GRID_SIZE,
    snake: [
      { x: 3, y: 3 },
      { x: 2, y: 3 },
      { x: 1, y: 3 },
    ],
    direction: "right",
    nextDirection: "right",
    food: { x: 10, y: 10 },
    score: 0,
    isRunning: true,
    isPaused: false,
    isGameOver: false,
  });

  assert.deepEqual(nextState.snake, [
    { x: 4, y: 3 },
    { x: 3, y: 3 },
    { x: 2, y: 3 },
  ]);
});

test("grows and increments score after eating food", () => {
  const nextState = stepGame(
    {
      gridSize: GRID_SIZE,
      snake: [
        { x: 3, y: 3 },
        { x: 2, y: 3 },
        { x: 1, y: 3 },
      ],
      direction: "right",
      nextDirection: "right",
      food: { x: 4, y: 3 },
      score: 0,
      isRunning: true,
      isPaused: false,
      isGameOver: false,
    },
    () => 0,
  );

  assert.equal(nextState.score, 1);
  assert.equal(nextState.snake.length, 4);
  assert.deepEqual(nextState.snake[0], { x: 4, y: 3 });
  assert.notDeepEqual(nextState.food, { x: 4, y: 3 });
});

test("marks the game over after hitting a wall", () => {
  const nextState = stepGame({
    gridSize: GRID_SIZE,
    snake: [{ x: GRID_SIZE - 1, y: 5 }],
    direction: "right",
    nextDirection: "right",
    food: { x: 1, y: 1 },
    score: 0,
    isRunning: true,
    isPaused: false,
    isGameOver: false,
  });

  assert.equal(nextState.isGameOver, true);
  assert.equal(nextState.isRunning, false);
});

test("marks the game over after colliding with the body", () => {
  const nextState = stepGame({
    gridSize: GRID_SIZE,
    snake: [
      { x: 3, y: 3 },
      { x: 3, y: 4 },
      { x: 2, y: 4 },
      { x: 2, y: 3 },
    ],
    direction: "down",
    nextDirection: "left",
    food: { x: 10, y: 10 },
    score: 0,
    isRunning: true,
    isPaused: false,
    isGameOver: false,
  });

  assert.equal(nextState.isGameOver, true);
});

test("food placement only uses empty cells", () => {
  const snake = [
    { x: 0, y: 0 },
    { x: 1, y: 0 },
    { x: 0, y: 1 },
  ];
  const emptyCells = listEmptyCells(snake, 2);

  assert.deepEqual(emptyCells, [{ x: 1, y: 1 }]);
  assert.deepEqual(placeFood(snake, 2, () => 0), { x: 1, y: 1 });
});

test("reverse direction input is ignored for a moving snake", () => {
  const state = queueDirection(createInitialState(() => 0), "left");

  assert.equal(state.nextDirection, "right");
  assert.equal(state.isRunning, false);
});
