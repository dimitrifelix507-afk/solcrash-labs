
const balanceDisplay = document.getElementById("balance");
const multiplierDisplay = document.getElementById("multiplier");
const messageDisplay = document.getElementById("game-message");
const rocket = document.getElementById("rocket");
const betInput = document.getElementById("bet");
const playButton = document.getElementById("play");
const cashoutButton = document.getElementById("cashout");
const historyDisplay = document.getElementById("history");
const crashExplosion = document.getElementById("crashExplosion");

let balance = 1000;
let multiplier = 1;
let bet = 0;
let crashPoint = 0;
let running = false;
let timer = null;
let round = 0;

function updateBalance() {
  balanceDisplay.textContent = balance.toFixed(2);
}

function resetRocket() {
  rocket.style.transform = "translate(0px, 0px)";
  rocket.classList.remove("flying");
}

function showExplosion() {
  const gameLine = rocket.parentElement;
  const rocketRect = rocket.getBoundingClientRect();
  const lineRect = gameLine.getBoundingClientRect();

  const explosionX =
    rocketRect.left - lineRect.left + rocketRect.width / 2;

  const explosionY =
    rocketRect.top - lineRect.top + rocketRect.height / 2;

  crashExplosion.style.left = explosionX + "px";
  crashExplosion.style.top = explosionY + "px";

  crashExplosion.classList.remove("explode");

  void crashExplosion.offsetWidth;

  crashExplosion.classList.add("explode");

  gameLine.classList.remove("crashing");

  void gameLine.offsetWidth;

  gameLine.classList.add("crashing");

  setTimeout(() => {
    gameLine.classList.remove("crashing");
  }, 500);

  setTimeout(() => {
    resetRocket();
  }, 750);
}

function finishRound(won) {
  if (!running) return;

  clearInterval(timer);
  running = false;

  rocket.classList.remove("flying");

  playButton.disabled = false;
  cashoutButton.disabled = true;

  if (won) {
    const payout = bet * multiplier;

    balance += payout;

    messageDisplay.textContent =
      "DEMO WIN: +" + payout.toFixed(2) + " COINS";

    resetRocket();

  } else {
    messageDisplay.textContent =
      "💥 CRASHED AT " + multiplier.toFixed(2) + "x";

    showExplosion();
  }

  updateBalance();

  round++;

  const result = won
    ? multiplier.toFixed(2) + "x — WIN"
    : multiplier.toFixed(2) + "x — CRASH";

  const previous =
    historyDisplay.textContent === "No rounds played yet."
      ? ""
      : historyDisplay.textContent + "\n";

  historyDisplay.textContent =
    "Round " + round + ": " + result + "\n" + previous;

}

function startGame() {
  if (running) return;

  bet = Number(betInput.value);

  if (
    !Number.isFinite(bet) ||
    bet <= 0 ||
    bet > balance
  ) {
    messageDisplay.textContent = "ENTER A VALID DEMO BET.";
    return;
  }

  balance -= bet;

  updateBalance();

  multiplier = 1;

  crashPoint = 1.2 + Math.random() * 4;

  multiplierDisplay.textContent = "1.00x";

  messageDisplay.textContent = "🚀 ROCKET LAUNCHED!";

  resetRocket();

  crashExplosion.classList.remove("explode");

  rocket.style.willChange = "transform";

  running = true;

  rocket.classList.add("flying");

  playButton.disabled = true;
  cashoutButton.disabled = false;

  timer = setInterval(() => {

    if (!running) return;

    multiplier =
      Math.round((multiplier + 0.05) * 100) / 100;

    multiplierDisplay.textContent =
      multiplier.toFixed(2) + "x";

    const distance = multiplier - 1;

    const maxX = Math.max(
      0,
      rocket.parentElement.clientWidth -
      rocket.offsetWidth - 30
    );

    const x = Math.min(distance * 55, maxX);

    const y = -Math.min(distance * 30, 135);

    rocket.style.transform =
      `translate(${x}px, ${y}px) rotate(35deg)`;

    if (multiplier >= crashPoint) {
      finishRound(false);
    }

  }, 200);
}

function cashOut() {
  if (!running) return;

  finishRound(true);
}

playButton.addEventListener("click", startGame);

cashoutButton.addEventListener("click", cashOut);

updateBalance();
