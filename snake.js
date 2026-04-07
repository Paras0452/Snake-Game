import {
  GRID_SIZE,
  createInitialState,
  queueDirection,
  stepGame,
} from "./snake-core.js";

const KEY_TO_DIRECTION = {
  ArrowUp: "up",
  ArrowDown: "down",
  ArrowLeft: "left",
  ArrowRight: "right",
  w: "up",
  W: "up",
  s: "down",
  S: "down",
  a: "left",
  A: "left",
  d: "right",
  D: "right",
};
const TICK_MS = 140;

function createBoardCells(boardElement, gridSize) {
  const cells = [];

  for (let index = 0; index < gridSize * gridSize; index += 1) {
    const cell = document.createElement("div");
    cell.className = "cell";
    cell.setAttribute("role", "gridcell");
    boardElement.appendChild(cell);
    cells.push(cell);
  }

  return cells;
}

function cellIndex(position, gridSize) {
  return position.y * gridSize + position.x;
}

function render(state, elements) {
  const { scoreElement, statusElement, pauseButton, cells } = elements;
  const occupied = new Set(state.snake.map((segment) => cellIndex(segment, state.gridSize)));
  const foodIndex = state.food ? cellIndex(state.food, state.gridSize) : -1;

  cells.forEach((cell, index) => {
    cell.classList.toggle("snake", occupied.has(index));
    cell.classList.toggle("food", index === foodIndex);
  });

  scoreElement.textContent = String(state.score);
  pauseButton.textContent = state.isPaused ? "Resume" : "Pause";

  if (state.isGameOver) {
    statusElement.textContent = "Game over. Press restart to play again.";
    return;
  }

  if (state.isPaused) {
    statusElement.textContent = "Paused. Press space or resume to continue.";
    return;
  }

  if (!state.isRunning) {
    statusElement.textContent = "Press any arrow key or WASD to start.";
    return;
  }

  statusElement.textContent = "Collect food and avoid the walls and your tail.";
}

function setupGame() {
  const boardElement = document.querySelector("#board");
  const scoreElement = document.querySelector("#score");
  const statusElement = document.querySelector("#status");
  const pauseButton = document.querySelector("#pause-button");
  const restartButton = document.querySelector("#restart-button");
  const controlButtons = document.querySelectorAll("[data-direction]");
  const cells = createBoardCells(boardElement, GRID_SIZE);

  let state = createInitialState();

  const renderGame = () =>
    render(state, {
      scoreElement,
      statusElement,
      pauseButton,
      cells,
    });

  const updateDirection = (direction) => {
    state = queueDirection(state, direction);
    renderGame();
  };

  const resetGame = () => {
    state = createInitialState();
    renderGame();
  };

  const togglePause = () => {
    if (state.isGameOver || !state.isRunning) {
      return;
    }

    state = {
      ...state,
      isPaused: !state.isPaused,
    };
    renderGame();
  };

  document.addEventListener("keydown", (event) => {
    if (event.code === "Space") {
      event.preventDefault();
      togglePause();
      return;
    }

    const direction = KEY_TO_DIRECTION[event.key];
    if (!direction) {
      return;
    }

    event.preventDefault();
    updateDirection(direction);
  });

  pauseButton.addEventListener("click", togglePause);
  restartButton.addEventListener("click", resetGame);

  controlButtons.forEach((button) => {
    button.addEventListener("click", () => {
      updateDirection(button.dataset.direction);
    });
  });

  window.setInterval(() => {
    state = stepGame(state);
    renderGame();
  }, TICK_MS);

  renderGame();
}

setupGame();
