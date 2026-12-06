
import * as THREE from 'three';

export const BLOCK_WIDTH = 2.5;
export const BLOCK_DEPTH = 2.5;
export const BLOCK_HEIGHT = 0.25;

export const BLOCK_COLORS = [
    0x6C8CFF,
    0x9B78F5,
    0xE78BCB,
    0xFFAD76,
    0x61CFC1,
    0xF1D36A
];

export function createBlock(
    scene,
    x,
    y,
    z,
    colorIndex = 0,
    width = BLOCK_WIDTH,
    depth = BLOCK_DEPTH
) {
    const geometry = new THREE.BoxGeometry(
        width,
        BLOCK_HEIGHT,
        depth
    );

    const material = new THREE.MeshStandardMaterial({
        color: BLOCK_COLORS[colorIndex % BLOCK_COLORS.length],
        roughness: 0.4,
        metalness: 0.05
    });

    const block = new THREE.Mesh(geometry, material);

    block.position.set(x, y, z);

    block.castShadow = true;
    block.receiveShadow = true;

    scene.add(block);

    return block;
}
