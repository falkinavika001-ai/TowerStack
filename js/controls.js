
export function createControls(canvas, onPlace, onPause) {
    function handleKeyDown(event) {
        if (event.code === 'Space') {
            event.preventDefault();

            if (!event.repeat) {
                onPlace();
            }
        }

        if (event.code === 'Escape' || event.code === 'KeyP') {
            event.preventDefault();

            if (!event.repeat) {
                onPause();
            }
        }
    }

    function handlePointerDown(event) {
        // Игнорируем правую кнопку мыши и дополнительные касания
        if (event.pointerType === 'mouse' && event.button !== 0) {
            return;
        }

        if (event.isPrimary === false) {
            return;
        }

        event.preventDefault();
        onPlace();
    }

    window.addEventListener('keydown', handleKeyDown);

    canvas.addEventListener(
        'pointerdown',
        handlePointerDown,
        { passive: false }
    );

    return function removeControls() {
        window.removeEventListener('keydown', handleKeyDown);

        canvas.removeEventListener(
            'pointerdown',
            handlePointerDown
        );
    };
}
