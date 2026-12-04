(function () {
  "use strict";

  const GRID = 20; // 20 x 20 xana
  const START_SPEED = 140; // ms, hər addım arası
  const MIN_SPEED = 65;
  const BEST_KEY = "miniOyunlar.snake.best";

  const canvas = document.getElementById("snake-canvas");
  const ctx = canvas.getContext("2d");
  const scoreEl = document.getElementById("score");
  const bestEl = document.getElementById("best");
  const overlay = document.getElementById("overlay");
  const overlayTitle = document.getElementById("overlay-title");
  const overlayText = document.getElementById("overlay-text");
  const startBtn = document.getElementById("start");
  const pauseBtn = document.getElementById("pause");

  const DIRS = {
    up: { x: 0, y: -1 },
    down: { x: 0, y: 1 },
    left: { x: -1, y: 0 },
    right: { x: 1, y: 0 }
  };

  let snake, dir, dirQueue, food, score, speed, timer, running, paused, over;
  let best = Number(localStorage.getItem(BEST_KEY)) || 0;
  bestEl.textContent = best;

  // Kətanı ekranın piksel sıxlığına uyğunlaşdır (iti görüntü üçün)
  let cell = 20;
  function resizeCanvas() {
    const rect = canvas.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    const size = Math.round(rect.width * dpr) || 400;
    canvas.width = size;
    canvas.height = size;
    cell = size / GRID;
    draw();
  }

  function init() {
    const mid = Math.floor(GRID / 2);
    snake = [
      { x: mid, y: mid },
      { x: mid - 1, y: mid },
      { x: mid - 2, y: mid }
    ];
    dir = DIRS.right;
    dirQueue = [];
    score = 0;
    speed = START_SPEED;
    running = false;
    paused = false;
    over = false;
    scoreEl.textContent = 0;
    placeFood();
    pauseBtn.textContent = "⏸";
    draw();
  }

  function placeFood() {
    const free = [];
    for (let y = 0; y < GRID; y++) {
      for (let x = 0; x < GRID; x++) {
        if (!snake.some((s) => s.x === x && s.y === y)) free.push({ x, y });
      }
    }
    food = free.length ? free[Math.floor(Math.random() * free.length)] : null;
  }

  function setDirection(name) {
    const next = DIRS[name];
    if (!next) return;
    if (!running && !over) start();
    if (paused) return;
    // Son planlaşdırılmış istiqamətə görə əks tərəfə dönməyə icazə vermə
    const last = dirQueue.length ? dirQueue[dirQueue.length - 1] : dir;
    if (next.x === -last.x && next.y === -last.y) return;
    if (next === last) return;
    if (dirQueue.length < 3) dirQueue.push(next);
  }

  function step() {
    if (dirQueue.length) dir = dirQueue.shift();
    const head = { x: snake[0].x + dir.x, y: snake[0].y + dir.y };

    const hitWall = head.x < 0 || head.y < 0 || head.x >= GRID || head.y >= GRID;
    const eating = food && head.x === food.x && head.y === food.y;
    // Quyruq bu addımda hərəkət edəcəksə, onunla toqquşma sayılmır
    const body = eating ? snake : snake.slice(0, -1);
    const hitSelf = body.some((s) => s.x === head.x && s.y === head.y);

    if (hitWall || hitSelf) {
      gameOver();
      return;
    }

    snake.unshift(head);
    if (eating) {
      score += 10;
      scoreEl.textContent = score;
      bump(scoreEl);
      if (score > best) {
        best = score;
        bestEl.textContent = best;
        localStorage.setItem(BEST_KEY, best);
      }
      placeFood();
      if (!food) {
        win();
        return;
      }
      speed = Math.max(MIN_SPEED, speed - 3);
      restartTimer();
    } else {
      snake.pop();
    }
    draw();
  }

  function bump(el) {
    el.animate(
      [{ transform: "scale(1.4)" }, { transform: "scale(1)" }],
      { duration: 250, easing: "ease-out" }
    );
  }

  function restartTimer() {
    clearInterval(timer);
    timer = setInterval(step, speed);
  }

  function start() {
    if (over) init();
    running = true;
    paused = false;
    overlay.classList.add("hidden");
    pauseBtn.textContent = "⏸";
    restartTimer();
  }

  function togglePause() {
    if (!running || over) {
      start();
      return;
    }
    paused = !paused;
    if (paused) {
      clearInterval(timer);
      showOverlay("Fasilə", "Davam etmək üçün düyməyə bas.", "▶ Davam et");
      pauseBtn.textContent = "▶";
    } else {
      overlay.classList.add("hidden");
      pauseBtn.textContent = "⏸";
      restartTimer();
    }
  }

  function gameOver() {
    clearInterval(timer);
    running = false;
    over = true;
    draw();
    const record = score > 0 && score === best ? " 🏆 Yeni rekord!" : "";
    showOverlay("Oyun bitdi!", "Xalın: " + score + record, "🔄 Yenidən oyna");
  }

  function win() {
    clearInterval(timer);
    running = false;
    over = true;
    draw();
    showOverlay("🎉 Qalib gəldin!", "Bütün sahəni doldurdun! Xal: " + score, "🔄 Yenidən oyna");
  }

  function showOverlay(title, text, btnText) {
    overlayTitle.textContent = title;
    overlayText.textContent = text;
    startBtn.textContent = btnText;
    overlay.classList.remove("hidden");
  }

  function restart() {
    clearInterval(timer);
    init();
    start();
  }

  // ===== Çəkmə =====
  function roundRect(x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function draw() {
    if (!snake) return;
    const size = canvas.width;
    ctx.clearRect(0, 0, size, size);

    // Şahmat taxtası fonu
    for (let y = 0; y < GRID; y++) {
      for (let x = 0; x < GRID; x++) {
        ctx.fillStyle = (x + y) % 2 ? "#10172e" : "#0d1326";
        ctx.fillRect(x * cell, y * cell, cell, cell);
      }
    }

    // Yemək (alma)
    if (food) {
      const fx = food.x * cell + cell / 2;
      const fy = food.y * cell + cell / 2;
      ctx.shadowColor = "#ff4d8d";
      ctx.shadowBlur = cell * 0.8;
      ctx.fillStyle = "#ff4d8d";
      ctx.beginPath();
      ctx.arc(fx, fy, cell * 0.38, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;
      ctx.fillStyle = "#34d399";
      ctx.fillRect(fx - cell * 0.04, fy - cell * 0.5, cell * 0.1, cell * 0.2);
    }

    // İlan
    const len = snake.length;
    snake.forEach((s, i) => {
      const t = len > 1 ? i / (len - 1) : 0;
      // Yaşıldan firuzəyiyə keçid
      const r = Math.round(52 + (34 - 52) * t);
      const g = Math.round(211 + (211 - 211) * t);
      const b = Math.round(153 + (238 - 153) * t);
      ctx.fillStyle = "rgb(" + r + "," + g + "," + b + ")";
      const pad = i === 0 ? cell * 0.06 : cell * 0.1;
      roundRect(s.x * cell + pad, s.y * cell + pad, cell - pad * 2, cell - pad * 2, cell * 0.3);
      ctx.fill();
    });

    // Gözlər
    const h = snake[0];
    const cx = h.x * cell + cell / 2;
    const cy = h.y * cell + cell / 2;
    const ox = dir.y !== 0 ? cell * 0.2 : 0;
    const oy = dir.x !== 0 ? cell * 0.2 : 0;
    const fwdX = dir.x * cell * 0.15;
    const fwdY = dir.y * cell * 0.15;
    ctx.fillStyle = "#0b0f1e";
    [[-1], [1]].forEach(([sgn]) => {
      ctx.beginPath();
      ctx.arc(cx + fwdX + ox * sgn, cy + fwdY + oy * sgn, cell * 0.09, 0, Math.PI * 2);
      ctx.fill();
    });
  }

  // ===== İdarəetmə =====
  document.addEventListener("keydown", (e) => {
    const map = {
      ArrowUp: "up", ArrowDown: "down", ArrowLeft: "left", ArrowRight: "right",
      w: "up", s: "down", a: "left", d: "right",
      W: "up", S: "down", A: "left", D: "right"
    };
    if (map[e.key]) {
      e.preventDefault();
      setDirection(map[e.key]);
    } else if (e.key === " " || e.code === "Space") {
      e.preventDefault();
      togglePause();
    }
  });

  // D-pad düymələri (pointerdown — daha sürətli reaksiya)
  document.querySelectorAll(".dpad [data-dir]").forEach((btn) => {
    btn.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      setDirection(btn.dataset.dir);
    });
  });
  pauseBtn.addEventListener("click", togglePause);

  // Sürüşdürmə (swipe) və toxunma
  let touchStart = null;
  canvas.addEventListener("touchstart", (e) => {
    const t = e.changedTouches[0];
    touchStart = { x: t.clientX, y: t.clientY };
    e.preventDefault();
  }, { passive: false });

  canvas.addEventListener("touchmove", (e) => {
    e.preventDefault();
    if (!touchStart) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - touchStart.x;
    const dy = t.clientY - touchStart.y;
    if (Math.max(Math.abs(dx), Math.abs(dy)) > 24) {
      handleSwipe(dx, dy);
      touchStart = { x: t.clientX, y: t.clientY };
    }
  }, { passive: false });

  canvas.addEventListener("touchend", (e) => {
    e.preventDefault();
    if (!touchStart) return;
    const t = e.changedTouches[0];
    const dx = t.clientX - touchStart.x;
    const dy = t.clientY - touchStart.y;
    if (Math.max(Math.abs(dx), Math.abs(dy)) > 24) {
      handleSwipe(dx, dy);
    } else {
      tapTurn(t.clientX, t.clientY);
    }
    touchStart = null;
  }, { passive: false });

  function handleSwipe(dx, dy) {
    if (Math.abs(dx) > Math.abs(dy)) {
      setDirection(dx > 0 ? "right" : "left");
    } else {
      setDirection(dy > 0 ? "down" : "up");
    }
  }

  // Toxunma: ilanın başına nisbətən toxunulan tərəfə dönür
  function tapTurn(clientX, clientY) {
    if (!running) {
      start();
      return;
    }
    const rect = canvas.getBoundingClientRect();
    const px = ((clientX - rect.left) / rect.width) * GRID;
    const py = ((clientY - rect.top) / rect.height) * GRID;
    const h = snake[0];
    const dx = px - (h.x + 0.5);
    const dy = py - (h.y + 0.5);
    if (dir.x !== 0) {
      setDirection(dy > 0 ? "down" : "up");
    } else {
      setDirection(dx > 0 ? "right" : "left");
    }
  }

  startBtn.addEventListener("click", () => {
    if (paused) togglePause();
    else start();
  });
  document.getElementById("restart").addEventListener("click", restart);

  // Səhifə gizlədiləndə avtomatik fasilə
  document.addEventListener("visibilitychange", () => {
    if (document.hidden && running && !paused) togglePause();
  });

  window.addEventListener("resize", resizeCanvas);
  init();
  resizeCanvas();
})();
