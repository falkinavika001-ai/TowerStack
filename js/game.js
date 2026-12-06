
import * as THREE from 'three';
import {
    createBlock,
    BLOCK_WIDTH,
    BLOCK_DEPTH,
    BLOCK_HEIGHT
} from './block.js';
import { updateCameraFollow } from './camera.js';

import {
    playPlaceSound,
    playPerfectSound,
    playGameOverSound,
    playWinSound
} from './audio.js';

const MAX_LEVEL = 50;
const PERFECT_DISTANCE = 0.12;

export function createGame(scene, camera) {
    let blocks = [];
    let fallingPieces = [];
    let effects = [];

    let currentBlock = null;

    let score = 0;
    let level = 1;
    let streak = 0;

    let speed = 2.5;
    let direction = 1;

    let isStarted = false;
    let isPaused = false;
    let isOver = false;
    let isWon = false;

    let perfectPlayed = false;

    function clearGameObjects() {
        for (const block of blocks) {
            scene.remove(block);
            block.geometry.dispose();
            block.material.dispose();
        }

        for (const piece of fallingPieces) {
            scene.remove(piece.mesh);
            piece.mesh.geometry.dispose();
            piece.mesh.material.dispose();
        }

        for (const effect of effects) {
            scene.remove(effect.mesh);
            effect.mesh.geometry.dispose();
            effect.mesh.material.dispose();
        }

        blocks = [];
        fallingPieces = [];
        effects = [];

        if (currentBlock) {
            scene.remove(currentBlock);
            currentBlock.geometry.dispose();
            currentBlock.material.dispose();
            currentBlock = null;
        }
    }

    function createPerfectEffect(x, y, z) {
        const geometry = new THREE.TorusGeometry(0.7, 0.035, 8, 48);

        const material = new THREE.MeshBasicMaterial({
            color: 0xffd76a,
            transparent: true,
            opacity: 1
        });

        const ring = new THREE.Mesh(geometry, material);

        ring.rotation.x = Math.PI / 2;
        ring.position.set(x, y, z);

        scene.add(ring);

        effects.push({
            mesh: ring,
            life: 0.65,
            maxLife: 0.65
        });
    }

    function createFallingPiece(x, y, z, width, depth) {
        if (width <= 0.01 || depth <= 0.01) return;

        const piece = createBlock(
            scene,
            x,
            y,
            z,
            level % 6,
            width,
            depth
        );

        fallingPieces.push({
            mesh: piece,
            velocityY: 0,
            rotationSpeed: (Math.random() - 0.5) * 4
        });
    }

    function spawnMovingBlock() {
        const previousBlock = blocks[blocks.length - 1];

        const width = previousBlock.geometry.parameters.width;
        const depth = previousBlock.geometry.parameters.depth;

        const y = 0.15 + BLOCK_HEIGHT / 2 + level * BLOCK_HEIGHT;

        direction = level % 2 === 0 ? -1 : 1;

        const startX = direction === 1 ? -1.5 : 4.5;

        currentBlock = createBlock(
            scene,
            startX,
            y,
            0,
            level,
            width,
            depth
        );

        currentBlock.scale.y = 0.1;
        currentBlock.userData.targetScaleY = 1;
    }

    function start() {
        clearGameObjects();

        score = 0;
        level = 1;
        streak = 0;

        speed = 2.5;

        isStarted = true;
        isPaused = false;
        isOver = false;
        isWon = false;

        const firstBlock = createBlock(
            scene,
            1.5,
            0.15 + BLOCK_HEIGHT / 2,
            0,
            0,
            BLOCK_WIDTH,
            BLOCK_DEPTH
        );

        blocks.push(firstBlock);

        spawnMovingBlock();
    }

    function placeBlock() {
        if (!isStarted || isPaused || isOver || !currentBlock) {
            return 'ignored';
        }

        const previousBlock = blocks[blocks.length - 1];

        const previousWidth = previousBlock.geometry.parameters.width;
        const movingWidth = currentBlock.geometry.parameters.width;

        const previousLeft = previousBlock.position.x - previousWidth / 2;
        const previousRight = previousBlock.position.x + previousWidth / 2;

        const movingLeft = currentBlock.position.x - movingWidth / 2;
        const movingRight = currentBlock.position.x + movingWidth / 2;

        const overlapLeft = Math.max(previousLeft, movingLeft);
        const overlapRight = Math.min(previousRight, movingRight);

        const overlap = overlapRight - overlapLeft;

        if (overlap <= 0) {
            currentBlock.material.color.setHex(0xff5d75);
            currentBlock.userData.falling = true;

            fallingPieces.push({
                mesh: currentBlock,
                velocityY: 0,
                rotationSpeed: 2
            });

            currentBlock = null;

            streak = 0;
            isOver = true;

            playGameOverSound();

            return 'miss';
        }

        const difference = Math.abs(
            previousBlock.position.x - currentBlock.position.x
        );

        const isPerfect = difference <= PERFECT_DISTANCE;

        const newWidth = overlap;
        const newX = (overlapLeft + overlapRight) / 2;

        const oldX = currentBlock.position.x;
        const oldY = currentBlock.position.y;

        const overhangLeft = Math.max(0, previousLeft - movingLeft);
        const overhangRight = Math.max(0, movingRight - previousRight);

        if (overhangLeft > 0.01) {
            createFallingPiece(
                movingLeft + overhangLeft / 2,
                oldY,
                0,
                overhangLeft,
                BLOCK_DEPTH
            );
        }

        if (overhangRight > 0.01) {
            createFallingPiece(
                previousRight + overhangRight / 2,
                oldY,
                0,
                overhangRight,
                BLOCK_DEPTH
            );
        }

        scene.remove(currentBlock);
        currentBlock.geometry.dispose();
        currentBlock.material.dispose();

        currentBlock = createBlock(
            scene,
            newX,
            oldY,
            0,
            level,
            newWidth,
            BLOCK_DEPTH
        );

        currentBlock.scale.y = 0.88;

        blocks.push(currentBlock);

        if (isPerfect) {
            streak++;
            score += 5;

            createPerfectEffect(newX, oldY + 0.2, 0);
            playPerfectSound();
        } else {
            streak = 0;
            playPlaceSound();
        }

        score += 1;

        if (streak > 0 && streak % 5 === 0) {
            score += 2;
        }

        currentBlock = null;

        if (level >= MAX_LEVEL) {
            isWon = true;
            isOver = true;
            playWinSound();
            return 'win';
        }

        level++;

        speed += 0.12;
        speed = Math.min(speed, 7);

        spawnMovingBlock();

        return 'placed';
    }

    function togglePause() {
        if (!isStarted || isOver) return false;

        isPaused = !isPaused;

        return isPaused;
    }

    function update(delta) {
        if (!isStarted) return;

        if (!isPaused && !isOver && currentBlock) {
            currentBlock.position.x += direction * speed * delta;

            if (currentBlock.position.x >= 4.5) {
                currentBlock.position.x = 4.5;
                direction = -1;
            }

            if (currentBlock.position.x <= -1.5) {
                currentBlock.position.x = -1.5;
                direction = 1;
            }

            const targetScale = currentBlock.userData.targetScaleY || 1;

            currentBlock.scale.y +=
                (targetScale - currentBlock.scale.y) * Math.min(delta * 8, 1);

            const targetY = blocks[blocks.length - 1].position.y;

            updateCameraFollow(
                camera,
                targetY + Math.max(0, level - 2) * BLOCK_HEIGHT
            );
        }

        if (!isPaused) {
            for (let i = fallingPieces.length - 1; i >= 0; i--) {
                const piece = fallingPieces[i];

                piece.velocityY -= 9.8 * delta;
                piece.mesh.position.y += piece.velocityY * delta;

                piece.mesh.rotation.x += piece.rotationSpeed * delta;
                piece.mesh.rotation.z += piece.rotationSpeed * delta;

                if (piece.mesh.position.y < -10) {
                    scene.remove(piece.mesh);
                    piece.mesh.geometry.dispose();
                    piece.mesh.material.dispose();

                    fallingPieces.splice(i, 1);
                }
            }

            for (let i = effects.length - 1; i >= 0; i--) {
                const effect = effects[i];

                effect.life -= delta;

                const progress = 1 - effect.life / effect.maxLife;

                effect.mesh.scale.setScalar(1 + progress * 1.5);
                effect.mesh.material.opacity = Math.max(0, 1 - progress);

                if (effect.life <= 0) {
                    scene.remove(effect.mesh);
                    effect.mesh.geometry.dispose();
                    effect.mesh.material.dispose();

                    effects.splice(i, 1);
                }
            }
        }
    }

    function getState() {
        return {
            score,
            level,
            streak,
            isPaused,
            isOver,
            isWon
        };
    }

    return {
        start,
        placeBlock,
        togglePause,
        update,
        getState
    };
}
