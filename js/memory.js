(function () {
  "use strict";

  const EMOJIS = ["🍎", "🚀", "🐱", "🌈", "⚽", "🎸", "🍕", "💎", "🦄", "🌵", "🐙", "🎈"];
  const PAIRS = 8; // 4 x 4 lövhə
  const BEST_KEY = "miniOyunlar.memory.best";

  const boardEl = document.getElementById("board");
  const scoreEl = document.getElementById("score");
  const movesEl = document.getElementById("moves");
  const timeEl = document.getElementById("time");
  const bestEl = document.getElementById("best");
  const statusEl = document.getElementById("status");

  let first = null;
  let second = null;
  let lock = false;
  let moves = 0;
  let score = 0;
  let matched = 0;
  let streak = 0;
  let seconds = 0;
  let timer = null;
  let started = false;
  let roundId = 0;
  let best = Number(localStorage.getItem(BEST_KEY)) || 0;

  function showBest() {
    bestEl.textContent = best > 0 ? best : "—";
  }

  function shuffle(arr) {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  function formatTime(s) {
    const m = Math.floor(s / 60);
    const sec = s % 60;
    return m + ":" + String(sec).padStart(2, "0");
  }

  function startTimer() {
    started = true;
    timer = setInterval(() => {
      seconds++;
      timeEl.textContent = formatTime(seconds);
    }, 1000);
  }

  function updateStats() {
    scoreEl.textContent = score;
    movesEl.textContent = moves;
  }

  function build() {
    roundId++;
    clearInterval(timer);
    first = second = null;
    lock = false;
    moves = score = matched = streak = seconds = 0;
    started = false;
    timeEl.textContent = "0:00";
    statusEl.textContent = "Kartları çevir və cütləri tap!";
    updateStats();
    showBest();

    const chosen = shuffle(EMOJIS.slice()).slice(0, PAIRS);
    const deck = shuffle(chosen.concat(chosen));

    boardEl.innerHTML = "";
    deck.forEach((emoji, i) => {
      const card = document.createElement("button");
      card.type = "button";
      card.className = "mem-card";
      card.dataset.emoji = emoji;
      card.setAttribute("aria-label", "Kart " + (i + 1));
      card.innerHTML =
        '<div class="mem-inner">' +
        '<div class="mem-face mem-front">?</div>' +
        '<div class="mem-face mem-back">' + emoji + "</div>" +
        "</div>";
      card.addEventListener("click", () => flip(card));
      boardEl.appendChild(card);
    });
  }

  function flip(card) {
    if (lock || card === first || card.classList.contains("matched")) return;
    if (!started) startTimer();

    card.classList.add("flipped");

    if (!first) {
      first = card;
      return;
    }

    second = card;
    moves++;
    lock = true;

    if (first.dataset.emoji === second.dataset.emoji) {
      streak++;
      score += 10 + (streak - 1) * 5; // ardıcıl tapmaya bonus
      matched++;
      first.classList.add("matched");
      second.classList.add("matched");
      statusEl.textContent = streak > 1 ? "🔥 Əla! " + streak + " ardıcıl cüt!" : "✅ Cüt tapıldı!";
      first = second = null;
      lock = false;
      updateStats();
      if (matched === PAIRS) finish();
    } else {
      streak = 0;
      score = Math.max(0, score - 2);
      statusEl.textContent = "❌ Uyğun gəlmədi, yenidən cəhd et.";
      updateStats();
      const a = first;
      const b = second;
      const round = roundId;
      setTimeout(() => {
        if (round !== roundId) return; // oyun yenidən başladılıb
        a.classList.remove("flipped");
        b.classList.remove("flipped");
        first = second = null;
        lock = false;
      }, 850);
    }
  }

  function finish() {
    clearInterval(timer);
    // Tez bitirmə bonusu
    const timeBonus = Math.max(0, 60 - seconds);
    score += timeBonus;
    updateStats();
    let msg = "🎉 Təbriklər! " + moves + " gedişdə, " + formatTime(seconds) + " vaxtda bitirdin.";
    if (timeBonus > 0) msg += " (+" + timeBonus + " vaxt bonusu)";
    if (score > best) {
      best = score;
      localStorage.setItem(BEST_KEY, best);
      showBest();
      msg += " 🏆 Yeni rekord!";
    }
    statusEl.textContent = msg;
  }

  document.getElementById("restart").addEventListener("click", build);
  build();
})();
