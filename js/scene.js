
import * as THREE from 'three';
import { createCamera } from './camera.js';
import { createBlock, BLOCK_HEIGHT } from './block.js';

export function createGameScene(canvas) {
    const scene = new THREE.Scene();

    scene.background = new THREE.Color(0x151b35);
    scene.fog = new THREE.Fog(0x151b35, 18, 45);

    const camera = createCamera();

    const renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: true,
        alpha: false
    });

    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;

    // Освещение
    const ambientLight = new THREE.AmbientLight(0xffffff, 1.4);
    scene.add(ambientLight);

    const mainLight = new THREE.DirectionalLight(0xffffff, 3.5);
    mainLight.position.set(-6, 12, 8);
    mainLight.castShadow = true;

    mainLight.shadow.mapSize.set(2048, 2048);
    mainLight.shadow.camera.left = -12;
    mainLight.shadow.camera.right = 12;
    mainLight.shadow.camera.top = 15;
    mainLight.shadow.camera.bottom = -15;

    scene.add(mainLight);

    const purpleLight = new THREE.PointLight(0x8877ff, 30, 25);
    purpleLight.position.set(5, 5, -4);
    scene.add(purpleLight);

    const blueLight = new THREE.PointLight(0x4c9dff, 18, 20);
    blueLight.position.set(-5, 3, 5);
    scene.add(blueLight);

    // Основание башни
    const base = new THREE.Mesh(
        new THREE.BoxGeometry(3, 0.3, 3),
        new THREE.MeshStandardMaterial({
            color: 0x34446f,
            roughness: 0.35,
            metalness: 0.15
        })
    );

    base.position.set(1.5, 0, 0);
    base.castShadow = true;
    base.receiveShadow = true;
    scene.add(base);

    // Декоративная нижняя платформа
    const platform = new THREE.Mesh(
        new THREE.PlaneGeometry(200, 200),
        new THREE.MeshStandardMaterial({
            color: 0x151b35,
            roughness: 0.85,
            metalness: 0
        })
    );

    platform.rotation.x = -Math.PI / 2;
    platform.position.y = -0.17;
    platform.receiveShadow = true;
    scene.add(platform);

    // Декоративные частицы
    const particlesGeometry = new THREE.BufferGeometry();
    const particleCount = 180;

    const positions = [];

    for (let i = 0; i < particleCount; i++) {
        positions.push(
            (Math.random() - 0.5) * 35,
            Math.random() * 25,
            (Math.random() - 0.5) * 25
        );
    }

    particlesGeometry.setAttribute(
        'position',
        new THREE.Float32BufferAttribute(positions, 3)
    );

    const particlesMaterial = new THREE.PointsMaterial({
        color: 0x9caeff,
        size: 0.055,
        transparent: true,
        opacity: 0.55,
        sizeAttenuation: true
    });

    const particles = new THREE.Points(
        particlesGeometry,
        particlesMaterial
    );

    scene.add(particles);

    // Декоративная башня для главного меню
    const menuTower = new THREE.Group();
    scene.add(menuTower);

    for (let i = 0; i < 5; i++) {
        createBlock(
            menuTower,
            1.5,
            0.15 + BLOCK_HEIGHT / 2 + i * BLOCK_HEIGHT,
            0,
            i
        );
    }

    // Изменение размера окна
    function resize() {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();

        renderer.setSize(
            window.innerWidth,
            window.innerHeight
        );

        renderer.setPixelRatio(
            Math.min(window.devicePixelRatio, 2)
        );
    }

    window.addEventListener('resize', resize);

    // Отрисовка сцены
    function render() {
        particles.rotation.y += 0.0003;

        renderer.render(scene, camera);
    }

    render();

    return {
        scene,
        camera,
        renderer,
        render,
        resize,
        menuTower
    };
}
