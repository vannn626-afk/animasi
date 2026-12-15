import * as THREE from 'three';
import { makeWoodTexture, makeFabricTexture, makeBrainBumpTexture, makeMuscleTexture } from './textures.js';

export function createMaterials() {
  const woodTex = makeWoodTexture();
  const pjTex = makeFabricTexture('#3b82f6', '#dbeafe');
  const blanketTex = makeFabricTexture('#14b8a6', '#99f6e4');
  const brainBump = makeBrainBumpTexture();
  const muscleTex = makeMuscleTexture();

  return {
    skin: new THREE.MeshStandardMaterial({ color: 0xf6c8a8, roughness: 0.55, metalness: 0.02 }),
    skinDark: new THREE.MeshStandardMaterial({ color: 0xdfa784, roughness: 0.6 }),
    hair: new THREE.MeshStandardMaterial({ color: 0x231f20, roughness: 0.72 }),
    pajamaTop: new THREE.MeshStandardMaterial({ map: pjTex, roughness: 0.75 }),
    pajamaPants: new THREE.MeshStandardMaterial({ color: 0x1e3a8a, roughness: 0.78 }),
    wood: new THREE.MeshStandardMaterial({ map: woodTex, roughness: 0.62, metalness: 0.05 }),
    mattress: new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.85 }),
    pillow: new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.82 }),
    blanket: new THREE.MeshStandardMaterial({ map: blanketTex, roughness: 0.8 }),
    wall: new THREE.MeshStandardMaterial({ color: 0xdbeafe, roughness: 0.9 }),
    floor: new THREE.MeshStandardMaterial({ map: woodTex, color: 0xc89b7b, roughness: 0.68 }),
    metal: new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.25, metalness: 0.85 }),
    bodyGlass: new THREE.MeshPhysicalMaterial({
      color: 0xbfe6ff,
      transparent: true,
      opacity: 0.24,
      roughness: 0.14,
      metalness: 0.0,
      clearcoat: 0.8,
      depthWrite: false,
      side: THREE.DoubleSide
    }),
    heart: new THREE.MeshStandardMaterial({
      color: 0xe11d48,
      emissive: 0x881337,
      emissiveIntensity: 0.35,
      roughness: 0.35
    }),
    lung: new THREE.MeshStandardMaterial({
      color: 0xfb7185,
      emissive: 0x9f1239,
      emissiveIntensity: 0.18,
      roughness: 0.48
    }),
    muscle: new THREE.MeshStandardMaterial({
      map: muscleTex,
      color: 0xf43f5e,
      emissive: 0x4c0519,
      emissiveIntensity: 0.2,
      roughness: 0.45
    }),
    brain: new THREE.MeshStandardMaterial({
      color: 0xf9a8d4,
      bumpMap: brainBump,
      bumpScale: 0.022,
      roughness: 0.42
    }),
    brainstem: new THREE.MeshStandardMaterial({
      color: 0xfda4af,
      emissive: 0xff1e42,
      emissiveIntensity: 0.2,
      roughness: 0.35
    }),
    spineBone: new THREE.MeshStandardMaterial({
      color: 0xf1f5f9,
      roughness: 0.45
    }),
    nerveBase: new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      emissive: 0x0284c7,
      emissiveIntensity: 0.45,
      roughness: 0.3
    })
  };
}
