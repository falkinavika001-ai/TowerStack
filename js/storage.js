
const BEST_SCORE_KEY = 'towerStackRecord';
const SOUND_KEY = 'towerStackSound';

// Получение лучшего результата
export function getBestScore() {
    try {
        const value = Number(localStorage.getItem(BEST_SCORE_KEY));

        return Number.isFinite(value) && value > 0
            ? value
            : 0;
    } catch (error) {
        console.warn('Не удалось получить рекорд:', error);
        return 0;
    }
}

// Сохранение нового рекорда
export function saveBestScore(score) {
    const currentRecord = getBestScore();
    const newScore = Math.max(0, Number(score) || 0);
    const bestScore = Math.max(currentRecord, newScore);

    try {
        localStorage.setItem(BEST_SCORE_KEY, String(bestScore));
    } catch (error) {
        console.warn('Не удалось сохранить рекорд:', error);
    }

    return bestScore;
}

// Получение настройки звука
export function getSoundSetting() {
    try {
        return localStorage.getItem(SOUND_KEY) !== 'false';
    } catch (error) {
        return true;
    }
}

// Сохранение настройки звука
export function saveSoundSetting(enabled) {
    try {
        localStorage.setItem(SOUND_KEY, String(Boolean(enabled)));
    } catch (error) {
        console.warn('Не удалось сохранить настройку звука:', error);
    }
}
