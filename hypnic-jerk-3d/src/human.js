import * as THREE from 'three';
import { createMaterials } from './materials.js';
import { lerp } from './anim.js';

function capsule(r, len, mat) {
  const g = new THREE.CapsuleGeometry(r, len, 10, 18);
  const m = new THREE.Mesh(g, mat);
  m.castShadow = true; m.receiveShadow = true;
  return m;
}

export function makeHuman(outfit = 'pajama') {
  const mats = createMaterials();
  const root = new THREE.Group();
  const joints = {};

  const pelvis = new THREE.Group();
  root.add(pelvis);
  joints.pelvis = pelvis;

  const hipMesh = new THREE.Mesh(new THREE.SphereGeometry(0.165, 20, 16), mats.pajamaPants);
  hipMesh.scale.set(1.15, 0.85, 0.9); hipMesh.castShadow = true;
  pelvis.add(hipMesh);

  const spine = new THREE.Group();
  spine.position.set(0, 0.12, 0);
  pelvis.add(spine);
  joints.spine = spine;

  const chest = new THREE.Group();
  chest.position.set(0, 0.22, 0);
  spine.add(chest);
  joints.chest = chest;

  const torsoMat = outfit === 'transparent' ? mats.bodyGlass : mats.pajamaTop;
  const torso = capsule(0.175, 0.26, torsoMat);
  torso.scale.set(1.12, 1, 0.82);
  chest.add(torso);

  const neck = new THREE.Group();
  neck.position.set(0, 0.24, 0);
  chest.add(neck);
  joints.neck = neck;

  const neckMesh = capsule(0.065, 0.08, outfit === 'transparent' ? mats.bodyGlass : mats.skin);
  neckMesh.position.y = 0.04;
  neck.add(neckMesh);

  const head = new THREE.Group();
  head.position.set(0, 0.14, 0);
  neck.add(head);
  joints.head = head;

  const headMat = outfit === 'transparent' ? mats.bodyGlass : mats.skin;
  const skull = new THREE.Mesh(new THREE.SphereGeometry(0.19, 28, 24), headMat);
  skull.scale.set(0.96, 1.06, 0.98);
  skull.castShadow = true; skull.receiveShadow = true;
  head.add(skull);

  if (outfit !== 'transparent') {
    // Stylized cartoon hair cap
    const hair = new THREE.Mesh(new THREE.SphereGeometry(0.198, 24, 18, 0, Math.PI * 2, 0, Math.PI * 0.54), mats.hair);
    hair.position.set(0, 0.02, -0.015);
    hair.rotation.x = -0.22;
    hair.castShadow = true;
    head.add(hair);
  }

  // Expressive eyes, eyelids (for sleep/wake), brows, mouth
  const eyeWhiteMat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const pupilMat = new THREE.MeshBasicMaterial({ color: 0x111827 });
  const lidMat = outfit === 'transparent' ? mats.bodyGlass : mats.skinDark;
  const eyes = [];
  const lids = [];
  const brows = [];

  for (const side of [-1, 1]) {
    const eg = new THREE.Group();
    eg.position.set(side * 0.068, 0.02, 0.168);
    head.add(eg);

    const ew = new THREE.Mesh(new THREE.SphereGeometry(0.036, 16, 14), eyeWhiteMat);
    ew.scale.set(1, 1.1, 0.55);
    eg.add(ew);

    const ep = new THREE.Mesh(new THREE.SphereGeometry(0.018, 12, 12), pupilMat);
    ep.position.set(0, 0, 0.016);
    eg.add(ep);
    eyes.push(ep);

    // Eyelid hemisphere
    const lid = new THREE.Mesh(new THREE.SphereGeometry(0.0385, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.55), lidMat);
    lid.scale.set(1.04, 1.12, 0.62);
    lid.rotation.x = -Math.PI * 0.45; // open by default
    eg.add(lid);
    lids.push(lid);

    // Eyebrow
    const brow = new THREE.Mesh(new THREE.BoxGeometry(0.056, 0.014, 0.016), mats.hair);
    brow.position.set(side * 0.068, 0.072, 0.175);
    head.add(brow);
    brows.push(brow);
  }

  // Mouth (scales open for shock/gasp)
  const mouth = new THREE.Mesh(
    new THREE.SphereGeometry(0.032, 16, 12),
    new THREE.MeshBasicMaterial({ color: 0x7f1d1d })
  );
  mouth.position.set(0, -0.068, 0.172);
  mouth.scale.set(1.15, 0.22, 0.45);
  head.add(mouth);

  // Arms
  const armMat = outfit === 'transparent' ? mats.bodyGlass : mats.pajamaTop;
  const handMat = outfit === 'transparent' ? mats.bodyGlass : mats.skin;
  for (const [prefix, side] of [['l', -1], ['r', 1]]) {
    const sh = new THREE.Group();
    sh.position.set(side * 0.22, 0.15, 0);
    chest.add(sh);
    joints[prefix + 'Sh'] = sh;

    const uArm = capsule(0.056, 0.18, armMat);
    uArm.position.y = -0.11;
    sh.add(uArm);

    const el = new THREE.Group();
    el.position.set(0, -0.23, 0);
    sh.add(el);
    joints[prefix + 'El'] = el;

    const fArm = capsule(0.048, 0.17, handMat);
    fArm.position.y = -0.10;
    el.add(fArm);

    const wr = new THREE.Group();
    wr.position.set(0, -0.21, 0);
    el.add(wr);
    joints[prefix + 'Wr'] = wr;

    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.052, 14, 12), handMat);
    hand.scale.set(0.85, 1.15, 0.7);
    wr.add(hand);
  }

  // Legs
  const legMat = outfit === 'transparent' ? mats.bodyGlass : mats.pajamaPants;
  for (const [prefix, side] of [['l', -1], ['r', 1]]) {
    const hip = new THREE.Group();
    hip.position.set(side * 0.105, -0.06, 0);
    pelvis.add(hip);
    joints[prefix + 'Hip'] = hip;

    const thigh = capsule(0.072, 0.26, legMat);
    thigh.position.y = -0.16;
    hip.add(thigh);

    const kn = new THREE.Group();
    kn.position.set(0, -0.33, 0);
    hip.add(kn);
    joints[prefix + 'Kn'] = kn;

    const shin = capsule(0.06, 0.26, legMat);
    shin.position.y = -0.16;
    kn.add(shin);

    const an = new THREE.Group();
    an.position.set(0, -0.33, 0);
    kn.add(an);
    joints[prefix + 'An'] = an;

    const foot = new THREE.Mesh(new THREE.BoxGeometry(0.095, 0.065, 0.19), handMat);
    foot.position.set(0, -0.02, 0.045);
    foot.castShadow = true;
    an.add(foot);
  }

  function setPose(pose) {
    if (pose.drop != null) pelvis.position.y = pose.drop;
    if (pose.pos) pelvis.position.set(...pose.pos);
    for (const [k, rot] of Object.entries(pose)) {
      if (joints[k] && Array.isArray(rot)) {
        joints[k].rotation.set(rot[0], rot[1], rot[2]);
      }
    }
  }

  function setMouth(openAmt = 0) {
    mouth.scale.set(1.05 + openAmt * 0.25, 0.18 + openAmt * 1.15, 0.45);
  }

  function setEyesClosed(closedAmt = 0) {
    // 0 = wide open, 1 = peacefully closed
    for (const lid of lids) {
      lid.rotation.x = lerp(-Math.PI * 0.48, 0.08, closedAmt);
    }
  }

  function setBrowShock(amt = 0) {
    for (let i = 0; i < 2; i++) {
      const side = i === 0 ? -1 : 1;
      brows[i].position.y = 0.072 + amt * 0.022;
      brows[i].rotation.z = side * amt * 0.28;
    }
  }

  function setPupilScale(sc = 1) {
    for (const ep of eyes) ep.scale.setScalar(sc);
  }

  return { root, joints, setPose, setMouth, setEyesClosed, setBrowShock, setPupilScale };
}

export function lerpPose(a, b, t) {
  const out = {};
  const keys = new Set([...Object.keys(a), ...Object.keys(b)]);
  for (const k of keys) {
    const va = a[k], vb = b[k];
    if (Array.isArray(va) && Array.isArray(vb)) {
      out[k] = [lerp(va[0], vb[0], t), lerp(va[1], vb[1], t), lerp(va[2], vb[2], t)];
    } else if (typeof va === 'number' && typeof vb === 'number') {
      out[k] = lerp(va, vb, t);
    } else {
      out[k] = vb !== undefined ? vb : va;
    }
  }
  return out;
}
