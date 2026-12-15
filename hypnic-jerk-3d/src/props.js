import * as THREE from 'three';
import { createMaterials } from './materials.js';
import { lerp, clamp } from './anim.js';

export function makeBedroom() {
  const mats = createMaterials();
  const group = new THREE.Group();

  // Floor
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(14, 14), mats.floor);
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  group.add(floor);

  // Back & Left walls
  const backWall = new THREE.Mesh(new THREE.BoxGeometry(10, 5, 0.2), mats.wall);
  backWall.position.set(0, 2.5, -2.4);
  backWall.receiveShadow = true;
  group.add(backWall);

  // Night window with moon & stars
  const winFrame = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.7, 0.26), mats.wood);
  winFrame.position.set(-1.35, 2.05, -2.35);
  group.add(winFrame);

  const nightGlass = new THREE.Mesh(
    new THREE.PlaneGeometry(1.32, 1.52),
    new THREE.MeshBasicMaterial({ color: 0x0f172a })
  );
  nightGlass.position.set(-1.35, 2.05, -2.21);
  group.add(nightGlass);

  const moon = new THREE.Mesh(
    new THREE.CircleGeometry(0.18, 24),
    new THREE.MeshBasicMaterial({ color: 0xfef08a })
  );
  moon.position.set(-1.05, 2.38, -2.20);
  group.add(moon);

  // Window mullions
  const mV = new THREE.Mesh(new THREE.BoxGeometry(0.06, 1.54, 0.08), mats.wood);
  mV.position.set(-1.35, 2.05, -2.19);
  const mH = new THREE.Mesh(new THREE.BoxGeometry(1.34, 0.06, 0.08), mats.wood);
  mH.position.set(-1.35, 2.05, -2.19);
  group.add(mV, mH);

  // Bed group centered at (0.2, 0, -0.6)
  const bed = new THREE.Group();
  bed.position.set(0.2, 0, -0.6);
  group.add(bed);

  const frame = new THREE.Mesh(new THREE.BoxGeometry(1.55, 0.34, 2.45), mats.wood);
  frame.position.y = 0.24; frame.castShadow = true; frame.receiveShadow = true;
  bed.add(frame);

  const headboard = new THREE.Mesh(new THREE.BoxGeometry(1.62, 1.05, 0.14), mats.wood);
  headboard.position.set(0, 0.62, -1.2); headboard.castShadow = true;
  bed.add(headboard);

  const mattress = new THREE.Mesh(new THREE.BoxGeometry(1.42, 0.24, 2.32), mats.mattress);
  mattress.position.set(0, 0.48, 0.02); mattress.castShadow = true; mattress.receiveShadow = true;
  bed.add(mattress);

  const pillow = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.14, 0.44), mats.pillow);
  pillow.position.set(0, 0.64, -0.86); pillow.rotation.x = 0.12; pillow.castShadow = true;
  bed.add(pillow);

  const blanket = new THREE.Mesh(new THREE.BoxGeometry(1.46, 0.27, 1.48), mats.blanket);
  blanket.position.set(0, 0.51, 0.45); blanket.castShadow = true; blanket.receiveShadow = true;
  bed.add(blanket);

  // Nightstand & warm bedside lamp
  const stand = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.58, 0.55), mats.wood);
  stand.position.set(1.35, 0.29, -1.45); stand.castShadow = true;
  group.add(stand);

  const lampBase = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.11, 0.18, 16), mats.metal);
  lampBase.position.set(1.35, 0.67, -1.45);
  const lampShade = new THREE.Mesh(
    new THREE.CylinderGeometry(0.11, 0.19, 0.24, 20),
    new THREE.MeshStandardMaterial({ color: 0xfef3c7, emissive: 0xf59e0b, emissiveIntensity: 0.65, roughness: 0.5 })
  );
  lampShade.position.set(1.35, 0.86, -1.45);
  group.add(lampBase, lampShade);

  return { group, bed, blanket };
}

