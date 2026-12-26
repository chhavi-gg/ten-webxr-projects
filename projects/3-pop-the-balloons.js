// 3. Pop as many balloons as you can in 30 seconds.
import * as THREE from 'three';
import { makeRoom, mesh, label, LIME, CORAL, BLUE } from '../kit.js';

const { scene, on } = makeRoom({ look: [0, 1.6, -2] });
const sign = label('Pop one to start', { width: 1.5, height: 0.18 });
sign.position.set(0, 2.55, -3);
scene.add(sign);
const game = { score: 0, left: 0, balloons: [] };
const shape = new THREE.SphereGeometry(0.16, 24, 20).scale(1, 1.2, 1);

function send(balloon) { // back to the floor, in a new place
  balloon.position.set((Math.random() - 0.5) * 3, -Math.random() * 1.5, -2 - Math.random() * 1.2);
  balloon.speed = 0.4 + Math.random() * 0.5;
}
for (let i = 0; i < 12; i++) {
  const balloon = mesh(shape, [LIME, CORAL, BLUE, '#ffffff'][i % 4], 0, 0, 0, scene);
  send(balloon);
  balloon.position.y = 0.4 + i * 0.15;
  game.balloons.push(balloon);
}

// The browser can make sound without any file.
let audio;
function pop(high) {
  audio ??= new AudioContext(); // only allowed after a press
  const tone = audio.createOscillator(), volume = audio.createGain();
  tone.frequency.setValueAtTime(high, audio.currentTime);
  tone.frequency.exponentialRampToValueAtTime(60, audio.currentTime + 0.12);
  volume.gain.setValueAtTime(0.25, audio.currentTime);
  volume.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + 0.14);
  tone.connect(volume).connect(audio.destination);
  tone.start();
  tone.stop(audio.currentTime + 0.15);
}

on('down', (pointer) => {
  const hit = pointer.hits(game.balloons)[0];
  if (!hit) return;
  pointer.busy = true;
  if (game.left <= 0) { game.left = 30; game.score = 0; }
  game.score++;
  pop(500 + hit.object.speed * 500);
  send(hit.object);
});
on('frame', (seconds) => {
  for (const balloon of game.balloons) {
    balloon.position.y += balloon.speed * seconds;
    if (balloon.position.y > 3.4) send(balloon);
  }
  const playing = game.left > 0;
  if (playing) game.left -= seconds;
  const text = game.left > 0 ? `${game.score} popped, ${Math.ceil(game.left)} seconds left` : playing || game.score ? `Time! You popped ${game.score}` : 'Pop one to start';
  if (text !== sign.text) sign.write(text);
});
window.game = game;
