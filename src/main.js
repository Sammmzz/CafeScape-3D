import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { TransformControls } from 'three/examples/jsm/controls/TransformControls.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { buildCafeScene } from './SceneBuilder.js';

const container = document.getElementById('app');

const scene = new THREE.Scene();
scene.background = new THREE.Color('#8ec5fc');

const camera = new THREE.PerspectiveCamera(
  52,
  window.innerWidth / window.innerHeight,
  0.1,
  150
);
camera.position.set(10.5, 6.4, 15.0);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
container.appendChild(renderer.domElement);

const pmrem = new THREE.PMREMGenerator(renderer);
const envRT = pmrem.fromScene(new RoomEnvironment(), 0.04);
scene.environment = envRT.texture;
scene.environmentIntensity = 0.35;

// Pencahayaan
const ambientLight = new THREE.AmbientLight('#fff4df', 0.65);
scene.add(ambientLight);

const dirLight = new THREE.DirectionalLight('#fff2d6', 1.4);
dirLight.position.set(10, 15, 11);
dirLight.castShadow = true;
dirLight.shadow.mapSize.set(2048, 2048);
dirLight.shadow.camera.near = 1;
dirLight.shadow.camera.far = 50;
const d = 16;
dirLight.shadow.camera.left = -d;
dirLight.shadow.camera.right = d;
dirLight.shadow.camera.top = d;
dirLight.shadow.camera.bottom = -d;
scene.add(dirLight);

const warmPointLight = new THREE.PointLight('#ffbe6b', 1.2, 16);
warmPointLight.position.set(-0.55, 2.3, -0.55);
scene.add(warmPointLight);

// OrbitControls & TransformControls
const orbit = new OrbitControls(camera, renderer.domElement);
orbit.enableDamping = true;
orbit.target.set(0, 1.5, 0.5);

const transformControl = new TransformControls(camera, renderer.domElement);
transformControl.addEventListener('dragging-changed', (event) => {
  orbit.enabled = !event.value;
});
transformControl.addEventListener('objectChange', () => {
  syncSlidersFromSelected();
});
scene.add(transformControl.getHelper());

// Bangun scene & benda interaktif
const { transformables, setLampEmissive, floors } = buildCafeScene(scene);

const initialTransforms = new Map();
for (const obj of transformables) {
  initialTransforms.set(obj.uuid, {
    position: obj.position.clone(),
    rotation: obj.rotation.clone(),
    scale: obj.scale.clone(),
  });
}

// UI Referensi
const objectSelect = document.getElementById('object-select');
const modeBadge = document.getElementById('mode-badge');
const lightIntensityInput = document.getElementById('light-intensity');
const lightIntensityVal = document.getElementById('light-intensity-val');
const lightColorInput = document.getElementById('light-color');
const toggleDayNightBtn = document.getElementById('toggle-day-night');

const sliders = {
  px: document.getElementById('pos-x'),
  py: document.getElementById('pos-y'),
  pz: document.getElementById('pos-z'),
  rx: document.getElementById('rot-x'),
  ry: document.getElementById('rot-y'),
  rz: document.getElementById('rot-z'),
  sx: document.getElementById('scl-x'),
  sy: document.getElementById('scl-y'),
  sz: document.getElementById('scl-z'),
};

const labels = {
  px: document.getElementById('pos-x-v'),
  py: document.getElementById('pos-y-v'),
  pz: document.getElementById('pos-z-v'),
  rx: document.getElementById('rot-x-v'),
  ry: document.getElementById('rot-y-v'),
  rz: document.getElementById('rot-z-v'),
  sx: document.getElementById('scl-x-v'),
  sy: document.getElementById('scl-y-v'),
  sz: document.getElementById('scl-z-v'),
};

transformables.forEach((obj, idx) => {
  const opt = document.createElement('option');
  opt.value = String(idx);
  opt.textContent = obj.name;
  objectSelect.appendChild(opt);
});

