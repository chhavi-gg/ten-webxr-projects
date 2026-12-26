// 9. Three buttons you push with your fingertip. They run a small traffic light.
import * as THREE from 'three';
import { makeRoom, mesh, RED, INK } from '../kit.js';

const { scene, renderer, rig, on, pointers } = makeRoom({ eye: [0, 1.5, 0.75], look: [0, 1.52, -0.8] });
const YELLOW = '#ffc02e', GREEN = '#2fa86b', COLORS = [RED, YELLOW, GREEN];
mesh(new THREE.BoxGeometry(0.62, 0.24, 0.04), '#ffffff', 0, 1.05, -0.5, scene);
mesh(new THREE.BoxGeometry(0.3, 0.8, 0.16), INK, 0, 1.68, -1.3, scene);
const lamps = COLORS.map((color, i) => mesh(new THREE.SphereGeometry(0.095, 32, 24), color, 0, 1.92 - i * 0.24, -1.2, scene));

const REST = 0.035, CLICK = 0.012; // how far a button stands out, and where it clicks
const buttons = COLORS.map((color, i) => {
  const button = mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.05, 40).rotateX(Math.PI / 2), color, (i - 1) * 0.19, 1.05, -0.48 + REST, scene);
  return Object.assign(button, { index: i, depth: REST, isDown: false });
});
const game = { on: 0, presses: 0, buttons };
const switchTo = (i) => { game.on = i; game.presses++; };

// With tracked hands, use the tip of each index finger. With controllers, use their tip.
const hands = [0, 1].map((i) => { const hand = renderer.xr.getHand(i); rig.add(hand); return hand; });
const dots = hands.map(() => { const dot = new THREE.Mesh(new THREE.SphereGeometry(0.009), new THREE.MeshBasicMaterial({ color: INK })); dot.visible = false; scene.add(dot); return dot; });
const tips = [new THREE.Vector3(), new THREE.Vector3()];

on('frame', (seconds) => {
  const live = [];
  hands.forEach((hand, i) => {
    const joint = hand.joints?.['index-finger-tip'], pointer = pointers[i + 1];
    dots[i].visible = Boolean(joint?.visible);
    if (joint?.visible) { joint.getWorldPosition(tips[i]); dots[i].position.copy(tips[i]); live.push(tips[i]); } else if (pointer.active && !pointer.source?.hand) live.push(pointer.tip);
  });
  const mouse = pointers[0].active && pointers[0].held ? pointers[0].hits(buttons)[0]?.object : null;
  for (const button of buttons) {
    let depth = button === mouse ? 0 : REST;
    for (const tip of live) {
      const over = Math.hypot(tip.x - button.position.x, tip.y - button.position.y) < 0.065;
      const front = tip.z + 0.48 - 0.025; // the finger pushes the front of the button
      if (over && front < REST && front > -0.08) depth = Math.max(0, Math.min(depth, front));
    }
    // Go in at once, come back softly.
    button.depth = depth < button.depth ? depth : THREE.MathUtils.lerp(button.depth, depth, 1 - Math.exp(-14 * seconds));
    button.position.z = -0.48 + button.depth;
    if (!button.isDown && button.depth < CLICK) { button.isDown = true; switchTo(button.index); }
    if (button.isDown && button.depth > CLICK * 2) button.isDown = false; // two limits, so it can't flicker
  }
  lamps.forEach((lamp, i) => { lamp.material.color.set(i === game.on ? COLORS[i] : '#3c403d'); lamp.material.emissive.set(i === game.on ? COLORS[i] : '#000000').multiplyScalar(0.6); });
});
window.game = game;
