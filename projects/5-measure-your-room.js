// 5. A tape measure. Mark two spots and read the distance. Best on an AR phone.
import * as THREE from 'three';
import { makeRoom, mesh, label, LIME, INK } from '../kit.js';

const { scene, camera, renderer, floor, on, pointers } = makeRoom({ mode: 'immersive-ar', features: ['hit-test'], eye: [0, 1.6, 1], look: [0, 0.2, -1] });
const ring = new THREE.Mesh(new THREE.RingGeometry(0.05, 0.065, 40).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: INK }));
ring.visible = false;
scene.add(ring);
const rug = mesh(new THREE.BoxGeometry(2, 0.004, 1.4), '#ffd9cf', 0, 0.002, -1.2, scene); // something to measure on a flat screen
renderer.xr.addEventListener('sessionstart', () => { rug.visible = false; });
renderer.xr.addEventListener('sessionend', () => { rug.visible = true; });
const game = { lines: [], start: null };

// On a phone, ask the device where the middle of the screen meets your real floor or table.
let source = null;
renderer.xr.addEventListener('sessionstart', async () => {
  const session = renderer.xr.getSession();
  source = await session.requestHitTestSource({ space: await session.requestReferenceSpace('viewer') });
});
renderer.xr.addEventListener('sessionend', () => { source = null; });

on('frame', (seconds, frame) => {
  let spot = null;
  if (renderer.xr.isPresenting) {
    const pose = source && frame?.getHitTestResults(source)[0]?.getPose(renderer.xr.getReferenceSpace());
    if (pose) spot = pose.transform.position;
  } else {
    spot = pointers[0].hits(floor)[0]?.point; // on a flat screen: a pretend floor
  }
  ring.visible = Boolean(spot);
  if (spot) ring.position.set(spot.x, spot.y + 0.004, spot.z);
  if (game.start && spot) draw(game.start, ring.position);
  for (const line of game.lines) line.sign.quaternion.copy(camera.getWorldQuaternion(new THREE.Quaternion())); // face the reader
});

function draw({ from, bar, sign }, to) {
  const length = from.distanceTo(to);
  bar.position.lerpVectors(from, to, 0.5);
  bar.lookAt(to);
  bar.scale.z = Math.max(length, 0.001);
  sign.position.copy(bar.position);
  sign.position.y += 0.12;
  const text = length < 1 ? `${Math.round(length * 100)} cm` : `${length.toFixed(2)} m`;
  if (sign.text !== text) sign.write(text);
}
on('down', () => {
  if (!ring.visible) return;
  mesh(new THREE.SphereGeometry(0.018), INK, ring.position.x, ring.position.y, ring.position.z, scene);
  if (game.start) { game.start = null; return; } // the second spot
  const line = { from: ring.position.clone(), bar: mesh(new THREE.BoxGeometry(0.014, 0.014, 1), LIME, 0, 0, 0, scene), sign: label('0 cm', { width: 0.34, height: 0.1 }) };
  scene.add(line.sign);
  game.lines.push(line);
  game.start = line;
});
window.game = game;
