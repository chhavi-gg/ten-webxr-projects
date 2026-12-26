// 1. Point at a ball and press. It changes colour.
import * as THREE from 'three';
import { makeRoom, mesh, LIME, CORAL, BLUE, INK } from '../kit.js';

const { scene, on, pointers } = makeRoom();
const COLORS = ['#ffffff', LIME, CORAL, BLUE, INK];
const balls = [];

for (let row = 0; row < 4; row++) for (let i = 0; i < 6; i++) {
  const ball = mesh(new THREE.SphereGeometry(0.13, 32, 24), COLORS[0], (i - 2.5) * 0.34, 0.75 + row * 0.34, -1.7, scene);
  ball.color = 0;
  balls.push(ball);
}

// One event for a click, a tap, a trigger and a pinch.
on('down', (pointer) => {
  const hit = pointer.hits(balls)[0];
  if (!hit) return;
  pointer.busy = true;
  hit.object.color = (hit.object.color + 1) % COLORS.length;
  hit.object.material.color.set(COLORS[hit.object.color]);
});

// Grow the ball you point at, so you know what a press will do.
on('frame', () => {
  const aimed = pointers.filter((p) => p.active).map((p) => p.hits(balls)[0]?.object);
  for (const ball of balls) ball.scale.setScalar(THREE.MathUtils.lerp(ball.scale.x, aimed.includes(ball) ? 1.2 : 1, 0.2));
});
window.game = { balls };
