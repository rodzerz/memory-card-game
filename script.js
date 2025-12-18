const board = document.getElementById("game-board");
const timerEl = document.getElementById("timer");
const movesEl = document.getElementById("moves");

let firstCard, secondCard;
let lock = false;
let matches = 0;
let moves = 0;
let startTime, timer;

const levels = {
    easy: { rows: 2, cols: 2 },
    medium: { rows: 3, cols: 4 },
    hard: { rows: 4, cols: 5 }
};

const icons = ["🍎","🍌","🍇","🍓","🍍","🥝","🍒","🍑","🥥","🍉"];

function startGame() {
    clearInterval(timer);
    board.innerHTML = "";
    firstCard = secondCard = null;
    lock = false;
    matches = 0;
    moves = 0;
    movesEl.textContent = "🖱 0";
    timerEl.textContent = "⏱ 0s";

    const level = document.getElementById("level").value;
    const { rows, cols } = levels[level];
    const total = rows * cols;

    board.style.gridTemplateColumns = `repeat(${cols}, 1fr)`;

    let symbols = icons.slice(0, total / 2);
    symbols = [...symbols, ...symbols].sort(() => Math.random() - 0.5);

    symbols.forEach(symbol => {
        const card = createCard(symbol);
        board.appendChild(card);
    });

    startTimer();
    loadHighScores();
}

function createCard(symbol) {
    const card = document.createElement("div");
    card.className = "card";
    card.dataset.symbol = symbol;

    card.innerHTML = `
        <div class="card-face card-front">${symbol}</div>
        <div class="card-face card-back">❓</div>
    `;

    card.addEventListener("click", () => flipCard(card));
    return card;
}

function flipCard(card) {
    if (lock || card === firstCard || card.classList.contains("matched")) return;

    card.classList.add("flip");

    if (!firstCard) {
        firstCard = card;
        return;
    }

    secondCard = card;
    moves++;
    movesEl.textContent = `🖱 ${moves}`;
    checkMatch();
}

function checkMatch() {
    lock = true;
    const match = firstCard.dataset.symbol === secondCard.dataset.symbol;

    if (match) {
        firstCard.classList.add("matched");
        secondCard.classList.add("matched");
        matches += 2;
        reset();
        if (matches === board.children.length) win();
    } else {
        setTimeout(() => {
            firstCard.classList.remove("flip");
            secondCard.classList.remove("flip");
            reset();
        }, 900);
    }
}

function reset() {
    [firstCard, secondCard] = [null, null];
    lock = false;
}

function startTimer() {
    startTime = Date.now();
    timer = setInterval(() => {
        const sec = Math.floor((Date.now() - startTime) / 1000);
        timerEl.textContent = `⏱ ${sec}s`;
    }, 1000);
}

function win() {
    clearInterval(timer);
    const time = Math.floor((Date.now() - startTime) / 1000);
    const level = document.getElementById("level").value;

    const best = localStorage.getItem(level);
    if (!best || time < best) {
        localStorage.setItem(level, time);
    }
    loadHighScores();
    alert(`🎉 Uzvara!\nLaiks: ${time}s\nMoves: ${moves}`);
}

/* HIGHSCORES */
function loadHighScores() {
    ["easy","medium","hard"].forEach(lvl => {
        const el = document.getElementById(`best-${lvl}`);
        const score = localStorage.getItem(lvl);
        el.textContent = score ? `${score}s` : "—";
    });
}

/* THEME */
function toggleTheme() {
    document.body.classList.toggle("light");
    localStorage.setItem(
        "theme",
        document.body.classList.contains("light") ? "light" : "dark"
    );
}

(function () {
    if (localStorage.getItem("theme") === "light") {
        document.body.classList.add("light");
    }
})();
