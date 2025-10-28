const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');
const ironCountEl = document.getElementById('ironCount');
const placeMineBtn = document.getElementById('placeMineBtn');
const buyBaseBtn = document.getElementById('buyBaseBtn');

let ironInventory = 0;
let asteroids = [];
let asteroidId = 0;
let mines = [];
let mineId = 0;
let placingMine = false;

const MINE_COST = 50;
const BASE_COST = 50000;
const MINE_RADIUS = 100;

class Asteroid {
    constructor() {
        this.id = asteroidId++;
        this.size = 20 + Math.random() * 30;
        this.ironCapacity = Math.floor(5 + Math.random() * 15);
        
        this.shape = [];
        const points = 8;
        for (let i = 0; i < points; i++) {
            const angle = (i / points) * Math.PI * 2;
            const radius = this.size * (0.8 + Math.random() * 0.4);
            this.shape.push({ angle, radius });
        }
        
        const side = Math.floor(Math.random() * 4);
        
        if (side === 0) {
            this.x = -this.size;
            this.y = Math.random() * canvas.height;
            this.vx = 0.5 + Math.random() * 2;
            this.vy = (Math.random() - 0.5) * 2;
        } else if (side === 1) {
            this.x = canvas.width + this.size;
            this.y = Math.random() * canvas.height;
            this.vx = -(0.5 + Math.random() * 2);
            this.vy = (Math.random() - 0.5) * 2;
        } else if (side === 2) {
            this.x = Math.random() * canvas.width;
            this.y = -this.size;
            this.vx = (Math.random() - 0.5) * 2;
            this.vy = 0.5 + Math.random() * 2;
        } else {
            this.x = Math.random() * canvas.width;
            this.y = canvas.height + this.size;
            this.vx = (Math.random() - 0.5) * 2;
            this.vy = -(0.5 + Math.random() * 2);
        }
        
        const grayValue = 100 + (this.ironCapacity * 5);
        this.color = `rgb(${grayValue}, ${grayValue - 20}, ${grayValue - 40})`;
    }

    
    update() {
        this.x += this.vx;
        this.y += this.vy;
    }
    
    draw() {
        ctx.fillStyle = this.color;
        ctx.beginPath();
        
        for (let i = 0; i < this.shape.length; i++) {
            const point = this.shape[i];
            const x = this.x + Math.cos(point.angle) * point.radius;
            const y = this.y + Math.sin(point.angle) * point.radius;
            
            if (i === 0) {
                ctx.moveTo(x, y);
            } else {
                ctx.lineTo(x, y);
            }
        }
        
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = '#666';
        ctx.lineWidth = 2;
        ctx.stroke();
        
        ctx.fillStyle = '#e67e22';
        ctx.font = 'bold 14px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(this.ironCapacity, this.x, this.y);
    }
    
    isOffScreen() {
        return this.x < -this.size * 2 || 
                this.x > canvas.width + this.size * 2 ||
                this.y < -this.size * 2 || 
                this.y > canvas.height + this.size * 2;
    }
    
    contains(x, y) {
        const dx = x - this.x;
        const dy = y - this.y;
        return Math.sqrt(dx * dx + dy * dy) < this.size;
    }
    
    mine(amount = 1) {
        const mined = Math.min(amount, this.ironCapacity);
        this.ironCapacity -= mined;
        return mined;
    }
}

class Mine {
    constructor(x, y) {
        this.id = mineId++;
        this.x = x;
        this.y = y;
        this.radius = 30;
        this.lastMineTime = Date.now();
    }
    
    update() {
        const now = Date.now();
        if (now - this.lastMineTime >= 1000) {
            this.lastMineTime = now;
            
            for (let asteroid of asteroids) {
                const dx = asteroid.x - this.x;
                const dy = asteroid.y - this.y;
                const dist = Math.sqrt(dx * dx + dy * dy);
                
                if (dist < MINE_RADIUS * mineRangeMultiplier) {
                    const mined = asteroid.mine(minePower);
                    ironInventory += mined;
                    updateIronDisplay();
                    break;
                }
            }
        }
    }
    
    draw() {
        // Draw range circle
        ctx.fillStyle = 'rgba(155, 89, 182, 0.2)';
        ctx.beginPath();
        ctx.arc(this.x, this.y, MINE_RADIUS, 0, Math.PI * 2);
        ctx.fill();
        
        ctx.strokeStyle = 'rgba(155, 89, 182, 0.6)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(this.x, this.y, MINE_RADIUS, 0, Math.PI * 2);
        ctx.stroke();
        
        // Draw mine body
        ctx.fillStyle = '#9b59b6';
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.fill();
        
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(this.x, this.y, this.radius, 0, Math.PI * 2);
        ctx.stroke();
        
        // Draw icon
        ctx.fillStyle = '#fff';
        ctx.font = 'bold 20px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('⛏', this.x, this.y);
    }
}

function spawnAsteroid() {
    asteroids.push(new Asteroid());
}

