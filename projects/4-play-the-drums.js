// 4. Eight pads that play notes. Press them, or hit them with your controllers.
import * as THREE from 'three';
import { makeRoom, mesh, LIME, CORAL, BLUE } from '../kit.js';

const { scene, on, pointers } = makeRoom({ eye: [0, 1.6, 0.35], look: [0, 0.85, -0.8] });
const NOTES = [262, 294, 330, 392, 440, 523, 587, 659]; // these notes always sound good together
const pads = NOTES.map((note, i) => {
  const angle = (i - 3.5) * 0.3;
  const pad = mesh(new THREE.CylinderGeometry(0.11, 0.1, 0.05, 40), [CORAL, '#ffffff', BLUE, LIME][i % 4], Math.sin(angle) * 0.85, 0.95, -Math.cos(angle) * 0.85, scene);
  mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.93, 8), '#0d0d0d', pad.position.x, 0.465, pad.position.z, scene);
  return Object.assign(pad, { note, glow: 0 });
});

let audio;
const game = { pads, played: 0 };
function play(pad, pointer) {
  audio ??= new AudioContext();
  audio.resume();
  const now = audio.currentTime, volume = audio.createGain();
  volume.connect(audio.destination);
  volume.gain.setValueAtTime(0.3, now);
  volume.gain.exponentialRampToValueAtTime(0.001, now + 0.9);
  for (const times of [1, 2.76]) { // a second, odd tone makes it sound like metal
    const tone = audio.createOscillator();
    tone.frequency.value = pad.note * times;
    tone.connect(volume);
    tone.start();
    tone.stop(now + 0.9);
  }
  pad.glow = 1;
  game.played++;
  pointer.source?.gamepad?.hapticActuators?.[0]?.pulse?.(0.6, 40); // a small buzz in the hand
}

on('down', (pointer) => {
  const hit = pointer.hits(pads)[0];
  if (hit) { pointer.busy = true; play(hit.object, pointer); }
});
on('frame', (seconds) => {
  for (const pointer of pointers) {
    if (!pointer.active || pointer.kind === 'mouse') continue;
    // A hit: the tip goes down through a pad. Compare this frame with the last one.
    const before = pointer.lastY ?? pointer.tip.y;
    for (const pad of pads) {
      const top = pad.position.y + 0.025, near = Math.hypot(pointer.tip.x - pad.position.x, pointer.tip.z - pad.position.z) < 0.12;
      if (near && before > top && pointer.tip.y <= top) play(pad, pointer);
    }
    pointer.lastY = pointer.tip.y;
  }
  for (const pad of pads) {
    pad.glow = Math.max(0, pad.glow - seconds * 3);
    pad.scale.setScalar(1 + pad.glow * 0.15);
    pad.material.emissive.set(pad.material.color).multiplyScalar(pad.glow * 0.5);
  }
});
window.game = game;
