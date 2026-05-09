#!/bin/bash
# ============================================================================
# 🎮 РЕТРО 3D ШУТЕР - БЫСТРЫЙ СТАРТ (2 МИНУТЫ)
# ============================================================================

echo "🎮 Ретро 3D Шутер - Установка и запуск"
echo "======================================"

# Проверяем Node.js
echo ""
echo "1️⃣  Проверка Node.js..."
if ! command -v node &> /dev/null; then
    echo "❌ Node.js не установлен"
    echo "Загрузите с https://nodejs.org/"
    exit 1
fi

node_version=$(node --version)
echo "✅ Node.js установлен: $node_version"

npm_version=$(npm --version)
echo "✅ npm установлен: $npm_version"

# Установка зависимостей
echo ""
echo "2️⃣  Установка зависимостей..."
npm install
if [ $? -eq 0 ]; then
    echo "✅ Зависимости установлены успешно"
else
    echo "❌ Ошибка установки зависимостей"
    exit 1
fi

# Запуск сервера
echo ""
echo "3️⃣  Запуск сервера..."
echo "🚀 Сервер запускается на http://localhost:3000"
echo ""
echo "📋 В браузере:"
echo "   1. Откройте http://localhost:3000"
echo "   2. Откройте второе окно на том же адресе"
echo "   3. Управление: W/A/S/D + SPACE/ЛКМ для стрельбы"
echo ""
echo "⚠️  Для остановки сервера нажмите Ctrl+C"
echo ""

npm start
