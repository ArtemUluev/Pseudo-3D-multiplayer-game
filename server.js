// ============================================================================
// МУЛЬТИПЛЕЕР СЕРВЕР (Node.js + Socket.io)
// ============================================================================
// Назначение: Отслеживает игроков, синхронизирует их позиции, управляет дамагом

const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const path = require('path');

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
  cors: { origin: "*" }
});

// Раздача статических файлов (HTML клиент)
app.use(express.static(path.join(__dirname, '.')));

// ============================================================================
// СТРУКТУРА ДАННЫХ: Игроки
// ============================================================================
const players = {};

const GAME_CONFIG = {
  MAX_PLAYERS: 8,
  PLAYER_SIZE: 0.3,
  MAX_HEALTH: 100,
  MAP_WIDTH: 20,
  MAP_HEIGHT: 20
};

// ============================================================================
// SOCKET.IO СОБЫТИЯ
// ============================================================================

io.on('connection', (socket) => {
  console.log(`[СЕРВЕР] Игрок подключился: ${socket.id}`);

  // --- ПРИСОЕДИНЕНИЕ К ИГРЕ ---
  socket.on('playerJoin', (playerData) => {
    // Создаём игрока на сервере
    players[socket.id] = {
      id: socket.id,
      x: playerData.x || Math.random() * GAME_CONFIG.MAP_WIDTH,
      y: playerData.y || Math.random() * GAME_CONFIG.MAP_HEIGHT,
      angle: playerData.angle || 0,
      health: GAME_CONFIG.MAX_HEALTH,
      name: playerData.name || `Player_${socket.id.substring(0, 5)}`
    };

    console.log(`[СЕРВЕР] Игрок присоединился: ${players[socket.id].name}`);
    
    // Сообщаем ему его ID и текущий список игроков
    socket.emit('playerAssigned', { 
      playerId: socket.id,
      players: players 
    });

    // Сообщаем другим о новом игроке
    socket.broadcast.emit('playerListUpdate', players);
  });

  // --- ОБНОВЛЕНИЕ ПОЗИЦИИ ИГРОКА ---
  socket.on('playerMove', (moveData) => {
    if (players[socket.id]) {
      players[socket.id].x = moveData.x;
      players[socket.id].y = moveData.y;
      players[socket.id].angle = moveData.angle;
      
      // Отправляем новые позиции всем клиентам
      io.emit('playerListUpdate', players);
    }
  });

  // --- СТРЕЛЬБА / ДАМАГ ---
  socket.on('playerShoot', (shootData) => {
    const shooter = players[socket.id];
    const target = players[shootData.targetId];

    if (shooter && target && shootData.isHit) {
      target.health -= shootData.damage || 25;
      
      console.log(`[СЕРВЕР] ${shooter.name} попал в ${target.name}! Здоровье: ${target.health}`);

      // Если здоровье закончилось
      if (target.health <= 0) {
        target.health = 0;
        console.log(`[СЕРВЕР] ${target.name} повержен!`);
        io.emit('playerDefeated', { playerId: shootData.targetId, shooterId: socket.id });
      } else {
        io.emit('playerHit', { playerId: shootData.targetId, health: target.health });
      }
    }
  });

  // --- ОТКЛЮЧЕНИЕ ИГРОКА ---
  socket.on('disconnect', () => {
    console.log(`[СЕРВЕР] Игрок отключился: ${socket.id}`);
    delete players[socket.id];
    io.emit('playerListUpdate', players);
  });
});

// ============================================================================
// ЗАПУСК СЕРВЕРА
// ============================================================================
const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
  console.log(`\n🎮 СЕРВЕР ЗАПУЩЕН НА http://localhost:${PORT}\n`);
});