let selectedObject = transformables[0] || null;

function selectObjectByIndex(idx) {
  const obj = transformables[idx];
  if (!obj) return;
  selectedObject = obj;
  objectSelect.value = String(idx);
  transformControl.attach(obj);
  syncSlidersFromSelected();
}

function syncSlidersFromSelected() {
  if (!selectedObject) return;
  const p = selectedObject.position;
  const r = selectedObject.rotation;
  const s = selectedObject.scale;

  sliders.px.value = p.x.toFixed(2);
  sliders.py.value = p.y.toFixed(2);
  sliders.pz.value = p.z.toFixed(2);
  labels.px.textContent = p.x.toFixed(2);
  labels.py.textContent = p.y.toFixed(2);
  labels.pz.textContent = p.z.toFixed(2);

  const degX = Math.round(THREE.MathUtils.radToDeg(r.x));
  const degY = Math.round(THREE.MathUtils.radToDeg(r.y));
  const degZ = Math.round(THREE.MathUtils.radToDeg(r.z));
  sliders.rx.value = String(degX);
  sliders.ry.value = String(degY);
  sliders.rz.value = String(degZ);
  labels.rx.textContent = `${degX}°`;
  labels.ry.textContent = `${degY}°`;
  labels.rz.textContent = `${degZ}°`;

  sliders.sx.value = s.x.toFixed(2);
  sliders.sy.value = s.y.toFixed(2);
  sliders.sz.value = s.z.toFixed(2);
  labels.sx.textContent = s.x.toFixed(2);
  labels.sy.textContent = s.y.toFixed(2);
  labels.sz.textContent = s.z.toFixed(2);
}

function applySlidersToSelected() {
  if (!selectedObject) return;
  selectedObject.position.set(
    parseFloat(sliders.px.value),
    parseFloat(sliders.py.value),
    parseFloat(sliders.pz.value)
  );
  selectedObject.rotation.set(
    THREE.MathUtils.degToRad(parseFloat(sliders.rx.value)),
    THREE.MathUtils.degToRad(parseFloat(sliders.ry.value)),
    THREE.MathUtils.degToRad(parseFloat(sliders.rz.value))
  );
  selectedObject.scale.set(
    parseFloat(sliders.sx.value),
    parseFloat(sliders.sy.value),
    parseFloat(sliders.sz.value)
  );
  syncSlidersFromSelected();
}

Object.values(sliders).forEach((input) => {
  input.addEventListener('input', applySlidersToSelected);
});

objectSelect.addEventListener('change', () => {
  selectObjectByIndex(parseInt(objectSelect.value, 10));
});

document.querySelectorAll('.gizmo-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.gizmo-btn').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    transformControl.setMode(btn.dataset.gizmo);
  });
});

