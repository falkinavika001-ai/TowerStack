
import * as THREE from 'three';

export function createCamera() {

    const camera = new THREE.PerspectiveCamera(
        45,
        window.innerWidth / window.innerHeight,
        0.1,
        1000
    );

    // Положение камеры
    camera.position.set(6, 5, 9);

    // Направление взгляда
    camera.lookAt(1.5, 1, 0);

    return camera;
}

export function updateCameraFollow(camera, targetY) {

    const desiredY = targetY + 4;

    camera.position.y +=
        (desiredY - camera.position.y) * 0.05;

    camera.lookAt(
        1.5,
        targetY,
        0
    );
}
