(() => {
  "use strict";

  const canvas = document.querySelector("#game");
  const ctx = canvas.getContext("2d");
  const hud = {
    score: document.querySelector("#hud-score"),
    timer: document.querySelector("#hud-timer"),
    lives: document.querySelector("#hud-lives"),
    coins: document.querySelector("#hud-coins"),
    round: document.querySelector("#hud-round"),
    question: document.querySelector("#hud-question"),
    progress: document.querySelector("#hud-progress"),
    progressFill: document.querySelector("#hud-progress-fill"),
    progressLabel: document.querySelector("#hud-progress-label"),
    levelBadge: document.querySelector("#hud-level-badge"),
    endLevelBadge: document.querySelector("#end-level-badge"),
    levelSelect: document.querySelector("#level-select"),
    gameScreen: document.querySelector("#game-screen"),
    endScreen: document.querySelector("#end-screen"),
    endTitle: document.querySelector("#end-title"),
    endMessage: document.querySelector("#end-message"),
    endScore: document.querySelector("#end-score"),
    endCorrect: document.querySelector("#end-correct"),
    endCoins: document.querySelector("#end-coins"),
    endTime: document.querySelector("#end-time"),
    playAgain: document.querySelector("#play-again"),
    nextLevel: document.querySelector("#next-level"),
    chooseLevel: document.querySelector("#choose-level"),
    levelMenu: document.querySelector("#level-menu"),
    pause: document.querySelector("#pause-game"),
    resume: document.querySelector("#resume-game"),
    restart: document.querySelector("#restart-game"),
    sound: document.querySelector("#toggle-sound")
  };
  const WIDTH = canvas.width;
  const HEIGHT = canvas.height;
  const ROUND_SECONDS = 18;
  const LEVEL_TIME_SECONDS = 120;
  const POWERUP_DURATION_MS = 8000;
  const FINISH_X = 950;
  const GROUND_Y = 515;
  const PLATFORM_WARNING_MS = 1200;
  const PLATFORM_REAPPEAR_MS = 1800;
  const MOVE_SPEED = 290;
  const JUMP_SPEED = 560;
  const GRAVITY = 1500;
  const PLAYER_WIDTH = 40;
  const PLAYER_HEIGHT = 70;
  const PLAYER_START_X = 112;
  const MAX_PARTICLES = 90;
  const PLATFORMS = [
    { x: 26, y: 374, width: 172, top: "#62e2b0", body: "#7651c8", shine: "#a5f4ce", fragile: true, disappearAt: null, reappearAt: null, axis: "x", pattern: "sine", min: 26, max: 66, speed: 0.00065, phase: -Math.PI / 2, locked: true, unlocked: false, lockSymbol: "+", unlockAt: 0 },
    { x: 74, y: 306, width: 132, top: "#ffd166", body: "#6c4ab6", shine: "#ffe9a8", fragile: true, disappearAt: null, reappearAt: null },
    { x: 28, y: 238, width: 108, top: "#64d8ff", body: "#5948a8", shine: "#b4ecff", fragile: true, disappearAt: null, reappearAt: null },
    { x: 786, y: 368, width: 144, top: "#ff7eb6", body: "#6f48b8", shine: "#ffc2de", fragile: true, disappearAt: null, reappearAt: null },
    { x: 816, y: 298, width: 118, top: "#62e2b0", body: "#6346aa", shine: "#a5f4ce", fragile: true, disappearAt: null, reappearAt: null, axis: "y", pattern: "sine", min: 272, max: 320, speed: 0.0008, phase: -Math.PI / 2, locked: true, unlocked: false, lockSymbol: "×", unlockAt: 0 },
    { x: 760, y: 228, width: 104, top: "#ffd166", body: "#5c43a3", shine: "#ffe9a8", fragile: true, disappearAt: null, reappearAt: null, locked: true, unlocked: false, lockSymbol: "÷", unlockAt: 0 }
  ];
  const LEVEL_CONFIGS = {
    1: {
      title: "Beginner",
      arithmetic: "basic",
      platformLayout: [
        { x: 26, y: 390 }, { x: 74, y: 326 }, { x: 28, y: 258 },
        { x: 786, y: 382 }, { x: 816, y: 312 }, { x: 760, y: 242 }
      ],
      platforms: { moving: false, disappearing: false },
      obstacles: { moving: false },
      timers: { levelSeconds: null, questionSeconds: null },
      lives: 3,
      rewards: { answer: 5, coin: 5, star: 20 }
    },
    2: {
      title: "Intermediate",
      arithmetic: "intermediate",
      platformLayout: [
        { x: 34, y: 382 }, { x: 74, y: 314 }, { x: 28, y: 246 },
        { x: 786, y: 376 }, { x: 816, y: 306 }, { x: 760, y: 236 }
      ],
      platforms: { moving: true, disappearing: true },
      obstacles: { moving: true },
      timers: { levelSeconds: 150, questionSeconds: 24 },
      lives: 3,
      rewards: { answer: 10, coin: 7, star: 20 }
    },
    3: {
      title: "Advanced",
      arithmetic: "advanced",
      platformLayout: [
        { x: 26, y: 374 }, { x: 74, y: 306 }, { x: 28, y: 238 },
        { x: 786, y: 368 }, { x: 816, y: 298 }, { x: 760, y: 228 }
      ],
      platforms: { moving: true, disappearing: true },
      obstacles: { moving: true },
      timers: { levelSeconds: LEVEL_TIME_SECONDS, questionSeconds: ROUND_SECONDS },
      lives: 3,
      rewards: { answer: 10, coin: 5, star: 20 }
    }
  };
  const GROUND_AREAS = [
    { x: 0, width: 238, trim: "#62e2b0" },
    { x: 263, width: 245, trim: "#64d8ff" },
    { x: 534, width: 244, trim: "#ffd166" },
    { x: 804, width: 196, trim: "#ff7eb6" }
  ];
  const OBSTACLES = [
    { axis: "y", pattern: "sine", x: 216, y: 252, width: 26, height: 22, min: 252, max: 344, speed: 0.0013, phase: 0 },
    { axis: "x", pattern: "patrol", x: 500, y: 363, width: 26, height: 22, min: 494, max: 520, speed: 0.0034, phase: 0.7 },
    { axis: "x", pattern: "sine", x: 680, y: 364, width: 30, height: 22, min: 680, max: 744, speed: 0.002, phase: 1.2 }
  ];
  const CHALLENGE_ZONES = [
    { x: 158, y: 445, width: 72, height: 70, platformIndex: 0, inside: false, completed: false },
    { x: 590, y: 445, width: 72, height: 70, platformIndex: 4, inside: false, completed: false },
    { x: 840, y: 445, width: 72, height: 70, platformIndex: 5, inside: false, completed: false }
  ];
  const COLLECTIBLES = [
    { type: "coin", x: 150, y: 348, size: 18, collected: false },
    { type: "coin", x: 302, y: 483, size: 18, collected: false },
    { type: "coin", x: 440, y: 483, size: 18, collected: false },
    { type: "coin", x: 850, y: 342, size: 18, collected: false },
    { type: "star", x: 83, y: 210, size: 22, collected: false },
    { type: "star", x: 866, y: 270, size: 22, collected: false },
    { type: "star", x: 802, y: 200, size: 22, collected: false }
  ];
  const POWER_UPS = [
    { type: "speed", x: 374, y: 480, size: 26, collected: false },
    { type: "extraJump", x: 694, y: 480, size: 26, collected: false },
    { type: "shield", x: 900, y: 340, size: 26, collected: false }
  ];
  const TOTAL_COINS = COLLECTIBLES.filter((collectible) => collectible.type === "coin").length;
  const ANSWERS = [
    { x: 275, y: 402, width: 157, height: 78 },
    { x: 445, y: 402, width: 157, height: 78 },
    { x: 615, y: 402, width: 157, height: 78 },
    { x: 785, y: 402, width: 157, height: 78 }
  ];

  let score = 0;
  let correctAnswers = 0;
  let lives = 3;
  let streak = 0;
  let questionNumber = 1;
  let question;
  let startedAt = performance.now();
  let levelStartedAt = performance.now();
  let feedback = null;
  let feedbackUntil = 0;
  let activeZone = null;
  let obstacleHitUntil = 0;
  let respawnMessage = "WATCH OUT! -1 LIFE";
  let speedBoostUntil = 0;
  let extraJumpUntil = 0;
  let shieldUntil = 0;
  let powerUpMessage = "";
  let powerUpMessageUntil = 0;
  let selectedIndex = -1;
  let gameOver = false;
  let levelWon = false;
  let failureReason = null;
  let gameEndedAt = 0;
  let completionTimeMs = 0;
  let difficultyProgress = 0;
  let challengeStartedAt = 0;
  let audioContext = null;
  let particles = [];
  let screenFlashUntil = 0;
  let screenFlashStartedAt = 0;
  let screenFlashStrength = 0;
  let screenFlashColor = "#ffffff";
  let soundEnabled = true;
  let paused = false;
  let inLevelSelection = true;
  let selectedLevel = 3;
  let highestUnlockedLevel = 1;
  let pauseStartedAt = 0;
  let pausedGameTime = 0;
  let gameTimeOffset = 0;
  let lastFrame = 0;
  const inputKeys = new Set();
  const player = {
    x: PLAYER_START_X,
    y: GROUND_Y - PLAYER_HEIGHT,
    width: PLAYER_WIDTH,
    height: PLAYER_HEIGHT,
    vx: 0,
    vy: 0,
    onGround: true,
    platform: null,
    extraJumpAvailable: false,
    landedAt: 0
  };

  function makeQuestion() {
    const arithmetic = LEVEL_CONFIGS[selectedLevel].arithmetic;
    if (arithmetic !== "advanced") {
      makeIntroQuestion(arithmetic);
      return;
    }

    const operation = randomInt(0, difficultyProgress >= 0.55 ? 6 : 5);
    const factorMax = 9 + Math.round(3 * difficultyProgress);
    const quotientMax = 9 + Math.round(3 * difficultyProgress);
    const divisorMax = 9 + Math.round(3 * difficultyProgress);
    const addendMax = 20 + Math.round(15 * difficultyProgress);
    let answer;
    let text;

    if (operation === 0) {
      const left = randomInt(12, 48);
      const factor = randomInt(2, factorMax);
      const multiplier = randomInt(2, factorMax);
      answer = left + factor * multiplier;
      text = `${left} + ${factor} × ${multiplier}`;
    } else if (operation === 1) {
      const divisor = randomInt(2, divisorMax);
      const quotient = randomInt(2, quotientMax + 3);
      const addend = randomInt(3, addendMax);
      answer = quotient + addend;
      text = `${divisor * quotient} ÷ ${divisor} + ${addend}`;
    } else if (operation === 2) {
      const factor = randomInt(2, factorMax);
      const divisor = randomInt(2, divisorMax);
      const quotient = randomInt(2, quotientMax);
      answer = factor * quotient;
      text = `${factor} × ${divisor * quotient} ÷ ${divisor}`;
    } else if (operation === 3) {
      const left = randomInt(20, 60 + Math.round(25 * difficultyProgress));
      const addend = randomInt(2, 9);
      const factor = randomInt(2, factorMax);
      const subtractor = randomInt(2, 15 + Math.round(5 * difficultyProgress));
      answer = left + addend * factor - subtractor;
      text = `${left} + ${addend} × ${factor} − ${subtractor}`;
    } else if (operation === 4) {
      const divisor = randomInt(2, divisorMax);
      const quotient = randomInt(2, 10 + Math.round(3 * difficultyProgress));
      const dividend = divisor * quotient;
      const left = dividend + randomInt(2, 20 + Math.round(10 * difficultyProgress));
      answer = left - quotient;
      text = `${left} − ${dividend} ÷ ${divisor}`;
    } else if (operation === 5) {
      const left = randomInt(10, 30);
      const factor = randomInt(2, 10 + Math.round(3 * difficultyProgress));
      const divisor = randomInt(2, divisorMax);
      const quotient = randomInt(2, quotientMax);
      answer = left + factor * quotient;
      text = `${left} + ${factor} × ${divisor * quotient} ÷ ${divisor}`;
    } else {
      const left = randomInt(25, 60 + Math.round(20 * difficultyProgress));
      const factor = randomInt(2, factorMax);
      const divisor = randomInt(2, divisorMax);
      const quotient = randomInt(2, quotientMax);
      const subtractor = randomInt(2, 15 + Math.round(5 * difficultyProgress));
      answer = left + factor * quotient - subtractor;
      text = `${left} + ${factor} × ${divisor * quotient} ÷ ${divisor} − ${subtractor}`;
    }

    const options = new Set([answer]);
    while (options.size < 4) {
      const offset = randomInt(-12, 12);
      const candidate = answer + (offset === 0 ? 13 : offset);
      if (candidate >= 0) options.add(candidate);
    }

    question = {
      text,
      answer,
      options: shuffle([...options])
    };
    startedAt = gameTime();
    feedback = null;
    selectedIndex = 0;
  }

  function makeIntroQuestion(arithmetic) {
    let answer;
    let text;

    if (arithmetic === "basic") {
      if (randomInt(0, 1) === 0) {
        const left = randomInt(2, 20);
        const right = randomInt(1, 20);
        answer = left + right;
        text = `${left} + ${right}`;
      } else {
        const left = randomInt(5, 20);
        const right = randomInt(1, left);
        answer = left - right;
        text = `${left} − ${right}`;
      }
    } else {
      const operation = randomInt(0, 3);
      if (operation === 0) {
        const left = randomInt(10, 40);
        const right = randomInt(2, 20);
        answer = left + right;
        text = `${left} + ${right}`;
      } else if (operation === 1) {
        const left = randomInt(20, 50);
        const right = randomInt(1, left);
        answer = left - right;
        text = `${left} − ${right}`;
      } else if (operation === 2) {
        const left = randomInt(2, 9);
        const right = randomInt(2, 9);
        answer = left * right;
        text = `${left} × ${right}`;
      } else {
        const divisor = randomInt(2, 9);
        const quotient = randomInt(2, 9);
        answer = quotient;
        text = `${divisor * quotient} ÷ ${divisor}`;
      }
    }

    const options = new Set([answer]);
    while (options.size < 4) {
      const offset = randomInt(-12, 12);
      const candidate = answer + (offset === 0 ? 13 : offset);
      if (candidate >= 0) options.add(candidate);
    }

    question = {
      text,
      answer,
      options: shuffle([...options])
    };
    startedAt = gameTime();
    feedback = null;
    selectedIndex = 0;
  }

  function randomInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  function unlockAudio() {
    if (audioContext) return;
    const AudioContextConstructor = window.AudioContext || window.webkitAudioContext;
    if (AudioContextConstructor) audioContext = new AudioContextConstructor();
  }

  function gameTime() {
    return performance.now() - gameTimeOffset;
  }

  function playTone(startFrequency, endFrequency, duration, waveform, delay) {
    const start = audioContext.currentTime + delay;
    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();
    oscillator.type = waveform;
    oscillator.frequency.setValueAtTime(startFrequency, start);
    oscillator.frequency.exponentialRampToValueAtTime(Math.max(1, endFrequency), start + duration);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(0.07, start + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    oscillator.connect(gain);
    gain.connect(audioContext.destination);
    oscillator.start(start);
    oscillator.stop(start + duration);
  }

  function playSound(effect) {
    if (!soundEnabled || !audioContext) return;
    if (audioContext.state === "suspended") {
      audioContext.resume().then(() => playSound(effect)).catch((error) => {
        console.error("Could not resume game audio", error);
      });
      return;
    }
    if (audioContext.state !== "running") return;

    if (effect === "jump") {
      playTone(280, 520, 0.14, "sine", 0);
    } else if (effect === "coin") {
      playTone(760, 1120, 0.11, "triangle", 0);
    } else if (effect === "star") {
      playTone(880, 1320, 0.18, "sine", 0);
    } else if (effect === "correct") {
      playTone(520, 780, 0.16, "triangle", 0);
      playTone(780, 1040, 0.2, "sine", 0.12);
    } else if (effect === "incorrect") {
      playTone(280, 150, 0.24, "sawtooth", 0);
    } else if (effect === "collision") {
      playTone(180, 75, 0.28, "sawtooth", 0);
    } else if (effect === "win") {
      playTone(520, 520, 0.18, "triangle", 0);
      playTone(660, 660, 0.18, "triangle", 0.16);
      playTone(880, 880, 0.3, "sine", 0.32);
    }
  }

  function triggerScreenFlash(now, color, strength, duration) {
    screenFlashStartedAt = now;
    screenFlashUntil = now + duration;
    screenFlashColor = color;
    screenFlashStrength = strength;
  }

  function spawnParticles(x, y, color, count) {
    const available = MAX_PARTICLES - particles.length;
    const particleCount = Math.min(count, available);
    for (let i = 0; i < particleCount; i += 1) {
      const angle = Math.random() * Math.PI * 2;
      const speed = randomInt(55, 180);
      const lifetime = randomInt(350, 750);
      particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 35,
        gravity: 300,
        size: randomInt(2, 5),
        color,
        lifetime,
        remaining: lifetime
      });
    }
  }

  function updateParticles(delta) {
    const seconds = delta / 1000;
    for (let i = particles.length - 1; i >= 0; i -= 1) {
      const particle = particles[i];
      particle.remaining -= delta;
      if (particle.remaining <= 0) {
        particles.splice(i, 1);
        continue;
      }

      particle.vy += particle.gravity * seconds;
      particle.x += particle.vx * seconds;
      particle.y += particle.vy * seconds;
    }
  }

  function drawParticles() {
    ctx.save();
    particles.forEach((particle) => {
      ctx.globalAlpha = particle.remaining / particle.lifetime;
      ctx.fillStyle = particle.color;
      ctx.beginPath();
      ctx.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
      ctx.fill();
    });
    ctx.restore();
  }

  function drawScreenFlash(now) {
    if (now >= screenFlashUntil) return;
    const progress = (screenFlashUntil - now) / (screenFlashUntil - screenFlashStartedAt);
    ctx.save();
    ctx.globalAlpha = screenFlashStrength * progress;
    ctx.fillStyle = screenFlashColor;
    ctx.fillRect(0, 0, WIDTH, HEIGHT);
    ctx.restore();
  }

  function shuffle(items) {
    for (let i = items.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [items[i], items[j]] = [items[j], items[i]];
    }
    return items;
  }

  function restart() {
    setPaused(false);
    score = 0;
    correctAnswers = 0;
    lives = LEVEL_CONFIGS[selectedLevel].lives;
    streak = 0;
    questionNumber = 1;
    gameOver = false;
    levelWon = false;
    failureReason = null;
    gameEndedAt = 0;
    completionTimeMs = 0;
    difficultyProgress = 0;
    levelStartedAt = gameTime();
    feedback = null;
    activeZone = null;
    obstacleHitUntil = 0;
    speedBoostUntil = 0;
    extraJumpUntil = 0;
    shieldUntil = 0;
    powerUpMessage = "";
    powerUpMessageUntil = 0;
    challengeStartedAt = 0;
    particles = [];
    screenFlashUntil = 0;
    screenFlashStrength = 0;
    CHALLENGE_ZONES.forEach((zone) => {
      zone.inside = false;
      zone.completed = false;
    });
    PLATFORMS.forEach((platform) => {
      platform.disappearAt = null;
      platform.reappearAt = null;
      if (platform.locked) {
        platform.unlocked = false;
        platform.unlockAt = 0;
      }
    });
    COLLECTIBLES.forEach((collectible) => {
      collectible.collected = false;
    });
    POWER_UPS.forEach((powerUp) => {
      powerUp.collected = false;
    });
    resetPlayer();
    if (document.activeElement === hud.playAgain) canvas.focus();
  }

  function startLevel(level) {
    if (!Number.isInteger(level) || !LEVEL_CONFIGS[level]) {
      throw new RangeError(`Unknown Math Sprint level: ${level}`);
    }
    if (level > highestUnlockedLevel) {
      throw new RangeError(`Math Sprint level ${level} is still locked.`);
    }

    selectedLevel = level;
    applyPlatformLayout(LEVEL_CONFIGS[level]);
    inLevelSelection = false;
    hud.levelSelect.hidden = true;
    hud.gameScreen.hidden = false;
    restart();
    canvas.focus();
  }

  function applyPlatformLayout(levelConfig) {
    PLATFORMS.forEach((platform, index) => {
      const position = levelConfig.platformLayout[index];
      platform.x = position.x;
      platform.y = position.y;
      platform.previousX = position.x;
      platform.previousY = position.y;
    });
  }

  function syncLevelSelection() {
    hud.levelSelect.querySelectorAll("[data-start-level]").forEach((button) => {
      const level = Number(button.dataset.startLevel);
      const locked = level > highestUnlockedLevel;
      button.disabled = locked;
      button.querySelector(".selection-cta-label").textContent = locked ? "Locked" : "Start Level";
      button.setAttribute(
        "aria-label",
        locked
          ? `Level ${level}, ${LEVEL_CONFIGS[level].title}. Complete Level ${level - 1} to unlock.`
          : `Start Level ${level}, ${LEVEL_CONFIGS[level].title}.`
      );
    });
  }

  function openLevelSelection() {
    setPaused(false);
    restart();
    inLevelSelection = true;
    hud.gameScreen.hidden = true;
    hud.levelSelect.hidden = false;
    syncLevelSelection();
    hud.levelSelect.querySelector("[data-start-level]").focus();
  }

  function continueToNextLevel() {
    if (!gameOver || !levelWon) return;
    if (selectedLevel < 3) startLevel(selectedLevel + 1);
    else openLevelSelection();
  }

  function resetPlayer() {
    player.x = PLAYER_START_X;
    player.y = GROUND_Y - player.height;
    player.vx = 0;
    player.vy = 0;
    player.onGround = true;
    player.platform = null;
    player.extraJumpAvailable = false;
    player.landedAt = 0;
    inputKeys.clear();
  }

  function chooseAnswer(index) {
    if (gameOver || !activeZone || feedback || index < 0 || index >= question.options.length) return;

    const now = gameTime();
    const answerCard = ANSWERS[index];
    const particleX = answerCard.x + answerCard.width / 2;
    const particleY = answerCard.y + answerCard.height / 2;
    selectedIndex = index;
    const correct = question.options[index] === question.answer;
    if (correct) {
      streak += 1;
      score += LEVEL_CONFIGS[selectedLevel].rewards.answer;
      correctAnswers += 1;
      feedback = "correct";
      const platform = PLATFORMS[activeZone.platformIndex];
      platform.unlocked = true;
      platform.unlockAt = now;
      activeZone.completed = true;
      playSound("correct");
      spawnParticles(particleX, particleY, "#82f6cf", 16);
      triggerScreenFlash(now, "#82f6cf", 0.16, 220);
    } else {
      streak = 0;
      lives -= 1;
      feedback = "wrong";
      playSound("incorrect");
      spawnParticles(particleX, particleY, "#ff91a3", 12);
      triggerScreenFlash(now, "#ff7085", 0.18, 220);
    }
    feedbackUntil = now + 700;
  }

  function update(now, delta) {
    const levelConfig = LEVEL_CONFIGS[selectedLevel];
    if (levelConfig.timers.levelSeconds !== null &&
      !gameOver &&
      now - levelStartedAt >= levelConfig.timers.levelSeconds * 1000) {
      gameOver = true;
      failureReason = "time";
      gameEndedAt = now;
      activeZone = null;
      feedback = null;
      inputKeys.clear();
      triggerScreenFlash(now, "#ff7085", 0.3, 420);
    }

    updatePowerUpTimers(now);
    updatePlatforms(now);
    updatePlayer(now, delta);
    updateChallengeZones(now);
    updateDifficultyProgress();
    if (!gameOver && !activeZone) checkObstacleCollisions(now);
    if (!gameOver && !activeZone) checkCollectibleCollisions(now);
    if (!gameOver && !activeZone) checkPowerUpCollisions(now);

    if (!gameOver && !activeZone &&
      player.x + player.width >= FINISH_X &&
      player.y + player.height >= GROUND_Y - 10) {
      gameOver = true;
      levelWon = true;
      gameEndedAt = now;
      completionTimeMs = now - levelStartedAt;
      highestUnlockedLevel = Math.min(3, Math.max(highestUnlockedLevel, selectedLevel + 1));
      syncLevelSelection();
      inputKeys.clear();
      playSound("win");
      spawnParticles(player.x + player.width / 2, player.y + player.height / 2, "#ffd166", 36);
      spawnParticles(player.x + player.width / 2, player.y + player.height / 2, "#71e5c1", 24);
      triggerScreenFlash(now, "#fff1a8", 0.28, 380);
    }

    if (levelConfig.timers.questionSeconds !== null &&
      !gameOver &&
      activeZone &&
      !feedback &&
      (now - startedAt) / 1000 >= levelConfig.timers.questionSeconds) {
      lives -= 1;
      streak = 0;
      feedback = "time";
      feedbackUntil = now + 700;
    }

    if (feedback && now >= feedbackUntil) {
      if (lives <= 0) {
        gameOver = true;
        failureReason = "lives";
        gameEndedAt = now;
      } else {
        questionNumber += 1;
        feedback = null;
        selectedIndex = -1;
        activeZone = null;
      }
    }

    updateParticles(delta);
    draw(now, delta);
  }

  function setPaused(nextPaused) {
    if ((gameOver && nextPaused) || paused === nextPaused) return;

    if (nextPaused) {
      paused = true;
      pauseStartedAt = performance.now();
      pausedGameTime = pauseStartedAt - gameTimeOffset;
      inputKeys.clear();
    } else {
      gameTimeOffset += performance.now() - pauseStartedAt;
      paused = false;
      lastFrame = performance.now();
      inputKeys.clear();
    }
  }

  function setSoundEnabled(enabled) {
    soundEnabled = enabled;
    if (enabled) unlockAudio();

    if (audioContext && audioContext.state !== (enabled ? "running" : "suspended")) {
      const audioAction = enabled ? audioContext.resume() : audioContext.suspend();
      audioAction.catch((error) => {
        console.error(`Could not ${enabled ? "resume" : "pause"} game audio`, error);
      });
    }
  }

  function setHudText(element, text) {
    if (element.textContent !== text) element.textContent = text;
  }

  function setHudAttribute(element, attribute, value) {
    if (element.getAttribute(attribute) !== value) element.setAttribute(attribute, value);
  }

  function syncHud(now) {
    const levelConfig = LEVEL_CONFIGS[selectedLevel];
    const elapsed = Math.max(0, (gameOver ? gameEndedAt : now) - levelStartedAt);
    const secondsLeft = levelConfig.timers.levelSeconds === null
      ? null
      : Math.max(0, Math.ceil(levelConfig.timers.levelSeconds - elapsed / 1000));
    const progress = Math.round(difficultyProgress * 100);
    const coinsCollected = COLLECTIBLES.filter((collectible) =>
      collectible.type === "coin" && collectible.collected
    ).length;
    const lifeIcons = Array.from(
      { length: levelConfig.lives },
      (_, index) => index < lives ? "♥" : "♡"
    ).join(" ");
    const questionText = gameOver
      ? levelWon ? "Course complete!" : "Run ended — try again!"
      : activeZone && question ? question.text : "Find a glowing Math Zone to reveal a question.";

    setHudText(hud.score, String(score));
    setHudText(
      hud.timer,
      secondsLeft === null ? "∞" : `${Math.floor(secondsLeft / 60)}:${String(secondsLeft % 60).padStart(2, "0")}`
    );
    setHudAttribute(hud.timer, "aria-label", secondsLeft === null ? "No time limit" : `Time remaining: ${hud.timer.textContent}`);
    setHudText(hud.lives, lifeIcons);
    setHudAttribute(hud.lives, "aria-label", `${Math.max(0, lives)} ${lives === 1 ? "life" : "lives"} remaining`);
    setHudText(hud.coins, `${coinsCollected} / ${TOTAL_COINS}`);
    setHudText(hud.levelBadge, `LEVEL 0${selectedLevel}`);
    setHudText(hud.endLevelBadge, `LEVEL 0${selectedLevel}`);
    setHudText(hud.round, activeZone ? `Round ${questionNumber} · solve to unlock` : "Next math challenge");
    setHudText(hud.question, questionText);
    hud.timer.classList.toggle("is-warning", secondsLeft !== null && secondsLeft <= 20);
    setHudAttribute(hud.progress, "aria-valuenow", String(progress));
    if (hud.progressFill.style.width !== `${progress}%`) hud.progressFill.style.width = `${progress}%`;
    setHudText(hud.progressLabel, `${progress}%`);
    const wasEndScreenHidden = hud.endScreen.hidden;
    hud.endScreen.hidden = !gameOver;
    hud.nextLevel.hidden = !gameOver || !levelWon;
    if (gameOver) {
      setHudText(hud.endTitle, levelWon ? "Course complete!" : "Game over");
      setHudText(
        hud.endMessage,
        levelWon
          ? "You made it to the finish line. Great sprint!"
          : failureReason === "time"
            ? "Time ran out before you reached the finish."
            : "All three lives are gone. Take a breath and sprint again."
      );
      setHudText(hud.endScore, String(score));
      setHudText(hud.endCorrect, String(correctAnswers));
      setHudText(hud.endCoins, `${coinsCollected} / ${TOTAL_COINS}`);
      setHudText(hud.endTime, levelWon ? formatDuration(completionTimeMs) : "—");
      if (wasEndScreenHidden) hud.playAgain.focus();
    }
    hud.pause.textContent = paused ? "Paused" : "Pause";
    if (hud.pause.disabled !== (paused || gameOver)) hud.pause.disabled = paused || gameOver;
    if (hud.resume.disabled !== (!paused || gameOver)) hud.resume.disabled = !paused || gameOver;
    if (hud.restart.disabled) hud.restart.disabled = false;
    hud.sound.textContent = `Sound: ${soundEnabled ? "On" : "Off"}`;
    hud.sound.setAttribute("aria-pressed", String(soundEnabled));
  }

  function formatDuration(milliseconds) {
    const totalSeconds = Math.floor(milliseconds / 1000);
    return `${Math.floor(totalSeconds / 60)}:${String(totalSeconds % 60).padStart(2, "0")}`;
  }

  function updatePowerUpTimers(now) {
    if (now >= extraJumpUntil) player.extraJumpAvailable = false;
  }

  function updatePlatforms(now) {
    const levelConfig = LEVEL_CONFIGS[selectedLevel];
    PLATFORMS.forEach((platform) => {
      platform.previousX = platform.x;
      platform.previousY = platform.y;
      if (levelConfig.platforms.moving && platform.axis) {
        const position = obstaclePosition(platform, now, 1 + difficultyProgress * 0.4);
        platform.x = position.x;
        platform.y = position.y;
      }

      if (!levelConfig.platforms.disappearing) {
        platform.disappearAt = null;
        platform.reappearAt = null;
      } else if (platform.disappearAt !== null && now >= platform.disappearAt) {
        platform.disappearAt = null;
        platform.reappearAt = now + platformReappearDelay();
      } else if (platform.reappearAt !== null && now >= platform.reappearAt) {
        platform.reappearAt = null;
      }
    });
  }

  function updateDifficultyProgress() {
    const courseProgress = (player.x - PLAYER_START_X) / (FINISH_X - PLAYER_START_X);
    const completedZones = CHALLENGE_ZONES.filter((zone) => zone.completed).length;
    const checkpointProgress = completedZones / CHALLENGE_ZONES.length;
    difficultyProgress = Math.max(
      difficultyProgress,
      Math.min(1, Math.max(courseProgress, checkpointProgress))
    );
  }

  function platformWarningDuration() {
    return Math.round(PLATFORM_WARNING_MS * (1 - 0.25 * difficultyProgress));
  }

  function platformReappearDelay() {
    return Math.round(PLATFORM_REAPPEAR_MS * (1 - 0.2 * difficultyProgress));
  }

  function updateChallengeZones(now) {
    if (gameOver) return;

    let enteredZone = null;
    CHALLENGE_ZONES.forEach((zone) => {
      const overlaps = player.x < zone.x + zone.width &&
        player.x + player.width > zone.x &&
        player.y < zone.y + zone.height &&
        player.y + player.height > zone.y;

      if (!overlaps) {
        zone.inside = false;
      } else if (!zone.inside) {
        zone.inside = true;
        if (!zone.completed && !activeZone && !enteredZone) enteredZone = zone;
      }
    });

    if (enteredZone) {
      activeZone = enteredZone;
      challengeStartedAt = now;
      inputKeys.clear();
      player.vx = 0;
      makeQuestion();
    }
  }

  function obstaclePosition(obstacle, now, speedMultiplier) {
    if (!LEVEL_CONFIGS[selectedLevel].obstacles.moving) return { x: obstacle.x, y: obstacle.y };

    const phase = now * obstacle.speed * speedMultiplier + obstacle.phase;
    const cycle = ((phase / (Math.PI * 2)) % 1 + 1) % 1;
    const progress = obstacle.pattern === "patrol"
      ? cycle < 0.5 ? cycle * 2 : (1 - cycle) * 2
      : (Math.sin(phase) + 1) / 2;
    const position = obstacle.min + (obstacle.max - obstacle.min) * progress;
    return {
      x: obstacle.axis === "x" ? position : obstacle.x,
      y: obstacle.axis === "y" ? position : obstacle.y
    };
  }

  function checkObstacleCollisions(now) {
    if (now < shieldUntil) return;

    const hit = OBSTACLES.some((obstacle) => {
      const position = obstaclePosition(obstacle, now, 1 + difficultyProgress * 0.7);
      return player.x < position.x + obstacle.width &&
        player.x + player.width > position.x &&
        player.y < position.y + obstacle.height &&
        player.y + player.height > position.y;
    });

    if (!hit) return;

    loseLifeAndRespawn(now, "WATCH OUT! -1 LIFE");
  }

  function checkCollectibleCollisions(now) {
    COLLECTIBLES.forEach((collectible) => {
      if (collectible.collected) return;

      const overlaps = player.x < collectible.x + collectible.size &&
        player.x + player.width > collectible.x &&
        player.y < collectible.y + collectible.size &&
        player.y + player.height > collectible.y;
      if (!overlaps) return;

      collectible.collected = true;
      score += LEVEL_CONFIGS[selectedLevel].rewards[collectible.type];
      playSound(collectible.type === "coin" ? "coin" : "star");
      spawnParticles(
        collectible.x + collectible.size / 2,
        collectible.y + collectible.size / 2,
        collectible.type === "coin" ? "#ffd166" : "#8be4ff",
        collectible.type === "coin" ? 9 : 14
      );
      triggerScreenFlash(now, collectible.type === "coin" ? "#ffd166" : "#8be4ff", 0.12, 180);
    });
  }

  function checkPowerUpCollisions(now) {
    POWER_UPS.forEach((powerUp) => {
      if (powerUp.collected) return;

      const overlaps = player.x < powerUp.x + powerUp.size &&
        player.x + player.width > powerUp.x &&
        player.y < powerUp.y + powerUp.size &&
        player.y + player.height > powerUp.y;
      if (!overlaps) return;

      powerUp.collected = true;
      powerUpMessageUntil = now + 1200;
      const color = powerUp.type === "speed" ? "#64d8ff" : powerUp.type === "extraJump" ? "#72e0c1" : "#ff9baa";
      spawnParticles(powerUp.x + powerUp.size / 2, powerUp.y + powerUp.size / 2, color, 18);
      triggerScreenFlash(now, color, 0.16, 240);
      if (powerUp.type === "speed") {
        speedBoostUntil = now + POWERUP_DURATION_MS;
        powerUpMessage = "SPEED BOOST!";
      } else if (powerUp.type === "extraJump") {
        extraJumpUntil = now + POWERUP_DURATION_MS;
        player.extraJumpAvailable = true;
        powerUpMessage = "EXTRA JUMP!";
      } else {
        shieldUntil = now + POWERUP_DURATION_MS;
        powerUpMessage = "OBSTACLE SHIELD!";
      }
    });
  }

  function loseLifeAndRespawn(now, message) {
    const hitX = player.x + player.width / 2;
    const hitY = player.y + player.height / 2;
    lives = Math.max(0, lives - 1);
    streak = 0;
    obstacleHitUntil = now + 1000;
    respawnMessage = message;
    playSound("collision");
    spawnParticles(hitX, hitY, "#ff7085", 16);
    triggerScreenFlash(now, "#ff7085", 0.25, 260);
    resetPlayer();
    if (lives === 0) {
      gameOver = true;
      failureReason = "lives";
      gameEndedAt = now;
    }
  }

  function updatePlayer(now, delta) {
    if (gameOver || activeZone) return;

    const wasOnGround = player.onGround;
    if (player.platform) {
      if (player.platform.reappearAt !== null) {
        player.platform = null;
      } else {
        player.x += player.platform.x - player.platform.previousX;
        player.y = player.platform.y - player.height;
      }
    }

    const seconds = delta / 1000;
    const direction = Number(inputKeys.has("right")) - Number(inputKeys.has("left"));
    player.vx = direction * (now < speedBoostUntil ? MOVE_SPEED * 1.65 : MOVE_SPEED);
    player.x = Math.max(0, Math.min(WIDTH - player.width, player.x + player.vx * seconds));
    if (player.platform &&
      (player.x + player.width <= player.platform.x || player.x >= player.platform.x + player.platform.width)) {
      player.platform = null;
    }

    const previousBottom = player.y + player.height;
    player.vy += GRAVITY * seconds;
    player.y += player.vy * seconds;
    player.onGround = false;

    if (player.vy >= 0) {
      let landingY = null;
      let landingPlatform = null;
      const surfaces = [
        ...PLATFORMS
          .filter((platform) => platform.reappearAt === null && (!platform.locked || platform.unlocked))
          .map((platform) => ({ x: platform.x, width: platform.width, y: platform.y, platform })),
        ...GROUND_AREAS.map((area) => ({ x: area.x, width: area.width, y: GROUND_Y }))
      ];

      surfaces.forEach((surface) => {
        const overlaps = player.x < surface.x + surface.width &&
          player.x + player.width > surface.x;
        const crossesSurface = previousBottom <= surface.y && player.y + player.height >= surface.y;
        if (overlaps && crossesSurface && (landingY === null || surface.y < landingY)) {
          landingY = surface.y;
          landingPlatform = surface.platform || null;
        }
      });

      if (landingY !== null) {
        player.y = landingY - player.height;
        player.vy = 0;
        player.onGround = true;
        player.platform = landingPlatform;
        player.extraJumpAvailable = now < extraJumpUntil;
        if (!wasOnGround) {
          player.landedAt = now;
          spawnParticles(player.x + player.width / 2, player.y + player.height, "#cbbcf7", 6);
        }
        if (LEVEL_CONFIGS[selectedLevel].platforms.disappearing &&
          landingPlatform &&
          landingPlatform.fragile &&
          landingPlatform.disappearAt === null) {
          landingPlatform.disappearAt = now + platformWarningDuration();
        }
      }
    }

    if (player.y >= GROUND_Y) loseLifeAndRespawn(now, "PIT! -1 LIFE");
  }

  function draw(now, delta) {
    drawBackground(now);
    drawGround(now, delta);
    drawChallengeZones(now);
    drawRunner(now);
    drawHeader(now);
    drawPowerUpStatus(now);
    if (now < obstacleHitUntil) {
      drawText(respawnMessage, 500, 130, 13, "#ffd166", "center", 800);
    }
    if (activeZone) {
      const panelOpacity = Math.min(1, (now - challengeStartedAt) / 180);
      ctx.save();
      ctx.globalAlpha = panelOpacity;
      drawQuestion(now);
      drawAnswers();
      if (feedback) drawFeedback();
      ctx.restore();
    }
    drawScreenFlash(now);
    if (paused) drawPauseOverlay();
    drawParticles();
  }

  function drawPauseOverlay() {
    ctx.fillStyle = "rgba(9, 14, 31, 0.62)";
    ctx.fillRect(0, 0, WIDTH, HEIGHT);
    roundedRect(354, 230, 292, 132, 22, "#202c50");
    drawText("PAUSED", 500, 280, 25, "#ffffff", "center", 800);
    drawText("Choose Resume when you're ready.", 500, 320, 13, "#d3ddf8", "center", 500);
  }

  function drawBackground(now) {
    const sky = ctx.createLinearGradient(0, 0, 0, HEIGHT);
    sky.addColorStop(0, "#342a78");
    sky.addColorStop(0.52, "#5263bd");
    sky.addColorStop(1, "#f19a9e");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, WIDTH, HEIGHT);

    drawStars(now);

    ctx.fillStyle = "rgba(255, 239, 157, 0.95)";
    ctx.beginPath();
    ctx.arc(804, 145, 32, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "rgba(255, 239, 157, 0.18)";
    ctx.beginPath();
    ctx.arc(804, 145, 50, 0, Math.PI * 2);
    ctx.fill();

    drawCloud(154 - (now * 0.008) % 1120, 128, 0.9);
    drawCloud(440 - (now * 0.006) % 1120, 150, 0.55);
    drawCloud(637 - (now * 0.004) % 1120, 188, 0.65);

    ctx.fillStyle = "#6872c5";
    ctx.beginPath();
    ctx.moveTo(0, 354);
    ctx.lineTo(115, 224);
    ctx.lineTo(249, 354);
    ctx.lineTo(408, 203);
    ctx.lineTo(582, 354);
    ctx.lineTo(748, 239);
    ctx.lineTo(912, 354);
    ctx.lineTo(1000, 277);
    ctx.lineTo(1000, 515);
    ctx.lineTo(0, 515);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = "#4b5aa0";
    ctx.beginPath();
    ctx.moveTo(0, 416);
    ctx.lineTo(151, 300);
    ctx.lineTo(302, 416);
    ctx.lineTo(480, 286);
    ctx.lineTo(651, 416);
    ctx.lineTo(824, 311);
    ctx.lineTo(1000, 424);
    ctx.lineTo(1000, 515);
    ctx.lineTo(0, 515);
    ctx.closePath();
    ctx.fill();

    drawCourseDecorations();

    PLATFORMS.forEach((platform) => {
      if (platform.reappearAt === null) drawPlatform(platform, now);
    });

    drawCollectibles(now);
    drawPowerUps(now);

    drawMovingObstacles(now);
    drawFinishLine(now);
  }

  function drawMovingObstacles(now) {
    const moving = LEVEL_CONFIGS[selectedLevel].obstacles.moving;
    OBSTACLES.forEach((obstacle) => {
      const { x, y } = obstaclePosition(obstacle, now, 1 + difficultyProgress * 0.7);
      const bob = moving ? Math.sin(now * 0.008 + obstacle.phase) * 1.5 : 0;
      const spriteY = y + bob;
      const centerX = x + obstacle.width / 2;

      ctx.fillStyle = "rgba(255, 112, 133, 0.2)";
      ctx.beginPath();
      ctx.arc(centerX, spriteY + obstacle.height / 2, obstacle.width * 0.8, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#ffd166";
      ctx.beginPath();
      ctx.moveTo(centerX, spriteY - 18);
      ctx.lineTo(centerX - 8, spriteY - 6);
      ctx.lineTo(centerX + 8, spriteY - 6);
      ctx.closePath();
      ctx.fill();
      drawText("!", centerX, spriteY - 10, 9, "#35295e", "center", 900);

      roundedRect(x, spriteY + 3, obstacle.width, obstacle.height - 3, 9, "#f05b88");
      ctx.fillStyle = "#fff4d5";
      ctx.beginPath();
      ctx.arc(x + obstacle.width * 0.36, spriteY + 11, 2, 0, Math.PI * 2);
      ctx.arc(x + obstacle.width * 0.66, spriteY + 11, 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#562b65";
      ctx.beginPath();
      ctx.arc(x + obstacle.width * 0.36, spriteY + 11, 1, 0, Math.PI * 2);
      ctx.arc(x + obstacle.width * 0.66, spriteY + 11, 1, 0, Math.PI * 2);
      ctx.fill();
    });
  }

  function drawChallengeZones(now) {
    CHALLENGE_ZONES.forEach((zone) => {
      const centerX = zone.x + zone.width / 2;
      const pulse = 0.5 + 0.5 * Math.sin(now * 0.004 + centerX);
      ctx.fillStyle = `rgba(113, 229, 193, ${(0.12 + pulse * 0.12).toFixed(2)})`;
      ctx.beginPath();
      ctx.ellipse(centerX, GROUND_Y - 4, 25 + pulse * 3, 8, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = `rgba(165, 244, 206, ${(0.45 + pulse * 0.5).toFixed(2)})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(centerX, GROUND_Y - 4, 25 + pulse * 3, 8, 0, 0, Math.PI * 2);
      ctx.stroke();
      roundedRect(centerX - 2, GROUND_Y - 39, 4, 31, 2, "rgba(165, 244, 206, 0.65)");
      drawText("?", centerX, GROUND_Y - 49, 16, "#d8ffec", "center", 900);
      drawText("MATH", centerX, GROUND_Y - 68, 10, "#d8ffec", "center", 800);
    });
  }

  function drawStars(now) {
    const stars = [
      [88, 134, 1.8],
      [212, 168, 1.4],
      [338, 132, 2.0],
      [560, 128, 1.5],
      [698, 158, 1.9],
      [918, 142, 1.6],
      [956, 186, 1.3]
    ];
    stars.forEach(([x, y, radius], idx) => {
      const pulse = 0.45 + 0.45 * Math.sin(now * 0.003 + idx * 1.4);
      ctx.fillStyle = `rgba(255, 248, 214, ${pulse.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.fill();
    });
  }

  function drawCourseDecorations() {
    drawBush(34, GROUND_Y, "#4bc49d", "#72f0c4");
    drawBush(190, GROUND_Y, "#4bc49d", "#72f0c4");
    drawBush(838, GROUND_Y, "#49b795", "#6ee5bd");
    drawSignpost(898, GROUND_Y);
  }

  function drawBush(x, groundY, darkColor, lightColor) {
    ctx.fillStyle = darkColor;
    ctx.beginPath();
    ctx.arc(x, groundY - 8, 13, Math.PI, 0);
    ctx.arc(x + 15, groundY - 12, 16, Math.PI, 0);
    ctx.arc(x + 30, groundY - 7, 11, Math.PI, 0);
    ctx.fill();

    ctx.fillStyle = lightColor;
    ctx.beginPath();
    ctx.arc(x + 14, groundY - 14, 10, Math.PI, 0);
    ctx.fill();
  }

  function drawSignpost(x, groundY) {
    roundedRect(x - 2, groundY - 30, 4, 30, 2, "#8f6de0");
    roundedRect(x - 10, groundY - 34, 22, 12, 4, "#ffd166");
    ctx.fillStyle = "#31245b";
    ctx.beginPath();
    ctx.moveTo(x + 2, groundY - 31);
    ctx.lineTo(x + 8, groundY - 28);
    ctx.lineTo(x + 2, groundY - 25);
    ctx.closePath();
    ctx.fill();
  }

  function drawCollectibles(now) {
    COLLECTIBLES.forEach((collectible) => {
      if (collectible.collected) return;

      const centerX = collectible.x + collectible.size / 2;
      const centerY = collectible.y + collectible.size / 2 + Math.sin(now * 0.004 + centerX) * 3;
      ctx.fillStyle = collectible.type === "coin"
        ? "rgba(255, 209, 102, 0.2)"
        : "rgba(139, 228, 255, 0.2)";
      ctx.beginPath();
      ctx.arc(centerX, centerY, collectible.size * 0.8, 0, Math.PI * 2);
      ctx.fill();

      if (collectible.type === "coin") {
        const spin = 0.3 + 0.7 * Math.abs(Math.sin(now * 0.004));
        ctx.save();
        ctx.translate(centerX, centerY);
        ctx.scale(spin, 1);
        ctx.fillStyle = "#e9a934";
        ctx.beginPath();
        ctx.arc(0, 0, collectible.size / 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = "#ffd166";
        ctx.beginPath();
        ctx.arc(0, 0, collectible.size * 0.36, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = "#fff1b8";
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(0, 0, collectible.size * 0.25, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
        return;
      }

      ctx.save();
      ctx.translate(centerX, centerY);
      ctx.rotate(now * 0.0007);
      ctx.fillStyle = "#fff1a8";
      ctx.strokeStyle = "#ffd166";
      ctx.lineWidth = 2;
      ctx.beginPath();
      for (let point = 0; point < 10; point += 1) {
        const radius = point % 2 === 0 ? collectible.size / 2 : collectible.size * 0.22;
        const angle = -Math.PI / 2 + point * Math.PI / 5;
        const x = Math.cos(angle) * radius;
        const y = Math.sin(angle) * radius;
        if (point === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    });
  }

  function drawPowerUps(now) {
    POWER_UPS.forEach((powerUp) => {
      if (powerUp.collected) return;

      const centerX = powerUp.x + powerUp.size / 2;
      const centerY = powerUp.y + powerUp.size / 2 + Math.sin(now * 0.005 + centerX) * 3;
      const color = powerUp.type === "speed"
        ? "#64d8ff"
        : powerUp.type === "extraJump"
          ? "#72e0c1"
          : "#ff9baa";
      const icon = powerUp.type === "speed" ? "S" : powerUp.type === "extraJump" ? "J" : "P";

      ctx.fillStyle = `${color}44`;
      ctx.beginPath();
      ctx.arc(centerX, centerY, powerUp.size * 0.85, 0, Math.PI * 2);
      ctx.fill();

      ctx.save();
      ctx.translate(centerX, centerY);
      ctx.rotate(now * 0.0012);
      ctx.strokeStyle = color;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, powerUp.size * 0.55, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();

      roundedRect(centerX - 10, centerY - 10, 20, 20, 6, color);
      drawText(icon, centerX, centerY, 12, "#182443", "center", 900);
    });
  }

  function drawPowerUpStatus(now) {
    if (now < powerUpMessageUntil) {
      drawText(powerUpMessage, 500, 140, 13, "#d8ffec", "center", 800);
    }

    const activeEffects = [];
    if (now < speedBoostUntil) activeEffects.push(`SPEED ${Math.ceil((speedBoostUntil - now) / 1000)}s`);
    if (now < extraJumpUntil) activeEffects.push(`EXTRA JUMP ${Math.ceil((extraJumpUntil - now) / 1000)}s`);
    if (now < shieldUntil) activeEffects.push(`SHIELD ${Math.ceil((shieldUntil - now) / 1000)}s`);
    if (activeEffects.length > 0) {
      drawText(activeEffects.join("   "), 500, 160, 10, "#d8ffec", "center", 700);
    }
  }

  function drawCloud(x, y, scale) {
    if (x < -100) x += 1120;
    ctx.fillStyle = "rgba(255, 255, 255, 0.32)";
    ctx.beginPath();
    ctx.ellipse(x, y, 34 * scale, 12 * scale, 0, 0, Math.PI * 2);
    ctx.ellipse(x - 19 * scale, y + 1, 17 * scale, 10 * scale, 0, 0, Math.PI * 2);
    ctx.ellipse(x + 16 * scale, y - 5, 21 * scale, 15 * scale, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawPlatform(platform, now) {
    const { x, y, width, top, body, shine, disappearAt } = platform;
    const warning = disappearAt !== null;
    const locked = platform.locked && !platform.unlocked;
    const timeLeft = warning ? disappearAt - now : PLATFORM_WARNING_MS;
    const opacity = warning && timeLeft < 500
      ? 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(now * 0.035))
      : 1;

    ctx.save();
    ctx.globalAlpha = opacity;
    roundedRect(x + 5, y + 15, width, 18, 9, "rgba(29, 34, 87, 0.24)");
    roundedRect(x, y + 7, width, 18, 8, locked ? "#514b66" : body);
    roundedRect(x, y, width, 12, 6, locked ? "#8b839b" : top);
    roundedRect(x + 13, y + 2, Math.max(20, width * 0.32), 3, 2, locked ? "#b4adc4" : shine);
    ctx.fillStyle = "rgba(255, 255, 255, 0.45)";
    ctx.beginPath();
    ctx.arc(x + width - 18, y + 7, 2, 0, Math.PI * 2);
    ctx.fill();

    if (platform.locked) {
      const centerX = x + width / 2;
      const centerY = y + 14;
      const badgeColor = locked ? "#392d55" : "#176c5a";
      const badgeText = `${platform.lockSymbol} ${locked ? "LOCK" : "OPEN"}`;

      if (platform.unlocked) {
        const remaining = Math.max(0, 1 - (now - platform.unlockAt) / 1000);
        if (remaining > 0) {
          ctx.strokeStyle = `rgba(130, 246, 207, ${remaining.toFixed(2)})`;
          ctx.lineWidth = 2 + remaining * 2;
          ctx.beginPath();
          ctx.ellipse(centerX, centerY, width / 2 + 6 + (1 - remaining) * 12, 19 + (1 - remaining) * 8, 0, 0, Math.PI * 2);
          ctx.stroke();
        }
      }

      roundedRect(centerX - 31, y + 5, 62, 18, 8, badgeColor);
      drawText(badgeText, centerX, centerY, 9, locked ? "#ffe18a" : "#d9fff0", "center", 800);
    }

    if (warning) drawText("!", x + width - 10, y - 13, 11, "#ffd166", "center", 900);
    ctx.restore();
  }

  function drawFinishLine(now) {
    const poleX = FINISH_X;
    roundedRect(poleX - 14, GROUND_Y - 8, 28, 10, 4, "#ffd166");
    ctx.strokeStyle = "#fff4d5";
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(poleX, 266);
    ctx.lineTo(poleX, GROUND_Y - 6);
    ctx.stroke();

    ctx.fillStyle = "#ffd166";
    ctx.beginPath();
    ctx.arc(poleX, 262, 6, 0, Math.PI * 2);
    ctx.fill();

    drawText("FINISH", poleX + 10, 245, 11, "#ffe18a", "center", 800);

    const flagX = poleX + 4;
    const flagY = 270;
    const cell = 9;
    const wave = Math.sin(now * 0.005) * 1.5;
    for (let row = 0; row < 3; row += 1) {
      for (let col = 0; col < 4; col += 1) {
        ctx.fillStyle = (row + col) % 2 === 0 ? "#fff4d5" : "#f05b88";
        ctx.fillRect(
          flagX + col * cell,
          flagY + row * cell + (col > 1 ? wave * 0.6 : 0),
          cell,
          cell
        );
      }
    }
  }

  function drawHeader(now) {
    roundedRect(28, 24, 944, 68, 18, "rgba(13, 20, 45, 0.72)");
    drawText("MATH SPRINT", 54, 48, 17, "#dbe5ff", "left", 800);
    roundedRect(52, 60, 82, 22, 11, "rgba(255, 225, 138, 0.18)");
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = "rgba(255, 225, 138, 0.65)";
    roundedRectStroke(52, 60, 82, 22, 11);
    drawText(`LEVEL ${selectedLevel}`, 93, 71, 12, "#ffe18a", "center", 800);
    drawText(`SCORE  ${score}`, 500, 64, 18, "#ffffff", "center", 750);
    const elapsed = (gameOver ? gameEndedAt : now) - levelStartedAt;
    const levelTimeLimit = LEVEL_CONFIGS[selectedLevel].timers.levelSeconds;
    const secondsLeft = levelTimeLimit === null
      ? null
      : Math.max(0, Math.ceil(levelTimeLimit - elapsed / 1000));
    const levelRemaining = secondsLeft === null
      ? Math.max(0, Math.min(1, (player.x - PLAYER_START_X) / (FINISH_X - PLAYER_START_X)))
      : Math.max(0, 1 - elapsed / (levelTimeLimit * 1000));
    const clockText = secondsLeft === null
      ? "TIME  ∞"
      : `TIME  ${Math.floor(secondsLeft / 60)}:${String(secondsLeft % 60).padStart(2, "0")}`;
    drawText(clockText, 681, 64, 15, secondsLeft !== null && secondsLeft <= 20 ? "#ff8795" : "#ffe18a", "center", 800);
    drawText(`ROUND  ${questionNumber}`, 784, 54, 13, "#c8d5fa", "center", 700);

    for (let i = 0; i < 3; i += 1) {
      const alive = i < lives;
      drawHeart(890 + i * 24, 56, alive ? "#ff7085" : "rgba(255,255,255,0.2)");
    }

    roundedRect(54, 101, 892, 7, 4, "rgba(13, 20, 45, 0.5)");
    roundedRect(
      54,
      101,
      892 * levelRemaining,
      7,
      4,
      secondsLeft !== null && levelRemaining < 0.2 ? "#ff7085" : "#71e5c1"
    );

    if (activeZone && LEVEL_CONFIGS[selectedLevel].timers.questionSeconds !== null) {
      const questionRemaining = Math.max(
        0,
        1 - (now - startedAt) /
          (LEVEL_CONFIGS[selectedLevel].timers.questionSeconds * 1000)
      );
      roundedRect(54, 113, 892, 5, 3, "rgba(13, 20, 45, 0.5)");
      roundedRect(54, 113, 892 * questionRemaining, 5, 3, questionRemaining < 0.25 ? "#ff9baa" : "#9bc5ff");
    }
  }

  function drawQuestion(now) {
    roundedRect(330, 176, 340, 170, 20, "rgba(19, 27, 57, 0.72)");
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = "rgba(186, 204, 255, 0.3)";
    roundedRectStroke(330, 176, 340, 170, 20);
    drawText("MATH CHALLENGE", 500, 202, 13, "#b9c9f3", "center", 800);
    ctx.font = "800 68px Inter, ui-sans-serif, system-ui, sans-serif";
    const questionSize = Math.min(68, Math.floor(68 * 300 / ctx.measureText(question.text).width));
    drawText(question.text, 500, 255, questionSize, "#ffffff", "center", 800);
    drawText("Pick the right answer", 500, 299, 15, "#d3ddf8", "center", 500);

    if (streak > 1) {
      drawText(`${streak} IN A ROW!`, 500, 326, 13, "#ffe18a", "center", 800);
    }
  }

  function drawAnswers() {
    ANSWERS.forEach((card, index) => {
      let fill = "rgba(18, 30, 59, 0.88)";
      let stroke = "rgba(186, 204, 255, 0.26)";

      if (feedback && question.options[index] === question.answer) {
        fill = "#1e8e78";
        stroke = "#82f6cf";
      } else if (feedback === "wrong" && index === selectedIndex) {
        fill = "#a5445e";
        stroke = "#ff91a3";
      } else if (!feedback && index === selectedIndex) {
        fill = "rgba(100, 216, 255, 0.3)";
        stroke = "#8be4ff";
      }

      roundedRect(card.x, card.y, card.width, card.height, 15, fill);
      ctx.lineWidth = 2;
      ctx.strokeStyle = stroke;
      roundedRectStroke(card.x, card.y, card.width, card.height, 15);
      drawText(String(index + 1), card.x + 23, card.y + 28, 12, "#a9bbef", "center", 800);
      drawText(String(question.options[index]), card.x + card.width / 2, card.y + 51, 25, "#ffffff", "center", 750);
    });
  }

  function playerAnimationState(now) {
    if (!player.onGround) return player.vy < 0 ? "jumping" : "falling";
    if (player.landedAt > 0 && now - player.landedAt < 180) return "landing";
    return player.vx !== 0 ? "running" : "idle";
  }

  function drawRunner(now) {
    const state = playerAnimationState(now);
    const x = player.x + player.width / 2;
    const gait = state === "running" ? Math.sin(now / 75) * 5 : 0;
    const idleBob = state === "idle" ? Math.sin(now / 250) * 1.5 : 0;
    const y = player.y + idleBob;

    ctx.fillStyle = "rgba(13, 20, 45, 0.25)";
    ctx.beginPath();
    ctx.ellipse(x, Math.min(GROUND_Y - 4, player.y + player.height + 2), 27, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    if (now < shieldUntil) {
      const pulse = 0.5 + 0.5 * Math.sin(now * 0.012);
      ctx.strokeStyle = `rgba(139, 228, 255, ${(0.45 + pulse * 0.5).toFixed(2)})`;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(x + 4, y + 34, 30 + pulse * 2, 39 + pulse * 2, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    if (now < powerUpMessageUntil) {
      const progress = 1 - (powerUpMessageUntil - now) / 1200;
      ctx.strokeStyle = `rgba(255, 255, 255, ${(1 - progress).toFixed(2)})`;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(x + 4, y + 34, 22 + progress * 35, 29 + progress * 25, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    const landingProgress = Math.min(1, (now - player.landedAt) / 180);
    const squash = state === "landing" ? Math.sin(Math.PI * landingProgress) * 0.14 : 0;
    ctx.save();
    if (squash > 0) {
      ctx.translate(x, player.y + player.height);
      ctx.scale(1 + squash, 1 - squash);
      ctx.translate(-x, -(player.y + player.height));
    }

    ctx.strokeStyle = "#f3bb84";
    ctx.lineWidth = 7;
    ctx.lineCap = "round";
    ctx.beginPath();
    if (state === "jumping") {
      ctx.moveTo(x - 5, y + 24);
      ctx.lineTo(x - 15, y + 10);
      ctx.moveTo(x + 15, y + 24);
      ctx.lineTo(x + 26, y + 10);
    } else if (state === "falling") {
      ctx.moveTo(x - 5, y + 24);
      ctx.lineTo(x - 20, y + 35);
      ctx.moveTo(x + 15, y + 24);
      ctx.lineTo(x + 30, y + 35);
    } else {
      const armSwing = state === "running" ? Math.sin(now / 75 + Math.PI) * 6 : 0;
      ctx.moveTo(x - 5, y + 24);
      ctx.lineTo(x - 13 - armSwing, y + 35);
      ctx.moveTo(x + 15, y + 24);
      ctx.lineTo(x + 24 + armSwing, y + 35);
    }
    ctx.stroke();

    let leftKneeX = x + gait;
    let leftKneeY = y + 57;
    let leftFootX = x - 10 + gait;
    let leftFootY = y + 67;
    let rightKneeX = x + 9 - gait;
    let rightKneeY = y + 57;
    let rightFootX = x + 7 - gait;
    let rightFootY = y + 67;

    if (state === "jumping") {
      leftKneeX = x - 5;
      leftKneeY = y + 53;
      leftFootX = x - 14;
      leftFootY = y + 59;
      rightKneeX = x + 14;
      rightKneeY = y + 53;
      rightFootX = x + 23;
      rightFootY = y + 59;
    } else if (state === "falling") {
      leftKneeX = x - 4;
      leftKneeY = y + 57;
      leftFootX = x - 16;
      leftFootY = y + 69;
      rightKneeX = x + 14;
      rightKneeY = y + 57;
      rightFootX = x + 26;
      rightFootY = y + 69;
    } else if (state === "landing") {
      leftKneeY = y + 53;
      leftFootY = y + 63;
      rightKneeY = y + 53;
      rightFootY = y + 63;
    }

    ctx.beginPath();
    ctx.moveTo(x + 5, y + 40);
    ctx.lineTo(leftKneeX, leftKneeY);
    ctx.lineTo(leftFootX, leftFootY);
    ctx.moveTo(x + 8, y + 42);
    ctx.lineTo(rightKneeX, rightKneeY);
    ctx.lineTo(rightFootX, rightFootY);
    ctx.stroke();

    roundedRect(x - 10, y + 14, 30, 34, 10, "#72e0c1");
    ctx.fillStyle = "#ffcf9c";
    ctx.beginPath();
    ctx.arc(x + 5, y + 5, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#283253";
    ctx.beginPath();
    ctx.arc(x + 3, y + 2, 15, Math.PI, Math.PI * 2);
    ctx.lineTo(x + 18, y + 6);
    ctx.lineTo(x - 11, y + 7);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.arc(x + 10, y + 5, 1.8, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  function drawGround(now, delta) {
    ctx.fillStyle = "#261b4d";
    ctx.fillRect(0, GROUND_Y, WIDTH, HEIGHT - GROUND_Y);

    const gapShimmer = 0.22 + 0.12 * Math.sin(now * 0.004);
    ctx.fillStyle = `rgba(98, 226, 176, ${gapShimmer.toFixed(2)})`;
    [238, 508, 778].forEach((gapX) => {
      ctx.fillRect(gapX, GROUND_Y + 14, 26, 4);
    });

    GROUND_AREAS.forEach((area) => {
      roundedRect(area.x, GROUND_Y, area.width, HEIGHT - GROUND_Y, 8, "#55408b");
      roundedRect(area.x, GROUND_Y, area.width, 8, 4, area.trim);
      ctx.fillStyle = "rgba(189, 174, 255, 0.3)";
      ctx.fillRect(area.x + 12, GROUND_Y + 18, area.width - 24, 3);
    });

    ctx.fillStyle = "rgba(255, 255, 255, 0.38)";
    const offset = (now * 0.16) % 80;
    GROUND_AREAS.forEach((area) => {
      for (let x = area.x - offset; x < area.x + area.width; x += 80) {
        if (x >= area.x && x + 35 <= area.x + area.width) {
          ctx.fillRect(x, GROUND_Y + 38, 35, 3);
          ctx.fillRect(x + 25, GROUND_Y + 58, 18, 3);
        }
      }
    });
  }

  function drawFeedback() {
    const message = feedback === "correct"
      ? "NICE! +10 POINTS"
      : feedback === "time"
        ? "TIME'S UP!"
        : "GOOD TRY! KEEP GOING!";
    const color = feedback === "correct" ? "#8af3d0" : "#ff9baa";
    drawText(message, 500, 373, 15, color, "center", 800);
  }

  function drawHeart(x, y, color) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(0.75, 0.75);
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, 11);
    ctx.bezierCurveTo(-22, -3, -11, -16, 0, -7);
    ctx.bezierCurveTo(11, -16, 22, -3, 0, 11);
    ctx.fill();
    ctx.restore();
  }

  function drawText(text, x, y, size, color, align, weight) {
    ctx.fillStyle = color;
    ctx.font = `${weight} ${size}px Inter, ui-sans-serif, system-ui, sans-serif`;
    ctx.textAlign = align;
    ctx.textBaseline = "middle";
    ctx.fillText(text, x, y);
  }

  function roundedRect(x, y, width, height, radius, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.roundRect(x, y, width, height, radius);
    ctx.fill();
  }

  function roundedRectStroke(x, y, width, height, radius) {
    ctx.beginPath();
    ctx.roundRect(x, y, width, height, radius);
    ctx.stroke();
  }

  function frame(now) {
    if (inLevelSelection) {
      lastFrame = now;
      requestAnimationFrame(frame);
      return;
    }

    const delta = paused ? 0 : Math.min(now - lastFrame, 50);
    lastFrame = now;
    const gameNow = paused ? pausedGameTime : now - gameTimeOffset;
    if (paused) draw(gameNow, 0);
    else update(gameNow, delta);
    syncHud(gameNow);
    requestAnimationFrame(frame);
  }

  function movementAction(event) {
    if (event.code === "Space") return "jump";
    const key = event.key.toLowerCase();
    if (key === "arrowleft" || key === "a") return "left";
    if (key === "arrowright" || key === "d") return "right";
    if (key === "arrowup" || key === "w") return "jump";
    return null;
  }

  document.addEventListener("keydown", (event) => {
    unlockAudio();
    const targetIsButton = event.target instanceof Element && event.target.closest("button");
    if (event.key === "Enter" && gameOver && !targetIsButton) {
      event.preventDefault();
      restart();
      return;
    }

    if (targetIsButton) return;

    if (paused) {
      if (event.key === "Escape") setPaused(false);
      return;
    }

    if (activeZone && !feedback &&
      (event.key === "ArrowLeft" || event.key === "ArrowRight")) {
      event.preventDefault();
      const direction = event.key === "ArrowRight" ? 1 : -1;
      selectedIndex = (selectedIndex + direction + ANSWERS.length) % ANSWERS.length;
      return;
    }

    if (activeZone && event.key === "Enter") {
      event.preventDefault();
      chooseAnswer(selectedIndex);
      return;
    }

    const action = movementAction(event);
    if (action) {
      event.preventDefault();
      if (activeZone) return;
      if (action === "jump" && !event.repeat && !gameOver) {
        const now = gameTime();
        if (player.onGround) {
          player.vy = -JUMP_SPEED;
          player.onGround = false;
          player.platform = null;
          playSound("jump");
          spawnParticles(player.x + player.width / 2, player.y + player.height, "#dce6ff", 6);
        } else if (now < extraJumpUntil && player.extraJumpAvailable) {
          player.vy = -JUMP_SPEED;
          player.extraJumpAvailable = false;
          playSound("jump");
          spawnParticles(player.x + player.width / 2, player.y + player.height, "#72e0c1", 8);
        }
      }
      inputKeys.add(action);
      return;
    }

    if (/^[1-4]$/.test(event.key)) {
      chooseAnswer(Number(event.key) - 1);
    }
  });

  document.addEventListener("keyup", (event) => {
    const action = movementAction(event);
    if (action) inputKeys.delete(action);
  });

  window.addEventListener("blur", () => inputKeys.clear());

  canvas.addEventListener("pointerdown", (event) => {
    unlockAudio();
    const bounds = canvas.getBoundingClientRect();
    const x = (event.clientX - bounds.left) * WIDTH / bounds.width;
    const y = (event.clientY - bounds.top) * HEIGHT / bounds.height;

    if (gameOver) {
      restart();
      return;
    }
    if (paused) return;

    const index = ANSWERS.findIndex((card) =>
      x >= card.x && x <= card.x + card.width &&
      y >= card.y && y <= card.y + card.height
    );
    chooseAnswer(index);
  });

  hud.levelSelect.querySelectorAll("[data-start-level]").forEach((button) => {
    button.addEventListener("click", () => startLevel(Number(button.dataset.startLevel)));
  });
  hud.nextLevel.addEventListener("click", continueToNextLevel);
  hud.levelMenu.addEventListener("click", openLevelSelection);
  hud.chooseLevel.addEventListener("click", openLevelSelection);
  hud.pause.addEventListener("click", () => setPaused(true));
  hud.resume.addEventListener("click", () => setPaused(false));
  hud.restart.addEventListener("click", restart);
  hud.sound.addEventListener("click", () => setSoundEnabled(!soundEnabled));
  hud.playAgain.addEventListener("click", restart);

  applyPlatformLayout(LEVEL_CONFIGS[3]);
  syncLevelSelection();
  syncHud(gameTime());
  requestAnimationFrame(frame);
})();