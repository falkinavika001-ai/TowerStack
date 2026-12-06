
export function createUI() {
    const elements = {
        canvas: document.getElementById('gameCanvas'),

        mainMenu: document.getElementById('main-menu'),
        gameHud: document.getElementById('game-hud'),
        pauseScreen: document.getElementById('pause-screen'),
        gameOverScreen: document.getElementById('game-over-screen'),
        settingsScreen: document.getElementById('settings-screen'),

        score: document.getElementById('score'),
        level: document.getElementById('level'),
        streak: document.getElementById('streak'),

        menuRecord: document.getElementById('menu-record'),
        hudRecord: document.getElementById('hud-record'),

        finalScore: document.getElementById('final-score'),
        finalRecord: document.getElementById('final-record'),
        gameOverTitle: document.getElementById('game-over-title'),

        playButton: document.getElementById('play-button'),
        settingsButton: document.getElementById('settings-button'),
        pauseButton: document.getElementById('pause-button'),

        continueButton: document.getElementById('continue-button'),
        restartButton: document.getElementById('restart-button'),
        pauseMenuButton: document.getElementById('pause-menu-button'),

        tryAgainButton: document.getElementById('try-again-button'),
        gameOverMenuButton: document.getElementById('game-over-menu-button'),

        settingsBackButton: document.getElementById('settings-back-button')
    };

    // Проверка обязательных элементов HTML
    for (const [name, element] of Object.entries(elements)) {
        if (!element) {
            throw new Error(`Не найден HTML-элемент: ${name}`);
        }
    }

    // Переключение экранов
    function hideAllScreens() {
        elements.mainMenu.classList.remove('active');
        elements.gameHud.classList.remove('active');
        elements.pauseScreen.classList.remove('active');
        elements.gameOverScreen.classList.remove('active');
        elements.settingsScreen.classList.remove('active');
    }

    function showMainMenu() {
        hideAllScreens();
        elements.mainMenu.classList.add('active');
    }

    function showGame() {
        hideAllScreens();
        elements.gameHud.classList.add('active');
    }

    function showPause() {
        elements.pauseScreen.classList.add('active');
    }

    function hidePause() {
        elements.pauseScreen.classList.remove('active');
    }

    function showSettings() {
        hideAllScreens();
        elements.settingsScreen.classList.add('active');
    }

    function showGameOver(isWon, score, record) {
        hideAllScreens();

        elements.gameOverTitle.textContent = isWon
            ? 'ПОБЕДА!'
            : 'ИГРА ОКОНЧЕНА';

        elements.finalScore.textContent = score;
        elements.finalRecord.textContent = record;

        elements.gameOverScreen.classList.add('active');
    }

    // Обновление игрового интерфейса
    function updateHUD(state, record) {
        elements.score.textContent = state.score;
        elements.level.textContent = `УРОВЕНЬ ${state.level}`;
        elements.streak.textContent = state.streak;

        elements.menuRecord.textContent = record;
        elements.hudRecord.textContent = record;
    }

    // Переключатель звука
    const soundButton = document.createElement('button');

    soundButton.id = 'sound-toggle';
    soundButton.className = 'sound-toggle';
    soundButton.type = 'button';

    elements.settingsScreen
        .querySelector('.modal-content')
        .insertBefore(
            soundButton,
            elements.settingsBackButton
        );

    function updateSoundButton(enabled) {
        soundButton.textContent = enabled
            ? '🔊 Звук включён'
            : '🔇 Звук выключен';

        soundButton.setAttribute(
            'aria-pressed',
            String(enabled)
        );
    }

    return {
        elements,
        showMainMenu,
        showGame,
        showPause,
        hidePause,
        showSettings,
        showGameOver,
        updateHUD,
        updateSoundButton,
        soundButton
    };
}
