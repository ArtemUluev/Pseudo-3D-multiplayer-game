// ============================================================================
// ПРИМЕРЫ РАСШИРЕНИЯ КОДА
// ============================================================================
// Этот файл содержит примеры кода для добавления новых функций.
// Копируйте блоки кода в соответствующие места в server.js / index.html

// ============================================================================
// 1. СИСТЕМА БОЕПРИПАСОВ И ОРУЖИЯ
// ============================================================================

/*
ДЛЯ КЛИЕНТА (добавить в объект player):

const player = {
    x: 3,
    y: 3,
    angle: 0,
    health: 100,
    isAlive: true,
    
    // НОВОЕ: система оружия
    weapon: {
        type: 'pistol',           // Тип оружия
        damage: 25,               // Урон
        fireRate: 300,            // Задержка между выстрелами (мс)
        ammo: 100,                // Текущие боеприпасы
        maxAmmo: 100,             // Максимум боеприпасов
        lastShotTime: 0           // Время последнего выстрела
    },
    
    inventory: [
        { type: 'pistol', ammo: 100 },
        { type: 'rifle', ammo: 60 },
        { type: 'shotgun', ammo: 20 }
    ]
};

// Модифицировать функцию shootRay():
function shootRay() {
    if (!player.isAlive) return;
    
    // НОВОЕ: проверяем задержку между выстрелами
    const now = Date.now();
    if (now - player.weapon.lastShotTime < player.weapon.fireRate) {
        console.log('⏱️ Нужно перезарядиться!');
        return;
    }
    
    // НОВОЕ: проверяем боеприпасы
    if (player.weapon.ammo <= 0) {
        console.log('❌ Боеприпасов нет!');
        return;
    }
    
    player.weapon.ammo--;
    player.weapon.lastShotTime = now;
    
    // ... остальной код стрельбы
    
    // Отправляем обновление боеприпасов
    updateAmmoUI();
}

// Добавить новую функцию:
function updateAmmoUI() {
    const w = player.weapon;
    document.getElementById('ammoDisplay').textContent = 
        `${w.ammo}/${w.maxAmmo}`;
}

// В gameLoop() добавить в HUD:
<div id="ammoDisplay">100/100</div>
*/

// ============================================================================
// 2. СИСТЕМА ЧАСТИЦ (кровь, взрывы, дым)
// ============================================================================

/*
ДЛЯ КЛИЕНТА:

// Создать новый объект после player:
const particles = [];

class Particle {
    constructor(x, y, vx, vy, color, life) {
        this.x = x;
        this.y = y;
        this.vx = vx;
        this.vy = vy;
        this.color = color;
        this.maxLife = life;
        this.life = life;
    }
    
    update() {
        this.x += this.vx;
        this.y += this.vy;
        this.life--;
        this.vy += 0.01; // гравитация
    }
    
    draw(ctx, canvasWidth, canvasHeight) {
        const alpha = this.life / this.maxLife;
        ctx.globalAlpha = alpha;
        ctx.fillStyle = this.color;
        ctx.fillRect(this.x, this.y, 2, 2);
        ctx.globalAlpha = 1.0;
    }
}

// В gameLoop(), перед drawOtherPlayers():
particles.forEach((p, i) => {
    p.update();
    if (p.life <= 0) {
        particles.splice(i, 1);
    }
});

// После отрисовки игроков:
particles.forEach(p => {
    p.draw(ctx, canvas.width, canvas.height);
});

// Модифицировать showHitMessage():
function showHitMessage() {
    const message = document.getElementById('hitMessage');
    message.textContent = '[ HIT! ]';
    message.style.opacity = '1';
    
    // НОВОЕ: добавить частицы крови
    for (let i = 0; i < 10; i++) {
        const angle = (Math.PI * 2 * i) / 10;
        const vx = Math.cos(angle) * 0.2;
        const vy = Math.sin(angle) * 0.2;
        particles.push(new Particle(
            canvas.width / 2,
            canvas.height / 2,
            vx,
            vy,
            '#ff0000',
            30
        ));
    }
    
    setTimeout(() => {
        message.style.opacity = '0';
    }, 500);
}
*/

