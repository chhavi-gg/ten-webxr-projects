// 10. Open this page in two windows. You see each other move, and share one ball.
import * as THREE from 'three';
import { makeRoom, mesh, label, LIME, CORAL, BLUE, INK } from '../kit.js';

const place = Math.random() * Math.PI * 2; // everyone starts somewhere on a circle around the ball
const { scene, camera, on, pointers } = makeRoom({ eye: [Math.sin(place) * 2.2, 1.6, Math.cos(place) * 2.2], look: [0, 1.2, 0], stand: { x: Math.sin(place) * 1.8, z: Math.cos(place) * 1.8, face: place } });
// This channel joins windows of the same browser. To join people far apart, send the same messages through a server.
const channel = new BroadcastChannel('ten-webxr-projects-room');
const me = crypto.randomUUID(), others = new Map();
const ball = mesh(new THREE.IcosahedronGeometry(0.2, 3), LIME, 0, 1.2, 0, scene);
const sign = label('Open this page in a second window', { width: 2, height: 0.16 });
sign.position.set(0, 1.95, 0);
sign.rotation.y = place; // it faces you
scene.add(sign);
const game = { others, ball, me, kicks: 0 };

function person(id) {
  const body = new THREE.Group(), color = [CORAL, BLUE, '#ffc02e'][parseInt(id.slice(0, 4), 16) % 3];
  const head = new THREE.Group();
  mesh(new THREE.BoxGeometry(0.22, 0.26, 0.22), color, 0, 0, 0, head);
  mesh(new THREE.BoxGeometry(0.24, 0.08, 0.06), INK, 0, 0.03, -0.11, head); // the visor shows where they look
  const hand = mesh(new THREE.SphereGeometry(0.05), color);
  body.add(head, hand);
  scene.add(body);
  return { body, head, hand, goal: null, seen: 0 };
}
const speed = new THREE.Vector3();
channel.onmessage = ({ data }) => {
  if (data.bye) { others.get(data.id)?.body.removeFromParent(); others.delete(data.id); return; }
  if (data.kick) { ball.position.fromArray(data.ball); speed.fromArray(data.kick); game.kicks++; return; }
  if (!others.has(data.id)) others.set(data.id, person(data.id));
  Object.assign(others.get(data.id), { goal: data, seen: performance.now() });
};
addEventListener('pagehide', () => channel.postMessage({ id: me, bye: true }));

on('down', (pointer) => {
  if (!pointer.hits(ball)[0]) return;
  pointer.busy = true;
  speed.copy(pointer.ray.ray.direction).multiplyScalar(2.2).setY(2.4);
  game.kicks++;
  channel.postMessage({ id: me, kick: speed.toArray(), ball: ball.position.toArray() });
});

const at = new THREE.Vector3(), turn = new THREE.Quaternion();
let wait = 0;
on('frame', (seconds) => {
  // Every window works out the same flight, so only the kick has to be sent.
  if (speed.lengthSq() > 0) {
    speed.y -= 5 * seconds;
    ball.position.addScaledVector(speed, seconds);
    for (const axis of ['x', 'z']) if (Math.abs(ball.position[axis]) > 2.5) { ball.position[axis] = Math.sign(ball.position[axis]) * 2.5; speed[axis] *= -0.8; }
    if (ball.position.y < 0.2) { ball.position.y = 0.2; speed.multiplyScalar(0.72).setY(Math.abs(speed.y)); if (speed.length() < 0.25) speed.set(0, 0, 0); }
  }
  // Send your place 20 times a second. The others fill in the gaps.
  wait += seconds;
  if (wait > 0.05) {
    wait = 0;
    const pointer = pointers.find((p) => p.active && p.kind === 'controller') ?? pointers[0];
    channel.postMessage({ id: me, head: camera.getWorldPosition(at).toArray(), turn: camera.getWorldQuaternion(turn).toArray(), hand: (pointer.kind === 'mouse' ? pointer.ray.ray.at(0.6, new THREE.Vector3()) : pointer.tip).toArray() });
  }
  const step = 1 - Math.exp(-12 * seconds);
  for (const [id, other] of others) {
    if (performance.now() - other.seen > 4000) { other.body.removeFromParent(); others.delete(id); continue; }
    other.head.position.lerp(at.fromArray(other.goal.head), step);
    other.head.quaternion.slerp(turn.fromArray(other.goal.turn), step);
    other.hand.position.lerp(at.fromArray(other.goal.hand), step);
  }
  const text = others.size ? `${others.size + 1} people are here. Hit the ball!` : 'Open this page in a second window';
  if (text !== sign.text) sign.write(text);
});
window.game = game;
