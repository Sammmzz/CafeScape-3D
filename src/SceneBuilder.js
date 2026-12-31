import * as THREE from "three";
import {
  createParquetMaps,
  createWoodMaps,
  createGrassMaps,
} from "./textures.js";

const V = THREE,
  PI = Math.PI;
const mats = {};
const M = (c, o = {}) =>
  (mats[c + JSON.stringify(o)] ||= new V.MeshStandardMaterial({
    color: c,
    roughness: 0.65,
    ...o,
  }));
const T = (map, o = {}) =>
  new V.MeshStandardMaterial({ map, roughness: 0.6, ...o });
function mesh(p, geo, mat, x = 0, y = 0, z = 0) {
  const m = new V.Mesh(geo, mat);
  m.position.set(x, y, z);
  m.castShadow = m.receiveShadow = true;
  p.add(m);
  return m;
}
const box = (p, w, h, d, mat, x, y, z) =>
  mesh(p, new V.BoxGeometry(w, h, d), mat, x, y, z);
const cyl = (p, r, h, mat, x, y, z, r2 = r) =>
  mesh(p, new V.CylinderGeometry(r, r2, h, 20), mat, x, y, z);
// Bidang satu sisi: tidak menghalangi kamera dari luar (tampilan potongan)
function face(p, w, h, mat, x, y, z, ry = 0, rx = 0) {
  const g = new V.PlaneGeometry(w, h),
    uv = g.attributes.uv;
  if (mat.map?.userData.m)
    for (let i = 0; i < uv.count; i++)
      uv.setXY(
        i,
        (uv.getX(i) * w) / mat.map.userData.m,
        (uv.getY(i) * h) / mat.map.userData.m,
      );
  const m = mesh(p, g, mat, x, y, z);
  m.rotation.set(rx, ry, 0);
  m.castShadow = false;
  m.userData.wall = !rx;
  return m;
}
function canvasTex(draw, metres) {
  const c = document.createElement("canvas");
  c.width = c.height = 512;
  draw(c.getContext("2d"));
  const t = new V.CanvasTexture(c);
  t.wrapS = t.wrapT = V.RepeatWrapping;
  t.colorSpace = V.SRGBColorSpace;
  t.anisotropy = 8;
  t.userData.m = metres;
  return t;
}
const dot = (g, x, y, r) => {
  g.beginPath();
  g.arc(x, y, r, 0, 2 * PI);
  g.fill();
};