function updateIronDisplay() {
    ironCountEl.textContent = ironInventory;
    
    // Update button states
    placeMineBtn.disabled = ironInventory < MINE_COST && !placingMine;
    buyBaseBtn.disabled = ironInventory < BASE_COST;
}

function gameLoop() {
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Update and draw asteroids
    for (let i = asteroids.length - 1; i >= 0; i--) {
        const asteroid = asteroids[i];
        asteroid.update();
        asteroid.draw();
        
        if (asteroid.isOffScreen() || asteroid.ironCapacity <= 0) {
            asteroids.splice(i, 1);
        }
    }
    
    // Update and draw mines
    for (let mine of mines) {
        mine.update();
        mine.draw();
    }
    
    // Spawn new asteroids
    if (asteroids.length < 8 && Math.random() < 0.02) {
        spawnAsteroid();
    }
    
    requestAnimationFrame(gameLoop);
}

canvas.addEventListener('click', (e) => {
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    if (placingMine) {
        if (ironInventory >= MINE_COST) {
            ironInventory -= MINE_COST;
            mines.push(new Mine(x, y));
            updateIronDisplay();
            placingMine = false;
            canvas.style.cursor = 'crosshair';
            placeMineBtn.textContent = 'Bányász Állomás Lehelyezése\nKöltség: 50 vas';
        }
        return;
    }
    
    // Click mining
    let minedTotal = 0;
    for (let asteroid of asteroids) {
        const dx = asteroid.x - x;
        const dy = asteroid.y - y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist < asteroid.size + clickRadius) {
           const mined = asteroid.mine(clickPower);
            minedTotal += mined;
      }
    }
if (minedTotal > 0) {
    ironInventory += minedTotal;
    updateIronDisplay();
}

});

placeMineBtn.addEventListener('click', () => {
    if (ironInventory >= MINE_COST) {
        placingMine = !placingMine;
        canvas.style.cursor = placingMine ? 'pointer' : 'crosshair';
        placeMineBtn.textContent = placingMine ? 'Mégsem (kattints a pályára)' : 'Bányász Állomás Lehelyezése\nKöltség: 50 vas';
    }
});

buyBaseBtn.addEventListener('click', () => {
    if (ironInventory >= BASE_COST) {
        ironInventory -= BASE_COST;
        updateIronDisplay();
        
        const victoryDiv = document.createElement('div');
        victoryDiv.className = 'victory';
        victoryDiv.textContent = '🎉 GYŐZELEM! BÁZIS LEÉPÍTVE! 🎉';
        document.body.appendChild(victoryDiv);
    }
});

// Initialize game
for (let i = 0; i < 5; i++) {
    spawnAsteroid();
}

updateIronDisplay();
gameLoop();

// === FEJLESZTÉSEK ÉS TESZT MÓD ===

let testMode = false;

const upgrades = [
    {
        id: 'clickPower',
        name: 'Erősebb kattintás',
        description: 'A kattintás +1 vasat termel.',
        cost: 100,
        level: 0,
        effect: () => { clickPower += 1; }
    },
    {
        id: 'clickRadius',
        name: 'Kattintás hatósugár',
        description: 'A kattintás több aszteroidát is elér.',
        cost: 250,
        level: 0,
        effect: () => { clickRadius += 20; }
    },
    {
        id: 'minePower',
        name: 'Bányász hatékonyság',
        description: 'A bányász állomások +1 vasat termelnek másodpercenként.',
        cost: 400,
        level: 0,
        effect: () => { minePower += 1; }
    },
    {
        id: 'mineRange',
        name: 'Bányász hatósugár',
        description: 'A bányász állomások hatósugara 20%-kal nő.',
        cost: 600,
        level: 0,
        effect: () => { mineRangeMultiplier *= 1.2; }
    }
];

// Alap értékek a fejlesztésekhez
let clickPower = 1;
let clickRadius = 0;
let minePower = 1;
let mineRangeMultiplier = 1;

// Fejlesztések megjelenítése
const upgradesContainer = document.getElementById('upgradesContainer');

function renderUpgrades() {
    upgradesContainer.innerHTML = '';
    upgrades.forEach(upg => {
        const btn = document.createElement('button');
        btn.className = 'btn';
        btn.innerHTML = `
            ${upg.name} (Szint: ${upg.level})<br>
            <small>Költség: ${testMode ? 1 : upg.cost} vas</small><br>
            <small>${upg.description}</small>
        `;
        btn.disabled = ironInventory < (testMode ? 1 : upg.cost);
        btn.addEventListener('click', () => buyUpgrade(upg));
        upgradesContainer.appendChild(btn);
    });
}

function buyUpgrade(upg) {
    const price = testMode ? 1 : upg.cost;
    if (ironInventory >= price) {
        ironInventory -= price;
        upg.level++;
        upg.effect();
        updateIronDisplay();
        renderUpgrades();
    }
}

// Teszt mód gomb
document.getElementById('testModeBtn').addEventListener('click', () => {
    testMode = !testMode;
    document.getElementById('testModeBtn').textContent = testMode ? 'Teszt mód: BE' : 'Teszt mód: KI';
    updateIronDisplay();
    renderUpgrades();
});
