export const GRID_SIZE = 16;
export const INITIAL_SNAKE = [
  { x: 8, y: 8 },
  { x: 7, y: 8 },
  { x: 6, y: 8 },
];

const DIRECTIONS = {
  up: { x: 0, y: -1 },
  down: { x: 0, y: 1 },
  left: { x: -1, y: 0 },
  right: { x: 1, y: 0 },
};

function getOppositeDirection(direction) {
  const opposites = {
    up: "down",
    down: "up",
    left: "right",
    right: "left",
  };
  return opposites[direction];
}

function positionsEqual(a, b) {
  return a.x === b.x && a.y === b.y;
}

export function listEmptyCells(snake, gridSize) {
  const occupied = new Set(snake.map((segment) => `${segment.x},${segment.y}`));
  const emptyCells = [];

  for (let y = 0; y < gridSize; y += 1) {
    for (let x = 0; x < gridSize; x += 1) {
      if (!occupied.has(`${x},${y}`)) {
        emptyCells.push({ x, y });
      }
    }
  }

  return emptyCells;
}

export function placeFood(snake, gridSize, random = Math.random) {
  const emptyCells = listEmptyCells(snake, gridSize);
  if (emptyCells.length === 0) {
    return null;
  }

  const index = Math.floor(random() * emptyCells.length);
  return emptyCells[index];
}

export function createInitialState(random = Math.random) {
  return {
    gridSize: GRID_SIZE,
    snake: INITIAL_SNAKE.map((segment) => ({ ...segment })),
    direction: "right",
    nextDirection: "right",
    food: placeFood(INITIAL_SNAKE, GRID_SIZE, random),
    score: 0,
    isRunning: false,
    isPaused: false,
    isGameOver: false,
  };
}

export function queueDirection(state, nextDirection) {
  if (!nextDirection || state.isGameOver) {
    return state;
  }

  const blockedDirection =
    getOppositeDirection(state.direction) === nextDirection &&
    state.snake.length > 1;

  if (blockedDirection) {
    return state;
  }

  return {
    ...state,
    isRunning: true,
    nextDirection,
  };
}

export function stepGame(state, random = Math.random) {
  if (!state.isRunning || state.isPaused || state.isGameOver) {
    return state;
  }

  const direction = state.nextDirection;
  const movement = DIRECTIONS[direction];
  const nextHead = {
    x: state.snake[0].x + movement.x,
    y: state.snake[0].y + movement.y,
  };

  const hitWall =
    nextHead.x < 0 ||
    nextHead.x >= state.gridSize ||
    nextHead.y < 0 ||
    nextHead.y >= state.gridSize;

  const willEat = state.food && positionsEqual(nextHead, state.food);
  const bodyToCheck = willEat ? state.snake : state.snake.slice(0, -1);
  const hitSelf = bodyToCheck.some((segment) => positionsEqual(segment, nextHead));

  if (hitWall || hitSelf) {
    return {
      ...state,
      isGameOver: true,
      isRunning: false,
    };
  }

  const nextSnake = [nextHead, ...state.snake];
  if (!willEat) {
    nextSnake.pop();
  }

  return {
    ...state,
    snake: nextSnake,
    direction,
    nextDirection: direction,
    food: willEat ? placeFood(nextSnake, state.gridSize, random) : state.food,
    score: willEat ? state.score + 1 : state.score,
  };
}
