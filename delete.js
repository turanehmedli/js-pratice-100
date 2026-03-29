const canvas = document.getElementById("game");
const settingBtn = document.getElementById("settingBtn");
const settingCtn = document.getElementById("settingCtn");
const musicVol = document.getElementById("musicVol");
const musRange = document.getElementById("musRange");
const jumpVol = document.getElementById("jumpVol");
const jumpRange = document.getElementById("jumpRange");
const ctx = canvas.getContext("2d");

let isOpen = false;

settingBtn.addEventListener("click", () => {
  isOpen = !isOpen;

  if (isOpen) {
    settingCtn.classList.remove("hidden");
  } else {
    settingCtn.classList.add("hidden");
  }
});

const bgMusic = new Audio(
  "./music/hitslab-gaming-game-video-game-music-474671.mp3",
);
bgMusic.loop = true;
canvas.width = 1300;
canvas.height = 693;

const jumpSound = new Audio("./music/dragon-studio-cartoon-jump-463196.mp3");
jumpSound.volume = jumpVol.value / 100;

musicVol.addEventListener("input", musicValue);
jumpVol.addEventListener("input", jumpValue);

const savedMusicVolume = localStorage.getItem("musicVolume");

if (savedMusicVolume !== null) {
  musicVol.value = savedMusicVolume;
  musRange.innerText = savedMusicVolume;
  bgMusic.volume = savedMusicVolume / 100;
}

function musicValue() {
  const musicVal = musicVol.value;
  bgMusic.volume = musicVal / 100;
  musRange.innerText = musicVal;

  localStorage.setItem("musicVolume", musicVal);
}

function jumpValue() {
  const jumpVal = jumpVol.value;
  jumpSound.volume = jumpVal / 100;
  jumpRange.innerText = jumpVal;
}

const player = {
  x: 100,
  y: 300,
  width: 40,
  height: 50,
  vx: 0,
  vy: 0,
  speed: 5,
  jumpPower: 20,
  grounded: false,
};

let gravity = 0.6;
let cameraX = 0;
let gameOver = false;
let score = 0;

let blurMagic = [];
let lastBlueMagicTime = 0;
const blueMagicCooldown = 3500;

let magics = [];
let lastMagicTime = 0;
const magicCooldown = 3000;

let PurpleMagic = [];
let lastPurpleMagicTime = 0;
const purpleMagicCooldown = magicCooldown + blueMagicCooldown;

const platforms = [
  { x: 0, y: 450, width: 2000, height: 50 },
  { x: 300, y: 350, width: 150, height: 20 },
  { x: 600, y: 300, width: 150, height: 20 },
  { x: 900, y: 380, width: 150, height: 20 },
  { x: 1200, y: 320, width: 150, height: 20 },
  { x: 1500, y: 300, width: 150, height: 20 },
  { x: 1800, y: 350, width: 150, height: 20 },
];

const enemies = [
  { x: 500, y: 420, width: 40, height: 30, vx: 2, platform: platforms[0] },
  { x: 1100, y: 420, width: 40, height: 30, vx: 2, platform: platforms[0] },
];

function createNumber(min, max) {
  return Math.floor(Math.random() * (max - min)) + min;
}

createBlueMagic = () => {
  const now = Date.now();

  if (now - lastBlueMagicTime < blueMagicCooldown) return;

  lastBlueMagicTime = now;

  blurMagic.push({
    x: player.x + player.width / 2 + 3,
    y: player.y + player.height / 2 + 3,
    radius: 14,
    speed: 10,
    direction: player.vx >= 0 ? 1 : -1,
  });
};

function createMagic() {
  const now = Date.now();

  if (now - lastMagicTime < magicCooldown) return;

  lastMagicTime = now;

  magics.push({
    x: player.x + player.width / 2,
    y: player.y + player.height / 2,
    radius: 10,
    speed: 8,
    direction: player.vx >= 0 ? 1 : -1,
  });
}

function spawnEnemy(platform) {
  enemies.push({
    x: createNumber(platform.x + 20, platform.x + platform.width - 40),
    y: platform.y - 30,
    width: 40,
    height: 30,
    vx: Math.random() > 0.5 ? 2 : -2,
    platform: platform,
  });
}

