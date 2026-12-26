// 7. A gallery you can walk through. Press the floor to go there.
import * as THREE from 'three';
import { makeRoom, mesh, LIME, CORAL, BLUE, INK } from '../kit.js';

const { scene, camera, renderer, rig, floor, on, pointers } = makeRoom({ eye: [0, 1.6, 3], look: [0, 1.5, -3] });
const wall = (w, x, z, turn) => { mesh(new THREE.BoxGeometry(w, 3.2, 0.1), '#ffffff', x, 1.6, z, scene).rotation.y = turn; };
wall(8, 0, -5, 0);
wall(10, -4, 0, Math.PI / 2);
wall(10, 4, 0, Math.PI / 2);

// Each picture is drawn by code, so there are no files to load.
function picture(seed) {
  const canvas = document.createElement('canvas'), draw = canvas.getContext('2d');
  canvas.width = 640;
  canvas.height = 480;
  const random = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }; // the same seed gives the same picture
  draw.fillStyle = [LIME, '#ffffff', CORAL, '#ffffff', BLUE][Math.floor(random() * 5)];
  draw.fillRect(0, 0, 640, 480);
  for (let i = 0; i < 9; i++) {
    draw.fillStyle = [INK, CORAL, BLUE, LIME, '#ffffff'][Math.floor(random() * 5)];
    const x = Math.floor(random() * 8) * 80, y = Math.floor(random() * 6) * 80, size = 80 + Math.floor(random() * 3) * 80;
    draw.beginPath();
    if (random() < 0.5) draw.arc(x, y, size / 2, 0, 7); else draw.rect(x, y, size, 80);
    draw.fill();
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}
[[-2, -4.93, 0], [0, -4.93, 0], [2, -4.93, 0], [-3.93, -2.5, 1], [-3.93, 0, 1], [3.93, -2.5, -1], [3.93, 0, -1]].forEach(([x, z, side], i) => {
  const frame = new THREE.Group();
  mesh(new THREE.BoxGeometry(1.44, 1.09, 0.04), INK, 0, 0, 0, frame);
  const paper = new THREE.Mesh(new THREE.PlaneGeometry(1.36, 1.02), new THREE.MeshBasicMaterial({ map: picture(i * 977 + 3) }));
  paper.position.z = 0.025;
  frame.add(paper);
  frame.position.set(x, 1.6, z);
  frame.rotation.y = (side * Math.PI) / 2;
  scene.add(frame);
});

const ring = new THREE.Mesh(new THREE.RingGeometry(0.2, 0.26, 48).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: INK }));
scene.add(ring);
const spot = (pointer) => {
  const point = pointer.hits(floor)[0]?.point;
  return point && Math.abs(point.x) < 3.6 && point.z > -4.6 && point.z < 5 ? point : null; // stay inside
};
const head = new THREE.Vector3();
let goal = null, pressed = null;
on('down', (pointer) => { pressed = [camera.rotation.y, camera.rotation.x]; });
on('up', (pointer) => {
  const point = spot(pointer);
  if (!point || (pointer.kind === 'mouse' && Math.hypot(camera.rotation.y - pressed[0], camera.rotation.x - pressed[1]) > 0.02)) return; // that was a look around
  camera.getWorldPosition(head);
  goal = new THREE.Vector3(rig.position.x + point.x - head.x, 0, rig.position.z + point.z - head.z);
  // In a headset, jump. Sliding the world makes people feel sick.
  if (renderer.xr.isPresenting) { rig.position.copy(goal); goal = null; }
});
on('frame', (seconds) => {
  if (goal) { rig.position.lerp(goal, 1 - Math.exp(-6 * seconds)); if (rig.position.distanceTo(goal) < 0.01) goal = null; }
  const point = pointers.filter((p) => p.active).map(spot).find(Boolean);
  ring.visible = Boolean(point);
  if (point) ring.position.set(point.x, 0.01, point.z);
});
window.game = { rig };
