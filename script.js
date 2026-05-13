// Game Configuration
const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

canvas.width = 800;
canvas.height = 500;

let gameRunning = false;
let score = 0;
let lives = 3;
let targetScore = 30;
let animationId = null;

const player = {
    x: canvas.width / 2 - 25,
    y: canvas.height - 60,
    width: 50,
    height: 50,
    speed: 7
};

let collectibles = [];
let obstacles = [];

const funnyMessages = [
    "✨ Compiling Friendship... ✨",
    "🎂 Loading Birthday Protocol... 🎂",
    "😂 Too Much Awesomeness Detected! 😂",
    "🎯 Mission: Protect the Cake! 🎯",
    "🔧 Debugging Happiness... 🔧",
    "🎁 Opening Gift Box... 🎁",
    "⚡ Birthday Magic Activated! ⚡",
    "🍰 Cake Protection Mode: ON 🍰",
    "💖 Friendship Variables Loaded! 💖",
    "🎮 Game of Love Started! 🎮"
];

let currentMessageIndex = 0;
let messageTimeout = null;
let audioContext = null;

const keys = {};

function initAudio() {
    if (audioContext) return;
    audioContext = new (window.AudioContext || window.webkitAudioContext)();
}

function playSound(frequency, duration, type = 'sine') {
    if (!audioContext) return;
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);
    oscillator.type = type;
    oscillator.frequency.value = frequency;
    gainNode.gain.value = 0.2;
    oscillator.start();
    gainNode.gain.exponentialRampToValueAtTime(0.00001, audioContext.currentTime + duration);
    oscillator.stop(audioContext.currentTime + duration);
}

function changeFunnyMessage() {
    if (!gameRunning) return;
    currentMessageIndex = (currentMessageIndex + 1) % funnyMessages.length;
    const messageDiv = document.getElementById('funnyMessage');
    if (messageDiv) {
        messageDiv.style.animation = 'none';
        messageDiv.offsetHeight;
        messageDiv.style.animation = 'slideInOut 0.5s ease';
        messageDiv.textContent = funnyMessages[currentMessageIndex];
    }
    messageTimeout = setTimeout(changeFunnyMessage, 4000 + Math.random() * 2000);
}

function spawnCollectible() {
    if (!gameRunning) return;
    const types = ['candle', 'gift', 'coin'];
    const type = types[Math.floor(Math.random() * types.length)];
    const emojis = { candle: '🕯️', gift: '🎁', coin: '🪙' };
    collectibles.push({
        x: Math.random() * (canvas.width - 30),
        y: -30,
        width: 30,
        height: 30,
        type: type,
        emoji: emojis[type],
        points: type === 'coin' ? 2 : 1
    });
}

function spawnObstacle() {
    if (!gameRunning) return;
    const types = ['bug', 'error', 'assignment'];
    const type = types[Math.floor(Math.random() * types.length)];
    const emojis = { bug: '🐛', error: '❌', assignment: '📝' };
    obstacles.push({
        x: Math.random() * (canvas.width - 30),
        y: -30,
        width: 30,
        height: 30,
        type: type,
        emoji: emojis[type]
    });
}

function updateGame() {
    if (!gameRunning) return;
    
    if (keys['ArrowLeft'] || keys['a']) {
        player.x = Math.max(0, player.x - player.speed);
    }
    if (keys['ArrowRight'] || keys['d']) {
        player.x = Math.min(canvas.width - player.width, player.x + player.speed);
    }
    
    for (let i = 0; i < collectibles.length; i++) {
        collectibles[i].y += 3;
        if (collectibles[i].y + collectibles[i].height > player.y &&
            collectibles[i].y < player.y + player.height &&
            collectibles[i].x + collectibles[i].width > player.x &&
            collectibles[i].x < player.x + player.width) {
            score += collectibles[i].points;
            playSound(880, 0.2);
            updateScore();
            collectibles.splice(i, 1);
            i--;
            if (score >= targetScore) winGame();
        } else if (collectibles[i].y > canvas.height) {
            collectibles.splice(i, 1);
            i--;
        }
    }
    
    for (let i = 0; i < obstacles.length; i++) {
        obstacles[i].y += 4;
        if (obstacles[i].y + obstacles[i].height > player.y &&
            obstacles[i].y < player.y + player.height &&
            obstacles[i].x + obstacles[i].width > player.x &&
            obstacles[i].x < player.x + player.width) {
            lives--;
            playSound(220, 0.3, 'sawtooth');
            updateLives();
            obstacles.splice(i, 1);
            i--;
            if (lives <= 0) gameOver();
        } else if (obstacles[i].y > canvas.height) {
            obstacles.splice(i, 1);
            i--;
        }
    }
}

function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    ctx.shadowBlur = 15;
    ctx.shadowColor = '#ff0066';
    ctx.font = '45px Arial';
    ctx.fillStyle = '#fff';
    ctx.fillText('🎂', player.x + 5, player.y + 38);
    
    for (let item of collectibles) {
        ctx.shadowBlur = 10;
        ctx.shadowColor = '#ffcc00';
        ctx.font = '30px Arial';
        ctx.fillText(item.emoji, item.x + 5, item.y + 25);
    }
    
    for (let obs of obstacles) {
        ctx.shadowBlur = 10;
        ctx.shadowColor = '#ff0000';
        ctx.font = '30px Arial';
        ctx.fillText(obs.emoji, obs.x + 5, obs.y + 25);
    }
    
    ctx.shadowBlur = 0;
}

