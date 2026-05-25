const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');
const scoreElement = document.getElementById('score');
const gameOverScreen = document.getElementById('game-over-screen');

// --- GAME CONFIGURATION & GLOBALS ---
const GRAVITY = 0.6;
const FRICTION = 0.85;

// --- AUDIO CONFIGURATION ---
const bgMusic = new Audio('gamemusic.mp3'); 
bgMusic.loop = true;
bgMusic.volume = 0.4; 
bgMusic.playbackRate = 0.55;
let isMusicPlaying = false;

const jumpSound = new Audio('jump.mp3'); 
jumpSound.volume = 0.8; 
jumpSound.playbackRate=1.1;

// --- VISUAL JUICE CONFIGURATION ---
let shakeTimer = 0;
let shakeIntensity = 0;
let particles = [];
let gameTime = 0; 

// Clean PC Keyboard movement states
const keys = { right: false, left: false };
let score = 0;
let gameOver = false;
let gameWon = false; 
let gameStarted = false; 
let cameraX = 0;
let platforms = [];
let enemies = [];
let coins = []; // Floating collectables database
let player;
let levelGoal; 

// --- DYNAMIC BACKGROUND GLOBALS ---
let clouds = [];

// --- INTERACTIVE UI BOX STATES ---
let startBtnBox = { x: 0, y: 0, width: 240, height: 55 };
let selectSkinBtnBox = { x: 0, y: 0, width: 240, height: 55 };
let backToMenuBtnBox = { x: 20, y: 20, width: 120, height: 40 };

// --- NEW STATE MACHINES FOR UI NAVIGATION ---
let currentScreenState = 'START_MENU'; // Options: 'START_MENU', 'SKIN_SELECT', 'MAP_SELECT', 'PLAYING'
let campaignBeatenOnce = false; // Persistent memory unlock state

// --- NEW SKIN SYSTEM DATABASE ---
let selectedSkin = 'Classic';
const SKINS_DB = {
    'Classic':    { body: '#e45c10', pants: '#0000b8', head: '#fcb43c', eyes: '#00ffcc', description: "The Default Adventurer." },
    'Neon Knight': { body: '#ff007f', pants: '#39ff14', head: '#00ffff', eyes: '#ffffff', description: "Cyberpunk Cyber-Slayer." },
    'Golden God':  { body: '#ffd700', pants: '#b8860b', head: '#fff8dc', eyes: '#ff4500', description: "Unlocked for Masters." }
};