function spawnPlatform() {
  const lastPlatform = platforms[platforms.length - 1].x;
  const groundPlatform = Number.isInteger(platforms.length / 7);

  const newPlatform = groundPlatform
    ? { x: lastPlatform + 500, y: 450, width: 2000, height: 50 }
    : {
        x: createNumber(lastPlatform + 300, lastPlatform + 400),
        y: createNumber(200, 350),
        width: 150,
        height: 20,
      };

  platforms.push(newPlatform);

  if (platforms.length % 3 === 0) {
    spawnEnemy(newPlatform);
  }
}

function isColliding(a, b) {
  return (
    a.x < b.x + b.width &&
    a.x + a.width > b.x &&
    a.y < b.y + b.height &&
    a.y + a.height > b.y
  );
}



function createPurpleMagic() {
  const now = Date.now();
  if (now - lastPurpleMagicTime < purpleMagicCooldown) return;

  if (!canUsePurple()) return;

  lastPurpleMagicTime = now;

  PurpleMagic.push({
    x: player.x + player.width / 2,
    y: player.y + player.height / 2,
    radius: 80,
    speed: 14,
    direction: player.vx >= 0 ? 1 : -1,
  });
}

function canUsePurple() {
  return Date.now() - lastMagicTime >= magicCooldown &&
    Date.now() - lastBlueMagicTime >= blueMagicCooldown;

}

const keys = {};

function update() {
  if (player.y > canvas.height) {
    gameOver = true;
    bgMusic.currentTime = 0;
    bgMusic.pause();
    return;
  }

  if (gameOver) return;

  if (
    player.x >
    platforms[platforms.length - 1].x +
      platforms[platforms.length - 1].width -
      500
  ) {
    for (let i = 0; i < 6; i++) spawnPlatform();
  }

  player.vx = 0;
  if (keys["arrowleft"] || keys["a"]) player.vx = -player.speed;
  if (keys["arrowright"] || keys["d"]) player.vx = player.speed;

  player.x += player.vx;
  player.vy += gravity;
  player.y += player.vy;
  player.grounded = false;

  magics.forEach((magic, mIndex) => {
    magic.x += magic.speed * magic.direction;

    //dusmanla carpisma
    enemies.forEach((enemy, eIndex) => {
      if (
        magic.x + magic.radius > enemy.x &&
        magic.x - magic.radius < enemy.x + enemy.width &&
        magic.y + magic.radius > enemy.y &&
        magic.y - magic.radius < enemy.y + enemy.height
      ) {
        enemies.splice(eIndex, 1);
        magics.splice(mIndex, 1);
        score += 1;
      }
    });

    if (magic.x < cameraX || magic.x > cameraX + canvas.width) {
      magics.splice(mIndex, 1);
    }
  });

  blurMagic.forEach((bMagic, bIndex) => {
    bMagic.x += bMagic.speed * bMagic.direction;

    enemies.forEach((enemy, eIndex) => {
      if (
        bMagic.x + bMagic.radius > enemy.x &&
        bMagic.x - bMagic.radius < enemy.x + enemy.width &&
        bMagic.y + bMagic.radius > enemy.y &&
        bMagic.y - bMagic.radius < enemy.y + enemy.height
      ) {
        enemies.splice(eIndex, 1);
        blurMagic.splice(bIndex, 1);
        score += 1;
      }
    });

    if (bMagic.x < cameraX || bMagic.x > cameraX + canvas.width) {
      blurMagic.splice(bIndex, 1);
    }
  });

  PurpleMagic.forEach((pMagic, pIndex) => {
    pMagic.x += pMagic.speed * pMagic.direction;

    enemies.forEach((enemy, eIndex) => {
      if (
        pMagic.x + pMagic.radius > enemy.x &&
        pMagic.x - pMagic.radius < enemy.x + enemy.width &&
        pMagic.y + pMagic.radius > enemy.y &&
        pMagic.y - pMagic.radius < enemy.y + enemy.height
      ) {
        enemies.splice(eIndex, 1);
        PurpleMagic.splice(pIndex, 1);
        score += 2;
      }
    });

    if (pMagic.x < cameraX || pMagic.x > cameraX + canvas.width) {
      PurpleMagic.splice(pIndex, 1);
    }
  });

  platforms.forEach((platform) => {
    if (
      player.x + player.width > platform.x &&
      player.x < platform.x + platform.width &&
      player.y + player.height > platform.y &&
      player.y + player.height < platform.y + platform.height + player.vy
    ) {
      player.y = platform.y - player.height;
      player.vy = 0;
      player.grounded = true;
    }
  });

  enemies.forEach((enemy) => {
    enemy.x += enemy.vx;
    if (enemy.platform) {
      if (
        enemy.x < enemy.platform.x ||
        enemy.x + enemy.width > enemy.platform.x + enemy.platform.width
      ) {
        enemy.vx *= -1;
      }
    }

    if (isColliding(player, enemy)) {
      if (player.vy > 0 && player.y + player.height - enemy.y < 20) {
        enemy.x = -1000;
        player.vy = -10;
        score += 1;
      } else {
        gameOver = true;
        bgMusic.pause();
      }
    }
  });

  cameraX = player.x + player.width / 2 - canvas.width / 2;
}

