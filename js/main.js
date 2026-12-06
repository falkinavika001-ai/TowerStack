
import { createGameScene } from './scene.js';
import { createGame } from './game.js';
import { createControls } from './controls.js';

import { createUI } from './ui.js';

import {
    getBestScore,
    saveBestScore
} from './storage.js';

import {
    initializeAudio,
    toggleSound,
    isSoundEnabled
} from './audio.js';

// Создание интерфейса
const ui = createUI();
const canvas = ui.elements.canvas;

// Получение сохранённого рекорда
let record = getBestScore();

let gameOverShown = false;

// Создание игровой сцены
const gameScene = createGameScene(canvas);

// Создание игровой логики
const game = createGame(
    gameScene.scene,
    gameScene.camera
);

// Первоначальное отображение рекорда
ui.updateHUD(
    {
        score: 0,
        level: 1,
        streak: 0
    },
    record
);

// Обновление игрового интерфейса
function updateInterface() {
    const state = game.getState();

    record = saveBestScore(state.score);

    ui.updateHUD(state, record);
}

// Возврат в главное меню
function showMainMenu() {
    ui.showMainMenu();

    gameScene.menuTower.visible = true;
}

// Запуск новой игры
function startGame() {
    initializeAudio();

    game.start();

    gameOverShown = false;

    gameScene.menuTower.visible = false;

    ui.showGame();

    updateInterface();
}

// Отображение завершения игры
function showGameOver() {
    if (gameOverShown) return;

    const state = game.getState();

    gameOverShown = true;

    ui.showGameOver(
        state.isWon,
        state.score,
        record
    );

    if (state.isWon) {
        console.log('Победа! Игра пройдена.');
    } else {
        console.log('Игра завершена.');
    }
}

// Установка блока
function placeBlock() {
    const result = game.placeBlock();

    if (result === 'ignored') return;

    updateInterface();

    if (result === 'miss' || result === 'win') {
        showGameOver();
    }
}

// Управление паузой
function pauseGame() {
    const paused = game.togglePause();

    if (paused) {
        ui.showPause();
    } else {
        ui.hidePause();
    }
}

// Переключение звука
function handleSoundToggle() {
    const enabled = toggleSound();

    ui.updateSoundButton(enabled);
}

// Первоначальное состояние звука
ui.updateSoundButton(isSoundEnabled());

// Управление клавиатурой, мышью и касанием
createControls(
    canvas,
    placeBlock,
    pauseGame
);

// Кнопка начала игры
ui.elements.playButton.addEventListener(
    'click',
    startGame
);

// Кнопка настроек
ui.elements.settingsButton.addEventListener(
    'click',
    () => {
        ui.showSettings();
        ui.updateSoundButton(isSoundEnabled());
    }
);

// Кнопка паузы
ui.elements.pauseButton.addEventListener(
    'click',
    pauseGame
);

// Продолжение игры
ui.elements.continueButton.addEventListener(
    'click',
    pauseGame
);

// Перезапуск из меню паузы
ui.elements.restartButton.addEventListener(
    'click',
    startGame
);

// Возврат в главное меню из паузы
ui.elements.pauseMenuButton.addEventListener(
    'click',
    showMainMenu
);

// Повторная игра после завершения
ui.elements.tryAgainButton.addEventListener(
    'click',
    startGame
);

// Возврат в меню после завершения
ui.elements.gameOverMenuButton.addEventListener(
    'click',
    showMainMenu
);

// Возврат из настроек
ui.elements.settingsBackButton.addEventListener(
    'click',
    showMainMenu
);

// Переключатель звука
ui.soundButton.addEventListener(
    'click',
    handleSoundToggle
);

// Игровой цикл
let previousTime = 0;

function animate(time) {
    requestAnimationFrame(animate);

    const delta = previousTime
        ? Math.min((time - previousTime) / 1000, 0.05)
        : 0;

    previousTime = time;

    game.update(delta);

    const state = game.getState();

    if (state.isOver && !gameOverShown) {
        showGameOver();
    }

    gameScene.render();
}

requestAnimationFrame(animate);

console.log('Tower Stack загружена!');