// --- LEVEL SYSTEM ARCHITECTURE (10 FULL INTERACTIVE LEVELS) ---
let currentLevel = 0;
const LEVELS = [
    {
        name: "Level 1: The Outskirts",
        flagX: 2200,
        backgroundColor: '#5c94fc', 
        mountainColor: '#7da2f5',
        hillColor: '#4da64d',
        platforms: [
            { x: 0, y: -60, w: 900, h: 60, type: 'ground' },
            { x: 300, y: -200, w: 40, h: 40, type: 'mystery' },
            { x: 450, y: -200, w: 80, h: 40, type: 'ground' },
            { x: 490, y: -200, w: 40, h: 40, type: 'mystery' },
            { x: 530, y: -200, w: 80, h: 40, type: 'ground' },
            { x: 1050, y: -60, w: 600, h: 60, type: 'ground' },
            { x: 1200, y: -180, w: 180, h: 40, type: 'ground' },
            { x: 1270, y: -300, w: 40, h: 40, type: 'mystery' },
            { x: 1800, y: -60, w: 1000, h: 60, type: 'ground' },
            { x: 1950, y: -170, w: 120, h: 30, type: 'ground' }
        ],
        enemies: [
            { x: 600, min: 250, max: 850 },
            { x: 1400, min: 1100, max: 1600 },
            { x: 2000, min: 1850, max: 2300 }
        ]
    },
    {
        name: "Level 2: Mushroom Canopy",
        flagX: 2500,
        backgroundColor: '#204080', 
        mountainColor: '#385898',
        hillColor: '#286838',
        platforms: [
            { x: 0, y: -60, w: 600, h: 60, type: 'ground' },
            { x: 400, y: -160, w: 120, h: 40, type: 'ground' },
            { x: 750, y: -140, w: 160, h: 30, type: 'ground' },
            { x: 810, y: -260, w: 40, h: 40, type: 'mystery' },
            { x: 1050, y: -220, w: 160, h: 30, type: 'ground' },
            { x: 1300, y: -60, w: 500, h: 60, type: 'ground' },
            { x: 1450, y: -180, w: 40, h: 40, type: 'mystery' },
            { x: 1530, y: -180, w: 40, h: 40, type: 'mystery' },
            { x: 1950, y: -60, w: 1000, h: 60, type: 'ground' },
            { x: 2100, y: -150, w: 120, h: 30, type: 'ground' },
            { x: 2250, y: -240, w: 120, h: 30, type: 'ground' }
        ],
        enemies: [
            { x: 300, min: 50, max: 550 },
            { x: 1400, min: 1320, max: 1750 },
            { x: 2050, min: 1980, max: 2200 }
        ]
    },
    {
        name: "Level 3: Fossilized Badlands",
        flagX: 2600,
        backgroundColor: '#cc7a33', 
        mountainColor: '#a6591b',
        hillColor: '#8c430d',
        platforms: [
            { x: 0, y: -60, w: 500, h: 60, type: 'ground' },
            { x: 350, y: -180, w: 80, h: 40, type: 'ground' },
            { x: 650, y: -120, w: 100, h: 200, type: 'ground' },
            { x: 850, y: -200, w: 100, h: 300, type: 'ground' },
            { x: 900, y: -340, w: 40, h: 40, type: 'mystery' },
            { x: 1100, y: -120, w: 100, h: 200, type: 'ground' },
            { x: 1350, y: -60, w: 400, h: 60, type: 'ground' },
            { x: 1500, y: -180, w: 40, h: 40, type: 'mystery' },
            { x: 1900, y: -100, w: 200, h: 40, type: 'ground' },
            { x: 2200, y: -60, w: 800, h: 60, type: 'ground' }
        ],
        enemies: [
            { x: 200, min: 50, max: 400 },
            { x: 1450, min: 1360, max: 1700 },
            { x: 2300, min: 2220, max: 2500 }
        ]
    },
    {
        name: "Level 4: Neon Cyberway",
        flagX: 2700,
        backgroundColor: '#0d001a', 
        mountainColor: '#26004d',
        hillColor: '#4d0099',
        platforms: [
            { x: 0, y: -60, w: 700, h: 60, type: 'ground' },
            { x: 250, y: -180, w: 40, h: 40, type: 'mystery' },
            { x: 400, y: -180, w: 40, h: 40, type: 'mystery' },
            { x: 550, y: -180, w: 40, h: 40, type: 'mystery' },
            { x: 850, y: -100, w: 120, h: 30, type: 'ground' },
            { x: 1050, y: -200, w: 120, h: 30, type: 'ground' },
            { x: 1250, y: -300, w: 120, h: 30, type: 'ground' },
            { x: 1500, y: -150, w: 300, h: 40, type: 'ground' },
            { x: 1950, y: -100, w: 150, h: 30, type: 'ground' },
            { x: 2200, y: -60, w: 800, h: 60, type: 'ground' }
        ],
        enemies: [
            { x: 300, min: 100, max: 650 },
            { x: 1600, min: 1520, max: 1780 },
            { x: 2400, min: 2250, max: 2600 }
        ]
    },
    {
        name: "Level 5: Overgrown Valley",
        flagX: 2800,
        backgroundColor: '#70a370', 
        mountainColor: '#4d734d',
        hillColor: '#2d402d',
        platforms: [
            { x: 0, y: -60, w: 400, h: 60, type: 'ground' },
            { x: 250, y: -160, w: 100, h: 30, type: 'ground' },
            { x: 550, y: -120, w: 60, h: 150, type: 'ground' },
            { x: 750, y: -200, w: 60, h: 250, type: 'ground' },
            { x: 950, y: -280, w: 60, h: 350, type: 'ground' },
            { x: 960, y: -400, w: 40, h: 40, type: 'mystery' },
            { x: 1150, y: -60, w: 800, h: 60, type: 'ground' },
            { x: 1350, y: -180, w: 80, h: 40, type: 'ground' },
            { x: 1650, y: -180, w: 80, h: 40, type: 'ground' },
            { x: 2100, y: -160, w: 100, h: 30, type: 'ground' },
            { x: 2350, y: -60, w: 800, h: 60, type: 'ground' }
        ],
        enemies: [
            { x: 1200, min: 1160, max: 1500 },
            { x: 1750, min: 1550, max: 1900 },
            { x: 2500, min: 2400, max: 2700 }
        ]
    },
    {
        name: "Level 6: Frozen Cascades",
        flagX: 2900,
        backgroundColor: '#d1f2a5', 
        mountainColor: '#a1dbb4',
        hillColor: '#70bda5',
        platforms: [
            { x: 0, y: -60, w: 500, h: 60, type: 'ground' },
            { x: 300, y: -180, w: 120, h: 40, type: 'ground' },
            { x: 650, y: -100, w: 80, h: 30, type: 'ground' },
            { x: 850, y: -180, w: 80, h: 30, type: 'ground' },
            { x: 1050, y: -260, w: 80, h: 30, type: 'ground' },
            { x: 1250, y: -180, w: 80, h: 30, type: 'ground' },
            { x: 1450, y: -100, w: 300, h: 50, type: 'ground' },
            { x: 1550, y: -220, w: 40, h: 40, type: 'mystery' },
            { x: 1900, y: -60, w: 400, h: 60, type: 'ground' },
            { x: 2450, y: -60, w: 900, h: 60, type: 'ground' }
        ],
        enemies: [
            { x: 200, min: 50, max: 420 },
            { x: 1550, min: 1460, max: 1720 },
            { x: 2050, min: 1920, max: 2250 }
        ]
    },
    {
        name: "Level 7: Skyward Spire",
        flagX: 3000,
        backgroundColor: '#f4f4f4', 
        mountainColor: '#dcdcdc',
        hillColor: '#b5b5b5',
        platforms: [
            { x: 0, y: -60, w: 400, h: 60, type: 'ground' },
            { x: 300, y: -150, w: 150, h: 30, type: 'ground' },
            { x: 550, y: -240, w: 150, h: 30, type: 'ground' },
            { x: 800, y: -330, w: 150, h: 30, type: 'ground' },
            { x: 850, y: -450, w: 40, h: 40, type: 'mystery' },
            { x: 1050, y: -120, w: 500, h: 40, type: 'ground' },
            { x: 1200, y: -240, w: 80, h: 40, type: 'ground' },
            { x: 1700, y: -200, w: 100, h: 30, type: 'ground' },
            { x: 1950, y: -280, w: 100, h: 30, type: 'ground' },
            { x: 2200, y: -150, w: 150, h: 30, type: 'ground' },
            { x: 2500, y: -60, w: 900, h: 60, type: 'ground' }
        ],
        enemies: [
            { x: 1150, min: 1060, max: 1500 },
            { x: 2600, min: 2520, max: 2800 }
        ]
    },
    {
        name: "Level 8: Industrial Smelter",
        flagX: 3100,
        backgroundColor: '#4a1505', 
        mountainColor: '#2b0b02',
        hillColor: '#1f0700',
        platforms: [
            { x: 0, y: -60, w: 600, h: 60, type: 'ground' },
            { x: 200, y: -180, w: 40, h: 40, type: 'mystery' },
            { x: 350, y: -180, w: 40, h: 40, type: 'mystery' },
            { x: 750, y: -80, w: 100, h: 40, type: 'ground' },
            { x: 950, y: -160, w: 100, h: 40, type: 'ground' },
            { x: 1150, y: -240, w: 100, h: 40, type: 'ground' },
            { x: 1350, y: -160, w: 100, h: 40, type: 'ground' },
            { x: 1550, y: -80, w: 300, h: 40, type: 'ground' },
            { x: 2000, y: -140, w: 200, h: 30, type: 'ground' },
            { x: 2350, y: -60, w: 1100, h: 60, type: 'ground' }
        ],
        enemies: [
            { x: 450, min: 300, max: 580 },
            { x: 1600, min: 1560, max: 1800 },
            { x: 2500, min: 2380, max: 2700 },
            { x: 2850, min: 2750, max: 3000 }
        ]
    },
    {
        name: "Level 9: Twilight Citadel",
        flagX: 3200,
        backgroundColor: '#111e38', 
        mountainColor: '#0a1224',
        hillColor: '#050a14',
        platforms: [
            { x: 0, y: -60, w: 500, h: 60, type: 'ground' },
            { x: 250, y: -180, w: 120, h: 40, type: 'ground' },
            { x: 650, y: -140, w: 50, h: 50, type: 'ground' },
            { x: 800, y: -220, w: 50, h: 50, type: 'ground' },
            { x: 950, y: -300, w: 50, h: 50, type: 'ground' },
            { x: 1100, y: -220, w: 50, h: 50, type: 'ground' },
            { x: 1250, y: -140, w: 400, h: 60, type: 'ground' },
            { x: 1350, y: -260, w: 40, h: 40, type: 'mystery' },
            { x: 1450, y: -260, w: 40, h: 40, type: 'mystery' },
            { x: 1800, y: -100, w: 120, h: 30, type: 'ground' },
            { x: 2050, y: -200, w: 120, h: 30, type: 'ground' },
            { x: 2300, y: -100, w: 120, h: 30, type: 'ground' },
            { x: 2550, y: -60, w: 1000, h: 60, type: 'ground' }
        ],
        enemies: [
            { x: 1300, min: 1260, max: 1600 },
            { x: 2650, min: 2560, max: 2850 },
            { x: 2900, min: 2800, max: 3100 }
        ]
    },
    {
        name: "Level 10: Bowser's Outpost Core",
        flagX: 3400,
        backgroundColor: '#1a1010', 
        mountainColor: '#3a2020',
        hillColor: '#5a1010',
        platforms: [
            { x: 0, y: -60, w: 400, h: 60, type: 'ground' },
            { x: 500, y: -120, w: 100, h: 30, type: 'ground' },
            { x: 700, y: -180, w: 100, h: 30, type: 'ground' },
            { x: 730, y: -300, w: 40, h: 40, type: 'mystery' },
            { x: 950, y: -120, w: 200, h: 40, type: 'ground' },
            { x: 1250, y: -200, w: 120, h: 30, type: 'ground' },
            { x: 1500, y: -120, w: 100, h: 30, type: 'ground' },
            { x: 1750, y: -60, w: 400, h: 60, type: 'ground' },
            { x: 1900, y: -180, w: 40, h: 40, type: 'mystery' },
            { x: 2250, y: -140, w: 120, h: 30, type: 'ground' },
            { x: 2450, y: -220, w: 120, h: 30, type: 'ground' },
            { x: 2650, y: -140, w: 120, h: 30, type: 'ground' },
            { x: 2900, y: -60, w: 900, h: 60, type: 'ground' }
        ],
        enemies: [
            { x: 200, min: 50, max: 350 },
            { x: 1000, min: 960, max: 1120 },
            { x: 1850, min: 1780, max: 2100 },
            { x: 3000, min: 2920, max: 3150 },
            { x: 3200, min: 3100, max: 3350 }
        ]
    }
];

