export const CAPTIONS = [
  [0.15, 'Pernah merasa seperti'],
  [1.56, 'jatuh dari gedung'],
  [2.64, 'tinggi tepat saat baru'],
  [4.05, 'mau terlelap'],
  [5.10, 'sampai tubuhmu tersentak'],
  [6.71, 'kaget?'],
  [7.42, 'Itu sebenarnya alarm'],
  [8.79, 'darurat otakmu yang salah'],
  [10.39, 'paham'],
  [11.14, 'Saat kamu mulai'],
  [12.23, 'tidur'],
  [12.79, 'detak jantung melambat'],
  [14.36, 'nafas jadi pelan'],
  [15.61, 'dan seluruh otot'],
  [16.65, 'tubuh perlahan melemas'],
  [18.49, 'Tapi kadang'],
  [19.41, 'proses ini terjadi'],
  [20.62, 'terlalu cepat'],
  [21.70, 'terutama kalau kamu'],
  [23.11, 'lagi kelelahan atau kebanyakan'],
  [25.25, 'kafein'],
  [26.11, 'Di dalam kepala'],
  [27.32, 'bagian otak yang mengatur'],
  [28.93, 'kewaspadaan menangkap'],
  [30.38, 'sinyal tubuh yang mendadak'],
  [31.95, 'lemas itu'],
  [32.79, 'dan menyangkanya sebagai'],
  [34.40, 'tanda kamu sedang'],
  [35.49, 'jatuh bebas'],
  [36.59, 'Untuk menyelamatkanmu'],
  [38.24, 'otak langsung menembakkan'],
  [39.81, 'kejutan listrik mendadak'],
  [41.34, 'lewat sumsum tulang'],
  [42.51, 'belakang menuju saraf'],
  [43.92, 'lengan dan kaki'],
  [45.23, 'Hasilnya'],
  [45.99, 'ototmu berkontraksi'],
  [47.28, 'seketika'],
  [48.12, 'dan kamu pun'],
  [48.85, 'terbangun dengan jantung'],
  [50.30, 'berdebar padahal kasurmu'],
  [51.91, 'nggak bergerak sama'],
  [53.07, 'sekali', 53.90],
];
export const DURATION = 55.10;
export const FADES = [[18.15, 18.35, 18.45, 18.65]];

import * as THREE from 'three';
import { cam, place, kf, lerp, clamp, ease, easeIn, easeOut, backOut, shake } from './anim.js';
import { makeHuman, lerpPose } from './human.js';
import {
  makeBedroom, makeCutawayAnatomy, makeCaffeineRig, makeBatteryGauge,
  rippleOverlay, makeSparks
} from './props.js';

const POSE_LIE_CALM = {
  pelvis: [-Math.PI / 2, 0, 0],
  spine: [0.05, 0, 0],
  chest: [0.06, 0, 0],
  neck: [0.08, 0, 0],
  head: [0.06, 0.08, 0],
  lSh: [0.15, 0, -0.22], lEl: [-0.25, 0, 0], lWr: [0, 0, 0],
  rSh: [0.15, 0, 0.22], rEl: [-0.25, 0, 0], rWr: [0, 0, 0],
  lHip: [0.05, 0, -0.08], lKn: [0.08, 0, 0], lAn: [0.15, 0, 0],
  rHip: [0.05, 0, 0.08], rKn: [0.08, 0, 0], rAn: [0.15, 0, 0]
};

const POSE_JERK_UP = {
  pelvis: [-Math.PI / 2 + 0.42, 0, 0],
  spine: [0.28, 0, 0],
  chest: [0.32, 0, 0],
  neck: [0.18, 0, 0],
  head: [-0.12, 0, 0],
  lSh: [-1.15, 0.25, -0.68], lEl: [-0.85, 0, 0], lWr: [0, 0, 0],
  rSh: [-1.15, -0.25, 0.68], rEl: [-0.85, 0, 0], rWr: [0, 0, 0],
  lHip: [-0.55, 0, -0.18], lKn: [0.75, 0, 0], lAn: [-0.2, 0, 0],
  rHip: [-0.55, 0, 0.18], rKn: [0.75, 0, 0], rAn: [-0.2, 0, 0]
};

