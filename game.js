let canvas;
let ctx;
let world;
const keys = {};

let player;
const camera = { x: 0 };

function initPlayer() {
  player = {
    x: 40,
    y: 120,
    w: 14,
    h: 23,
    vx: 0,
    vy: 0,
    speed: 1.5,
    jump: 3.9,
    onGround: false,
    win: false,
  };
}

const platforms = [
  { x: 0, y: 150, w: 220, h: 30 },    // Start
  { x: 250, y: 125, w: 55, h: 12 },   // +250, up 25
  { x: 320, y: 100, w: 60, h: 12 },   // +70, up 25
  { x: 400, y: 130, w: 55, h: 12 },   // +80, down 30
  { x: 475, y: 105, w: 60, h: 12 },   // +75, up 25
  { x: 555, y: 135, w: 55, h: 12 },   // +80, down 30
  { x: 630, y: 110, w: 60, h: 12 },   // +75, up 25
  { x: 710, y: 140, w: 55, h: 12 },   // +80, down 30
  { x: 785, y: 115, w: 60, h: 12 },   // +75, up 25
  { x: 865, y: 145, w: 55, h: 12 },   // +80, down 30
  { x: 940, y: 120, w: 80, h: 12 },   // +75, up 25
  { x: 1040, y: 150, w: 120, h: 30 }, // +100, down 30 (wide platform)
  { x: 1160, y: 125, w: 55, h: 12 },  // +120, up 25
  { x: 1235, y: 140, w: 55, h: 12 },  // +75, down 15
  { x: 1310, y: 120, w: 70, h: 12 },  // +75, up 20
  { x: 1380, y: 128, w: 50, h: 12 },  // +70, down 8 (final platform)
];

const freezer = {
  x: 1410,
  y: 114,
  w: 42,
  h: 36,
};

function rectsOverlap(a, b) {
  return (
    a.x < b.x + b.w &&
    a.x + a.w > b.x &&
    a.y < b.y + b.h &&
    a.y + a.h > b.y
  );
}

function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

function resetGame() {
  initPlayer();
}

function handleInput() {
  if (player.win) return;

  const left = keys.ArrowLeft || keys.a;
  const right = keys.ArrowRight || keys.d;
  const jump = keys.ArrowUp || keys.w || keys[' '];

  player.vx = 0;
  if (left) player.vx = -player.speed;
  if (right) player.vx = player.speed;

  if (jump && player.onGround) {
    player.vy = -player.jump;
    player.onGround = false;
  }
}

function solveCollisions() {
  const prevX = player.x;
  const prevY = player.y;

  player.x += player.vx;
  for (const platform of platforms) {
    if (rectsOverlap(player, platform)) {
      if (prevX + player.w <= platform.x + 1) {
        player.x = platform.x - player.w;
      } else if (prevX >= platform.x + platform.w - 1) {
        player.x = platform.x + platform.w;
      }
    }
  }

  player.y += player.vy;
  player.onGround = false;

  for (const platform of platforms) {
    if (rectsOverlap(player, platform)) {
      if (prevY + player.h <= platform.y + 2) {
        player.y = platform.y - player.h;
        player.vy = 0;
        player.onGround = true;
      } else if (prevY >= platform.y + platform.h - 2) {
        player.y = platform.y + platform.h;
        player.vy = 0;
      }
    }
  }
}

function update() {
  if (!player.win) {
    handleInput();
    player.vy += 0.18;
    solveCollisions();

    if (player.y > canvas.height + 40) {
      resetGame();
    }

    camera.x = clamp(player.x - 120, 0, world.width - canvas.width);

    if (rectsOverlap(player, freezer)) {
      player.win = true;
      player.vx = 0;
      player.vy = 0;
    }
  }
}