function createMemberPlaceholderTexture(label, accentColor) {
  const c = document.createElement("canvas");
  c.width = 400;
  c.height = 480;
  const g = c.getContext("2d");

  g.fillStyle = "#232730";
  g.fillRect(0, 0, c.width, c.height);

  g.strokeStyle = accentColor;
  g.lineWidth = 10;
  g.strokeRect(16, 16, c.width - 32, c.height - 32);

  // Ikon siluet anggota
  g.fillStyle = "#d8b48a";
  g.beginPath();
  g.arc(200, 185, 52, 0, PI * 2);
  g.fill();

  g.fillStyle = accentColor;
  g.beginPath();
  g.roundRect(115, 252, 170, 115, 28);
  g.fill();

  g.fillStyle = "#f8fafc";
  g.font = "bold 26px sans-serif";
  g.textAlign = "center";
  g.fillText(label, 200, 74);

  g.fillStyle = "#cbd5e1";
  g.font = "16px sans-serif";
  g.fillText("Taruh file .jpg di public/", 200, 424);

  const tex = new V.CanvasTexture(c);
  tex.colorSpace = V.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

export function buildCafeScene(scene) {
  const transformables = [],
    lamps = [],
    glow = [];
  const floors = [new V.Group(), new V.Group()];
  scene.add(...floors);
  const item = (name, f, x, y, z, ry = 0) => {
    const g = new V.Group();
    g.name = `L${f + 1} · ${name}`;
    g.position.set(x, y + f * 3, z);
    g.rotation.y = ry;
    floors[f].add(g);
    transformables.push(g);
    return g;
  };

  // Tekstur
  const tile = canvasTex((g) => {
    const cols = ["#c4a987", "#b9b5ae", "#d6cdbd", "#a9a296"];
    for (let i = 0; i < 16; i++) {
      const x = (i % 4) * 128,
        y = Math.floor(i / 4) * 128,
        c = cols[(i * 7 + (i >> 2)) % 4];
      g.fillStyle = "#e9e3d8";
      g.fillRect(x, y, 128, 128);
      g.fillStyle = g.strokeStyle = c;
      g.lineWidth = 7;
      if (i % 3 === 0)
        for (const [a, b] of [
          [0, 0],
          [128, 0],
          [0, 128],
          [128, 128],
          [64, 64],
        ]) {
          g.beginPath();
          g.arc(x + a, y + b, 40, 0, 7);
          g.save();
          g.clip();
          g.stroke();
          dot(g, x + 64, y + 64, 16);
          g.restore();
        }
      else if (i % 3 === 1)
        for (let k = 0; k < 8; k++) {
          g.beginPath();
          g.ellipse(
            x + 64 + 27 * Math.cos((k * PI) / 4),
            y + 64 + 27 * Math.sin((k * PI) / 4),
            25,
            10,
            (k * PI) / 4,
            0,
            7,
          );
          g.fill();
        }
      else
        for (let k = 0; k < 36; k += 2)
          g.fillRect(
            x + (k % 6) * 21,
            y + Math.floor(k / 6) * 21 + (k % 4 ? 0 : 10),
            20,
            20,
          );
      g.lineWidth = 2;
      g.strokeRect(x, y, 128, 128);
    }
  }, 1.8);
  const leaf = canvasTex((g) => {
    g.fillStyle = "#d9d8c6";
    g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 260; i++) {
      g.fillStyle = i % 2 ? "#9aab82" : "#b8c2a0";
      g.beginPath();
      g.ellipse((i * 137) % 512, (i * 211) % 512, 22, 7, i, 0, 7);
      g.fill();
    }
  }, 1.2);
  const trellis = canvasTex((g) => {
    g.fillStyle = "#55533f";
    g.fillRect(0, 0, 512, 512);
    g.strokeStyle = "#b39a5c";
    g.lineWidth = 6;
    for (let x = 0; x <= 512; x += 128)
      for (let y = 0; y <= 512; y += 128)
        for (const o of [0, 64]) {
          g.beginPath();
          g.arc(x + o, y + o, 52, 0, 7);
          g.stroke();
        }
  }, 0.9);
  const stripes = (base, line, step, w, metres) =>
    canvasTex((g) => {
      g.fillStyle = base;
      g.fillRect(0, 0, 512, 512);
      g.fillStyle = line;
      for (let x = 0; x < 512; x += step) g.fillRect(x, 0, w, 512);
    }, metres);

  const wood = createWoodMaps({ baseHex: "#b5671f" }).map;
  const cherry = createWoodMaps({ baseHex: "#a5421a" }).map;
  cherry.userData.m = 1.2;
  const parquet = createParquetMaps().map;
  parquet.repeat.set(1, 1);
  parquet.userData.m = 2;
  const grass = createGrassMaps().map;

  const oak = T(wood),
    red = T(cherry),
    black = M("#1c1b1b", { roughness: 0.4 }),
    white = M("#f4f1ea");
  const sage = M("#a7b58c"),
    olive = M("#98a661"),
    metal = M("#cfd2d6", { metalness: 0.8, roughness: 0.25 });
  const gold = M("#d8b04a", { metalness: 0.8, roughness: 0.3 }),
    green = M("#4f8a34", { side: V.DoubleSide });
  const slat = T(stripes("#5a4a46", "#c59a6d", 128, 22, 0.6));
  const dark = T(stripes("#1d1d20", "#29292d", 96, 48, 0.9));
  const glass = M("#bfe3ff", {
    transparent: true,
    opacity: 0.18,
    roughness: 0.05,
  });
  const mirror = M("#c9d6da", { metalness: 1, roughness: 0.08 });
  const bulb = M("#fff6dd", { emissive: "#ffd28a", emissiveIntensity: 0.4 });
  glow.push(bulb);

  // Helper untuk membuat papan nama di bawah bingkai
  function createNamePlate(name) {
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = 96;
    const g = c.getContext("2d");

    // Latar pelat nama
    g.fillStyle = "#23302a";
    g.fillRect(0, 0, c.width, c.height);

    // Garis tepi emas tipis
    g.strokeStyle = "#d8b04a";
    g.lineWidth = 6;
    g.strokeRect(4, 4, c.width - 8, c.height - 8);

    // Teks nama anggota
    g.fillStyle = "#f6e7c1";
    g.font = "bold 38px sans-serif";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText(name, c.width / 2, c.height / 2 + 2);

    const tex = new V.CanvasTexture(c);
    tex.colorSpace = V.SRGBColorSpace;
    tex.anisotropy = 8;
    return tex;
  }

  // Gambar .jpg & nama masing-masing anggota (ganti 'name' sesuai nama aslimu)
  const memberConfigs = [
    {
      label: "Anggota 1",
      name: "Samsul Bahtiar",
      url: "./anggota-1.jpg",
      color: "#e09252",
      x: -1.6,
      y: 2.05,
    },
    {
      label: "Anggota 2",
      name: "Risyana Wahyu F",
      url: "./anggota-2.jpg",
      color: "#6aa1f5",
      x: 0.0,
      y: 2.05,
    },
    {
      label: "Anggota 3",
      name: "Kamil Rizki",
      url: "./anggota-3.jpg",
      color: "#8ab86b",
      x: 1.6,
      y: 2.05,
    },
  ];

  const textureLoader = new V.TextureLoader();
  const memberMaterials = memberConfigs.map((cfg) => {
    const mat = T(createMemberPlaceholderTexture(cfg.label, cfg.color));
    textureLoader.load(
      cfg.url,
      (tex) => {
        tex.colorSpace = V.SRGBColorSpace;
        tex.anisotropy = 8;
        mat.map = tex;
        mat.needsUpdate = true;
      },
      undefined,
      () => {},
    );
    return mat;
  });

  const lawn = face(scene, 40, 40, T(grass), 0, -0.22, 0, 0, -PI / 2);
  lawn.receiveShadow = true;

  // Dinding kanan (x = +2.925) dengan bukaan jendela
  function rightWall(f, z0, z1, wins, mat) {
    const y = f * 3,
      p = floors[f],
      seg = (a, b, y0, y1) =>
        face(
          p,
          b - a,
          y1 - y0,
          mat,
          2.925,
          y + (y0 + y1) / 2,
          (a + b) / 2,
          -PI / 2,
        );
    let at = z0;
    for (const [z, w] of wins) {
      seg(at, z - w / 2, 0, 3);
      seg(z - w / 2, z + w / 2, 0, 0.4);
      seg(z - w / 2, z + w / 2, 2.7, 3);
      for (const dz of [-w / 2, 0, w / 2])
        box(p, 0.08, 2.3, 0.08, black, 2.9, y + 1.55, z + dz);
      for (const h of [0.4, 2.7]) box(p, 0.08, 0.08, w, black, 2.9, y + h, z);
      box(p, 0.01, 2.3, w, glass, 2.91, y + 1.55, z).castShadow = false;
      at = z + w / 2;
    }
    seg(at, z1, 0, 3);
  }
  function sconce(f, x, z) {
    const g = item(`Lampu dinding ${transformables.length}`, f, x, 1.75, z);
    for (const d of [-0.09, 0.09]) {
      box(g, 0.09, 0.45, 0.09, black, 0, 0, d);
      cyl(g, 0.035, 0.01, bulb, 0, 0.23, d);
    }
  }
  function arch(f, x, y, z, ry, s = 1) {
    const g = item(`Cermin lengkung ${transformables.length}`, f, x, y, z, ry);
    const shape = (w, h) => {
      const a = new V.Shape();
      a.moveTo(-w, -h);
      a.lineTo(w, -h);
      a.lineTo(w, h);
      a.absarc(0, h, w, 0, PI);
      return new V.ShapeGeometry(a);
    };
    mesh(g, shape(0.5, 0.45), black);
    mesh(g, shape(0.43, 0.4), mirror, 0, 0, 0.01);
    for (const dx of [-0.15, 0.15])
      box(g, 0.025, 1.1, 0.02, black, dx, 0.1, 0.02);
    for (const dy of [-0.15, 0.3])
      box(g, 0.88, 0.025, 0.02, black, 0, dy, 0.02);
    g.scale.setScalar(s);
  }
  function plant(f, x, z, s = 1, y = 0) {
    const g = item(`Tanaman ${transformables.length}`, f, x, y, z);
    cyl(g, 0.2, 0.4, white, 0, 0.2, 0, 0.16);
    for (let i = 0; i < 14; i++) {
      const stem = new V.Group();
      stem.position.y = 0.4;
      stem.rotation.set(0, i * 2.4, 0.15 + (i % 4) * 0.18);
      g.add(stem);
      const l = mesh(
        stem,
        new V.SphereGeometry(1, 8, 6),
        green,
        0,
        0.55 + (i % 3) * 0.15,
        0,
      );
      l.scale.set(0.055, 0.42, 0.012);
    }
    g.scale.setScalar(s);
  }
  function chair(f, x, z, ry) {
    const g = item(`Kursi ${transformables.length}`, f, x, 0, z, ry);
    cyl(g, 0.23, 0.08, white, 0, 0.47, 0);
    mesh(
      g,
      new V.CylinderGeometry(0.25, 0.23, 0.36, 20, 1, true, PI * 0.6, PI * 0.8),
      M("#eeeae0", { side: V.DoubleSide }),
      0,
      0.68,
      0,
    );
    for (const [a, b] of [
      [1, 1],
      [1, -1],
      [-1, 1],
      [-1, -1],
    ])
      cyl(g, 0.018, 0.46, M("#d7b27c"), a * 0.15, 0.23, b * 0.15).rotation.set(
        -b * 0.1,
        0,
        a * 0.1,
      );
  }
  function table(f, x, z, round) {
    const g = item(`Meja ${transformables.length}`, f, x, 0, z);
    if (round) cyl(g, 0.3, 0.04, white, 0, 0.75, 0);
    else {
      box(g, 0.7, 0.04, 0.8, M("#f1e6cf"), 0, 0.76, 0);
      box(g, 0.72, 0.015, 0.82, black, 0, 0.735, 0);
    }
    for (const d of [-0.18, 0.18]) {
      cyl(g, 0.055, 0.012, white, 0.08, 0.787, d);
      cyl(g, 0.032, 0.07, M("#b5532a"), 0.08, 0.825, d, 0.025);
    }
    cyl(g, 0.035, 0.11, M("#5f8f8a"), -0.1, 0.835, 0, 0.045);
    for (let i = 0; i < 3; i++)
      mesh(
        g,
        new V.SphereGeometry(0.032, 8, 6),
        M(["#e4572e", "#f2c14e", "#e88aa8"][i]),
        -0.1 + (i - 1) * 0.04,
        0.94 + (i % 2) * 0.03,
        0,
      );
    cyl(g, 0.035, 0.73, black, 0, 0.37, 0);
    cyl(g, 0.23, 0.03, black, 0, 0.015, 0);
  }
  function bench(f, x, z, ry) {
    const g = item(`Sofa ${transformables.length}`, f, x, 0, z, ry);
    box(g, 1.25, 0.34, 0.6, M("#c9a46f"), 0, 0.17, 0);
    box(g, 1.25, 0.14, 0.62, olive, 0, 0.41, 0);
    for (const d of [-0.31, 0.31])
      box(g, 0.61, 0.6, 0.14, olive, d, 0.77, -0.24);
  }

  // ===== LANTAI 1 (5.85 x 10.79 m) =====
  const L1 = floors[0];
  face(L1, 5.85, 10.79, T(tile), 0, 0, 0, 0, -PI / 2);
  face(L1, 10.79, 3, sage, -2.925, 1.5, 0, PI / 2);
  face(L1, 5.85, 3, T(leaf), 0, 1.5, -5.395);
  for (const s of [-1, 1]) face(L1, 2.155, 3, sage, s * 1.847, 1.5, 5.395, PI);
  face(L1, 1.54, 0.75, sage, 0, 2.625, 5.395, PI);
  rightWall(
    0,
    -5.395,
    5.395,
    [
      [-2.7, 2.21],
      [0.63, 2.21],
      [3.95, 2.2],
    ],
    sage,
  );
  for (const z of [-1.05, 2.3]) {
    face(L1, 0.55, 3, slat, 2.91, 1.5, z, -PI / 2);
    sconce(0, 2.85, z);
  }
  face(L1, 0.5, 3, slat, -2.91, 1.5, 5.0, PI / 2);
  box(L1, 0.36, 3, 0.36, red, -0.85, 1.5, 2.85);
  arch(0, 0, 1.6, -5.37, 0, 0.9);
  // Plafon kisi kayu + panel putih berlampu
  for (let z = -5.2; z < 5.3; z += 0.22)
    box(L1, 2.7, 0.08, 0.1, oak, -0.9, 2.88, z).castShadow = false;
  const coffer = item("Plafon panel", 0, -0.1, 2.8, -1.4);
  box(coffer, 1.9, 0.06, 4.2, white, 0, 0, 0);
  for (const [w, d] of [
    [1.4, 3.5],
    [0.9, 2.8],
  ]) {
    for (const s of [-1, 1]) {
      box(coffer, 0.04, 0.02, d, bulb, (s * w) / 2, -0.04, 0);
      box(coffer, w, 0.02, 0.04, bulb, 0, -0.04, (s * d) / 2);
    }
  }
  for (let z = -1.8; z <= 1.8; z += 0.6)
    cyl(coffer, 0.06, 0.1, bulb, -0.85, -0.08, z);
  for (const z of [-1.6, 0.2]) {
    const g = item(`Tanaman gantung ${z}`, 0, -1.15, 2.35, z);
    box(g, 0.45, 0.14, 1.3, black, 0, 0, 0);
    cyl(g, 0.012, 0.5, black, 0, 0.3, 0);
    for (let i = 0; i < 40; i++)
      mesh(
        g,
        new V.IcosahedronGeometry(0.11, 0),
        M("#24331f"),
        Math.sin(i * 7) * 0.22,
        0.08 + Math.sin(i) * 0.08,
        (i / 40 - 0.5) * 1.35,
      );
  }
  // Rak hitam depan
  for (const [n, z, len] of [
    ["Rak counter depan", 4.45, 1.7],
    ["Etalase kue", 2.1, 1.0],
  ]) {
    const g = item(n, 0, -0.75, 0, z);
    box(g, 0.08, 1, len, black, -0.26, 0.5, 0);
    for (const s of [-1, 0, 1])
      box(g, 0.6, 1, 0.05, black, 0, 0.5, s * (len / 2 - 0.025));
    for (const y of [0.04, 0.36, 0.68, 1.02])
      box(g, 0.62, 0.05, len, black, 0, y, 0);
    if (len === 1)
      for (let i = 0; i < 9; i++)
        cyl(
          g,
          0.11,
          0.08,
          M(["#e88a9a", "#f0d9a8", "#c98a4b"][i % 3]),
          0.1,
          0.11 + Math.floor(i / 3) * 0.32,
          ((i % 3) - 1) * 0.28,
        );
  }
  const kasir = item("Mesin kasir", 0, -0.72, 1.05, 2.1);
  box(kasir, 0.34, 0.14, 0.4, white, 0, 0.07, 0);
  box(kasir, 0.05, 0.24, 0.32, white, 0, 0.26, 0).rotation.z = 0.35;
  const roti = item("Etalase roti", 0, -0.75, 0, 0.75);
  box(roti, 0.65, 0.45, 1.5, M("#d9902f"), 0, 0.23, 0);
  for (let i = 0; i < 12; i++)
    mesh(
      roti,
      new V.SphereGeometry(0.12, 10, 8),
      M("#c5853f"),
      0.1,
      0.6 + (i % 2) * 0.3,
      (Math.floor(i / 2) - 2.5) * 0.23,
    );
  box(roti, 0.66, 0.65, 1.5, glass, 0, 0.78, 0);
  for (let i = -2; i <= 2; i++)
    box(roti, 0.68, 0.66, 0.03, black, -0.001, 0.78, i * 0.37).material = M(
      "#111111",
      { wireframe: true },
    );
  box(roti, 0.7, 0.06, 1.54, black, 0, 1.13, 0);
  const bar = item("Meja barista", 0, -0.75, 0, -0.85);
  box(bar, 0.65, 1.05, 1.5, black, 0, 0.52, 0);
  box(bar, 0.82, 0.07, 1.6, black, 0, 1.08, 0);
  const kopi = item("Mesin kopi", 0, -0.8, 1.12, -0.9);
  box(kopi, 0.4, 0.5, 0.55, white, 0, 0.25, 0);
  for (const d of [-0.13, 0.13]) {
    cyl(kopi, 0.04, 0.08, metal, 0.23, 0.22, d);
    cyl(kopi, 0.04, 0.07, white, 0.23, 0.04, d);
  }
  const kulkas = item("Kulkas minuman", 0, -2.5, 0, 3.2);
  box(kulkas, 0.55, 2.1, 0.9, M("#55504d", { metalness: 0.6 }), 0, 1.05, 0);
  for (const y of [0.25, 0.65, 1.25, 1.65]) {
    box(kulkas, 0.02, 0.36, 0.76, M("#0d1210"), 0.285, y + 0.1, 0);
    for (let i = 0; i < 7; i++)
      cyl(
        kulkas,
        0.035,
        0.24,
        M(y % 1 > 0.5 ? "#b51d1d" : "#3e6b25"),
        0.31,
        y + 0.06,
        -0.3 + i * 0.1,
      );
  }
  const dapur = item("Meja dapur & cooker hood", 0, -2.55, 0, -0.6);
  box(dapur, 0.6, 0.9, 3.4, black, 0, 0.45, 0);
  box(dapur, 0.04, 0.9, 3.4, white, -0.33, 1.4, 0);
  box(dapur, 0.65, 0.25, 1.2, black, 0, 1.95, 0.6);
  box(dapur, 0.3, 0.8, 0.4, M("#3a3a3a"), -0.15, 2.45, 0.6);
  for (const z of [-2.6, -1.6, -0.6]) {
    table(0, 0.15, z, true);
    chair(0, 0.55, z, -PI / 2);
  }
  table(0, 2.25, -3.9);
  bench(0, 2.25, -4.8, 0);
  bench(0, 2.25, -3.0, PI);
  plant(0, 2.45, -5.05, 1.1);
  plant(0, 1.25, 0.9, 1.15);

  // Tangga kayu naik ke arah belakang
  const tangga = item("Tangga kayu", 0, 2.38, 0, 0.4);
  for (let i = 0; i < 16; i++) {
    const y = ((i + 1) * 3) / 16,
      z = 1.9 - i * 0.25;
    box(tangga, 0.95, 0.07, 0.3, oak, 0, y, z);
    for (const x of [-0.47, 0.47])
      box(tangga, 0.035, 0.9, 0.035, black, x, y + 0.45, z);
  }
  for (const x of [-0.47, 0.47])
    for (const h of [0.25, 0.45, 0.65, 0.92])
      box(
        tangga,
        h > 0.9 ? 0.07 : 0.025,
        h > 0.9 ? 0.07 : 0.025,
        5,
        h > 0.9 ? oak : black,
        x,
        1.6 + h,
        0.02,
      ).rotation.x = Math.atan2(3, 4);

  // ===== LANTAI 2 (5.85 x 12.51 m) =====
  const L2 = floors[1];
  const lantai = T(parquet);
  // lantai dengan lubang tangga (x 1.85..2.925, z -1.6..2.4)
  face(L2, 4.775, 12.51, lantai, -0.5375, 3, -0.855, 0, -PI / 2);
  face(L2, 1.075, 5.51, lantai, 2.3875, 3, -4.355, 0, -PI / 2);
  face(L2, 1.075, 3, lantai, 2.3875, 3, 3.895, 0, -PI / 2);
  // Dinding kiri utuh (tidak bolong ke luar)
  face(L2, 12.51, 3, red, -2.925, 4.5, -0.855, PI / 2);
  face(L2, 5.85, 3, dark, 0, 4.5, -7.11);
  rightWall(
    1,
    -7.11,
    5.4,
    [
      [-4.15, 1.98],
      [0.44, 2.21],
      [3.8, 2.45],
    ],
    red,
  );
  const paper = T(trellis);
  for (const [x, w] of [
    [-2.8, 0.25],
    [0.05, 0.53],
    [2.77, 0.31],
  ])
    face(L2, w, 3, paper, x, 4.5, 5.395, PI);
  face(L2, 5.85, 0.45, paper, 0, 5.775, 5.394, PI);
  const coklat = M("#5a3020");
  for (const [x0, w] of [
    [-2.67, 2.46],
    [0.32, 2.16],
  ])
    for (const s of [0, 1]) {
      const d = item(`Pintu balkon ${x0}-${s}`, 1, x0 + s * w, 0, 5.38);
      d.rotation.y = s ? -PI * 0.6 : PI * 0.6;
      const leafW = w / 2,
        cx = ((s ? -1 : 1) * leafW) / 2;
      for (const k of [-0.5, -0.17, 0.17, 0.5])
        box(d, 0.07, 2.55, 0.06, coklat, cx + k * leafW, 1.28, 0);
      for (const h of [0.08, 0.5, 2.1, 2.52])
        box(d, leafW, 0.1, 0.06, coklat, cx, h, 0);
    }
  for (const h of [3.5, 3.9]) box(L2, 5.6, 0.05, 0.05, black, 0, h, 5.7);
  box(L2, 5.85, 0.1, 0.6, white, 0, 2.95, 5.7);
  for (let z = -6.5; z < 5.3; z += 1.35)
    box(L2, 5.85, 0.14, 0.16, oak, 0, 5.9, z).castShadow = false;
  for (const z of [-1.4, 2.2, 4.9])
    face(L2, 0.55, 3, slat, -2.91, 4.5, z, PI / 2);
  for (const z of [-2.2, 2.1, 5.0]) {
    face(L2, 0.45, 3, slat, 2.91, 4.5, z, -PI / 2);
    if (z < 5) sconce(1, 2.85, z);
  }
  arch(1, -2.89, 1.7, 0.1, PI / 2, 1.1);
  arch(1, -2.89, 1.65, 3.5, PI / 2, 0.8);
  for (const z of [0, 1.45, 2.9, 4.3]) {
    bench(1, -2.55, z, PI / 2);
    table(1, -1.85, z);
    for (const d of [-0.25, 0.25]) chair(1, -1.2, z + d, -PI / 2);
  }
  for (const [x, z] of [
    [2.55, 2.9],
    [2.55, 4.3],
    [1.55, -0.1],
    [1.55, 1.35],
  ]) {
    bench(1, x, z, -PI / 2);
    table(1, x - 0.7, z);
    for (const d of [-0.25, 0.25]) chair(1, x - 1.35, z + d, PI / 2);
  }
  const rail = item("Railing tangga", 1, 1.9, 0, 0.4);
  for (let z = -2; z <= 2; z += 1) box(rail, 0.06, 1, 0.06, black, 0, 0.5, z);
  for (const h of [0.25, 0.45, 0.65, 0.95])
    box(rail, 0.035, 0.035, 4, black, 0, h, 0);
  for (const x of [-1.3, 1.1])
    for (const z of [0.2, 3.3]) {
      const g = item(`Lampu cincin ${x},${z}`, 1, x, 2.3, z);
      for (const [dx, y] of [
        [-0.3, 0],
        [0.05, 0.08],
        [0.38, 0],
      ])
        mesh(
          g,
          new V.TorusGeometry(0.22, 0.018, 8, 32),
          x < 0 ? black : gold,
          dx,
          y,
          0,
        ).rotation.x = PI / 2 - 0.15;
      cyl(g, 0.005, 0.65, black, -0.3, 0.33, 0);
      cyl(g, 0.005, 0.65, black, 0.38, 0.33, 0);
    }

  // Panggung musik
  const stage = item("Panggung", 1, 0, 0, -5.45);
  box(stage, 5.8, 0.24, 3.3, white, 0, 0.12, 0);
  const drum = item("Set drum", 1, 0, 0.24, -6.0);
  const skin = M("#f7f5f0");
  cyl(drum, 0.42, 0.4, black, 0, 0.42, 0).rotation.x = PI / 2;
  cyl(drum, 0.4, 0.02, skin, 0, 0.42, 0.21).rotation.x = PI / 2;
  for (const [x, y, z, r] of [
    [-0.3, 0.98, 0, 0.17],
    [0.3, 0.98, 0, 0.19],
    [-0.72, 0.6, 0.15, 0.22],
    [0.7, 0.55, 0.1, 0.26],
  ]) {
    cyl(drum, r, 0.3, black, x, y, z).rotation.x = 0.3;
    cyl(drum, 0.012, y, metal, x, y / 2, z);
  }
  for (const [x, y] of [
    [-0.95, 1.25],
    [0.75, 1.55],
    [-0.65, 1.1],
  ]) {
    cyl(drum, 0.27, 0.012, gold, x, y, 0).rotation.z = x * 0.15;
    cyl(drum, 0.012, y, metal, x, y / 2, 0);
  }
  const mic = item("Mikrofon", 1, 0, 0.24, -4.3);
  cyl(mic, 0.18, 0.03, black, 0, 0.015, 0);
  cyl(mic, 0.012, 1.45, metal, 0, 0.74, 0);
  cyl(mic, 0.035, 0.14, black, 0, 1.5, 0).rotation.x = PI / 2.5;
  for (const s of [-1, 1]) {
    const amp = item(`Ampli ${s}`, 1, s * 2.25, 0.24, -6.8);
    box(amp, 0.95, 0.65, 0.4, M("#77736e"), 0, 0.33, 0);
    box(amp, 0.97, 0.16, 0.42, black, 0, 0.72, 0);
    const gtr = item(`Gitar ${s}`, 1, s * 1.9, 0.24, -6.5);
    const body = M(s < 0 ? "#161616" : "#e3c376");
    cyl(gtr, 0.17, 0.07, body, 0, 0.2, 0).rotation.x = PI / 2;
    cyl(gtr, 0.12, 0.07, body, 0, 0.4, 0).rotation.x = PI / 2;
    box(gtr, 0.055, 0.65, 0.04, M("#d8b47a"), 0, 0.75, 0);
    box(gtr, 0.09, 0.18, 0.04, M("#d8b47a"), 0, 1.15, 0);
    box(gtr, 0.12, 0.2, 0.02, white, 0, 0.25, 0.045);
    const spk = item(`Speaker monitor ${s}`, 1, s * 2.3, 0.24, -4.4, -s * 0.25);
    const wedge = new V.Shape([
      new V.Vector2(-0.3, 0),
      new V.Vector2(0.3, 0),
      new V.Vector2(0.3, 0.22),
      new V.Vector2(0, 0.55),
      new V.Vector2(-0.3, 0.55),
    ]);
    mesh(
      spk,
      new V.ExtrudeGeometry(wedge, { depth: 0.7, bevelEnabled: false })
        .translate(0, 0, -0.35)
        .rotateY(-PI / 2),
      M("#111111"),
    );
    for (let i = 0; i < 3; i++)
      cyl(L2, 0.06, 0.14, bulb, s * 2.7, 5.82, -6.5 + i * 0.25);
  }
  plant(1, -2.45, -3.3, 1.2);
  plant(1, -2.65, 5.05);
  plant(1, 0.05, 5.0);
  plant(1, 2.6, 5.05);

  // 3 bingkai terpisah (1 gambar .jpg = 1 bingkai untuk 1 anggota) di dinding panggung musik lantai atas
  memberConfigs.forEach((cfg, idx) => {
    const g = item(`Bingkai ${cfg.label}`, 1, cfg.x, cfg.y, -7.07);
    // Bingkai foto
    box(g, 1.02, 1.22, 0.04, coklat, 0, 0, 0);
    face(g, 0.9, 1.1, memberMaterials[idx], 0, 0, 0.025);
    // Papan nama tepat di bawah bingkai
    box(g, 1.02, 0.2, 0.04, coklat, 0, -0.74, 0);
    face(g, 0.94, 0.16, T(createNamePlate(cfg.name)), 0, -0.74, 0.025);
  });

  // ===== Dekorasi tambahan =====
  function sign(f, name, lines, w, h, x, y, z, ry = 0) {
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = Math.round((512 * h) / w);
    const k = c.getContext("2d");
    k.fillStyle = "#23302a";
    k.fillRect(0, 0, c.width, c.height);
    k.fillStyle = "#f6e7c1";
    k.textAlign = "center";
    lines.forEach((t, i) => {
      k.font = `bold ${i ? 34 : 56}px Georgia`;
      k.fillText(t, 256, ((i + 1) * c.height) / (lines.length + 1) + 14);
    });
    const t = new V.CanvasTexture(c);
    t.colorSpace = V.SRGBColorSpace;
    const g = item(name, f, x, y, z, ry);
    box(g, w + 0.08, h + 0.08, 0.04, coklat, 0, 0, 0);
    face(g, w, h, T(t), 0, 0, 0.025);
  }
  sign(
    0,
    "Papan menu",
    ["MENU", "Espresso 18K", "Cafe Latte 25K", "Matcha 27K", "Croissant 20K"],
    1.1,
    1.3,
    -2.86,
    2.0,
    1.4,
    PI / 2,
  );
  sign(0, "Papan nama kafe", ["CafeScape"], 2.2, 0.45, 0, 3.25, 5.55);
  const jam = item("Jam dinding", 0, 1.3, 2.2, -5.36);
  cyl(jam, 0.3, 0.05, black, 0, 0, 0).rotation.x = PI / 2;
  cyl(jam, 0.26, 0.06, white, 0, 0, 0).rotation.x = PI / 2;
  box(jam, 0.025, 0.18, 0.02, black, 0, 0.08, 0.04);
  box(jam, 0.13, 0.025, 0.02, black, 0.06, 0, 0.04);
  const rak = item("Rak toples kopi", 0, -2.75, 1.7, -2.1);
  for (const y of [0, 0.4]) {
    box(rak, 0.25, 0.04, 1.2, oak, 0, y, 0);
    for (let i = 0; i < 5; i++)
      cyl(
        rak,
        0.08,
        0.22,
        M(["#6b3f24", "#d9b98a", "#8a9a5b"][(i + y * 5) % 3]),
        0,
        y + 0.13,
        -0.46 + i * 0.23,
      );
  }
  for (const z of [3.9, 4.7]) {
    const g = item(`Bar stool ${z}`, 0, -0.1, 0, z);
    cyl(g, 0.18, 0.07, olive, 0, 0.75, 0);
    cyl(g, 0.025, 0.72, gold, 0, 0.37, 0);
    cyl(g, 0.18, 0.02, black, 0, 0.01, 0);
    mesh(
      g,
      new V.TorusGeometry(0.12, 0.012, 8, 24),
      gold,
      0,
      0.3,
      0,
    ).rotation.x = PI / 2;
  }
  function kucing(f, name, x, y, z, color) {
    const g = item(name, f, x, y, z, -0.6),
      bulu = M(color);
    mesh(g, new V.SphereGeometry(0.14, 12, 10), bulu, 0, 0.13, 0).scale.set(
      1,
      0.9,
      1.4,
    );
    mesh(g, new V.SphereGeometry(0.09, 12, 10), bulu, 0, 0.27, 0.17);
    for (const d of [-0.05, 0.05]) {
      mesh(g, new V.ConeGeometry(0.035, 0.08, 4), bulu, d, 0.37, 0.17);
      mesh(g, new V.SphereGeometry(0.012, 6, 6), black, d * 0.7, 0.29, 0.25);
    }
    cyl(g, 0.025, 0.3, bulu, 0, 0.16, -0.27).rotation.x = -0.8;
  }
  kucing(0, "Kucing oranye", 1.0, 0, 3.6, "#d98a3d");
  kucing(1, "Kucing abu", 0.4, 0, 2.0, "#8b8d92");
  const karpet = item("Karpet panggung", 1, 0, 0.012, -2.7);
  cyl(karpet, 1.25, 0.012, M("#8c2f39"), 0, 0, 0);
  cyl(karpet, 0.95, 0.014, M("#d9b47c"), 0, 0.002, 0);
  const buku = item("Rak buku", 1, -2.72, 0, -2.3);
  for (const y of [0.05, 0.5, 0.95, 1.4]) {
    box(buku, 0.35, 0.05, 1.1, oak, 0, y, 0);
    if (y < 1.4)
      for (let i = 0; i < 11; i++)
        box(
          buku,
          0.24,
          0.26 + (i % 3) * 0.05,
          0.07,
          M(["#2f5d62", "#c8553d", "#e0a458", "#5b4b8a"][i % 4]),
          0.02,
          y + 0.17 + (i % 3) * 0.025,
          -0.45 + i * 0.09,
        );
  }
  for (const z of [-0.55, 0.55]) box(buku, 0.35, 1.4, 0.04, oak, 0, 0.72, z);

  // Teras luar
  for (const x of [-2.6, 2.6]) {
    const g = item(`Meja payung ${x}`, 0, x, -0.2, 7.3);
    cyl(g, 0.45, 0.05, white, 0, 0.75, 0);
    cyl(g, 0.03, 2.3, metal, 0, 1.15, 0);
    cyl(g, 0.25, 0.04, black, 0, 0.02, 0);
    mesh(
      g,
      new V.ConeGeometry(1.1, 0.45, 8),
      M(x < 0 ? "#c8553d" : "#5f8f6a", { side: V.DoubleSide }),
      0,
      2.3,
      0,
    );
    for (const d of [-0.75, 0.75]) {
      cyl(g, 0.22, 0.07, oak, d, 0.45, 0);
      cyl(g, 0.04, 0.45, black, d, 0.22, 0);
    }
  }
  [
    [-5.5, 4],
    [5.5, 3],
    [-5.5, -4],
    [5.8, -5],
  ].forEach(([x, z], n) => {
    const g = item(`Pohon ${n + 1}`, 0, x, -0.2, z);
    cyl(g, 0.15, 2, M("#5a3b28"), 0, 1, 0, 0.24);
    for (const [a, b, c, r] of [
      [0, 2.6, 0, 1],
      [0.6, 2.3, 0.3, 0.7],
      [-0.6, 2.4, -0.2, 0.75],
      [0, 3.3, 0, 0.65],
    ])
      mesh(
        g,
        new V.IcosahedronGeometry(r, 1),
        M(n % 2 ? "#3f7a3a" : "#5b9444", { flatShading: true }),
        a,
        b,
        c,
      );
  });
  for (const x of [-1.4, 1.4]) {
    const g = item(`Lampu taman ${x}`, 0, x, -0.2, 6.3);
    cyl(g, 0.035, 1.8, black, 0, 0.9, 0);
    mesh(g, new V.SphereGeometry(0.13, 12, 10), bulb, 0, 1.9, 0);
  }

  for (const [f, y, z] of [
    [0, 2.4, -2.5],
    [0, 2.4, 2.5],
    [1, 5.4, -5.3],
    [1, 5.4, -0.5],
    [1, 5.4, 3.5],
  ]) {
    const l = new V.PointLight("#ffd9a8", 2, 8);
    l.position.set(0, y, z);
    floors[f].add(l);
    lamps.push(l);
  }

  return {
    transformables,
    floors,
    setLampEmissive(isNight, intensity, color) {
      glow.forEach(
        (m) => (m.emissiveIntensity = isNight ? 1.2 + intensity * 0.5 : 0.35),
      );
      lamps.forEach((l) => {
        l.intensity = (isNight ? 4 : 1.2) * intensity;
        if (color) l.color.set(color);
      });
    },
  };
}