function updateScore() {
    document.getElementById('score').textContent = score;
}

function updateLives() {
    document.getElementById('lives').textContent = lives;
}

function gameOver() {
    gameRunning = false;
    if (animationId) cancelAnimationFrame(animationId);
    alert('Game Over! 🎂 Try again to save the cake!');
    showStartScreen();
}

function winGame() {
    gameRunning = false;
    if (animationId) cancelAnimationFrame(animationId);
    playSound(523.25, 0.3);
    setTimeout(() => playSound(587.33, 0.3), 100);
    setTimeout(() => playSound(659.25, 0.3), 200);
    setTimeout(() => playSound(783.99, 0.5), 300);
    
    document.getElementById('gameScreen').style.display = 'none';
    document.getElementById('winScreen').style.display = 'block';
}

function gameLoop() {
    if (!gameRunning) return;
    updateGame();
    draw();
    animationId = requestAnimationFrame(gameLoop);
}

function startGame() {
    gameRunning = true;
    score = 0;
    lives = 3;
    collectibles = [];
    obstacles = [];
    player.x = canvas.width / 2 - 25;
    
    updateScore();
    updateLives();
    
    if (window.spawnInterval1) clearInterval(window.spawnInterval1);
    if (window.spawnInterval2) clearInterval(window.spawnInterval2);
    
    window.spawnInterval1 = setInterval(() => { if (gameRunning) spawnCollectible(); }, 700);
    window.spawnInterval2 = setInterval(() => { if (gameRunning) spawnObstacle(); }, 1100);
    
    if (messageTimeout) clearTimeout(messageTimeout);
    changeFunnyMessage();
    
    if (animationId) cancelAnimationFrame(animationId);
    gameLoop();
}

function showStartScreen() {
    document.getElementById('startScreen').style.display = 'block';
    document.getElementById('gameScreen').style.display = 'none';
    document.getElementById('winScreen').style.display = 'none';
    if (window.spawnInterval1) clearInterval(window.spawnInterval1);
    if (window.spawnInterval2) clearInterval(window.spawnInterval2);
    if (messageTimeout) clearTimeout(messageTimeout);
}

function showSecretMessage() {
    const secretDiv = document.getElementById('secretMessage');
    secretDiv.innerHTML = '🎯 Future captain, Inshallah! 🚀✨';
    secretDiv.style.display = 'block';
    playSound(659.25, 0.5);
}

// Photo Upload Handler
document.getElementById('friendPhoto').addEventListener('change', function(e) {
    const file = e.target.files[0];
    if (file) {
        const reader = new FileReader();
        reader.onload = function(event) {
            const photoPreview = document.getElementById('photoPreview');
            photoPreview.innerHTML = `<img src="${event.target.result}" alt="Friend's Photo">`;
            
            const customContainer = document.getElementById('customPhotoContainer');
            customContainer.innerHTML = `
                <div style="margin: 20px auto; text-align: center;">
                    <img src="${event.target.result}" style="width: 200px; height: 200px; border-radius: 50%; border: 4px solid gold; box-shadow: 0 0 30px rgba(255,215,0,0.5);">
                    <p style="color: gold; margin-top: 10px;">✨ Mrr...Needo ✨</p>
                </div>
            `;
        };
        reader.readAsDataURL(file);
    }
});

document.getElementById('photoLabel')?.addEventListener('click', () => {
    document.getElementById('friendPhoto').click();
});

// Event Listeners
document.getElementById('startBtn').addEventListener('click', () => {
    initAudio();
    if (audioContext && audioContext.state === 'suspended') audioContext.resume();
    document.getElementById('startScreen').style.display = 'none';
    document.getElementById('gameScreen').style.display = 'block';
    startGame();
});

document.getElementById('secretBtn').addEventListener('click', showSecretMessage);
document.getElementById('playAgainBtn').addEventListener('click', () => {
    document.getElementById('winScreen').style.display = 'none';
    document.getElementById('startScreen').style.display = 'block';
});

document.addEventListener('keydown', (e) => {
    keys[e.key] = true;
    if (e.key === 'ArrowLeft' || e.key === 'ArrowRight' || e.key === 'a' || e.key === 'd') {
        e.preventDefault();
    }
});

document.addEventListener('keyup', (e) => { keys[e.key] = false; });

document.querySelectorAll('.move-btn').forEach(btn => {
    btn.addEventListener('touchstart', (e) => {
        const dir = btn.dataset.dir;
        keys[dir === 'left' ? 'ArrowLeft' : 'ArrowRight'] = true;
        e.preventDefault();
    });
    btn.addEventListener('touchend', (e) => {
        const dir = btn.dataset.dir;
        keys[dir === 'left' ? 'ArrowLeft' : 'ArrowRight'] = false;
        e.preventDefault();
    });
    btn.addEventListener('mousedown', () => {
        const dir = btn.dataset.dir;
        keys[dir === 'left' ? 'ArrowLeft' : 'ArrowRight'] = true;
    });
    btn.addEventListener('mouseup', () => {
        const dir = btn.dataset.dir;
        keys[dir === 'left' ? 'ArrowLeft' : 'ArrowRight'] = false;
    });
});

showStartScreen();