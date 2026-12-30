
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

export function createScene() {

    // =========================
    // SCENE
    // =========================

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x211b19);


    // =========================
    // CAMERA
    // =========================

    const camera = new THREE.PerspectiveCamera(
        50,
        window.innerWidth / window.innerHeight,
        0.1,
        1000
    );

    camera.position.set(12, 10, 14);


    // =========================
    // GRID
    // =========================

    const grid = new THREE.GridHelper(
        20,
        20,
        0x8b7355,
        0x55483b
    );

    grid.position.y = -0.11;

    scene.add(grid);


    // =========================
    // LIGHTING
    // =========================

    const ambientLight = new THREE.AmbientLight(
        0xffffff,
        1.5
    );

    scene.add(ambientLight);

    const directionalLight = new THREE.DirectionalLight(
        0xffffff,
        2
    );

    directionalLight.position.set(8, 12, 8);
    directionalLight.castShadow = true;

    directionalLight.shadow.mapSize.width = 2048;
    directionalLight.shadow.mapSize.height = 2048;

    scene.add(directionalLight);


    // =========================
    // RENDERER
    // =========================

    const renderer = new THREE.WebGLRenderer({
        antialias: true,
        powerPreference: 'high-performance'
    });

    renderer.setSize(
        window.innerWidth,
        window.innerHeight
    );

    renderer.setPixelRatio(
        Math.min(window.devicePixelRatio, 2)
    );

    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    document.body.appendChild(renderer.domElement);


    // =========================
    // ORBIT CONTROLS
    // =========================

    const controls = new OrbitControls(
        camera,
        renderer.domElement
    );

    controls.enableDamping = true;
    controls.target.set(0, 2, 0);


    // =========================
    // WINDOW RESIZE
    // =========================

    window.addEventListener('resize', () => {

        camera.aspect = window.innerWidth / window.innerHeight;

        camera.updateProjectionMatrix();

        renderer.setSize(
            window.innerWidth,
            window.innerHeight
        );

    });


    return {
        scene,
        camera,
        renderer,
        controls
    };
}
