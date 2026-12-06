
import {
    getSoundSetting,
    saveSoundSetting
} from './storage.js';

let soundEnabled = getSoundSetting();

const sounds = {
    place: null,
    perfect: null,
    gameover: null,
    win: null
};

function createAudio(path) {
    const audio = new Audio(
        new URL(path, import.meta.url).href
    );

    audio.preload = 'auto';
    audio.volume = 0.6;

    return audio;
}

export function initializeAudio() {
    sounds.place = createAudio('../assets/audio/place.wav');
    sounds.perfect = createAudio('../assets/audio/perfect.wav');
    sounds.gameover = createAudio('../assets/audio/gameover.wav');
    sounds.win = createAudio('../assets/audio/win.wav');
}

function playSound(sound) {
    if (!soundEnabled || !sound) return;

    const audio = sound.cloneNode();

    audio.volume = sound.volume;
    audio.currentTime = 0;

    audio.play().catch(error => {
        console.warn('Не удалось воспроизвести звук:', error);
    });
}

export function playPlaceSound() {
    playSound(sounds.place);
}

export function playPerfectSound() {
    playSound(sounds.perfect);
}

export function playGameOverSound() {
    playSound(sounds.gameover);
}

export function playWinSound() {
    playSound(sounds.win);
}

export function toggleSound() {
    soundEnabled = !soundEnabled;
    saveSoundSetting(soundEnabled);
    return soundEnabled;
}

export function isSoundEnabled() {
    return soundEnabled;
}
