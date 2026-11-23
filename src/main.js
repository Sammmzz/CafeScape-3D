
import { createScene } from './core/Scene.js';
import { createBuilding } from './objects/Building.js';

import './styles/style.css';

// Membuat dunia 3D
const {
    scene,
    camera,
    renderer,
    controls
} = createScene();

// Membuat bangunan CafeScape
const building = createBuilding();

scene.add(building);


// =================================
// ANIMATION LOOP
// =================================

function animate() {

    requestAnimationFrame(animate);

    controls.update();

    renderer.render(scene, camera);

}

animate();
