import * as THREE from 'three';

function seeded(seed) {
  let s = seed >>> 0 || 1;
  return () => { s ^= s << 13; s ^= s >>> 17; s ^= s << 5; return ((s >>> 0) % 100000) / 100000; };
}

export function makeWoodTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 512;
  const g = c.getContext('2d');
  g.fillStyle = '#9c6644'; g.fillRect(0, 0, 512, 512);
  const r = seeded(12);
  for (let i = 0; i < 90; i++) {
    const y = r() * 512;
    g.strokeStyle = r() > 0.5 ? 'rgba(65,36,18,0.18)' : 'rgba(215,168,125,0.14)';
    g.lineWidth = 2 + r() * 5;
    g.beginPath(); g.moveTo(0, y);
    g.bezierCurveTo(170, y + (r() - 0.5) * 18, 340, y + (r() - 0.5) * 18, 512, y);
    g.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

export function makeFabricTexture(baseHex = '#3b82f6', stripeHex = '#dbeafe') {
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const g = c.getContext('2d');
  g.fillStyle = baseHex; g.fillRect(0, 0, 256, 256);
  g.fillStyle = stripeHex;
  for (let y = 0; y < 256; y += 32) g.fillRect(0, y, 256, 8);
  g.fillStyle = 'rgba(255,255,255,0.06)';
  for (let x = 0; x < 256; x += 4) g.fillRect(x, 0, 1, 256);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2, 2);
  return tex;
}

export function makeBrainBumpTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 512;
  const g = c.getContext('2d');
  g.fillStyle = '#808080'; g.fillRect(0, 0, 512, 512);
  const r = seeded(77);
  for (let i = 0; i < 85; i++) {
    const x = r() * 512, y = r() * 512, rad = 18 + r() * 26;
    const grd = g.createRadialGradient(x, y, 2, x, y, rad);
    grd.addColorStop(0, 'rgba(255,255,255,0.75)');
    grd.addColorStop(0.7, 'rgba(180,180,180,0.35)');
    grd.addColorStop(1, 'rgba(40,40,40,0)');
    g.fillStyle = grd;
    g.beginPath(); g.arc(x, y, rad, 0, Math.PI * 2); g.fill();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

export function makeMuscleTexture() {
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const g = c.getContext('2d');
  g.fillStyle = '#d62839'; g.fillRect(0, 0, 256, 256);
  for (let x = 0; x < 256; x += 6) {
    g.fillStyle = x % 12 === 0 ? 'rgba(255,180,185,0.35)' : 'rgba(110,10,25,0.3)';
    g.fillRect(x, 0, 3, 256);
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  return tex;
}
