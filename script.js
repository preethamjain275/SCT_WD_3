const cells = document.querySelectorAll(".cell");
const statusText = document.getElementById("status");
const resetButton = document.getElementById("reset");
const difficultySelect = document.getElementById("difficulty");

let currentPlayer = "X";
let board = ["", "", "", "", "", "", "", "", ""];
let gameActive = true;

let wins = 0, losses = 0, draws = 0;
const winsText = document.getElementById("wins");
const lossesText = document.getElementById("losses");
const drawsText = document.getElementById("draws");

const winPatterns = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8],
    [0, 3, 6], [1, 4, 7], [2, 5, 8],
    [0, 4, 8], [2, 4, 6]
];

cells.forEach(cell => cell.addEventListener("click", handleCellClick));

function animateCell(cell) {
    cell.classList.remove("animateDrop");
    void cell.offsetWidth;
    cell.classList.add("animateDrop");
}

function handleCellClick(e) {
    const index = e.target.getAttribute("data-index");
    if (!gameActive || board[index] !== "" || currentPlayer !== "X") return;

    board[index] = "X";
    e.target.textContent = "X";
    animateCell(e.target);

    if (checkWinner("X")) return;

    currentPlayer = "O";
    statusText.textContent = "AI Thinking...";
    setTimeout(aiMove, 350);
}

function aiMove() {
    let move;
    const level = difficultySelect.value;

    if (level === "easy") move = randomMove();
    else if (level === "medium") move = Math.random() < 0.5 ? randomMove() : findBestMove();
    else move = findBestMove();

    board[move] = "O";
    cells[move].textContent = "O";
    animateCell(cells[move]);

    if (checkWinner("O")) return;

    currentPlayer = "X";
    statusText.textContent = "Your Turn (X)";
}

function randomMove() {
    const available = board.map((v, i) => v === "" ? i : null).filter(v => v !== null);
    return available[Math.floor(Math.random() * available.length)];
}

function findBestMove() {
    let bestScore = -Infinity;
    let move = null;

    for (let i = 0; i < 9; i++) {
        if (board[i] === "") {
            board[i] = "O";
            let score = minimax(board, 0, false, -Infinity, Infinity);
            board[i] = "";
            if (score > bestScore) {
                bestScore = score;
                move = i;
            }
        }
    }
    return move;
}

function minimax(arr, depth, isMax, alpha, beta) {
    const result = evaluateBoard();
    if (result !== null) return result;

    if (isMax) {
        let best = -Infinity;
        for (let i = 0; i < 9; i++) {
            if (arr[i] === "") {
                arr[i] = "O";
                best = Math.max(best, minimax(arr, depth + 1, false, alpha, beta));
                arr[i] = "";
                alpha = Math.max(alpha, best);
                if (beta <= alpha) break;
            }
        }
        return best;
    } else {
        let best = Infinity;
        for (let i = 0; i < 9; i++) {
            if (arr[i] === "") {
                arr[i] = "X";
                best = Math.min(best, minimax(arr, depth + 1, true, alpha, beta));
                arr[i] = "";
                beta = Math.min(beta, best);
                if (beta <= alpha) break;
            }
        }
        return best;
    }
}

function evaluateBoard() {
    for (let p of winPatterns) {
        const [a, b, c] = p;
        if (board[a] && board[a] === board[b] && board[a] === board[c]) {
            return board[a] === "O" ? 10 : -10;
        }
    }
    return board.includes("") ? null : 0;
}

function checkWinner(player) {
    for (let p of winPatterns) {
        const [a, b, c] = p;

        if (board[a] === player && board[b] === player && board[c] === player) {

            gameActive = false;

            p.forEach(i => cells[i].classList.add("win"));

            if (player === "X") {
                wins++; winsText.textContent = wins;
                statusText.textContent = "You Win!";
            } else {
                losses++; lossesText.textContent = losses;
                statusText.textContent = "AI Wins!";
            }
            return true;
        }
    }

    if (!board.includes("")) {
        gameActive = false;
        draws++;
        drawsText.textContent = draws;
        statusText.textContent = "It's a Draw!";
        return true;
    }

    return false;
}

resetButton.addEventListener("click", () => {
    board = ["", "", "", "", "", "", "", "", ""];
    gameActive = true;
    currentPlayer = "X";
    statusText.textContent = "Your Turn (X)";
    cells.forEach(cell => {
        cell.textContent = "";
        cell.classList.remove("win");
    });
});
