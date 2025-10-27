const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d');
const ironCountEl = document.getElementById('ironCount');

let ironInventory = 0;
let asteroids = [];
let asteroidId = 0;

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
    
    mine() {
        if (this.ironCapacity > 0) {
            this.ironCapacity--;
            ironInventory++;
            ironCountEl.textContent = ironInventory;
            return true;
        }
        return false;
    }
}

function spawnAsteroid() {
    asteroids.push(new Asteroid());
}

function gameLoop() {
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    for (let i = asteroids.length - 1; i >= 0; i--) {
        const asteroid = asteroids[i];
        asteroid.update();
        asteroid.draw();
        
        if (asteroid.isOffScreen()) {
            asteroids.splice(i, 1);
        }
        
        if (asteroid.ironCapacity <= 0) {
            asteroids.splice(i, 1);
        }
    }
    
    if (asteroids.length < 8 && Math.random() < 0.02) {
        spawnAsteroid();
    }
    
    requestAnimationFrame(gameLoop);
}

canvas.addEventListener('click', (e) => {
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    
    for (let asteroid of asteroids) {
        if (asteroid.contains(x, y)) {
            asteroid.mine();
            break;
        }
    }
});


for (let i = 0; i < 5; i++) {
    spawnAsteroid();
}

gameLoop();