// --- DYNAMIC ENGINE SCALE & INITIALIZATION ---
function initCanvasSize() {
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    generateClouds();
    resetGameEngine();
}

// --- PROCEDURAL BACKGROUND GENERATORS ---
function generateClouds() {
    clouds = [];
    for (let i = 0; i < 15; i++) {
        clouds.push({
            x: Math.random() * canvas.width * 2,
            y: Math.random() * (canvas.height * 0.4),
            size: Math.random() * 40 + 30,
            speed: Math.random() * 0.2 + 0.1
        });
    }
}

function drawProceduralBackground() {
    const currentTheme = LEVELS[currentLevel];
    if (!currentTheme) return;
    
    let skyGradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
    skyGradient.addColorStop(0, currentTheme.backgroundColor); 
    skyGradient.addColorStop(1, '#e8f0fe');
    ctx.fillStyle = skyGradient;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Parallax Mountains
    ctx.save();
    ctx.fillStyle = currentTheme.mountainColor;
    let mountainParallax = cameraX * 0.1;
    ctx.beginPath();
    for (let i = 0; i <= canvas.width + 300; i += 300) {
        let anchorX = i - (mountainParallax % 300);
        ctx.lineTo(anchorX, canvas.height - 180);
        ctx.lineTo(anchorX + 150, canvas.height - 350);
        ctx.lineTo(anchorX + 300, canvas.height - 180);
    }
    ctx.lineTo(canvas.width, canvas.height);
    ctx.lineTo(0, canvas.height);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Clouds
    ctx.save();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
    clouds.forEach(cloud => {
        cloud.x -= cloud.speed;
        let finalCloudX = (cloud.x - (cameraX * 0.25)) % (canvas.width * 2);
        if (finalCloudX < -150) cloud.x += canvas.width * 2; 

        ctx.beginPath();
        ctx.arc(finalCloudX, cloud.y, cloud.size, 0, Math.PI * 2);
        ctx.arc(finalCloudX + cloud.size * 0.6, cloud.y - cloud.size * 0.2, cloud.size * 0.8, 0, Math.PI * 2);
        ctx.arc(finalCloudX + cloud.size * 1.2, cloud.y, cloud.size * 0.6, 0, Math.PI * 2);
        ctx.fill();
    });
    ctx.restore();

    // Parallax Hills
    ctx.save();
    ctx.fillStyle = currentTheme.hillColor;
    let hillParallax = cameraX * 0.4;
    ctx.beginPath();
    ctx.moveTo(0, canvas.height);
    for (let i = 0; i <= canvas.width + 200; i += 200) {
        let anchorX = i - (hillParallax % 200);
        ctx.quadraticCurveTo(anchorX + 100, canvas.height - 140, anchorX + 200, canvas.height - 90);
    }
    ctx.lineTo(canvas.width, canvas.height);
    ctx.lineTo(0, canvas.height);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
}

// --- VISUAL JUICE CLASSES & ENGINE HELPERS ---
class Particle {
    constructor(x, y, color) {
        this.x = x;
        this.y = y;
        this.size = Math.random() * 5 + 3;
        this.velocityX = (Math.random() - 0.5) * 8;
        this.velocityY = (Math.random() - 0.5) * 8 - 3; 
        this.color = color;
        this.alpha = 1;
        this.gravity = 0.3;
    }

    update() {
        this.x += this.velocityX;
        this.y += this.velocityY;
        this.velocityY += this.gravity;
        this.alpha -= 0.03; 
    }

    draw(cameraX) {
        ctx.save();
        ctx.globalAlpha = this.alpha;
        ctx.fillStyle = this.color;
        ctx.fillRect(this.x - cameraX, this.y, this.size, this.size);
        ctx.restore();
    }
}