window.addEventListener('keydown', (e) => {
  if (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT') return;
  if (e.key === 't' || e.key === 'T') transformControl.setMode('translate');
  if (e.key === 'r' || e.key === 'R') transformControl.setMode('rotate');
  if (e.key === 's' || e.key === 'S') transformControl.setMode('scale');
});

document.getElementById('reset-transform').addEventListener('click', () => {
  if (!selectedObject) return;
  const init = initialTransforms.get(selectedObject.uuid);
  if (!init) return;
  selectedObject.position.copy(init.position);
  selectedObject.rotation.copy(init.rotation);
  selectedObject.scale.copy(init.scale);
  syncSlidersFromSelected();
});

const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();
let downPos = { x: 0, y: 0 };

renderer.domElement.addEventListener('pointerdown', (e) => {
  downPos = { x: e.clientX, y: e.clientY };
});

renderer.domElement.addEventListener('pointerup', (e) => {
  const dist = Math.hypot(e.clientX - downPos.x, e.clientY - downPos.y);
  if (dist > 4 || e.button !== 0) return;

  const rect = renderer.domElement.getBoundingClientRect();
  pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
  pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

  raycaster.setFromCamera(pointer, camera);
  const hits = raycaster.intersectObjects(transformables.filter((o) => o.parent.visible), true);
  if (hits.length > 0) {
    let curr = hits[0].object;
    while (curr && !transformables.includes(curr)) {
      curr = curr.parent;
    }
    if (curr) {
      const idx = transformables.indexOf(curr);
      if (idx >= 0) selectObjectByIndex(idx);
    }
  }
});

// [posisi kamera, target, lantai yang tampil (0 = semua)]
const VIEWS = {
  'view-front': [[0, 3.2, 19], [0, 3, 0], 0],
  'view-top': [[0, 19, 0.01], [0, 0, -0.8], 0],
  'view-overview': [[13, 10, 14], [0, 2, 0], 0],
  'view-l1': [[0.5, 1.75, 5.2], [0, 1.35, 0], 1],
  'view-l2': [[0, 4.9, -2.6], [0, 4.2, 2], 2],
  'view-stage': [[0, 5.0, -0.9], [0, 4.0, -5.5], 2],
};
let shownFloor = 0;
function showFloor(n) {
  shownFloor = n;
  floors.forEach((g, i) => (g.visible = !n || n === i + 1));
}
for (const [id, [pos, target, floor]] of Object.entries(VIEWS)) {
  document.getElementById(id).addEventListener('click', () => {
    if (id !== 'view-top') showFloor(floor);
    else if (!shownFloor) showFloor(2);
    camera.position.set(...pos);
    orbit.target.set(...target);
    orbit.update();
  });
}
document.querySelectorAll('[data-floor]').forEach((btn) => {
  btn.addEventListener('click', () => showFloor(Number(btn.dataset.floor)));
});
// Tembok utuh (dua sisi) atau potongan (tembus dari luar)
let solidWalls = true;
function applyWalls() {
  floors.forEach((g) => g.traverse((o) => {
    if (!o.userData.wall) return;
    o.material.side = solidWalls ? THREE.DoubleSide : THREE.FrontSide;
    o.material.needsUpdate = true;
  }));
  document.getElementById('toggle-wall').textContent = solidWalls ? 'Sembunyikan Tembok Luar' : 'Tampilkan Tembok Luar';
}
document.getElementById('toggle-wall').addEventListener('click', () => {
  solidWalls = !solidWalls;
  applyWalls();
});
applyWalls();

camera.position.set(13, 10, 14);
orbit.target.set(0, 2, 0);

let isNight = false;

function applyLightingState() {
  const intensity = parseFloat(lightIntensityInput.value);
  const colorHex = lightColorInput.value;
  lightIntensityVal.textContent = intensity.toFixed(2);

  dirLight.color.set(colorHex);
  warmPointLight.color.set(colorHex);

  if (isNight) {
    scene.background = new THREE.Color('#0c1222');
    scene.environmentIntensity = 0.14;
    ambientLight.intensity = 0.2 * intensity;
    dirLight.intensity = 0.32 * intensity;
    warmPointLight.intensity = 2.8 * intensity;
    modeBadge.textContent = 'Mode: Malam';
  } else {
    scene.background = new THREE.Color('#8ec5fc');
    scene.environmentIntensity = 0.35;
    ambientLight.intensity = 0.65 * intensity;
    dirLight.intensity = 1.4 * intensity;
    warmPointLight.intensity = 1.1 * intensity;
    modeBadge.textContent = 'Mode: Siang';
  }

  setLampEmissive(isNight, intensity, colorHex);
}

toggleDayNightBtn.addEventListener('click', () => {
  isNight = !isNight;
  applyLightingState();
});

lightIntensityInput.addEventListener('input', applyLightingState);
lightColorInput.addEventListener('input', applyLightingState);

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

selectObjectByIndex(0);
applyLightingState();

function animate() {
  requestAnimationFrame(animate);
  orbit.update();
  renderer.render(scene, camera);
}

animate();