function drawBackground() {
  const sky = ctx.createLinearGradient(0, 0, 0, canvas.height);
  sky.addColorStop(0, '#7dd3fc');
  sky.addColorStop(0.7, '#fef3c7');
  sky.addColorStop(1, '#facc15');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.fillStyle = '#fbbf24';
  ctx.fillRect(255, 16, 18, 18);

  ctx.fillStyle = 'rgba(255,255,255,0.7)';
  for (const cloud of [
    { x: 30, y: 28, w: 24 },
    { x: 120, y: 20, w: 18 },
    { x: 180, y: 35, w: 22 },
    { x: 230, y: 24, w: 20 },
  ]) {
    ctx.fillRect(cloud.x, cloud.y, cloud.w, 8);
    ctx.fillRect(cloud.x + 4, cloud.y - 4, cloud.w - 8, 8);
  }

  const seaY = 120;
  ctx.fillStyle = '#38bdf8';
  ctx.fillRect(0, seaY, canvas.width, canvas.height - seaY);

  ctx.fillStyle = '#f7d77b';
  ctx.fillRect(0, 150, canvas.width, 30);
  ctx.fillStyle = '#eab308';
  ctx.fillRect(0, 149, canvas.width, 2);

  for (let i = 0; i < 20; i++) {
    const x = (i * 26 - camera.x * 0.3) % (canvas.width + 30);
    ctx.fillStyle = 'rgba(255,255,255,0.3)';
    ctx.fillRect(x, 128 + (i % 3) * 3, 12, 2);
  }
}

function drawPlatforms() {
  for (const platform of platforms) {
    const x = platform.x - camera.x;
    ctx.fillStyle = '#8b5e3c';
    ctx.fillRect(x, platform.y, platform.w, platform.h);
    ctx.fillStyle = '#5b3d2a';
    ctx.fillRect(x, platform.y + platform.h - 2, platform.w, 2);
  }
}

function drawFreezer() {
  const x = freezer.x - camera.x;
  ctx.fillStyle = '#dbeafe';
  ctx.fillRect(x, freezer.y, freezer.w, freezer.h);
  ctx.fillStyle = '#60a5fa';
  ctx.fillRect(x + 6, freezer.y + 6, freezer.w - 12, freezer.h - 12);
  ctx.fillStyle = '#1e3a8a';
  ctx.fillRect(x + 14, freezer.y + 13, 12, 16);
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(x + 19, freezer.y + 4, 5, 6);
}

function drawPlayer() {
  const x = Math.round(player.x - camera.x);
  const y = Math.round(player.y);

  ctx.fillStyle = '#f59e0b';
  ctx.fillRect(x + 4, y + 10, 6, 8);

  ctx.fillStyle = '#fff';
  ctx.fillRect(x + 2, y + 2, 10, 6);
  ctx.fillRect(x + 1, y + 7, 12, 5);

  ctx.fillStyle = '#f9a8d4';
  ctx.fillRect(x + 1, y + 13, 12, 4);

  ctx.fillStyle = '#fca5a5';
  ctx.fillRect(x + 2, y + 17, 10, 3);

  ctx.fillStyle = '#c2410c';
  ctx.beginPath();
  ctx.moveTo(x + 3, y + 20);
  ctx.lineTo(x + 11, y + 20);
  ctx.lineTo(x + 7, y + 25);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#111827';
  ctx.fillRect(x + 3, y + 5, 1, 2);
  ctx.fillRect(x + 10, y + 5, 1, 2);
  ctx.fillStyle = '#f8fafc';
  ctx.fillRect(x + 5, y + 9, 1, 1);
  ctx.fillRect(x + 9, y + 9, 1, 1);
}

function drawWinText() {
  ctx.fillStyle = 'rgba(15, 23, 42, 0.55)';
  ctx.fillRect(40, 24, 240, 36);
  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 12px sans-serif';
  ctx.fillText('ICE CREAM SAFELY STORED!', 54, 46);
  ctx.font = '10px sans-serif';
  ctx.fillText('Press R to play again', 110, 58);
}

function render() {
  drawBackground();
  drawPlatforms();
  drawFreezer();
  drawPlayer();
  if (player.win) {
    drawWinText();
  }
}

function gameLoop() {
  update();
  render();
  requestAnimationFrame(gameLoop);
}

function init() {
  canvas = document.getElementById('game');
  if (!canvas) {
    console.error('Canvas element not found!');
    return;
  }
  ctx = canvas.getContext('2d');
  world = {
    width: 1500,
    height: canvas.height,
  };

  window.addEventListener('keydown', (event) => {
    const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
    keys[key] = true;
    if (key === 'r' && player.win) {
      resetGame();
    }
  });

  window.addEventListener('keyup', (event) => {
    const key = event.key.length === 1 ? event.key.toLowerCase() : event.key;
    keys[key] = false;
  });

  resetGame();
  gameLoop();
}

// Start game when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