const POSE_FALL_VOID = {
  pelvis: [-Math.PI / 2 - 0.18, 0, 0],
  spine: [-0.15, 0, 0],
  chest: [-0.18, 0, 0],
  neck: [-0.2, 0, 0],
  head: [-0.25, 0, 0],
  lSh: [-2.2, 0.2, -0.55], lEl: [-0.45, 0, 0], lWr: [0, 0, 0],
  rSh: [-2.2, -0.2, 0.55], rEl: [-0.45, 0, 0], rWr: [0, 0, 0],
  lHip: [-0.35, 0, -0.24], lKn: [0.55, 0, 0], lAn: [0.25, 0, 0],
  rHip: [0.25, 0, 0.24], rKn: [0.35, 0, 0], rAn: [0.25, 0, 0]
};

// Shot 0 (0.00 - 7.30): Hook — Falling sensation just as you drift off -> sudden hypnic jerk!
function shot0_hook({ makeStage }) {
  const scene = makeStage({ shadowSize: 4, sunDir: [-3, 7, 5], sun: 2.1 });
  const camera = cam(34);
  const { group: room, blanket } = makeBedroom();
  scene.add(room);

  const hero = makeHuman('pajama');
  scene.add(hero.root);

  // Dark void portal ring beneath bed during falling illusion
  const voidDisc = new THREE.Mesh(
    new THREE.RingGeometry(0.15, 1.45, 36),
    new THREE.MeshBasicMaterial({ color: 0x090d16, side: THREE.DoubleSide, transparent: true, opacity: 0 })
  );
  voidDisc.rotation.x = -Math.PI / 2;
  voidDisc.position.set(0.2, 0.62, -0.6);
  scene.add(voidDisc);

  return {
    scene, camera,
    update(lt, t) {
      // 0..3.6s: peaceful drift -> 3.6..5.2s: sudden drop illusion -> 5.2s: JERK!
      const fallP = clamp((lt - 3.2) / 1.8);
      const jerkP = backOut(clamp((lt - 5.15) / 0.32));

      if (lt < 5.15) {
        const p = lerpPose(POSE_LIE_CALM, POSE_FALL_VOID, easeIn(fallP));
        hero.setPose(p);
        hero.root.position.set(0.2, 0.72 - easeIn(fallP) * 0.42, -0.82);
        hero.setEyesClosed(1.0 - fallP * 0.35);
        hero.setMouth(fallP * 0.65);
        hero.setBrowShock(fallP * 0.7);
        voidDisc.material.opacity = fallP * 0.85;
        blanket.visible = fallP < 0.25;
      } else {
        const settle = clamp((lt - 5.47) / 1.5);
        const p = lerpPose(POSE_JERK_UP, POSE_LIE_CALM, settle * 0.35);
        hero.setPose(p);
        hero.root.position.set(0.2, 0.76 + Math.sin(clamp((lt - 5.15) / 0.35) * Math.PI) * 0.16, -0.82);
        hero.setEyesClosed(0);
        hero.setPupilScale(0.68);
        hero.setMouth(0.85 * (1 - settle * 0.5));
        hero.setBrowShock(1.0);
        voidDisc.material.opacity = 0;
        blanket.visible = true;
      }

      const sh = (lt >= 5.12 && lt <= 5.55) ? shake(t, 0.065, 32) : [0, 0, 0];
      place(camera,
        [1.45 + Math.sin(t * 0.7) * 0.08 + sh[0], 1.75 - fallP * 0.18 + sh[1], 1.55 - jerkP * 0.28 + sh[2]],
        [0.2, 0.82, -0.65]
      );
      return { dof: { focus: 1.9, aperture: 0.0018, maxblur: 0.008 }, bloom: 0.3 };
    }
  };
}

// Shot 1 (7.30 - 11.00): "Itu sebenarnya alarm darurat otakmu yang salah paham."
function shot1_brainAlarmIntro({ makeStage }) {
  const scene = makeStage({ shadowSize: 3, sunDir: [2, 6, 4], sun: 2.2 });
  const camera = cam(32);
  const ana = makeCutawayAnatomy();
  scene.add(ana.group);

  const ripple = rippleOverlay(0.45);
  ripple.mesh.position.set(0, 1.10, 0.38);
  ana.group.add(ripple.mesh);

  return {
    scene, camera,
    update(lt, t) {
      ana.group.rotation.y = Math.sin(t * 0.8) * 0.18;
      const pulse = 0.5 + 0.5 * Math.sin(t * 14);
      ana.rasCore.material.emissiveIntensity = 0.9 + pulse * 1.4;
      ana.rasCore.scale.setScalar(1 + pulse * 0.25);

      const rp = (lt * 0.85) % 1;
      ripple.mat.uniforms.uProg.value = rp;
      ripple.mat.uniforms.uAlpha.value = (1 - rp) * 0.85;

      place(camera, [0.15, 1.24, 1.85 - lt * 0.14], [0, 1.18, 0]);
      return { dof: { focus: 1.7, aperture: 0.0022, maxblur: 0.01 }, bloom: 0.55 };
    }
  };
}