// --- NEW COLLECTABLE SYSTEM CLASS (COIN ACTOR) ---
class Coin {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.width = 20;
        this.height = 25;
        this.baseY = y;
        this.bobOffset = Math.random() * 100;
        this.collected = false;
    }

    update() {
        // Floating up and down smoothly
        this.y = this.baseY + Math.sin(gameTime * 0.1 + this.bobOffset) * 6;
    }

    draw(cameraX) {
        if (this.collected) return;
        ctx.save();
        ctx.fillStyle = '#ffd700'; // Pure gold sheen
        ctx.strokeStyle = '#d4af37';
        ctx.lineWidth = 2;
        
        // Draw spinning/oval dimensional look
        let spinScale = Math.abs(Math.sin(gameTime * 0.08));
        ctx.translate(this.x - cameraX + this.width / 2, this.y + this.height / 2);
        ctx.scale(spinScale, 1);
        
        ctx.beginPath();
        ctx.ellipse(0, 0, this.width / 2, this.height / 2, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
    }
}

function triggerScreenShake(duration, intensity) {
    shakeTimer = duration;
    shakeIntensity = intensity;
}

function spawnParticles(x, y, color, count = 12) {
    for (let i = 0; i < count; i++) {
        particles.push(new Particle(x, y, color));
    }
}

// --- CORE GAME ACTORS (SKIN INJECTED PLAYER) ---
class Player {
    constructor() {
        this.x = 100;
        this.y = canvas.height - 200;
        this.width = 36;
        this.height = 54;
        this.velocityX = 0;
        this.velocityY = 0;
        this.speed = 6;
        this.jumpForce = 14; 
        this.grounded = false;
        this.facingRight = true;
        this.walkCycle = 0;
    }

    executeJump() {
        if (this.grounded) {
            this.velocityY = -this.jumpForce;
            this.grounded = false;
            jumpSound.currentTime = 0;
            jumpSound.play().catch(err => console.log("SFX blocked:", err));
        }
    }

    update() {
        if (keys.right && this.velocityX < this.speed) {
            this.velocityX += 0.9;
            this.facingRight = true;
            this.walkCycle += 0.2;
        } else if (keys.left && this.velocityX > -this.speed) {
            this.velocityX -= 0.9;
            this.facingRight = false;
            this.walkCycle += 0.2;
        } else {
            this.walkCycle = 0;
        }

        this.velocityX *= FRICTION;
        this.velocityY += GRAVITY;
    }

    draw(cameraX) {
        ctx.save();
        
        let stretchX = 1;
        let stretchY = 1;
        
        if (!this.grounded) {
            stretchY = 1 + (Math.abs(this.velocityY) * 0.015);
            stretchX = 1 - (Math.abs(this.velocityY) * 0.010);
        } else if (Math.abs(this.velocityX) > 1) {
            stretchX = 1 + (Math.sin(this.walkCycle) * 0.05);
        }

        ctx.translate(this.x - cameraX + this.width / 2, this.y + this.height);
        ctx.scale(this.facingRight ? stretchX : -stretchX, stretchY);
        ctx.translate(-this.width / 2, -this.height);

        // Fetch properties dynamically based on unlocked selection engine properties
        let skin = SKINS_DB[selectedSkin];

        // Body Structure Uniform
        ctx.fillStyle = skin.body; 
        ctx.fillRect(0, 10, this.width, this.height - 10);
        
        // Pants/Overalls System
        ctx.fillStyle = skin.pants; 
        ctx.fillRect(2, 22, this.width - 6, this.height - 34);
        
        // Animated Legs
        ctx.fillStyle = '#1a1a1a';
        let legOffset = Math.sin(this.walkCycle) * 4;
        ctx.fillRect(2, this.height - 12 + (this.grounded ? Math.max(0, legOffset) : 0), 14, 12);
        ctx.fillRect(20, this.height - 12 + (this.grounded ? Math.max(0, -legOffset) : 0), 14, 12);

        // Head/Face Configuration
        ctx.fillStyle = skin.head; 
        ctx.fillRect(6, 0, this.width - 12, 18);
        ctx.fillStyle = '#333333'; 
        ctx.fillRect(16, 4, this.width - 20, 8);
        ctx.fillStyle = skin.eyes; 
        ctx.fillRect(24, 6, 6, 4);

        ctx.restore();
    }
}

class Block {
    constructor(x, y, width, height, type = 'ground') {
        this.x = x;
        this.y = y;
        this.width = width;
        this.height = height;
        this.type = type;
        this.hit = false;
    }

    draw(cameraX) {
        ctx.save();
        if (this.type === 'ground') {
            ctx.fillStyle = '#8B4513';
            ctx.fillRect(this.x - cameraX, this.y, this.width, this.height);
            
            ctx.fillStyle = '#00a800';
            ctx.fillRect(this.x - cameraX, this.y, this.width, Math.min(12, this.height));
            ctx.fillStyle = '#007000';
            for (let i = 0; i < this.width; i += 16) {
                ctx.fillRect(this.x - cameraX + i, this.y + 12, 8, 4);
            }
        } else if (this.type === 'mystery') {
            ctx.translate(this.x - cameraX + this.width / 2, this.y + this.height / 2);
            if (!this.hit) {
                let pulse = 1 + Math.sin(gameTime * 0.1) * 0.04;
                ctx.scale(pulse, pulse);
            }
            ctx.translate(-this.width / 2, -this.height / 2);

            ctx.fillStyle = this.hit ? '#555555' : '#fcb43c';
            ctx.fillRect(0, 0, this.width, this.height);
            ctx.strokeStyle = '#000000';
            ctx.lineWidth = 2;
            ctx.strokeRect(0, 0, this.width, this.height);
            
            if (!this.hit) {
                ctx.fillStyle = '#ffffff';
                ctx.fillRect(3, 3, this.width - 6, 3);
                ctx.fillRect(3, 3, 3, this.height - 6);

                ctx.fillStyle = '#000000';
                ctx.font = 'bold 22px monospace';
                ctx.fillText('?', this.width / 2 - 6, this.height / 2 + 8);
            }
        }
        ctx.restore();
    }
}

class Enemy {
    constructor(x, y, boundaryMin, boundaryMax) {
        this.x = x;
        this.y = y;
        this.width = 36;
        this.height = 36;
        this.speed = -2;
        this.boundaryMin = boundaryMin;
        this.boundaryMax = boundaryMax;
        this.alive = true;
        this.animFrame = 0;
    }

