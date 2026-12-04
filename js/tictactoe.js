(function () {
  "use strict";

  const LINES = [
    [0, 1, 2], [3, 4, 5], [6, 7, 8],
    [0, 3, 6], [1, 4, 7], [2, 5, 8],
    [0, 4, 8], [2, 4, 6]
  ];

  const boardEl = document.getElementById("board");
  const statusEl = document.getElementById("status");
  const scoreEls = {
    X: document.getElementById("score-x"),
    O: document.getElementById("score-o"),
    draw: document.getElementById("score-draw")
  };
  const labelX = document.getElementById("label-x");
  const labelO = document.getElementById("label-o");
  const btnPvp = document.getElementById("mode-pvp");
  const btnCpu = document.getElementById("mode-cpu");

  let board = Array(9).fill(null);
  let current = "X";
  let gameOver = false;
  let vsCpu = false;
  let starter = "X"; // hər raundda başlayan tərəf dəyişir
  const scores = { X: 0, O: 0, draw: 0 };
  const cells = [];

  // Xanaları yarat
  for (let i = 0; i < 9; i++) {
    const cell = document.createElement("button");
    cell.type = "button";
    cell.className = "ttt-cell";
    cell.setAttribute("aria-label", "Xana " + (i + 1));
    cell.addEventListener("click", () => handleMove(i));
    boardEl.appendChild(cell);
    cells.push(cell);
  }

  function findWinner(b) {
    for (const line of LINES) {
      const [a, c, d] = line;
      if (b[a] && b[a] === b[c] && b[a] === b[d]) {
        return { player: b[a], line };
      }
    }
    return null;
  }

  function render() {
    board.forEach((val, i) => {
      const cell = cells[i];
      cell.textContent = val || "";
      cell.classList.toggle("x", val === "X");
      cell.classList.toggle("o", val === "O");
      cell.disabled = gameOver || val !== null || (vsCpu && current === "O");
    });
    scoreEls.X.textContent = scores.X;
    scoreEls.O.textContent = scores.O;
    scoreEls.draw.textContent = scores.draw;
  }

  function playerName(p) {
    if (!vsCpu) return p;
    return p === "X" ? "Sən (X)" : "Kompüter (O)";
  }

  function handleMove(i) {
    if (gameOver || board[i]) return;
    if (vsCpu && current === "O") return;
    place(i);
    if (!gameOver && vsCpu && current === "O") {
      render();
      setTimeout(cpuMove, 450);
    }
  }

  function place(i) {
    board[i] = current;
    cells[i].classList.remove("pop");
    void cells[i].offsetWidth; // animasiyanı yenidən başlat
    cells[i].classList.add("pop");

    const win = findWinner(board);
    if (win) {
      gameOver = true;
      scores[win.player]++;
      win.line.forEach((idx) => cells[idx].classList.add("win"));
      if (vsCpu) {
        statusEl.textContent = win.player === "X" ? "🎉 Təbriklər, qazandın!" : "🤖 Kompüter qazandı!";
      } else {
        statusEl.textContent = "🎉 " + win.player + " qazandı!";
      }
    } else if (board.every(Boolean)) {
      gameOver = true;
      scores.draw++;
      statusEl.textContent = "🤝 Heç-heçə!";
    } else {
      current = current === "X" ? "O" : "X";
      statusEl.textContent = "Növbə: " + playerName(current);
    }
    render();
  }

  // Sadə süni intellekt: qazan → blokla → mərkəz → künc → istənilən
  function cpuMove() {
    if (gameOver || !vsCpu || current !== "O") return;
    const empty = board.map((v, i) => (v ? null : i)).filter((v) => v !== null);

    const tryFor = (p) => {
      for (const i of empty) {
        const copy = board.slice();
        copy[i] = p;
        if (findWinner(copy)) return i;
      }
      return null;
    };

    let move = tryFor("O");
    if (move === null) move = tryFor("X");
    // Bəzən səhv etsin ki, oyun maraqlı olsun
    if (move === null || Math.random() < 0.1) {
      if (board[4] === null && Math.random() < 0.8) {
        move = 4;
      } else {
        const corners = [0, 2, 6, 8].filter((i) => board[i] === null);
        const pool = corners.length && Math.random() < 0.7 ? corners : empty;
        move = pool[Math.floor(Math.random() * pool.length)];
      }
    }
    place(move);
  }

  function restart() {
    board = Array(9).fill(null);
    gameOver = false;
    starter = starter === "X" ? "O" : "X";
    current = starter;
    cells.forEach((c) => c.classList.remove("win", "pop"));
    statusEl.textContent = "Növbə: " + playerName(current);
    render();
    if (vsCpu && current === "O") {
      setTimeout(cpuMove, 500);
    }
  }

  function resetScores() {
    scores.X = 0;
    scores.O = 0;
    scores.draw = 0;
    render();
  }

  function setMode(cpu) {
    if (vsCpu === cpu) return;
    vsCpu = cpu;
    btnPvp.classList.toggle("active", !cpu);
    btnCpu.classList.toggle("active", cpu);
    labelX.textContent = cpu ? "Sən (X)" : "X";
    labelO.textContent = cpu ? "Kompüter" : "O";
    resetScores();
    starter = "O"; // restart() onu X-ə çevirəcək
    restart();
  }

  btnPvp.addEventListener("click", () => setMode(false));
  btnCpu.addEventListener("click", () => setMode(true));
  document.getElementById("restart").addEventListener("click", restart);
  document.getElementById("reset-score").addEventListener("click", () => {
    resetScores();
    starter = "O";
    restart();
  });

  render();
})();
