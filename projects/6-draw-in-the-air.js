// 6. Hold and move to draw in the air.
import * as THREE from 'three';
import { makeRoom, mesh, LIME, CORAL, BLUE, INK } from '../kit.js';

const { scene, on, pointers } = makeRoom({ turn: false, look: [0, 1.4, -1.5] });
const COLORS = [CORAL, BLUE, LIME, INK];
const pots = COLORS.map((color, i) => Object.assign(mesh(new THREE.SphereGeometry(0.06, 24, 16), color, (i - 1.5) * 0.2, 0.95, -0.6, scene), { paint: color }));
const trash = mesh(new THREE.BoxGeometry(0.11, 0.11, 0.11), '#ffffff', 0.55, 0.95, -0.6, scene);
const game = { strokes: [], color: CORAL };

on('down', (pointer) => {
  const pot = pointer.hits(pots)[0], clear = pointer.hits(trash)[0];
  if (pot) { game.color = pot.object.paint; return; }
  if (clear) {
    for (const stroke of game.strokes) { stroke.removeFromParent(); stroke.geometry.dispose(); }
    game.strokes = [];
    return;
  }
  const stroke = new THREE.Mesh(new THREE.BufferGeometry(), new THREE.MeshStandardMaterial({ color: game.color, roughness: 0.5 }));
  stroke.points = [pointer.tip.clone()];
  scene.add(stroke);
  game.strokes.push(stroke);
  pointer.stroke = stroke;
});
on('up', (pointer) => { pointer.stroke = null; });

on('frame', () => {
  for (const pointer of pointers) {
    const stroke = pointer.stroke;
    if (!stroke) continue;
    // Add a point only after 1.5 cm. Fewer points draw faster and look smoother.
    if (stroke.points.at(-1).distanceTo(pointer.tip) < 0.015 || stroke.points.length > 400) continue;
    stroke.points.push(pointer.tip.clone());
    stroke.geometry.dispose(); // free the old shape, or memory fills up
    stroke.geometry = new THREE.TubeGeometry(new THREE.CatmullRomCurve3(stroke.points), stroke.points.length * 2, 0.012, 8);
  }
  for (const pot of pots) pot.scale.setScalar(pot.paint === game.color ? 1.35 : 1);
});
window.game = game;