export function makeCutawayAnatomy() {
  const mats = createMaterials();
  const group = new THREE.Group();

  // Translucent outer silhouette (head + neck + chest)
  const skullShell = new THREE.Mesh(new THREE.SphereGeometry(0.46, 32, 24), mats.bodyGlass);
  skullShell.scale.set(0.92, 1.08, 1.02);
  skullShell.position.set(0, 1.25, 0);
  group.add(skullShell);

  const chestShell = new THREE.Mesh(new THREE.CapsuleGeometry(0.44, 0.72, 14, 24), mats.bodyGlass);
  chestShell.scale.set(1.15, 1.0, 0.78);
  chestShell.position.set(0, 0.22, 0);
  group.add(chestShell);

  // 3D Brain (Cerebrum Left/Right + Cerebellum + Glowing Brainstem RAS)
  const brainGroup = new THREE.Group();
  brainGroup.position.set(0, 1.31, -0.02);
  group.add(brainGroup);

  for (const side of [-1, 1]) {
    const lobe = new THREE.Mesh(new THREE.SphereGeometry(0.28, 28, 22), mats.brain);
    lobe.scale.set(0.86, 0.94, 1.24);
    lobe.position.set(side * 0.125, 0.04, 0.02);
    brainGroup.add(lobe);
  }
  const cerebellum = new THREE.Mesh(new THREE.SphereGeometry(0.16, 20, 16), mats.brain);
  cerebellum.scale.set(1.25, 0.72, 0.85);
  cerebellum.position.set(0, -0.14, -0.14);
  brainGroup.add(cerebellum);

  const brainstem = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.048, 0.34, 18), mats.brainstem);
  brainstem.position.set(0, -0.24, -0.04);
  brainstem.rotation.x = 0.18;
  brainGroup.add(brainstem);

  // Highlighted RAS Alarm Core inside Brainstem
  const rasCore = new THREE.Mesh(
    new THREE.SphereGeometry(0.072, 20, 16),
    new THREE.MeshStandardMaterial({ color: 0xff2a55, emissive: 0xff1e42, emissiveIntensity: 1.4, roughness: 0.2 })
  );
  rasCore.position.set(0, -0.21, -0.02);
  brainGroup.add(rasCore);

  // 3D Spinal Cord + Vertebrae Rings + Branching Nerve Trunks
  const spineGroup = new THREE.Group();
  group.add(spineGroup);

  const cordCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 1.02, -0.06),
    new THREE.Vector3(0, 0.72, -0.10),
    new THREE.Vector3(0, 0.35, -0.08),
    new THREE.Vector3(0, -0.05, -0.05),
    new THREE.Vector3(0, -0.42, -0.06)
  ]);
  const spinalCord = new THREE.Mesh(new THREE.TubeGeometry(cordCurve, 36, 0.026, 12, false), mats.nerveBase);
  spineGroup.add(spinalCord);

  for (let i = 0; i < 14; i++) {
    const u = i / 13;
    const pt = cordCurve.getPoint(u);
    const disc = new THREE.Mesh(new THREE.TorusGeometry(0.055, 0.016, 10, 18), mats.spineBone);
    disc.position.copy(pt);
    disc.rotation.x = Math.PI / 2;
    spineGroup.add(disc);
  }

  // Branching peripheral nerves (left/right arm & leg trunks)
  const armCurves = [];
  const legCurves = [];
  for (const side of [-1, 1]) {
    const ac = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, 0.68, -0.08),
      new THREE.Vector3(side * 0.28, 0.62, -0.02),
      new THREE.Vector3(side * 0.56, 0.34, 0.05),
      new THREE.Vector3(side * 0.74, 0.02, 0.12)
    ]);
    armCurves.push(ac);
    spineGroup.add(new THREE.Mesh(new THREE.TubeGeometry(ac, 24, 0.014, 8, false), mats.nerveBase));

    const lc = new THREE.CatmullRomCurve3([
      new THREE.Vector3(0, -0.35, -0.05),
      new THREE.Vector3(side * 0.16, -0.52, -0.02),
      new THREE.Vector3(side * 0.24, -0.88, 0.02),
      new THREE.Vector3(side * 0.26, -1.25, 0.04)
    ]);
    legCurves.push(lc);
    spineGroup.add(new THREE.Mesh(new THREE.TubeGeometry(lc, 24, 0.015, 8, false), mats.nerveBase));
  }

  // 3D Beating Heart
  const heartGroup = new THREE.Group();
  heartGroup.position.set(0.09, 0.34, 0.12);
  group.add(heartGroup);

  const heartBody = new THREE.Mesh(new THREE.SphereGeometry(0.145, 24, 20), mats.heart);
  heartBody.scale.set(0.92, 1.22, 0.85);
  heartBody.rotation.z = -0.25;
  heartGroup.add(heartBody);

  const aorta = new THREE.Mesh(new THREE.TorusGeometry(0.075, 0.026, 12, 20, Math.PI * 1.15), mats.heart);
  aorta.position.set(-0.02, 0.14, 0);
  heartGroup.add(aorta);

  // 3D Lungs
  const lungsGroup = new THREE.Group();
  lungsGroup.position.set(0, 0.35, 0.02);
  group.add(lungsGroup);
  const lungMeshes = [];
  for (const side of [-1, 1]) {
    const lm = new THREE.Mesh(new THREE.CapsuleGeometry(0.13, 0.24, 12, 18), mats.lung);
    lm.position.set(side * 0.22, 0, -0.02);
    lm.rotation.z = side * -0.1;
    lungsGroup.add(lm);
    lungMeshes.push(lm);
  }

  // 3D Arm Muscle Bundles (biceps/forearms)
  const muscleMeshes = [];
  for (const side of [-1, 1]) {
    const b = new THREE.Mesh(new THREE.CapsuleGeometry(0.068, 0.24, 12, 16), mats.muscle);
    b.position.set(side * 0.56, 0.36, 0.05);
    b.rotation.z = side * 0.42;
    group.add(b);
    muscleMeshes.push(b);
  }

  return {
    group, brainGroup, rasCore, spineGroup, cordCurve, armCurves, legCurves,
    heartGroup, lungsGroup, lungMeshes, muscleMeshes
  };
}

