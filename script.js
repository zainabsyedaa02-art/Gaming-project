var canvas = document.getElementById("gameCanvas");
var ctx = canvas.getContext("2d");

var score = 0, lives = 3, level = 1;
var gameState = "waiting";
var animationId = null;

var paddleWidth = 100, paddleHeight = 12;
var paddleX = (canvas.width - paddleWidth) / 2;
var paddleY = canvas.height - 30;

var ballX = canvas.width / 2;
var ballY = paddleY - 20;
var ballRadius = 8;
var ballSpeedX = 4, ballSpeedY = -4;

var brickRows = 5, brickCols = 10;
var brickWidth = 52, brickHeight = 18;
var brickPadding = 6;
var brickOffsetTop = 40, brickOffsetLeft = 14;
var rowColors = ["#e94560", "#ff7043", "#f9f871", "#66bb6a", "#42a5f5"];
var bricks = [];

function buildBricks() {
  bricks = [];
  for (var r = 0; r < brickRows; r++) {
    bricks[r] = [];
    for (var c = 0; c < brickCols; c++) {
      bricks[r][c] = { alive: true };
    }
  }
}

canvas.addEventListener("mousemove", function(e) {
  var rect = canvas.getBoundingClientRect();
  paddleX = e.clientX - rect.left - paddleWidth / 2;
  if (paddleX < 0) paddleX = 0;
  if (paddleX + paddleWidth > canvas.width) paddleX = canvas.width - paddleWidth;
});

canvas.addEventListener("click", function() {
  if (gameState !== "playing") startGame();
});

function startGame() {
  score = 0; lives = 3; level = 1;
  buildBricks();
  resetBall();
  updateInfoBar();
  gameState = "playing";
  if (animationId) cancelAnimationFrame(animationId);
  gameLoop();
}

function resetBall() {
  ballX = canvas.width / 2;
  ballY = paddleY - ballRadius - 2;
  ballSpeedX = 3 + level;
  ballSpeedY = -(3 + level);
}

function updateInfoBar() {
  document.getElementById("score-display").textContent = score;
  document.getElementById("lives-display").textContent = lives;
  document.getElementById("level-display").textContent = level;
}

function drawPaddle() {
  ctx.fillStyle = "#f9f871";
  ctx.fillRect(paddleX, paddleY, paddleWidth, paddleHeight);
}

function drawBall() {
  ctx.fillStyle = "#ffffff";
  ctx.beginPath();
  ctx.arc(ballX, ballY, ballRadius, 0, Math.PI * 2);
  ctx.fill();
}

function drawBricks() {
  for (var r = 0; r < brickRows; r++) {
    for (var c = 0; c < brickCols; c++) {
      if (bricks[r][c].alive) {
        var bx = c * (brickWidth + brickPadding) + brickOffsetLeft;
        var by = r * (brickHeight + brickPadding) + brickOffsetTop;
        ctx.fillStyle = rowColors[r];
        ctx.fillRect(bx, by, brickWidth, brickHeight);
      }
    }
  }
}

function drawMessage(line1, line2) {
  ctx.fillStyle = "rgba(0,0,0,0.7)";
  ctx.fillRect(100, 150, 400, 120);
  ctx.fillStyle = "#f9f871";
  ctx.font = "bold 28px Arial";
  ctx.textAlign = "center";
  ctx.fillText(line1, 300, 200);
  ctx.fillStyle = "#ffffff";
  ctx.font = "16px Arial";
  ctx.fillText(line2, 300, 240);
  ctx.textAlign = "left";
}

function moveBall() {
  ballX += ballSpeedX;
  ballY += ballSpeedY;

  if (ballX - ballRadius < 0) { ballX = ballRadius; ballSpeedX = -ballSpeedX; }
  if (ballX + ballRadius > canvas.width) { ballX = canvas.width - ballRadius; ballSpeedX = -ballSpeedX; }
  if (ballY - ballRadius < 0) { ballY = ballRadius; ballSpeedY = -ballSpeedY; }

  if (ballY + ballRadius > canvas.height) {
    lives--;
    updateInfoBar();
    if (lives <= 0) { gameState = "gameover"; }
    else { resetBall(); }
  }
}

function checkPaddleCollision() {
  if (ballY + ballRadius >= paddleY &&
      ballY + ballRadius <= paddleY + paddleHeight + 5 &&
      ballX >= paddleX && ballX <= paddleX + paddleWidth) {
    ballSpeedY = -Math.abs(ballSpeedY);
    ballSpeedX = ((ballX - paddleX) / paddleWidth - 0.5) * 8;
  }
}

function checkBrickCollisions() {
  var allGone = true;
  for (var r = 0; r < brickRows; r++) {
    for (var c = 0; c < brickCols; c++) {
      if (bricks[r][c].alive) {
        allGone = false;
        var bx = c * (brickWidth + brickPadding) + brickOffsetLeft;
        var by = r * (brickHeight + brickPadding) + brickOffsetTop;
        if (ballX + ballRadius > bx && ballX - ballRadius < bx + brickWidth &&
            ballY + ballRadius > by && ballY - ballRadius < by + brickHeight) {
          bricks[r][c].alive = false;
          ballSpeedY = -ballSpeedY;
          score += 10;
          updateInfoBar();
        }
      }
    }
  }
  if (allGone) {
    level++;
    updateInfoBar();
    if (level > 3) { gameState = "win"; }
    else { buildBricks(); resetBall(); }
  }
}

function gameLoop() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  if (gameState === "waiting") {
    drawBricks(); drawPaddle(); drawBall();
    drawMessage("🧱 Brick Breaker", "Click to Start!");
    animationId = requestAnimationFrame(gameLoop);
    return;
  }
  if (gameState === "gameover") {
    drawMessage("💀 Game Over! Score: " + score, "Click to Try Again");
    animationId = requestAnimationFrame(gameLoop);
    return;
  }
  if (gameState === "win") {
    drawMessage("🏆 You Win! Score: " + score, "Click to Play Again");
    animationId = requestAnimationFrame(gameLoop);
    return;
  }

  drawBricks(); drawPaddle(); drawBall();
  moveBall(); checkPaddleCollision(); checkBrickCollisions();
  animationId = requestAnimationFrame(gameLoop);
}

buildBricks();
gameLoop();