function draw() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.save();
  ctx.translate(-cameraX, 0);

  ctx.fillStyle = "red";

  magics.forEach((magic) => {
    ctx.beginPath();
    ctx.arc(magic.x, magic.y, magic.radius, 0, Math.PI * 2);
    ctx.fill();
  });

  ctx.fillStyle = "blue";
  blurMagic.forEach((magic) => {
    ctx.beginPath();
    ctx.arc(magic.x, magic.y, magic.radius, 0, Math.PI * 2);
    ctx.fill();
  });

  ctx.fillStyle = "purple";
  PurpleMagic.forEach((magic) => {
    ctx.beginPath();
    ctx.arc(magic.x, magic.y, magic.radius, 0, Math.PI * 2);
    ctx.fill();
  });

  ctx.fillStyle = "green";
  platforms.forEach((p) => ctx.fillRect(p.x, p.y, p.width, p.height));

  ctx.fillStyle = "red";
  enemies.forEach((enemy) =>
    ctx.fillRect(enemy.x, enemy.y, enemy.width, enemy.height),
  );

  ctx.fillStyle = "blue";
  ctx.fillRect(player.x, player.y, player.width, player.height);

  ctx.restore();

  ctx.fillStyle = "black";
  ctx.font = "40px Arial";
  ctx.fillText("Score: " + score, 20, 50);

  const remaining = Math.max(0, magicCooldown - (Date.now() - lastMagicTime));
  ctx.fillStyle = remaining > 0 ? "gray" : "red";
  ctx.font = "20px Arial";
  ctx.fillText("Red F CD: " + Math.ceil(remaining / 1000), 20, 80);

  ctx.fillStyle = remaining > 0 ? "gray" : "blue";
  const blueRemaining = Math.max(
    0,
    blueMagicCooldown - (Date.now() - lastBlueMagicTime),
  );

  ctx.fillText("Blue E CD: " + Math.ceil(blueRemaining / 1000), 20, 110);

    ctx.fillStyle = canUsePurple() ? "purple" : "gray";
    const purpleRemaining = Math.max(
      0,
      purpleMagicCooldown - (Date.now() - lastPurpleMagicTime),
    );
    ctx.fillText("Purple Q CD: " + Math.ceil(purpleRemaining / 1000), 20, 140);
  

  if (gameOver) {
    ctx.fillStyle = "black";
    ctx.font = "40px Arial";
    ctx.fillText("GAME OVER: ", canvas.width / 2 - 120, canvas.height / 2);
    ctx.font = "20px Arial";
    ctx.fillText(
      "Press R to restart",
      canvas.width / 2 - 90,
      canvas.height / 2 + 40,
    );
  }
}

function gameLoop() {
  update();
  draw();
  requestAnimationFrame(gameLoop);
}

document.addEventListener("keydown", (e) => {
  keys[e.key.toLowerCase()] = true;

  if (
    (e.key === " " || e.key === "ArrowUp" || e.key.toLowerCase() === "w") &&
    player.grounded
  ) {
    player.vy = -player.jumpPower;
    player.grounded = false;
    jumpSound.currentTime = 0;
    jumpSound.play();
  }

  if (e.key.toLowerCase() === "e") {
    createBlueMagic();
  }

  if (e.key.toLowerCase() === "f") {
    createMagic();
  }

  if (e.key.toLowerCase() === "q") {
    createPurpleMagic();
  }

  if (e.key.toLowerCase() === "r" && gameOver) {
    location.reload();
  }
});

document.addEventListener("keyup", (e) => {
  keys[e.key.toLowerCase()] = false;
});

document.addEventListener("keydown", () => {
  if (bgMusic.paused && !gameOver) bgMusic.play();
});

gameLoop();