// ============================================================================
// 3. МИНИ-КАРТА В УГЛУ ЭКРАНА
// ============================================================================

/*
ДЛЯ КЛИЕНТА, добавить в gameLoop() перед requestAnimationFrame:

function drawMinimap() {
    const minimapSize = 150;
    const minimapX = canvas.width - minimapSize - 10;
    const minimapY = 10;
    const scale = minimapSize / Math.max(gameMap[0].length, gameMap.length);
    
    // Фон миникарты
    ctx.fillStyle = 'rgba(0, 0, 0, 0.7)';
    ctx.fillRect(minimapX, minimapY, minimapSize, minimapSize);
    ctx.strokeStyle = '#0f0';
    ctx.lineWidth = 2;
    ctx.strokeRect(minimapX, minimapY, minimapSize, minimapSize);
    
    // Стены
    for (let y = 0; y < gameMap.length; y++) {
        for (let x = 0; x < gameMap[0].length; x++) {
            if (gameMap[y][x] === 1) {
                const px = minimapX + x * scale;
                const py = minimapY + y * scale;
                ctx.fillStyle = '#888';
                ctx.fillRect(px, py, scale, scale);
            }
        }
    }
    
    // Другие игроки
    for (let id in otherPlayers) {
        const p = otherPlayers[id];
        const px = minimapX + p.x * scale;
        const py = minimapY + p.y * scale;
        ctx.fillStyle = '#ff0000';
        ctx.fillRect(px - 2, py - 2, 4, 4);
    }
    
    // Сам игрок
    const playerPixelX = minimapX + player.x * scale;
    const playerPixelY = minimapY + player.y * scale;
    ctx.fillStyle = '#00ff00';
    ctx.fillRect(playerPixelX - 3, playerPixelY - 3, 6, 6);
    
    // Направление взгляда
    const dirLen = 10;
    const dirX = playerPixelX + Math.cos(player.angle) * dirLen;
    const dirY = playerPixelY + Math.sin(player.angle) * dirLen;
    ctx.strokeStyle = '#00ff00';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(playerPixelX, playerPixelY);
    ctx.lineTo(dirX, dirY);
    ctx.stroke();
}

// Вызывать в gameLoop() после отрисовки игроков:
drawMinimap();
*/

// ============================================================================
// 4. СПРАЙТЫ (факелы, враги, объекты)
// ============================================================================

/*
ДЛЯ КЛИЕНТА:

// Создать массив спрайтов на карте:
const sprites = [
    { x: 5, y: 5, type: 'torch', size: 0.3 },
    { x: 10, y: 10, type: 'enemy', size: 0.4, health: 50 },
    { x: 15, y: 3, type: 'ammo', size: 0.2 }
];

// Добавить функцию отрисовки спрайтов:
function drawSprites() {
    for (let sprite of sprites) {
        const relX = sprite.x - player.x;
        const relY = sprite.y - player.y;
        const distToSprite = Math.sqrt(relX * relX + relY * relY);
        
        if (distToSprite > GAME_CONFIG.MAX_DISTANCE) continue;
        
        let angleToSprite = Math.atan2(relY, relX);
        let angleDiff = angleToSprite - player.angle;
        
        while (angleDiff > Math.PI) angleDiff -= Math.PI * 2;
        while (angleDiff < -Math.PI) angleDiff += Math.PI * 2;
        
        const fov = GAME_CONFIG.FOV;
        if (Math.abs(angleDiff) > fov / 2) continue;
        
        const canvasWidth = canvas.width;
        const canvasHeight = canvas.height;
        
        const screenX = (angleDiff / (fov / 2)) * 0.5;
        const pixelX = (0.5 + screenX) * canvasWidth;
        
        const spriteScreenHeight = (canvasHeight / distToSprite) * sprite.size;
        const spriteScreenWidth = spriteScreenHeight * 0.8;
        const topY = (canvasHeight - spriteScreenHeight) / 2;
        
        // Разные цвета для разных типов
        const colors = {
            'torch': '#ffaa00',
            'enemy': '#ff0000',
            'ammo': '#00ff00'
        };
        
        ctx.fillStyle = colors[sprite.type] || '#ffff00';
        ctx.fillRect(
            pixelX - spriteScreenWidth / 2,
            topY,
            spriteScreenWidth,
            spriteScreenHeight
        );
    }
}

// В gameLoop(), после drawOtherPlayers():
drawSprites();
*/

