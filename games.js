(() => {
  "use strict";

  const canvas = document.querySelector("#game");
  const ctx = canvas.getContext("2d");
  const WIDTH = canvas.width;
  const HEIGHT = canvas.height;
  const ROUND_SECONDS = 18;
  const GROUND_Y = 515;
  const ANSWERS = [
    { x: 275, y: 402, width: 157, height: 78 },
    { x: 445, y: 402, width: 157, height: 78 },
    { x: 615, y: 402, width: 157, height: 78 },
    { x: 785, y: 402, width: 157, height: 78 }
  ];

  let score = 0;
  let lives = 3;
  let streak = 0;
  let questionNumber = 1;
  let question;
  let startedAt = performance.now();
  let feedback = null;
  let feedbackUntil = 0;
  let gameOver = false;
  let lastFrame = 0;

  function makeQuestion() {
    const operation = Math.floor(Math.random() * 4);
    let left;
    let right;
    let answer;
    let symbol;

    if (operation === 0) {
      left = randomInt(12, 48);
      right = randomInt(11, 39);
      answer = left + right;
      symbol = "+";
    } else if (operation === 1) {
      left = randomInt(35, 92);
      right = randomInt(12, left - 8);
      answer = left - right;
      symbol = "−";
    } else if (operation === 2) {
      left = randomInt(3, 12);
      right = randomInt(3, 12);
      answer = left * right;
      symbol = "×";
    } else {
      right = randomInt(3, 12);
      answer = randomInt(3, 12);
      left = right * answer;
      symbol = "÷";
    }

    const options = new Set([answer]);
    while (options.size < 4) {
      const offset = randomInt(-12, 12);
      const candidate = answer + (offset === 0 ? 13 : offset);
      if (candidate >= 0) options.add(candidate);
    }

    question = {
      text: `${left} ${symbol} ${right}`,
      answer,
      options: shuffle([...options])
    };
    startedAt = performance.now();
    feedback = null;
  }

  function randomInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  function shuffle(items) {
    for (let i = items.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [items[i], items[j]] = [items[j], items[i]];
    }
    return items;
  }

  function restart() {
    score = 0;
    lives = 3;
    streak = 0;
    questionNumber = 1;
    gameOver = false;
    feedback = null;
    makeQuestion();
  }

  function chooseAnswer(index) {
    if (gameOver || feedback || index < 0 || index >= question.options.length) return;

    const correct = question.options[index] === question.answer;
    if (correct) {
      streak += 1;
      score += 100 + Math.min(streak - 1, 10) * 10;
      feedback = "correct";
    } else {
      streak = 0;
      lives -= 1;
      feedback = "wrong";
    }
    feedbackUntil = performance.now() + 700;
  }

  function update(now, delta) {
    if (!gameOver && !feedback && (now - startedAt) / 1000 >= ROUND_SECONDS) {
      lives -= 1;
      streak = 0;
      feedback = "time";
      feedbackUntil = now + 700;
    }

    if (feedback && now >= feedbackUntil) {
      if (lives <= 0) {
        gameOver = true;
      } else {
        questionNumber += 1;
        makeQuestion();
      }
    }

    draw(now, delta);
  }

  function draw(now, delta) {
    drawBackground(now);
    drawHeader(now);
    drawQuestion(now);
    drawAnswers();
    drawRunner(now);
    drawGround(now, delta);

    if (feedback) drawFeedback();
    if (gameOver) drawGameOver();
  }

  function drawBackground(now) {
    const sky = ctx.createLinearGradient(0, 0, 0, HEIGHT);
    sky.addColorStop(0, "#18234a");
    sky.addColorStop(0.58, "#293c6a");
    sky.addColorStop(1, "#526b8b");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, WIDTH, HEIGHT);

    ctx.fillStyle = "rgba(255, 230, 160, 0.9)";
    ctx.beginPath();
    ctx.arc(804, 117, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "rgba(255, 230, 160, 0.12)";
    ctx.beginPath();
    ctx.arc(804, 117, 51, 0, Math.PI * 2);
    ctx.fill();

    drawCloud(154 - (now * 0.008) % 1120, 122, 0.9);
    drawCloud(637 - (now * 0.004) % 1120, 183, 0.65);

    ctx.fillStyle = "#344a72";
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

    ctx.fillStyle = "#293d63";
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
  }

  function drawCloud(x, y, scale) {
    if (x < -100) x += 1120;
    ctx.fillStyle = "rgba(210, 224, 255, 0.2)";
    ctx.beginPath();
    ctx.ellipse(x, y, 34 * scale, 12 * scale, 0, 0, Math.PI * 2);
    ctx.ellipse(x - 19 * scale, y + 1, 17 * scale, 10 * scale, 0, 0, Math.PI * 2);
    ctx.ellipse(x + 16 * scale, y - 5, 21 * scale, 15 * scale, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawHeader(now) {
    roundedRect(28, 24, 944, 68, 18, "rgba(13, 20, 45, 0.72)");
    drawText("MATH SPRINT", 54, 53, 16, "#9db4ff", "left", 800);
    drawText("LEVEL 3", 54, 74, 12, "#dce6ff", "left", 700);
    drawText(`SCORE  ${score}`, 500, 64, 18, "#ffffff", "center", 750);
    drawText(`ROUND  ${questionNumber}`, 784, 54, 13, "#c8d5fa", "center", 700);

    for (let i = 0; i < 3; i += 1) {
      const alive = i < lives;
      drawHeart(890 + i * 24, 56, alive ? "#ff7085" : "rgba(255,255,255,0.2)");
    }

    const remaining = Math.max(0, 1 - (now - startedAt) / (ROUND_SECONDS * 1000));
    roundedRect(54, 101, 892, 7, 4, "rgba(13, 20, 45, 0.5)");
    roundedRect(54, 101, 892 * remaining, 7, 4, remaining < 0.25 ? "#ff7085" : "#71e5c1");
  }

  function drawQuestion(now) {
    drawText("SOLVE TO KEEP YOUR STREAK ALIVE", 500, 168, 13, "#b9c9f3", "center", 700);
    drawText(question.text, 500, 258, 76, "#ffffff", "center", 800);
    drawText("Pick the right answer", 500, 300, 15, "#d3ddf8", "center", 500);

    if (streak > 1) {
      drawText(`${streak} IN A ROW!`, 500, 337, 13, "#ffe18a", "center", 800);
    }
  }

  function drawAnswers() {
    ANSWERS.forEach((card, index) => {
      const selectedFeedback = feedback && question.options[index] === question.answer
        ? "correct"
        : feedback === "wrong" && question.options[index] !== question.answer
          ? null
          : null;
      let fill = "rgba(18, 30, 59, 0.88)";
      let stroke = "rgba(186, 204, 255, 0.26)";

      if (selectedFeedback === "correct") {
        fill = "#1e8e78";
        stroke = "#82f6cf";
      } else if (feedback === "wrong" && question.options[index] === question.options[selectedIndex]) {
        fill = "#a5445e";
        stroke = "#ff91a3";
      }

      roundedRect(card.x, card.y, card.width, card.height, 15, fill);
      ctx.lineWidth = 2;
      ctx.strokeStyle = stroke;
      roundedRectStroke(card.x, card.y, card.width, card.height, 15);
      drawText(String(index + 1), card.x + 23, card.y + 28, 12, "#a9bbef", "center", 800);
      drawText(String(question.options[index]), card.x + card.width / 2, card.y + 51, 25, "#ffffff", "center", 750);
    });
  }

  function drawRunner(now) {
    const running = !gameOver && !feedback;
    const bounce = running ? Math.abs(Math.sin(now / 105)) * 7 : 0;
    const x = 132;
    const y = GROUND_Y - 70 - bounce;

    ctx.fillStyle = "rgba(13, 20, 45, 0.25)";
    ctx.beginPath();
    ctx.ellipse(x + 4, GROUND_Y - 4, 36, 8, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = "#f3bb84";
    ctx.lineWidth = 9;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(x + 5, y + 40);
    ctx.lineTo(x + 1 + Math.sin(now / 90) * 8, y + 57);
    ctx.lineTo(x - 9 + Math.cos(now / 90) * 9, y + 67);
    ctx.moveTo(x + 8, y + 42);
    ctx.lineTo(x + 17 - Math.sin(now / 90) * 8, y + 57);
    ctx.lineTo(x + 28 - Math.cos(now / 90) * 9, y + 67);
    ctx.stroke();

    ctx.fillStyle = "#72e0c1";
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
    ctx.fillStyle = "#283253";
    ctx.beginPath();
    ctx.arc(x + 10, y + 5, 1.8, 0, Math.PI * 2);
    ctx.fill();

    drawText("SPRINTER", x + 5, GROUND_Y + 18, 10, "#d4e4ff", "center", 700);
  }

  function drawGround(now, delta) {
    ctx.fillStyle = "#1c294a";
    ctx.fillRect(0, GROUND_Y, WIDTH, HEIGHT - GROUND_Y);
    ctx.fillStyle = "#70dfbd";
    ctx.fillRect(0, GROUND_Y, WIDTH, 5);
    ctx.fillStyle = "rgba(144, 172, 221, 0.23)";
    const offset = (now * 0.16) % 80;
    for (let x = -offset; x < WIDTH; x += 80) {
      ctx.fillRect(x, GROUND_Y + 27, 35, 3);
      ctx.fillRect(x + 25, GROUND_Y + 49, 18, 3);
    }
  }

  function drawFeedback() {
    const message = feedback === "correct"
      ? "NICE! + POINTS"
      : feedback === "time"
        ? "TIME'S UP!"
        : "NOT QUITE!";
    const color = feedback === "correct" ? "#8af3d0" : "#ff9baa";
    drawText(message, 500, 373, 15, color, "center", 800);
  }

  function drawGameOver() {
    ctx.fillStyle = "rgba(9, 14, 31, 0.72)";
    ctx.fillRect(0, 0, WIDTH, HEIGHT);
    roundedRect(292, 186, 416, 222, 24, "#202c50");
    drawText("SPRINT OVER", 500, 252, 17, "#9db4ff", "center", 800);
    drawText(`Final score: ${score}`, 500, 305, 32, "#ffffff", "center", 800);
    drawText("Press ENTER or click to run it back", 500, 353, 14, "#d3ddf8", "center", 500);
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
    const delta = Math.min(now - lastFrame, 50);
    lastFrame = now;
    update(now, delta);
    requestAnimationFrame(frame);
  }

  document.addEventListener("keydown", (event) => {
    if (event.key === "Enter" && gameOver) {
      restart();
      return;
    }

    if (/^[1-4]$/.test(event.key)) {
      chooseAnswer(Number(event.key) - 1);
    }
  });

  canvas.addEventListener("pointerdown", (event) => {
    const bounds = canvas.getBoundingClientRect();
    const x = (event.clientX - bounds.left) * WIDTH / bounds.width;
    const y = (event.clientY - bounds.top) * HEIGHT / bounds.height;

    if (gameOver) {
      restart();
      return;
    }

    const index = ANSWERS.findIndex((card) =>
      x >= card.x && x <= card.x + card.width &&
      y >= card.y && y <= card.y + card.height
    );
    chooseAnswer(index);
  });

  let selectedIndex = -1;
  const originalChooseAnswer = chooseAnswer;
  chooseAnswer = function chooseAnswerWithFeedback(index) {
    selectedIndex = index;
    originalChooseAnswer(index);
  };

  makeQuestion();
  requestAnimationFrame(frame);
})();