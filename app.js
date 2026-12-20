
const balanceDisplay = document.getElementById("balance");
const multiplierDisplay = document.getElementById("multiplier");
const messageDisplay = document.getElementById("game-message");
const rocket = document.getElementById("rocket");
const betInput = document.getElementById("bet");
const playButton = document.getElementById("play");
const cashoutButton = document.getElementById("cashout");
const historyDisplay = document.getElementById("history");

let balance = 1000;
let multiplier = 1;
let bet = 0;
let running = false;
let cashedOut = false;
let timer = null;
let round = 0;

function updateBalance() {
  balanceDisplay.textContent = balance.toFixed(2);
}

function finishRound(won) {
  clearInterval(timer);
  running = false;
  playButton.disabled = false;
  cashoutButton.disabled = true;

  if (won) {
    const winnings = bet * multiplier;
    balance += winnings;
    messageDisplay.textContent =
      "DEMO WIN: +" + winnings.toFixed(2);
  } else {
    messageDisplay.textContent = "CRASHED! DEMO BET LOST.";
  }

  updateBalance();

  round++;
  historyDisplay.textContent =
    "Round " + round + ": " +
    (won ? multiplier.toFixed(2) + "x — WIN" : "CRASH — LOSS") +
    " | " + historyDisplay.textContent;

  rocket.textContent = "🚀";
}

function startGame() {
  if (running) return;

  bet = Number(betInput.value);

  if (!Number.isFinite(bet) || bet <= 0 || bet > balance) {
    messageDisplay.textContent = "ENTER A VALID DEMO BET.";
    return;
  }

  balance -= bet;
  updateBalance();

  multiplier = 1;
  running = true;
  cashedOut = false;

  playButton.disabled = true;
  cashoutButton.disabled = false;

  messageDisplay.textContent = "ROCKET LAUNCHED!";
  rocket.textContent = "🚀";

  const crashPoint = 1.2 + Math.random() * 4;

  timer = setInterval(() => {
    multiplier += 0.05;
    multiplierDisplay.textContent = multiplier.toFixed(2) + "x";l
const distance = multiplier - 1;
const x = Math.min(distance * 45, 220);
const y = -Math.min(distance * 30, 135);

rocket.style.transform =console.log("Rocket position:", x, y);
console.log("Rocket element:", rocket);
  `translate(${x}px, ${y}px) rotate(35deg)`;
rocket.style.transform =
  `translate(${x}px, ${y}px) rotate(35deg)`;
  `translate(${x}px, ${y}px) rotate(35deg)`;


    if (multiplier >= crashPoint) {
      finishRound(false);
    }
  }, 200);
}

function cashOut() {
  if (!running || cashedOut) return;

  cashedOut = true;
  finishRound(true);
}

playButton.addEventListener("click", startGame);
cashoutButton.addEventListener("click", cashOut);

updateBalance();
