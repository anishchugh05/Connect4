// script.js
const rows = 6;
const columns = 7;

let board, restartButton, startGameButton, player1Input, player2Input, turnMessage;

let currentPlayer = "red";
let currentPlayerName = "";
let gameBoard = Array(rows).fill().map(() => Array(columns).fill(null));
let gameActive = false;

function requireEl(id) {
  const el = document.getElementById(id);
  if (!el) {
    throw new Error(`Missing required element: #${id}`);
  }
  return el;
}

function wireDom() {
  board = requireEl("game-board");
  restartButton = requireEl("restart-button");
  startGameButton = requireEl("start-game");
  player1Input = requireEl("player1");
  player2Input = requireEl("player2");
  turnMessage = requireEl("turn-message");

  startGameButton.addEventListener("click", () => {
    const p1 = player1Input.value.trim();
    const p2 = player2Input.value.trim();

    if (p1 && p2) {
      const namesPanel = document.getElementById("player-names");
      if (namesPanel) namesPanel.style.display = "none";

      gameActive = true;
      createBoard();
      resetGame();
      currentPlayerName = p1;
      turnMessage.textContent = `${currentPlayerName}'s Turn`;
    } else {
      alert("Please enter both player names!");
    }
  });

  restartButton.addEventListener("click", resetGame);
}

function createBoard() {
  board.innerHTML = "";
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < columns; col++) {
      const cell = document.createElement("div");
      cell.classList.add("cell");
      cell.dataset.row = String(row);
      cell.dataset.col = String(col);
      cell.addEventListener("click", () => handleClick(row, col));
      board.appendChild(cell);
    }
  }
}

function handleClick(_row, col) {
  if (!gameActive) return;

  // Find the first empty row in the column
  for (let r = rows - 1; r >= 0; r--) {
    if (!gameBoard[r][col]) {
      gameBoard[r][col] = currentPlayer;
      updateBoard();

      if (checkWin(r, col)) {
        alert(`${currentPlayerName} wins!`);
        gameActive = false;
        restartButton.style.display = "inline-block";
        return;
      }

      currentPlayer = currentPlayer === "red" ? "yellow" : "red";
      currentPlayerName = currentPlayer === "red" ? (player1Input.value.trim() || "Player 1") : (player2Input.value.trim() || "Player 2");
      turnMessage.textContent = `${currentPlayerName}'s Turn`;
      return;
    }
  }
  // Column full: ignore click.
}

function updateBoard() {
  const cells = board.querySelectorAll(".cell");
  if (cells.length !== rows * columns) return;

  let index = 0;
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < columns; col++) {
      const cell = cells[index++];
      const value = gameBoard[row][col];

      cell.classList.remove("red", "yellow");
      if (value) cell.classList.add(value);
    }
  }
}

function checkWin(row, col) {
  const directions = [
    [[-1, 0], [1, 0]], // Vertical
    [[0, -1], [0, 1]], // Horizontal
    [[-1, -1], [1, 1]], // Diagonal \
    [[-1, 1], [1, -1]]  // Diagonal /
  ];

  for (let [[r1, c1], [r2, c2]] of directions) {
    let count = 1;
    count += checkDirection(row, col, r1, c1);
    count += checkDirection(row, col, r2, c2);
    if (count >= 4) return true;
  }
  return false;
}

function checkDirection(row, col, rOffset, cOffset) {
  let count = 0;
  let r = row + rOffset;
  let c = col + cOffset;
  while (
    r >= 0 &&
    r < rows &&
    c >= 0 &&
    c < columns &&
    gameBoard[r][c] === currentPlayer
  ) {
    count++;
    r += rOffset;
    c += cOffset;
  }
  return count;
}

function resetGame() {
  gameBoard = Array(rows).fill().map(() => Array(columns).fill(null));
  currentPlayer = "red";
  currentPlayerName = (player1Input.value.trim() || "Player 1");
  turnMessage.textContent = `${currentPlayerName}'s Turn`;
  restartButton.style.display = "none";

  // If the board wasn't created yet (or got cleared externally), create it now.
  if (!board.querySelector(".cell")) {
    createBoard();
  }

  updateBoard();
}

document.addEventListener("DOMContentLoaded", wireDom);