// Shot 2 (11.00 - 18.40): Heart slows down, breathing slows, muscles relax
function shot2_bodySlows({ makeStage }) {
  const scene = makeStage({ shadowSize: 3, sunDir: [-2, 6, 5], sun: 2.2 });
  const camera = cam(34);
  const ana = makeCutawayAnatomy();
  scene.add(ana.group);

  return {
    scene, camera,
    update(lt, t) {
      const p = clamp(lt / 7.0);
      ana.group.rotation.y = lerp(-0.18, 0.22, p);

      // Slowing heartbeat frequency
      const freq = lerp(9.0, 3.2, p);
      const beat = Math.pow(Math.max(0, Math.sin(t * freq)), 6);
      ana.heartGroup.scale.setScalar(1 + beat * 0.22);
      ana.heartGroup.children[0].material.emissiveIntensity = 0.25 + beat * 0.7;

      // Slowing lung expansion
      const breath = 1 + Math.sin(t * lerp(3.4, 1.5, p)) * 0.09;
      for (const lm of ana.lungMeshes) lm.scale.set(breath, 1 + (breath - 1) * 0.5, breath);

      // Muscles lengthening & relaxing (color shifts from tense red to soft rose)
      for (const mm of ana.muscleMeshes) {
        mm.scale.set(lerp(1.12, 0.88, p), lerp(0.94, 1.08, p), lerp(1.12, 0.88, p));
        mm.material.color.setHex(p > 0.5 ? 0xfb7185 : 0xf43f5e);
      }

      // Smooth camera glide from heart/lungs down toward relaxed arm muscles
      place(camera,
        [lerp(0.18, 0.42, p), lerp(0.45, 0.34, p), lerp(1.85, 1.65, p)],
        [lerp(0.05, 0.25, p), 0.34, 0.04]
      );
      return { dof: { focus: 1.7, aperture: 0.002, maxblur: 0.009 }, bloom: 0.35 };
    }
  };
}

// Shot 3 (18.40 - 25.95): "Tapi kadang, proses ini terjadi terlalu cepat — kelelahan atau kebanyakan kafein"
function shot3_fatigueCaffeine({ makeStage }) {
  const scene = makeStage({ shadowSize: 3, sunDir: [3, 6, 4], sun: 2.3 });
  const camera = cam(34);

  const caff = makeCaffeineRig();
  caff.position.set(0.34, 0.22, 0);
  caff.scale.setScalar(0.62);
  scene.add(caff);

  const batt = makeBatteryGauge();
  batt.group.position.set(-0.36, 0.18, 0.05);
  scene.add(batt.group);

  return {
    scene, camera,
    update(lt, t) {
      const p = clamp(lt / 6.8);
      caff.rotation.y = t * 1.15;
      caff.rotation.x = Math.sin(t * 0.9) * 0.22;
      caff.position.y = 0.22 + Math.sin(t * 2.4) * 0.04;

      // Battery draining rapidly into red warning zone
      const level = lerp(0.65, 0.12, easeOut(p));
      batt.fill.scale.y = level;
      batt.fill.position.y = -0.35 + level * 0.35;
      const blink = Math.sin(t * 16) > 0 ? 1.5 : 0.45;
      batt.fillMat.emissiveIntensity = level < 0.25 ? blink : 0.7;

      place(camera, [Math.sin(t * 0.5) * 0.08, 0.22, 2.25 - p * 0.22], [0, 0.18, 0]);
      return { dof: { focus: 2.1, aperture: 0.0018, maxblur: 0.008 }, bloom: 0.5 };
    }
  };
}

