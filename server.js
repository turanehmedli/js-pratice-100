import { WebSocketServer } from "ws";

const wss = new WebSocketServer({ port: 3001, host: "0.0.0.0" });

let player = {};

let platforms = [
  { x: 0, y: 450, width: 2000, height: 50 },
  { x: 300, y: 350, width: 150, height: 20 },
  { x: 600, y: 300, width: 150, height: 20 },
  { x: 900, y: 380, width: 150, height: 20 },
  { x: 1200, y: 320, width: 150, height: 20 },
];

let enemy = [
  { id: 1, x: 500, y: 420, width: 40, height: 30, vx: 2 },
  { id: 2, x: 1100, y: 420, width: 40, height: 30, vx: 2 },
];

let nextEnemyId = 3;

function getRandomInt(min, max) {
  return Math.floor(Math.random() * (max - min)) + min;
}

function spawnNextSection() {
  const lastPlatform = platforms[platforms.length - 1];
  const groundX = lastPlatform.x + lastPlatform.width;

  //add ground platform
  const ground = { x: groundX, y: 450, width: 400, height: 50 };
  platforms.push(ground);

  // add floating platform
  for (let i = 0; i < 3; i++) {
    platforms.push({
      x: groundX + getRandomInt(200, 450),
      y: getRandomInt(200, 350),
      width: 100,
      height: 20,
    });
  }

  //add enemies to spawnNextSection
  const numEnemies = getRandomInt(1, 3);

  for (let i = 0; i < numEnemies; i++) {
    enemy.push({
      id: nextEnemyId++,
      x: groundX + getRandomInt(150, 350),
      y: 420,
      width: 40,
      height: 30,
      vx: 2,
    });
  }
}

function broadcast() {
  const data = JSON.stringify({
    type: "state",
    player,
    platforms,
    enemy,
  });

  wss.clients.forEach((ws) => {
    if (ws.readyState === ws.OPEN) {
      ws.send(data);
    }
  });
}

setInterval(() => {
  //move enemies
  enemy.forEach((e) => {
    e.x += e.vx;

    //find which platform the enemy is on
    const platform = platforms.find(
      (p) =>
        e.x + e.width / 2 >= p.x &&
        e.x + e.width / 2 <= p.x + p.width &&
        Math.abs(e.y + e.height - p.y) < 5,
    );

    if (platform) {
      if (e.x < platform.x || e.x + e.width > platform.x + platform.width) {
        e.vx *= -1;
      }
    } else {
      e.vx *= -1;
    }
  });

  const lastGround = platforms[platforms.length - 1];

  for (const id in player) {
    if (player[id].x + 200 > lastGround.x + lastGround.width) {
      spawnNextSection();
      break;
    }
  }

  broadcast();
}, 1000 / 30);

wss.on("connection", (ws) => {
  const id = Math.random().toString(36).substr(2, 9);

  player[id] = { x: 100, y: 300 };

  ws.send(JSON.stringify({ type: "init", id, player, enemy, platforms }));

  ws.on("message", (msg) => {
    const data = JSON.parse(msg);
    if (data.type === "move") {
      player[id].x = data.x;
      player[id].y = data.y;
    }

    if(data.type === "enemyKilled"){
        enemy = enemy.filter(e => e.id !== data.enemyId)
    }
  });

  ws.on('close', ()=>{
    delete player[id] 
  })
});

console.log("Server running on ws://localhost:3001")