// ============================================================================
// 5. СИСТЕМА ЧАТА И СООБЩЕНИЙ
// ============================================================================

/*
ДЛЯ СЕРВЕРА (в server.js, внутри io.on('connection')):

socket.on('chatMessage', (message) => {
    io.emit('chatMessage', {
        playerId: socket.id,
        playerName: players[socket.id].name,
        message: message,
        timestamp: new Date().toLocaleTimeString()
    });
});

socket.on('killMessage', (data) => {
    const killer = players[socket.id];
    const victim = players[data.targetId];
    
    io.emit('killMessage', {
        killer: killer.name,
        victim: victim.name,
        weapon: data.weapon || 'pistol'
    });
});

ДЛЯ КЛИЕНТА (в index.html):

const chatMessages = [];

socket.on('chatMessage', (data) => {
    chatMessages.push(data);
    if (chatMessages.length > 10) chatMessages.shift();
    renderChat();
});

socket.on('killMessage', (data) => {
    console.log(`💀 ${data.killer} убил ${data.victim} [${data.weapon}]`);
    chatMessages.push({
        message: `${data.killer} убил ${data.victim}`,
        isKill: true
    });
    renderChat();
});

function renderChat() {
    const chatDiv = document.getElementById('chatLog');
    chatDiv.innerHTML = '';
    chatMessages.forEach(msg => {
        const line = document.createElement('div');
        if (msg.isKill) {
            line.style.color = '#f00';
        }
        line.textContent = msg.message || `${msg.playerName}: ${msg.message}`;
        chatDiv.appendChild(line);
    });
}
*/

// ============================================================================
// 6. СИСТЕМА ЗДОРОВЬЯ И ЩИТА
// ============================================================================

/*
ДЛЯ КЛИЕНТА, расширить player:

const player = {
    x: 3,
    y: 3,
    angle: 0,
    health: 100,
    shield: 50,        // НОВОЕ
    maxShield: 100,
    isAlive: true,
    
    takeDamage(amount) {
        // Сначала урон в щит
        const shieldDamage = Math.min(amount, this.shield);
        this.shield -= shieldDamage;
        
        // Остаток урона в здоровье
        const healthDamage = amount - shieldDamage;
        this.health -= healthDamage;
        
        if (this.health <= 0) {
            this.health = 0;
            this.isAlive = false;
        }
        
        console.log(`💥 Урон ${amount} | Щит: ${this.shield} | Здоровье: ${this.health}`);
    },
    
    heal(amount) {
        this.health = Math.min(this.health + amount, 100);
    },
    
    rechargeShield(amount) {
        this.shield = Math.min(this.shield + amount, this.maxShield);
    }
};

// В updateStatsUI():
document.getElementById('shieldDisplay').textContent = 
    `🛡️ ${player.shield.toFixed(0)}/${player.maxShield}`;

// В HTML добавить в stats:
<div class="stat-line">
    <span class="stat-label">ЩИТА:</span>
    <span class="stat-value" id="shieldDisplay">50/100</span>
</div>
*/

// ============================================================================
// 7. ТЕКСТУРЫ СТЕН (ПРОДВИНУТЫЙ УРОВЕНЬ)
// ============================================================================

