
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

let audioContext = null;

// SOUND ENGINE
function unlockAudio() {
  if (!audioContext) {
    const AudioContextClass =
      window.AudioContext || window.webkitAudioContext;

    if (!AudioContextClass) return;

    audioContext = new AudioContextClass();
  }

  if (audioContext.state === "suspended") {
    audioContext.resume();
  }
}

function playTone(frequency, endFrequency, duration, volume, type) {
  if (!audioContext) return;

  const oscillator = audioContext.createOscillator();
  const gain = audioContext.createGain();

  const now = audioContext.currentTime;

  oscillator.type = type || "sine";
  oscillator.frequency.setValueAtTime(frequency, now);
  oscillator.frequency.exponentialRampToValueAtTime(
    Math.max(1, endFrequency),
    now + duration
  );

  gain.gain.setValueAtTime(volume, now);
  gain.gain.exponentialRampToValueAtTime(
    0.001,
    now + duration
  );

  oscillator.connect(gain);
  gain.connect(audioContext.destination);

  oscillator.start(now);
  oscillator.stop(now + duration);
}

function playLaunchSound() {
  unlockAudio();

  playTone(180, 700, 0.65, 0.16, "sawtooth");
}

function playCashoutSound() {
  unlockAudio();

  playTone(520, 780, 0.18, 0.13, "sine");

  setTimeout(() => {
    playTone(780, 1100, 0.3, 0.12, "sine");
  }, 130);
}

function playCrashSound() {
  unlockAudio();

  if (!audioContext) return;

  const now = audioContext.currentTime;

  // Deep crash impact
  playTone(150, 35, 0.65, 0.3, "sawtooth");

  // Explosion noise
  const bufferSize = audioContext.sampleRate * 0.65;
  const buffer = audioContext.createBuffer(
    1,
    bufferSize,
    audioContext.sampleRate
  );

  const data = buffer.getChannelData(0);

  for (let i = 0; i < bufferSize; i++) {
    data[i] = Math.random() * 2 - 1;
  }

  const noise = audioContext.createBufferSource();
  const filter = audioContext.createBiquadFilter();
  const gain = audioContext.createGain();

  noise.buffer = buffer;

  filter.type = "lowpass";
  filter.frequency.setValueAtTime(1400, now);
  filter.frequency.exponentialRampToValueAtTime(100, now + 0.65);

  gain.gain.setValueAtTime(0.32, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.65);

  noise.connect(filter);
  filter.connect(gain);
  gain.connect(audioContext.destination);

  noise.start(now);
  noise.stop(now + 0.65);
}

// GAME FUNCTIONS
function updateBalance() {
  balanceDisplay.textContent = balance.toFixed(2);
}

function resetRocket() {
  rocket.style.transform = "translate(0px, 0px)";
  rocket.classList.remove("flying");
}

function finishRound(won) {
  if (!running) return;

  clearInterval(timer);
  running = false;

  playButton.disabled = false;
  cashoutButton.disabled = true;

  if (won) {
    const payout = bet * multiplier;

    balance += payout;

    messageDisplay.textContent =
      "DEMO WIN: +" + payout.toFixed(2) + " COINS";

    playCashoutSound();

    resetRocket();

  } else {
    messageDisplay.textContent =
      "💥 CRASHED AT " + multiplier.toFixed(2) + "x";

    playCrashSound();

    rocket.classList.remove("flying");

    crashExplosion.classList.remove("explode");
    void crashExplosion.offsetWidth;
    crashExplosion.classList.add("explode");

    const gameLine = rocket.parentElement;

    gameLine.classList.remove("crashing");
    void gameLine.offsetWidth;
    gameLine.classList.add("crashing");

    setTimeout(() => {
      gameLine.classList.remove("crashing");
    }, 550);

    setTimeout(() => {
      resetRocket();
    }, 1200);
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

  unlockAudio();

  bet = Number(betInput.value);

  if (!Number.isFinite(bet) || bet <= 0 || bet > balance) {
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

  playLaunchSound();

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
