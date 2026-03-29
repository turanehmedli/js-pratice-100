const socket = new WebSocket("ws://172.30.208.145:3001")
 
let players = {}
let enemies = []
let platforms = []
let myId = null
 
socket.onmessage = event => {
    const data = JSON.parse(event.data)
    if (data.type === "init") {
        myId = data.id
        players = data.players
        enemies = data.enemies
        platforms = data.platforms
    }
    if (data.type === "state") {
        players = data.players
        enemies = data.enemies
        platforms = data.platforms
    }
}
 
const canvas = document.getElementById("game")
const ctx = canvas.getContext('2d')
canvas.width = 1500
canvas.height = 500
 
const player = {
    x: 100,
    y: 300,
    width: 40,
    height: 50,
    vx: 0,
    vy: 0,
    speed: 5,
    jumpPower: 14,
    grounded: false
}
 
let gravity = 0.6
let cameraX = 0
let gameOver = false
const keys = {}
 
function isColliding(a, b) {
    return a.x < b.x + b.width &&
        a.x + a.width > b.x &&
        a.y < b.y + b.height &&
        a.y + a.height > b.y
}
 
function update() {
    if (gameOver) return
 
    player.vx = 0
    if (keys["arrowleft"] || keys["a"]) {
        player.vx = -player.speed
    }
    if (keys["arrowright"] || keys["d"]) {
        player.vx = player.speed
    }
 
    player.x += player.vx
    player.vy += gravity
    player.y += player.vy
 
    player.grounded = false
    platforms.forEach(p => {
        if (player.x + player.width > p.x &&
            player.x < p.x + p.width &&
            player.y + player.height > p.y &&
            player.y + player.height < p.y + p.height + player.vy
        ) {
            player.y = p.y - player.height
            player.vy = 0
            player.grounded = true
        }
    })
 
    enemies.forEach(enemy => {
        if (isColliding(player, enemy)) {
            if (player.vy > 0 && player.y + player.height - enemy.y < 20) {
                socket.send(JSON.stringify({ type: "enemyKilled", enemyId: enemy.id }))
                player.vy = -10
            } else {
                gameOver = true
            }
        }
    })
 
    cameraX = player.x - 200
 
    if (player.y > canvas.height) {
        gameOver = true
    }
 
    if (socket.readyState === 1) {
        socket.send(JSON.stringify({ type: "move", x: player.x, y: player.y }))
    }
}
 
function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height)
 
    ctx.save()
    ctx.translate(-cameraX, 0)
 
    // platforms
    ctx.fillStyle = "green"
    platforms.forEach(p => ctx.fillRect(p.x, p.y, p.width, p.height))
 
    // enemies
    ctx.fillStyle = "red"
    enemies.forEach(e => ctx.fillRect(e.x, e.y, e.width, e.height))
 
    // self
    ctx.fillStyle = "blue"
    ctx.fillRect(player.x, player.y, player.width, player.height)
 
    Object.keys(players).forEach(id => {
        if (id === myId) return
        const p = players[id]
        ctx.fillStyle = "purple"
        ctx.fillRect(p.x, p.y, 40, 50)
    })
 
    ctx.restore()
 
    if (gameOver) {
        ctx.fillStyle = "black"
        ctx.font = "40px Arial"
        ctx.fillText("GAME OVER", canvas.width / 2 - 120, canvas.height / 2)
        ctx.font = "20px Arial"
        ctx.fillText("Press R to restart", canvas.width / 2 - 90, canvas.height / 2 + 40)
    }
}
 
function gameLoop() {
    update()
    draw()
    requestAnimationFrame(gameLoop)
}
 
document.addEventListener("keydown", e => {
    keys[e.key.toLowerCase()] = true
    if (e.key === " " || e.key === "ArrowUp" || e.key.toLowerCase() === "w" && player.grounded) {
        player.vy = -player.jumpPower
        player.grounded = false
    }
    if (e.key.toLowerCase() === 'r' && gameOver) {
        location.reload()
    }
})
 
document.addEventListener("keyup", e => {
    keys[e.key.toLowerCase()] = false
})
 
gameLoop()