export function makeCaffeineRig() {
  const group = new THREE.Group();
  const atomCols = { C: 0x1e293b, N: 0x2563eb, O: 0xe11d48, H: 0xf8fafc };
  const atomRad = { C: 0.13, N: 0.135, O: 0.135, H: 0.085 };

  // Simplified planar-3D Caffeine ring coordinates
  const atoms = [
    ['N', -0.45, 0.22, 0.05],
    ['C', -0.15, 0.42, -0.04],
    ['N', 0.22, 0.24, 0.04],
    ['C', 0.22, -0.16, -0.03],
    ['C', -0.15, -0.34, 0.04],
    ['C', -0.48, -0.15, -0.04],
    ['O', -0.15, 0.76, -0.06],
    ['O', -0.80, -0.32, -0.06],
    ['N', 0.56, 0.36, 0.05],
    ['C', 0.76, 0.02, -0.02],
    ['N', 0.56, -0.28, 0.04],
    ['C', -0.78, 0.42, 0.12],
    ['C', 0.68, 0.70, 0.10],
    ['C', 0.68, -0.62, 0.09],
    ['H', 1.05, 0.02, -0.03]
  ];
  const bonds = [
    [0,1],[1,2],[2,3],[3,4],[4,5],[5,0],[1,6],[5,7],[2,8],[8,9],[9,10],[10,3],[0,11],[8,12],[10,13],[9,14]
  ];

  const bondMat = new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.35, metalness: 0.6 });
  for (const [el, x, y, z] of atoms) {
    const m = new THREE.Mesh(
      new THREE.SphereGeometry(atomRad[el], 18, 16),
      new THREE.MeshStandardMaterial({ color: atomCols[el], roughness: 0.28, metalness: 0.15 })
    );
    m.position.set(x, y, z);
    m.castShadow = true;
    group.add(m);
  }
  for (const [a, b] of bonds) {
    const va = new THREE.Vector3(...atoms[a].slice(1));
    const vb = new THREE.Vector3(...atoms[b].slice(1));
    const mid = va.clone().add(vb).multiplyScalar(0.5);
    const len = va.distanceTo(vb);
    const cyl = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, len, 10), bondMat);
    cyl.position.copy(mid);
    cyl.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), vb.clone().sub(va).normalize());
    group.add(cyl);
  }
  return group;
}