// Shot 4 (25.95 - 36.45): Brainstem RAS misinterprets sudden muscle relaxation as FREE FALL! (Red force-ripple)
function shot4_brainstemMisinterprets({ makeStage }) {
  const scene = makeStage({ shadowSize: 3, sunDir: [-2, 6, 4], sun: 2.1 });
  const camera = cam(32);
  const ana = makeCutawayAnatomy();
  scene.add(ana.group);

  // Red force-ripple centered over the brainstem alarm core
  const ripple = rippleOverlay(0.62);
  ripple.mesh.position.set(0, 1.10, 0.42);
  ana.group.add(ripple.mesh);

  // Miniature falling silhouette projection beside brain
  const fallGhost = makeHuman('transparent');
  fallGhost.root.scale.setScalar(0.45);
  fallGhost.root.position.set(0.56, 1.25, 0.1);
  scene.add(fallGhost.root);

  return {
    scene, camera,
    update(lt, t) {
      const p = clamp(lt / 10.0);
      const alarm = clamp((lt - 2.2) / 1.5);

      // Zoom right into the skull & brainstem RAS
      place(camera,
        [lerp(0.1, 0.18, p), lerp(1.26, 1.18, p), lerp(1.75, 1.28, ease(p))],
        [0.12, 1.18, 0]
      );

      // Brainstem flares crimson + red force ripple expands
      const pulse = 0.5 + 0.5 * Math.sin(t * 18);
      ana.rasCore.material.emissiveIntensity = lerp(0.5, 2.4, alarm) + pulse * 0.9 * alarm;
      ana.rasCore.scale.setScalar(1 + alarm * (0.35 + pulse * 0.2));

      if (alarm > 0) {
        const rp = ((lt - 2.2) * 0.75) % 1;
        ripple.mat.uniforms.uProg.value = rp;
        ripple.mat.uniforms.uAlpha.value = alarm * (1 - rp) * 0.95;
      }

      // Falling silhouette tumbling gently to illustrate the brain's false perception
      fallGhost.setPose(POSE_FALL_VOID);
      fallGhost.root.rotation.z = Math.sin(t * 2.2) * 0.22;
      fallGhost.root.position.y = 1.32 - ((lt * 0.22) % 0.45);

      return { dof: { focus: 1.4, aperture: 0.0024, maxblur: 0.011 }, bloom: 0.65 };
    }
  };
}

// Shot 5 (36.45 - 45.10): Slow-motion electric impulse firing down spinal cord to arm & leg nerves!
function shot5_electricImpulse({ makeStage }) {
  const scene = makeStage({ shadowSize: 3, sunDir: [2, 6, 4], sun: 2.0 });
  const camera = cam(33);
  const ana = makeCutawayAnatomy();
  scene.add(ana.group);

  // Glowing electric impulse spheres traveling down spinal cord -> arms & legs
  const impMat = new THREE.MeshBasicMaterial({ color: 0xe0f2fe });
  const haloMat = new THREE.MeshBasicMaterial({ color: 0x38bdf8, transparent: true, opacity: 0.75 });
  const mainPulse = new THREE.Group();
  mainPulse.add(
    new THREE.Mesh(new THREE.SphereGeometry(0.055, 16, 14), impMat),
    new THREE.Mesh(new THREE.SphereGeometry(0.11, 16, 14), haloMat)
  );
  scene.add(mainPulse);

  const branchPulses = [];
  for (let i = 0; i < 4; i++) {
    const g = new THREE.Group();
    g.add(
      new THREE.Mesh(new THREE.SphereGeometry(0.042, 14, 12), impMat),
      new THREE.Mesh(new THREE.SphereGeometry(0.085, 14, 12), haloMat)
    );
    scene.add(g);
    branchPulses.push(g);
  }

  const sparks = makeSparks(32);
  scene.add(sparks.pts);

  return {
    scene, camera,
    update(lt, t) {
      // Loopable / progressive slow-motion wave down the spine (0..4.2s) then second surge (4.2..8.6s)
      const cycle = (lt % 4.3) / 4.3;
      const spineU = clamp(cycle / 0.55);
      const branchU = clamp((cycle - 0.35) / 0.65);

      const spPt = ana.cordCurve.getPoint(spineU);
      mainPulse.position.copy(spPt);
      mainPulse.visible = cycle < 0.65;

      // Branch pulses shoot out into left/right arms and legs
      for (let i = 0; i < 2; i++) {
        const ap = ana.armCurves[i].getPoint(branchU);
        branchPulses[i].position.copy(ap);
        branchPulses[i].visible = branchU > 0;

        const lp = ana.legCurves[i].getPoint(branchU);
        branchPulses[2 + i].position.copy(lp);
        branchPulses[2 + i].visible = branchU > 0;
      }

      // Sparks follow the active shockwave
      const sparkOrigin = branchU > 0 ? ana.armCurves[0].getPoint(branchU).toArray() : spPt.toArray();
      sparks.update(sparkOrigin, t, 0.35);

      // Camera tracks smoothly from brainstem down along the spinal cord
      const camY = lerp(1.05, -0.15, clamp(lt / 8.0));
      place(camera, [0.24, camY + 0.15, 1.72], [0, camY, -0.05]);

      return { dof: { focus: 1.7, aperture: 0.0022, maxblur: 0.01 }, bloom: 0.85 };
    }
  };
}

