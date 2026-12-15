import * as THREE from 'three';

export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const inv = (a, b, v) => clamp((v - a) / (b - a));
export const range = (t, a, b) => clamp((t - a) / (b - a));

export const ease = t => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
export const easeOut = t => 1 - Math.pow(1 - t, 3);
export const easeIn = t => t * t * t;
export const backOut = t => {
  const c1 = 1.70158, c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
};

export function kf(t, keys, fn = ease) {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 0; i < keys.length - 1; i++) {
    const [t0, v0] = keys[i], [t1, v1] = keys[i + 1];
    if (t <= t1) {
      const e = (keys[i + 1][2] || fn)(inv(t0, t1, t));
      if (Array.isArray(v0)) return v0.map((x, j) => lerp(x, v1[j], e));
      return lerp(v0, v1, e);
    }
  }
  return keys[keys.length - 1][1];
}

export function cam(fov = 34, near = 0.08, far = 120) {
  return new THREE.PerspectiveCamera(fov, 720 / 1280, near, far);
}

export function place(camera, pos, look) {
  camera.position.set(pos[0], pos[1], pos[2]);
  camera.lookAt(look[0], look[1], look[2]);
}

export function shake(t, amp = 0.03, freq = 18) {
  return [
    amp * (Math.sin(t * freq * 1.13) * 0.6 + Math.sin(t * freq * 0.67 + 1.4) * 0.4),
    amp * (Math.sin(t * freq * 0.97 + 2.1) * 0.6 + Math.sin(t * freq * 0.53 + 0.5) * 0.4),
    amp * 0.4 * Math.sin(t * freq * 1.31 + 0.9)
  ];
}

export function ikArm(shoulderPos, targetPos, l1 = 0.28, l2 = 0.26, poleDir = new THREE.Vector3(0, 0, -1)) {
  const s = new THREE.Vector3(...shoulderPos);
  const t = new THREE.Vector3(...targetPos);
  const diff = t.clone().sub(s);
  const dist = clamp(diff.length(), Math.abs(l1 - l2) + 0.005, (l1 + l2) * 0.995);
  const dir = diff.normalize();
  const cosA = clamp((l1 * l1 + dist * dist - l2 * l2) / (2 * l1 * dist), -1, 1);
  const sinA = Math.sqrt(Math.max(0, 1 - cosA * cosA));
  const bendAxis = new THREE.Vector3().crossVectors(dir, poleDir).normalize();
  const perp = new THREE.Vector3().crossVectors(bendAxis, dir).normalize();
  const elbow = s.clone().addScaledVector(dir, l1 * cosA).addScaledVector(perp, l1 * sinA);
  return { elbow: elbow.toArray(), hand: s.clone().addScaledVector(dir, dist).toArray() };
}