export function makeBatteryGauge() {
  const group = new THREE.Group();
  const body = new THREE.Mesh(
    new THREE.BoxGeometry(0.46, 0.82, 0.22),
    new THREE.MeshPhysicalMaterial({ color: 0xe2e8f0, transparent: true, opacity: 0.35, roughness: 0.15 })
  );
  const cap = new THREE.Mesh(
    new THREE.BoxGeometry(0.20, 0.08, 0.16),
    new THREE.MeshStandardMaterial({ color: 0x94a3b8, metalness: 0.7, roughness: 0.3 })
  );
  cap.position.y = 0.45;
  const fillMat = new THREE.MeshStandardMaterial({
    color: 0xef4444, emissive: 0xdc2626, emissiveIntensity: 1.1, roughness: 0.3
  });
  const fill = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.70, 0.16), fillMat);
  fill.position.y = -0.32;
  group.add(body, cap, fill);
  return { group, fill, fillMat };
}

export function rippleOverlay(radius = 0.55) {
  // Signature /zach-d-films red force-ripple overlay
  const mat = new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    side: THREE.DoubleSide,
    uniforms: {
      uProg: { value: 0.0 },
      uAlpha: { value: 0.0 },
      uColor: { value: new THREE.Color(0xff1e38) }
    },
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv * 2.0 - 1.0;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform float uProg, uAlpha;
      uniform vec3 uColor;
      varying vec2 vUv;
      void main() {
        float d = length(vUv);
        if (d > 1.0) discard;
        float ring1 = smoothstep(0.06, 0.0, abs(d - uProg));
        float ring2 = smoothstep(0.05, 0.0, abs(d - max(0.0, uProg - 0.24))) * 0.7;
        float ring3 = smoothstep(0.04, 0.0, abs(d - max(0.0, uProg - 0.48))) * 0.45;
        float glow = (1.0 - d) * 0.25 * (1.0 - uProg);
        float a = (ring1 + ring2 + ring3 + glow) * uAlpha;
        gl_FragColor = vec4(uColor * 1.5, clamp(a, 0.0, 0.95));
      }
    `
  });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(radius * 2, radius * 2), mat);
  return { mesh, mat };
}

export function makeSparks(count = 28) {
  const geo = new THREE.BufferGeometry();
  const pos = new Float32Array(count * 3);
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const mat = new THREE.PointsMaterial({
    color: 0x7dd3fc,
    size: 0.075,
    transparent: true,
    opacity: 0.95,
    blending: THREE.AdditiveBlending,
    depthWrite: false
  });
  const pts = new THREE.Points(geo, mat);
  function update(origin, t, spread = 0.55) {
    const arr = geo.attributes.position.array;
    for (let i = 0; i < count; i++) {
      const a1 = i * 2.39996 + t * 5.0;
      const a2 = Math.sin(i * 1.7 + t * 3.0) * 1.3;
      const r = ((t * 1.8 + i * 0.13) % 1) * spread;
      arr[i * 3] = origin[0] + Math.cos(a1) * Math.cos(a2) * r;
      arr[i * 3 + 1] = origin[1] + Math.sin(a2) * r;
      arr[i * 3 + 2] = origin[2] + Math.sin(a1) * Math.cos(a2) * r;
    }
    geo.attributes.position.needsUpdate = true;
  }
  return { pts, update };
}