    update() {
        if (!this.alive) return;
        this.x += this.speed;
        this.animFrame += 0.15;
        if (this.x < this.boundaryMin || this.x > this.boundaryMax) {
            this.speed = -this.speed;
        }
    }

    draw(cameraX) {
        if (!this.alive) return;
        ctx.save();

        let legSquish = Math.sin(this.animFrame) * 3;
        ctx.translate(this.x - cameraX, this.y);

        ctx.fillStyle = '#a81000';
        ctx.fillRect(0, 0, this.width, this.height - 6);
        
        ctx.beginPath();
        ctx.moveTo(4, 0); ctx.lineTo(8, -6); ctx.lineTo(12, 0);
        ctx.moveTo(16, 0); ctx.lineTo(20, -6); ctx.lineTo(24, 0);
        ctx.moveTo(28, 0); ctx.lineTo(32, -6); ctx.lineTo(36, 0);
        ctx.fillStyle = '#a81000';
        ctx.fill();

        ctx.fillStyle = '#ffffff';
        ctx.fillRect(4, 10, 10, 10);
        ctx.fillRect(22, 10, 10, 10);
        
        ctx.fillStyle = '#000000';
        let lookDir = this.speed > 0 ? 4 : 0;
        ctx.fillRect(4 + lookDir, 12, 6, 6);
        ctx.fillRect(22 + lookDir, 12, 6, 6);

        ctx.fillStyle = '#5a0000';
        ctx.fillRect(2, this.height - 6 + legSquish, 10, 6);
        ctx.fillRect(14, this.height - 6 - legSquish, 10, 6);
        ctx.fillRect(26, this.height - 6 + legSquish, 10, 6);

        ctx.restore();
    }
}

class GoalFlag {
    constructor(x, groundY) {
        this.x = x;
        this.y = groundY - 260; 
        this.width = 14;
        this.height = 260;
        this.reached = false;
    }

