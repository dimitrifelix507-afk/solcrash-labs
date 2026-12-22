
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

// AUDIO ENGINE
async function unlockAudio() {
  try {
    if (!audioContext) {
      const AudioClass =
        window.AudioContext || window.webkitAudioContext;

      if (!AudioClass) {
        messageDisplay.textContent = "AUDIO NOT SUPPORTED";
        return false;
      }

      audioContext = new AudioClass();
    }

    if (audioContext.state !== "running") {
      await audioContext.resume();
    }

    return audioContext.state === "running";
  } catch (error) {
    console.error("Audio error:", error);
    return false;
  }
}

function tone(startFrequency, endFrequency, duration, volume, type) {
  if (!audioContext || audioContext.state !== "running") return;

  const oscillator = audioContext.createOscillator();
  const gain = audioContext.createGain();

  const now = audioContext.currentTime;

  oscillator.type = type;
  oscillator.frequency.setValueAtTime(startFrequency, now);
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

function launchSound() {
  tone(100, 650, 0.7, 0.35, "sawtooth");

  setTimeout(() => {
    tone(400, 850, 0.3, 0.2, "sine");
  }, 150);
}

function cashoutSound() {
  tone(500, 750, 0.2, 0.35, "sine");

  setTimeout(() => {
    tone(750, 1100, 0.35, 0.3, "sine");
  }, 150);
}

function crashSound() {
  tone(180, 35, 0.8, 0.5, "sawtooth");

  setTimeout(() => {
    tone(100, 25, 0.6, 0.4, "square");
  }, 80);

  // Explosion noise
  if (!audioContext || audioContext.state !== "running") return;

  const length = Math.floor(audioContext.sampleRate * 0.8);
  const buffer = audioContext.createBuffer(
    1,
    length,
    audioContext.sampleRate
  );

  const data = buffer.getChannelData(0);

  for (let i = 0; i < length; i++) {
    data[i] = Math.random() * 2 - 1;
  }

  const noise = audioContext.createBufferSource();
  const filter = audioContext.createBiquadFilter();
  const gain = audioContext.createGain();

  noise.buffer = buffer;
  filter.type = "lowpass";
  filter.frequency.value = 1200;

  gain.gain.setValueAtTime(0.5, audioContext.currentTime);
  gain.gain.exponentialRampToValueAtTime(
    0.001,
    audioContext.currentTime + 0.8
  );

  noise.connect(filter);
  filter.connect(gain);
  gain.connect(audioContext.destination);

  noise.start();
  noise.stop(audioContext.currentTime + 0.8);
}

// GAME ENGINE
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

    cashoutSound();
    resetRocket();

  } else {
    messageDisplay.textContent =
      "💥 CRASHED AT " + multiplier.toFixed(2) + "x";

    crashSound();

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

async function startGame() {
  if (running) return;

  await unlockAudio();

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

  launchSound();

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

async function cashOut() {
  if (!running) return;

  await unlockAudio();
  finishRound(true);
}
// TEMPORARY AUDIO TEST
document.body.addEventListener("click", function testSound() {
  const AudioClass = window.AudioContext || window.webkitAudioContext;
  const testAudio = new AudioClass();

  testAudio.resume().then(() => {
    const oscillator = testAudio.createOscillator();
    const volume = testAudio.createGain();

    oscillator.type = "sine";
    oscillator.frequency.value = 880;

    volume.gain.value = 0.5;

    oscillator.connect(volume);
    volume.connect(testAudio.destination);

    oscillator.start();
    oscillator.stop(testAudio.currentTime + 0.5);
  });
}, { once: true });
playButton.addEventListener("click", startGame);
cashoutButton.addEventListener("click", cashOut);

updateBalance();
