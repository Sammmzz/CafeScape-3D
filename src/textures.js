import * as THREE from 'three';

function makeCanvas(width, height) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  return [canvas, canvas.getContext('2d')];
}

function toTexture(canvas, { repeatX = 1, repeatY = 1, isColor = true } = {}) {
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(repeatX, repeatY);
  tex.anisotropy = 8;
  tex.colorSpace = isColor ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  return tex;
}

// Pola ubin dekoratif Lantai 1 (lebih detail + bump map)
export function createDecorativeTileMaps() {
  const [colorC, ctx] = makeCanvas(512, 512);
  const [bumpC, bctx] = makeCanvas(512, 512);

  ctx.fillStyle = '#e3d8c7';
  ctx.fillRect(0, 0, 512, 512);
  bctx.fillStyle = '#c8c8c8';
  bctx.fillRect(0, 0, 512, 512);

  const tile = 256;
  for (let gx = 0; gx < 2; gx++) {
    for (let gy = 0; gy < 2; gy++) {
      const x0 = gx * tile;
      const y0 = gy * tile;
      const cx = x0 + tile / 2;
      const cy = y0 + tile / 2;

      // Nat ubin
      ctx.strokeStyle = '#685f55';
      ctx.lineWidth = 4;
      ctx.strokeRect(x0 + 2, y0 + 2, tile - 4, tile - 4);

      bctx.strokeStyle = '#303030';
      bctx.lineWidth = 5;
      bctx.strokeRect(x0 + 2, y0 + 2, tile - 4, tile - 4);

      // Bingkai motif dalam
      ctx.strokeStyle = '#9c6848';
      ctx.lineWidth = 6;
      ctx.strokeRect(x0 + 20, y0 + 20, tile - 40, tile - 40);

      // Kelopak / belah ketupat
      ctx.fillStyle = '#4e665c';
      ctx.beginPath();
      ctx.moveTo(cx, y0 + 42);
      ctx.lineTo(x0 + tile - 42, cy);
      ctx.lineTo(cx, y0 + tile - 42);
      ctx.lineTo(x0 + 42, cy);
      ctx.closePath();
      ctx.fill();

      // Aksen sudut
      ctx.fillStyle = '#b98252';
      const corners = [
        [x0 + 38, y0 + 38],
        [x0 + tile - 38, y0 + 38],
        [x0 + tile - 38, y0 + tile - 38],
        [x0 + 38, y0 + tile - 38],
      ];
      for (const [px, py] of corners) {
        ctx.beginPath();
        ctx.arc(px, py, 14, 0, Math.PI * 2);
        ctx.fill();
      }

      // Medali tengah
      ctx.fillStyle = '#d49b62';
      ctx.beginPath();
      ctx.arc(cx, cy, 38, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = '#f2eadc';
      ctx.beginPath();
      ctx.arc(cx, cy, 15, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  return {
    map: toTexture(colorC, { repeatX: 4, repeatY: 7, isColor: true }),
    bumpMap: toTexture(bumpC, { repeatX: 4, repeatY: 7, isColor: false }),
  };
}

// Pola lantai parket kayu Lantai 2 + bump map
export function createParquetMaps() {
  const [colorC, ctx] = makeCanvas(512, 512);
  const [bumpC, bctx] = makeCanvas(512, 512);

  ctx.fillStyle = '#cfa97e';
  ctx.fillRect(0, 0, 512, 512);
  bctx.fillStyle = '#b5b5b5';
  bctx.fillRect(0, 0, 512, 512);

  const plankH = 32;
  const plankW = 128;

  for (let row = 0; row < 512 / plankH; row++) {
    const y = row * plankH;
    const shift = (row % 2) * (plankW / 2);

    for (let col = -1; col < 512 / plankW + 2; col++) {
      const x = col * plankW + shift;
      const tone = ((row * 7 + col * 11) % 7) * 4 - 12;
      ctx.fillStyle = `rgb(${206 + tone}, ${169 + tone}, ${126 + tone})`;
      ctx.fillRect(x, y, plankW, plankH);

      bctx.fillStyle = `rgb(${175 + tone}, ${175 + tone}, ${175 + tone})`;
      bctx.fillRect(x + 1, y + 1, plankW - 2, plankH - 2);

      ctx.strokeStyle = 'rgba(95, 62, 32, 0.24)';
      ctx.lineWidth = 1;
      for (let s = 6; s < plankH - 4; s += 7) {
        ctx.beginPath();
        ctx.moveTo(x + 4, y + s);
        ctx.lineTo(x + plankW - 4, y + s);
        ctx.stroke();
      }

      ctx.strokeStyle = 'rgba(72, 46, 22, 0.52)';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(x, y, plankW, plankH);

      bctx.strokeStyle = '#383838';
      bctx.lineWidth = 2;
      bctx.strokeRect(x, y, plankW, plankH);
    }
  }

  return {
    map: toTexture(colorC, { repeatX: 4, repeatY: 8, isColor: true }),
    bumpMap: toTexture(bumpC, { repeatX: 4, repeatY: 8, isColor: false }),
  };
}

// Tekstur kayu (ceri, gelap, atau papan jalan setapak luar)
export function createWoodMaps({
  baseHex = '#6e3b26',
  slat = false,
  planks = false,
  repeatX = 1,
  repeatY = 1,
} = {}) {
  const [colorC, ctx] = makeCanvas(256, 256);
  const [bumpC, bctx] = makeCanvas(256, 256);

  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 256, 256);
  bctx.fillStyle = '#9a9a9a';
  bctx.fillRect(0, 0, 256, 256);

  if (slat) {
    for (let x = 0; x < 256; x += 16) {
      ctx.fillStyle = 'rgba(0,0,0,0.38)';
      ctx.fillRect(x, 0, 5, 256);
      bctx.fillStyle = '#353535';
      bctx.fillRect(x, 0, 5, 256);
    }
  } else if (planks) {
    const count = 4;
    const h = 256 / count;
    for (let i = 0; i < count; i++) {
      const y = i * h;
      const delta = ((i * 9) % 5) * 4 - 8;
      ctx.fillStyle = delta >= 0 ? 'rgba(255,235,205,0.06)' : 'rgba(0,0,0,0.08)';
      ctx.fillRect(0, y, 256, h);

      ctx.strokeStyle = 'rgba(25, 12, 5, 0.55)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(256, y);
      ctx.stroke();

      bctx.strokeStyle = '#282828';
      bctx.lineWidth = 4;
      bctx.beginPath();
      bctx.moveTo(0, y);
      bctx.lineTo(256, y);
      bctx.stroke();
    }
  } else {
    ctx.strokeStyle = 'rgba(24, 10, 4, 0.25)';
    ctx.lineWidth = 2;
    bctx.strokeStyle = '#606060';
    bctx.lineWidth = 2;
    for (let y = 8; y < 256; y += 16) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.bezierCurveTo(85, y - 5, 170, y + 5, 256, y);
      ctx.stroke();

      bctx.beginPath();
      bctx.moveTo(0, y);
      bctx.bezierCurveTo(85, y - 5, 170, y + 5, 256, y);
      bctx.stroke();
    }
  }

  return {
    map: toTexture(colorC, { repeatX, repeatY, isColor: true }),
    bumpMap: toTexture(bumpC, { repeatX, repeatY, isColor: false }),
  };
}

// Tekstur rumput halaman luar + bump map
export function createGrassMaps() {
  const [colorC, ctx] = makeCanvas(512, 512);
  const [bumpC, bctx] = makeCanvas(512, 512);

  ctx.fillStyle = '#4f823b';
  ctx.fillRect(0, 0, 512, 512);
  bctx.fillStyle = '#808080';
  bctx.fillRect(0, 0, 512, 512);

  let seed = 1337;
  const rand = () => {
    seed = (seed * 16807) % 2147483647;
    return (seed - 1) / 2147483646;
  };

  for (let i = 0; i < 4200; i++) {
    const x = rand() * 512;
    const y = rand() * 512;
    const len = 5 + rand() * 9;
    const tilt = (rand() - 0.5) * 5;
    const pick = rand();

    ctx.strokeStyle =
      pick < 0.35 ? '#3d6b2c' : pick < 0.75 ? '#5b9244' : '#73a854';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + tilt, y - len);
    ctx.stroke();

    bctx.strokeStyle = pick < 0.5 ? '#c8c8c8' : '#585858';
    bctx.lineWidth = 1.4;
    bctx.beginPath();
    bctx.moveTo(x, y);
    bctx.lineTo(x + tilt, y - len);
    bctx.stroke();
  }

  return {
    map: toTexture(colorC, { repeatX: 14, repeatY: 14, isColor: true }),
    bumpMap: toTexture(bumpC, { repeatX: 14, repeatY: 14, isColor: false }),
  };
}

// Tekstur default Foto Anggota Kelompok (bisa diganti upload gambar asli)
export function createDefaultTeamPhotoTexture() {
  const [canvas, ctx] = makeCanvas(640, 384);

  const grad = ctx.createLinearGradient(0, 0, 640, 384);
  grad.addColorStop(0, '#243447');
  grad.addColorStop(1, '#4b3326');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 640, 384);

  ctx.strokeStyle = '#e7b87a';
  ctx.lineWidth = 8;
  ctx.strokeRect(18, 18, 604, 348);

  const positions = [140, 264, 388, 500];
  positions.forEach((cx, idx) => {
    ctx.fillStyle = idx % 2 === 0 ? '#e7c5a8' : '#d6ae8d';
    ctx.beginPath();
    ctx.arc(cx, 155, 34, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = idx % 2 === 0 ? '#3b6ea5' : '#587d65';
    ctx.beginPath();
    ctx.roundRect(cx - 48, 198, 96, 86, 18);
    ctx.fill();
  });

  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 24px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('FOTO ANGGOTA KELOMPOK — CAFESCAPE 3D', 320, 64);

  ctx.fillStyle = '#fde68a';
  ctx.font = '16px sans-serif';
  ctx.fillText('Gunakan tombol "Upload Foto Kelompok" di panel kanan', 320, 336);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}