/*
ДЛЯ КЛИЕНТА:

// Загружение изображений текстур:
const textures = {};

function loadTextures() {
    const textureNames = ['brick', 'stone', 'metal', 'wood'];
    
    textureNames.forEach(name => {
        const img = new Image();
        img.src = `/textures/${name}.png`;
        img.onload = () => {
            textures[name] = img;
        };
    });
}

// Модифицировать gameMap чтобы хранить типы стен:
const gameMap = [
    [2,2,2,2,2,...],  // 2 = кирпич
    [2,0,0,0,2,...],
    [2,0,3,3,2,...],  // 3 = дерево
    ...
];

const wallTypes = {
    1: 'brick',
    2: 'stone',
    3: 'metal',
    4: 'wood'
};

// Модифицировать drawWallSlice():
function drawWallSlice(sliceIndex, distance, wallType) {
    const canvasWidth = canvas.width;
    const canvasHeight = canvas.height;
    
    const correctedDistance = distance * Math.cos(rayAngle - player.angle);
    const wallHeight = Math.min(canvasHeight, (canvasHeight / correctedDistance) * 0.5);
    const topY = (canvasHeight - wallHeight) / 2;
    
    const sliceWidth = canvasWidth / GAME_CONFIG.NUM_RAYS;
    const x = sliceIndex * sliceWidth;
    
    // Использовать текстуру вместо сплошного цвета
    const textureName = wallTypes[wallType] || 'brick';
    const texture = textures[textureName];
    
    if (texture && texture.complete) {
        const pattern = ctx.createPattern(texture, 'repeat');
        ctx.fillStyle = pattern;
        ctx.save();
        ctx.translate(x, topY);
        ctx.fillRect(0, 0, sliceWidth + 1, wallHeight);
        ctx.restore();
    } else {
        // Fallback на однотонный цвет
        const brightness = Math.round(255 * (1 - (distance / GAME_CONFIG.MAX_DISTANCE) * 0.7));
        ctx.fillStyle = `rgb(${brightness}, ${brightness * 0.7}, 0)`;
        ctx.fillRect(x, topY, sliceWidth + 1, wallHeight);
    }
}

// Вызвать loadTextures() при инициализации
*/

// ============================================================================
// 8. РЕЖИМЫ ИГРЫ (DM, TDM, CTF)
// ============================================================================

/*
ДЛЯ СЕРВЕРА (в server.js):

const GAME_MODES = {
    DM: 'deathmatch',        // Свободная игра
    TDM: 'team_deathmatch',  // Командная игра
    CTF: 'capture_the_flag'  // Захват флага
};

let gameMode = GAME_MODES.DM;
let teamScores = { team1: 0, team2: 0 };

io.on('connection', (socket) => {
    socket.on('playerJoin', (playerData) => {
        // Распределение по командам (для TDM)
        let team = Object.keys(players).length % 2 === 0 ? 'team1' : 'team2';
        
        players[socket.id] = {
            ...playerData,
            id: socket.id,
            team: team,
            kills: 0,
            deaths: 0,
            flag: null
        };
    });
    
    socket.on('playerShoot', (shootData) => {
        const shooter = players[socket.id];
        const target = players[shootData.targetId];
        
        if (shooter && target && shootData.isHit && shooter.team !== target.team) {
            target.health -= shootData.damage;
            shooter.kills++;
            target.deaths++;
            
            if (target.health <= 0) {
                teamScores[shooter.team]++;
            }
        }
    });
});
*/

// ============================================================================
// ЗАКЛЮЧЕНИЕ
// ============================================================================

/*
Этот файл содержит готовые примеры расширений. Используйте их как шаблон
для добавления новых функций.

ПОРЯДОК СЛОЖНОСТИ:
1. Боеприпасы (просто добавить счётчик)
2. Частицы (базовый класс + обновление)
3. Мини-карта (просто рисование)
4. Спрайты (копия логики игроков)
5. Чат (Socket.io события)
6. Здоровье/щит (логика урона)
7. Текстуры (работа с Canvas patterns)
8. Режимы игры (логика на сервере)

Каждое расширение можно внедрять отдельно или комбинировать.

Удачи! 🚀
*/