// Shot 6 (45.10 - 50.20): Muscles contract instantaneously! (Red force-ripple on muscles)
function shot6_muscleContract({ makeStage }) {
  const scene = makeStage({ shadowSize: 3, sunDir: [-3, 6, 4], sun: 2.2 });
  const camera = cam(32);
  const ana = makeCutawayAnatomy();
  scene.add(ana.group);

  const rippleL = rippleOverlay(0.42);
  rippleL.mesh.position.set(-0.56, 0.36, 0.25);
  const rippleR = rippleOverlay(0.42);
  rippleR.mesh.position.set(0.56, 0.36, 0.25);
  ana.group.add(rippleL.mesh, rippleR.mesh);

  return {
    scene, camera,
    update(lt, t) {
      const snap = backOut(clamp((lt - 0.5) / 0.35));
      for (const mm of ana.muscleMeshes) {
        mm.scale.set(lerp(0.9, 1.38, snap), lerp(1.05, 0.82, snap), lerp(0.9, 1.38, snap));
        mm.material.color.setHex(0xff1e42);
        mm.material.emissiveIntensity = 0.3 + snap * 0.9;
      }

      const rp = clamp((lt - 0.5) / 1.4);
      for (const r of [rippleL, rippleR]) {
        r.mat.uniforms.uProg.value = rp;
        r.mat.uniforms.uAlpha.value = rp > 0 && rp < 1 ? (1 - rp) * 0.95 : 0;
      }

      const sh = (lt >= 0.48 && lt <= 0.9) ? shake(t, 0.045, 34) : [0, 0, 0];
      place(camera, [sh[0], 0.38 + sh[1], 1.78 - snap * 0.18 + sh[2]], [0, 0.36, 0.05]);
      return { dof: { focus: 1.65, aperture: 0.002, maxblur: 0.009 }, bloom: 0.6 };
    }
  };
}

// Shot 7 (50.20 - 55.10): Payoff — Waking up startled with racing heart while the bed never moved at all!
function shot7_payoffWake({ makeStage }) {
  const scene = makeStage({ shadowSize: 4, sunDir: [-3, 7, 5], sun: 2.2 });
  const camera = cam(35);
  const { group: room } = makeBedroom();
  scene.add(room);

  const hero = makeHuman('pajama');
  scene.add(hero.root);

  return {
    scene, camera,
    update(lt, t) {
      const snap = backOut(clamp(lt / 0.35));
      const settle = clamp((lt - 0.4) / 4.2);
      const p = lerpPose(POSE_LIE_CALM, POSE_JERK_UP, snap * (1 - settle * 0.35));
      hero.setPose(p);

      // Heavy breathing chest heave
      const pant = Math.sin(t * 11) * 0.018 * (1 - settle * 0.4);
      hero.root.position.set(0.2, 0.74 + pant, -0.82);
      hero.setEyesClosed(0);
      hero.setPupilScale(0.65);
      hero.setMouth(0.65 * (1 - settle * 0.5));
      hero.setBrowShock(0.95);

      const sh = lt < 0.35 ? shake(t, 0.055, 30) : [0, 0, 0];
      // Pull back to wide bedroom shot showing the bed completely still!
      place(camera,
        [lerp(1.25, 1.95, easeOut(settle)) + sh[0], lerp(1.55, 2.05, easeOut(settle)) + sh[1], lerp(1.25, 2.35, easeOut(settle)) + sh[2]],
        [0.2, 0.78, -0.6]
      );
      return { dof: { focus: 2.4, aperture: 0.0014, maxblur: 0.006 }, bloom: 0.25 };
    }
  };
}

export const SHOTS = [
  { start: 0.00,  end: 7.30,  build: shot0_hook },
  { start: 7.30,  end: 11.00, build: shot1_brainAlarmIntro },
  { start: 11.00, end: 18.40, build: shot2_bodySlows },
  { start: 18.40, end: 25.95, build: shot3_fatigueCaffeine },
  { start: 25.95, end: 36.45, build: shot4_brainstemMisinterprets },
  { start: 36.45, end: 45.10, build: shot5_electricImpulse },
  { start: 45.10, end: 50.20, build: shot6_muscleContract },
  { start: 50.20, end: 55.10, build: shot7_payoffWake }
];