    draw(cameraX) {
        ctx.save();
        ctx.fillStyle = '#cccccc';
        ctx.fillRect(this.x - cameraX, this.y, this.width, this.height);
        
        ctx.fillStyle = '#00a800';
        ctx.beginPath();
        ctx.arc(this.x + this.width / 2 - cameraX, this.y, 12, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = this.reached ? '#00cc44' : '#d82000';
        ctx.beginPath();
        let flagOffset = this.reached ? this.height - 50 : 20; 
        ctx.moveTo(this.x + this.width - cameraX, this.y + flagOffset);
        ctx.lineTo(this.x + this.width + 45 - cameraX, this.y + flagOffset + 20);
        ctx.lineTo(this.x + this.width - cameraX, this.y + flagOffset + 40);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
    }
}

function updateScoreUI() {
    scoreElement.innerText = `LEVEL: ${currentLevel + 1} / ${LEVELS.length} | SKIN: ${selectedSkin} | SCORE: ${score}`;
}

function resetGameEngine() {
    platforms = [];
    enemies = [];
    coins = []; // Flush previous entity map array

    if (currentLevel >= LEVELS.length) {
        currentLevel = 0;
        campaignBeatenOnce = true; 
    }
    const activeLevel = LEVELS[currentLevel];
    const floorY = canvas.height;

    // 1. Map Static Platforms Geometry Data Correctly
    activeLevel.platforms.forEach(p => {
        let blockUnit = new Block(p.x, floorY + p.y, p.w, p.h, p.type);
        platforms.push(blockUnit);

        // Procedural placement of collectable gold tokens floating directly over blocks
        if (p.type === 'ground' && p.w >= 100) {
            coins.push(new Coin(p.x + p.w / 2 - 10, floorY + p.y - 50));
        }
    });

    // 2. Dynamic Enemy Height Snapping
    activeLevel.enemies.forEach(e => {
        let snappedY = floorY - 60; 
        let highestTargetY = -99999; 
        let standingPlatform = null;

        platforms.forEach(p => {
            if (p.type === 'ground' && e.x >= p.x && e.x <= p.x + p.width) {
                if (p.y > highestTargetY) {
                    highestTargetY = p.y;
                    snappedY = p.y;
                    standingPlatform = p; 
                }
            }
        });

        let finalMin = e.min;
        let finalMax = e.max;

        if (standingPlatform) {
            finalMin = standingPlatform.x + 2;
            finalMax = standingPlatform.x + standingPlatform.width - 38; 
        }

        enemies.push(new Enemy(e.x, snappedY - 36, finalMin, finalMax));
    });

    // 3. Attach End-of-Level Flag Unit 
    levelGoal = new GoalFlag(activeLevel.flagX, floorY);

    // 4. Initialize Player Position Safely
    if (!player) {
        player = new Player();
    } else {
        player.x = 100;
        player.y = floorY - 200;
        player.velocityX = 0;
        player.velocityY = 0;
    }

    updateScoreUI();
}

function checkCollision(objA, objB) {
    let vX = (objA.x + (objA.width / 2)) - (objB.x + (objB.width / 2));
    let vY = (objA.y + (objA.height / 2)) - (objB.y + (objB.height / 2));
    let hWidths = (objA.width / 2) + (objB.width / 2);
    let hHeights = (objA.height / 2) + (objB.height / 2);
    let colDir = null;

    if (Math.abs(vX) < hWidths && Math.abs(vY) < hHeights) {
        let oX = hWidths - Math.abs(vX);
        let oY = hHeights - Math.abs(vY);
        
        if (oX >= oY) {
            if (vY < 0) { 
                colDir = 'b'; 
                objA.y -= oY; 
            } else { 
                colDir = 't'; 
                objA.y += oY; 
            }
        } else {
            if (vX > 0) { colDir = 'l'; objA.x += oX; }
            else { colDir = 'r'; objA.x -= oX; }
        }
    }
    return colDir;
}

function startMusic() {
    if (!isMusicPlaying && !gameOver && gameStarted) {
        bgMusic.play()
            .then(() => { isMusicPlaying = true; })
            .catch(error => { console.log("Audio awaiting input."); });
    }
}

function resetGame() {
    score = 0;
    gameOver = false;
    gameWon = false;
    cameraX = 0;
    gameOverScreen.classList.add('hidden');
    particles = []; 
    
    bgMusic.currentTime = 0;
    bgMusic.play().catch(e => console.log("Audio reload failed:", e));
    isMusicPlaying = true;

    resetGameEngine();
}

function advanceLevel() {
    currentLevel++;
    if (currentLevel < LEVELS.length) {
        cameraX = 0;
        resetGameEngine();
    } else {
        gameWon = true;
        campaignBeatenOnce = true;
        gameStarted = false;
        currentScreenState = 'START_MENU';
    }
}

// --- CORE RENDERING PIPELINES FOR SPECIAL SCREENS ---
function drawStartInterface() {
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;

    ctx.save();
    ctx.shadowColor = '#fcb43c';
    ctx.shadowBlur = 20;
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 54px monospace';
    ctx.textAlign = 'center';
    
    if (gameWon) {
        ctx.fillText('YOU WIN!', centerX, centerY - 130);
        ctx.fillStyle = '#00ffcc';
        ctx.font = 'bold 18px monospace';
        ctx.fillText('CONGRATULATIONS, CAMPAIGN COMPLETE!', centerX, centerY - 80);
    } else {
        ctx.fillText('Mann\'s Mario', centerX, centerY - 130);
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 16px monospace';
        ctx.fillText('PLAY MY LEVEL-BASED INTERACTIVE PORTFOLIO GAME', centerX, centerY - 80);
    }
    ctx.restore();

    ctx.fillStyle = '#ffffff';
    ctx.font = '14px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('REACH THE GREEN FLAG TO PROGRESS ● SMASH BOXES', centerX, centerY - 30);
    
    ctx.fillStyle = campaignBeatenOnce ? '#00ffcc' : '#777777';
    ctx.fillText(campaignBeatenOnce ? '🔓 FREE MAP CHOICE UNLOCKED AT MAP BUTTON!' : '🔒 CLEAR LEVEL 10 TO UNLOCK FREE MAP SELECTION', centerX, centerY);

    // Dynamic UI Button coordinates mapping inside the layout engine
    startBtnBox.x = centerX - 120; startBtnBox.y = centerY + 50;
    selectSkinBtnBox.x = centerX - 120; selectSkinBtnBox.y = centerY + 125;

    // Draw Campaign Start Action Button Box
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3;
    ctx.strokeRect(startBtnBox.x, startBtnBox.y, startBtnBox.width, startBtnBox.height);
    ctx.fillStyle = '#fcb43c';
    ctx.fillRect(startBtnBox.x + 3, startBtnBox.y + 3, startBtnBox.width - 6, startBtnBox.height - 6);
    ctx.fillStyle = '#000000'; ctx.font = 'bold 14px monospace';
    ctx.fillText(campaignBeatenOnce ? 'CHOOSE MAP (ROAM)' : 'START ADVENTURE', centerX, startBtnBox.y + 32);

    // Draw Customize Outfits Skin selection Button Box
    ctx.strokeStyle = '#ffffff';
    ctx.strokeRect(selectSkinBtnBox.x, selectSkinBtnBox.y, selectSkinBtnBox.width, selectSkinBtnBox.height);
    ctx.fillStyle = '#4a90e2';
    ctx.fillRect(selectSkinBtnBox.x + 3, selectSkinBtnBox.y + 3, selectSkinBtnBox.width - 6, selectSkinBtnBox.height - 6);
    ctx.fillStyle = '#ffffff';
    ctx.fillText('CHANGE CHARACTER SKIN', centerX, selectSkinBtnBox.y + 32);
}

function drawSkinSelectInterface() {
    ctx.fillStyle = '#0a0a1a';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const centerX = canvas.width / 2;
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 36px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('WARDROBE: SELECT SKIN', centerX, 80);

    // Back to Main Menu Button Render
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2;
    ctx.strokeRect(backToMenuBtnBox.x, backToMenuBtnBox.y, backToMenuBtnBox.width, backToMenuBtnBox.height);
    ctx.fillStyle = '#e45c10';
    ctx.fillRect(backToMenuBtnBox.x+2, backToMenuBtnBox.y+2, backToMenuBtnBox.width-4, backToMenuBtnBox.height-4);
    ctx.fillStyle = '#ffffff'; ctx.font = '12px monospace';
    ctx.fillText('← BACK', backToMenuBtnBox.x + 60, backToMenuBtnBox.y + 24);

    let skinKeys = Object.keys(SKINS_DB);
    let cardWidth = 180;
    let totalWidth = skinKeys.length * cardWidth + (skinKeys.length - 1) * 40;
    let startX = centerX - totalWidth / 2;

    for (let i = 0; i < skinKeys.length; i++) {
        let name = skinKeys[i];
        let skin = SKINS_DB[name];
        let x = startX + i * (cardWidth + 40);
        let y = 180;

        let isTarget = (selectedSkin === name);

        // Highlight active layout boundaries
        ctx.strokeStyle = isTarget ? '#00ffcc' : '#ffffff';
        ctx.lineWidth = isTarget ? 4 : 1;
        ctx.strokeRect(x, y, cardWidth, 260);
        ctx.fillStyle = isTarget ? '#112233' : '#1c1c28';
        ctx.fillRect(x + 2, y + 2, cardWidth - 4, 256);

        // Render Miniature Preview Model within card constraints
        ctx.save();
        ctx.translate(x + cardWidth / 2 - 18, y + 50);
        ctx.fillStyle = skin.body;   ctx.fillRect(0, 10, 36, 44);
        ctx.fillStyle = skin.pants;  ctx.fillRect(2, 22, 30, 20);
        ctx.fillStyle = skin.head;   ctx.fillRect(6, 0, 24, 18);
        ctx.fillStyle = '#333333';   ctx.fillRect(16, 4, 16, 8);
        ctx.fillStyle = skin.eyes;   ctx.fillRect(24, 6, 6, 4);
        ctx.restore();

        // Print Labels Meta Text details
        ctx.fillStyle = '#ffffff'; ctx.font = 'bold 15px monospace';
        ctx.fillText(name, x + cardWidth / 2, y + 140);
        ctx.fillStyle = '#aaaaaa'; ctx.font = '11px monospace';
        ctx.fillText(skin.description, x + cardWidth / 2, y + 180);

        if (isTarget) {
            ctx.fillStyle = '#00ffcc';
            ctx.fillText('[ EQUIPPED ]', x + cardWidth / 2, y + 220);
        } else {
            ctx.fillStyle = '#777777';
            ctx.fillText('CLICK TO EQUIP', x + cardWidth / 2, y + 220);
        }
    }
}

function drawMapSelectInterface() {
    ctx.fillStyle = '#100515';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    const centerX = canvas.width / 2;
    ctx.fillStyle = '#ffffff'; ctx.font = 'bold 36px monospace'; ctx.textAlign = 'center';
    ctx.fillText('SELECT UNLOCKED WORLD ROUTE', centerX, 60);

    // Render Back Button
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2;
    ctx.strokeRect(backToMenuBtnBox.x, backToMenuBtnBox.y, backToMenuBtnBox.width, backToMenuBtnBox.height);
    ctx.fillStyle = '#e45c10';
    ctx.fillRect(backToMenuBtnBox.x+2, backToMenuBtnBox.y+2, backToMenuBtnBox.width-4, backToMenuBtnBox.height-4);
    ctx.fillStyle = '#ffffff'; ctx.font = '12px monospace';
    ctx.fillText('← BACK', backToMenuBtnBox.x + 60, backToMenuBtnBox.y + 24);

    // Loop grid calculations layout mapping out 10 selectable items
    let columns = 5;
    let boxW = 160; let boxH = 70;
    let gap = 20;
    let totalGridW = columns * boxW + (columns - 1) * gap;
    let startGridX = centerX - totalGridW / 2;
    let startGridY = 140;

    for (let i = 0; i < LEVELS.length; i++) {
        let col = i % columns;
        let row = Math.floor(i / columns);
        let bx = startGridX + col * (boxW + gap);
        let by = startGridY + row * (boxH + gap);

        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 1;
        ctx.strokeRect(bx, by, boxW, boxH);
        ctx.fillStyle = (currentLevel === i) ? '#4d0099' : '#251035';
        ctx.fillRect(bx+1, by+1, boxW-2, boxH-2);

        ctx.fillStyle = '#ffffff'; ctx.font = 'bold 11px monospace';
        ctx.fillText(`MAP 0${i+1}`, bx + boxW / 2, by + 28);
        ctx.fillStyle = '#00ffcc'; ctx.font = '9px monospace';
        ctx.fillText(LEVELS[i].name.split(':')[1].trim(), bx + boxW / 2, by + 48);
    }
}

// --- DESKTOP KEYBOARD INTERFACES ---
window.addEventListener('keydown', (e) => {
    if (currentScreenState !== 'PLAYING') return; 
    startMusic(); 

    if (gameOver) { resetGame(); return; }
    if (e.code === 'ArrowRight') keys.right = true;
    if (e.code === 'ArrowLeft') keys.left = true;
    
    if (e.code === 'Space' || e.code === 'ArrowUp') {
        e.preventDefault(); 
        if (player) player.executeJump();
    }
});

window.addEventListener('keyup', (e) => {
    if (e.code === 'ArrowRight') keys.right = false;
    if (e.code === 'ArrowLeft') keys.left = false;
});

// --- SECURE DISPATCH COMPONENT FOR SEAMLESS CANVAS BOUNDARY MOUSE INPUTS ---
window.addEventListener('pointerdown', (e) => {
    if (e.target.id === 'game-over-screen' || gameOverScreen.contains(e.target)) {
        return;
    }

    const mouseX = e.clientX;
    const mouseY = e.clientY;

    if (currentScreenState === 'START_MENU') {
        // Evaluate Click targeting Adventure Campaign launch or world select routes
        if (mouseX >= startBtnBox.x && mouseX <= startBtnBox.x + startBtnBox.width &&
            mouseY >= startBtnBox.y && mouseY <= startBtnBox.y + startBtnBox.height) {
            
            if (campaignBeatenOnce) {
                currentScreenState = 'MAP_SELECT';
            } else {
                gameWon = false;
                gameStarted = true;
                currentScreenState = 'PLAYING';
                resetGame();
                startMusic();
            }
        }
        // Evaluate trigger coordinates navigating toward skin closet selector screen 
        else if (mouseX >= selectSkinBtnBox.x && mouseX <= selectSkinBtnBox.x + selectSkinBtnBox.width &&
                 mouseY >= selectSkinBtnBox.y && mouseY <= selectSkinBtnBox.y + selectSkinBtnBox.height) {
            currentScreenState = 'SKIN_SELECT';
        }
    } 
    else if (currentScreenState === 'SKIN_SELECT') {
        // Universal Back Button Check Action Routing Route
        if (mouseX >= backToMenuBtnBox.x && mouseX <= backToMenuBtnBox.x + backToMenuBtnBox.width &&
            mouseY >= backToMenuBtnBox.y && mouseY <= backToMenuBtnBox.y + backToMenuBtnBox.height) {
            currentScreenState = 'START_MENU';
            return;
        }

        // Card Selection Logic Index matching calculations tracking
        let skinKeys = Object.keys(SKINS_DB);
        let cardWidth = 180;
        let totalWidth = skinKeys.length * cardWidth + (skinKeys.length - 1) * 40;
        let startX = (canvas.width / 2) - totalWidth / 2;

        for (let i = 0; i < skinKeys.length; i++) {
            let x = startX + i * (cardWidth + 40);
            let y = 180;
            if (mouseX >= x && mouseX <= x + cardWidth && mouseY >= y && mouseY <= y + 260) {
                selectedSkin = skinKeys[i];
                updateScoreUI();
            }
        }
    } 
    else if (currentScreenState === 'MAP_SELECT') {
        if (mouseX >= backToMenuBtnBox.x && mouseX <= backToMenuBtnBox.x + backToMenuBtnBox.width &&
            mouseY >= backToMenuBtnBox.y && mouseY <= backToMenuBtnBox.y + backToMenuBtnBox.height) {
            currentScreenState = 'START_MENU';
            return;
        }

        let columns = 5; let boxW = 160; let boxH = 70; let gap = 20;
        let totalGridW = columns * boxW + (columns - 1) * gap;
        let startGridX = (canvas.width / 2) - totalGridW / 2;
        let startGridY = 140;

        for (let i = 0; i < LEVELS.length; i++) {
            let col = i % columns; let row = Math.floor(i / columns);
            let bx = startGridX + col * (boxW + gap);
            let by = startGridY + row * (boxH + gap);

            if (mouseX >= bx && mouseX <= bx + boxW && mouseY >= by && mouseY <= by + boxH) {
                currentLevel = i;
                gameWon = false;
                gameStarted = true;
                currentScreenState = 'PLAYING';
                resetGame();
                startMusic();
            }
        }
    } 
    else if (currentScreenState === 'PLAYING') {
        if (gameOver) return;
        startMusic();
        if (player) player.executeJump();
    }
});

window.addEventListener('resize', initCanvasSize);
gameOverScreen.addEventListener('click', (e) => {
    e.stopPropagation(); 
    resetGame();
});

// --- CORE GAME LOOP ENGINE ROUTER ---
function gameLoop() {
    gameTime++;

    if (currentScreenState === 'START_MENU') {
        drawStartInterface();
        requestAnimationFrame(gameLoop);
        return;
    } 
    else if (currentScreenState === 'SKIN_SELECT') {
        drawSkinSelectInterface();
        requestAnimationFrame(gameLoop);
        return;
    } 
    else if (currentScreenState === 'MAP_SELECT') {
        drawMapSelectInterface();
        requestAnimationFrame(gameLoop);
        return;
    }

    // Regular 'PLAYING' screen pipeline processes beyond this line 
    drawProceduralBackground();

    ctx.save(); 

    if (shakeTimer > 0) {
        let dx = (Math.random() - 0.5) * shakeIntensity;
        let dy = (Math.random() - 0.5) * shakeIntensity;
        ctx.translate(dx, dy);
        shakeTimer--;
    }

    if (!gameOver) {
        player.grounded = false; 

        player.update();
        if (player.x < 0) player.x = 0;

        player.x += player.velocityX;
        player.y += player.velocityY;

        if (player.x > canvas.width / 3) {
            cameraX = player.x - canvas.width / 3;
        }

        // Check level flag completion trigger bounds
        if (levelGoal && player.x + player.width >= levelGoal.x && !levelGoal.reached) {
            levelGoal.reached = true;
            player.velocityX = 0;
            triggerScreenShake(15, 6);
            spawnParticles(levelGoal.x, player.y + player.height / 2, '#00ffaa', 25);
            
            setTimeout(() => {
                advanceLevel();
            }, 1200);
        }

        // --- DYNAMIC COLLISION MANAGEMENT MATRIX SYSTEM ---
        platforms.forEach(platform => {
            let direction = checkCollision(player, platform);
            if (direction === 'l' || direction === 'r') {
                player.velocityX = 0;
            } else if (direction === 'b') {
                player.grounded = true;
                player.velocityY = 0;
            } else if (direction === 't') {
                player.velocityY = 0;
                if (platform.type === 'mystery' && !platform.hit) {
                    platform.hit = true;
                    score += 500; 
                    updateScoreUI();
                    triggerScreenShake(8, 5);
                    spawnParticles(platform.x + platform.width / 2, platform.y + platform.height, '#ffd700', 15);
                }
            }
        });

        // --- EVALUATE NEW COIN INTERACTION PIPELINES ---
        coins.forEach(coin => {
            if (coin.collected) return;
            coin.update();
            
            // Check box proximity vector values overlapping
            if (player.x < coin.x + coin.width && player.x + player.width > coin.x &&
                player.y < coin.y + coin.height && player.y + player.height > coin.y) {
                coin.collected = true;
                score += 1000; // Multiplier boost added!
                updateScoreUI();
                spawnParticles(coin.x + 10, coin.y + 12, '#ffffff', 8);
            }
        });

        enemies.forEach(enemy => {
            if (!enemy.alive) return;
            enemy.update();
            let direction = checkCollision(player, enemy);
            if (direction === 'b') {
                enemy.alive = false;
                player.velocityY = -9;
                score += 200;
                updateScoreUI();
                triggerScreenShake(12, 8);
                spawnParticles(enemy.x + enemy.width / 2, enemy.y + enemy.height / 2, '#a81000', 20);
            } else if (direction === 't' || direction === 'l' || direction === 'r') {
                gameOver = true;
                bgMusic.pause(); 
                gameOverScreen.classList.remove('hidden');
            }
        });

        if (player.y > canvas.height) {
            gameOver = true;
            bgMusic.pause(); 
            gameOverScreen.classList.remove('hidden');
        }
    }

    // Rendering pipeline structures mapping layers
    particles = particles.filter(p => p.alpha > 0);
    particles.forEach(p => { p.update(); p.draw(cameraX); });

    platforms.forEach(platform => platform.draw(cameraX));
    coins.forEach(coin => coin.draw(cameraX)); // Layer Injection Injection Point
    enemies.forEach(enemy => enemy.draw(cameraX));
    if (levelGoal) levelGoal.draw(cameraX);
    player.draw(cameraX);

    ctx.restore(); 
    requestAnimationFrame(gameLoop);
}

// ... (Keep all your existing constants and class definitions up to the end of the file) ...

// --- MOBILE CONTROL INJECTION ---
function createMobileControls() {
    const controls = document.createElement('div');
    controls.id = 'mobile-controls';
    controls.innerHTML = `
        <div class="control-btn" id="btn-left">LEFT</div>
        <div class="control-btn" id="btn-jump">JUMP</div>
        <div class="control-btn" id="btn-right">RIGHT</div>
    `;
    document.body.appendChild(controls);

    const btnLeft = document.getElementById('btn-left');
    const btnRight = document.getElementById('btn-right');
    const btnJump = document.getElementById('btn-jump');

    // Touch logic for movement
    btnLeft.addEventListener('touchstart', (e) => { e.preventDefault(); keys.left = true; });
    btnLeft.addEventListener('touchend', (e) => { e.preventDefault(); keys.left = false; });

    btnRight.addEventListener('touchstart', (e) => { e.preventDefault(); keys.right = true; });
    btnRight.addEventListener('touchend', (e) => { e.preventDefault(); keys.right = false; });

    // Touch logic for jump
    btnJump.addEventListener('touchstart', (e) => { 
        e.preventDefault(); 
        if (player) player.executeJump(); 
    });
}

// --- INITIALIZATION ---
initCanvasSize();
createMobileControls(); // ADDED: Initialize mobile buttons
requestAnimationFrame(gameLoop);

// --- KEYBOARD LISTENERS ---
window.addEventListener('keydown', (e) => {
    if (currentScreenState !== 'PLAYING') return; 
    startMusic(); 
    if (gameOver) { resetGame(); return; }
    if (e.code === 'ArrowRight') keys.right = true;
    if (e.code === 'ArrowLeft') keys.left = true;
    if (e.code === 'Space' || e.code === 'ArrowUp') {
        e.preventDefault(); 
        if (player) player.executeJump();
    }
});

window.addEventListener('keyup', (e) => {
    if (e.code === 'ArrowRight') keys.right = false;
    if (e.code === 'ArrowLeft') keys.left = false;
});

// ... (Keep the rest of your pointerdown and gameLoop logic exactly as it was) ...
// Fire Initial Engine Core Bootstrapper
initCanvasSize();
requestAnimationFrame(gameLoop);