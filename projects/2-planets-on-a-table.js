// 2. A solar system on your table. Point at a planet to read its name.
import * as THREE from 'three';
import { makeRoom, mesh, label, INK } from '../kit.js';

const { scene, on, pointers } = makeRoom({ eye: [0, 1.6, 0.5], look: [0, 0.95, -1] });
mesh(new THREE.CylinderGeometry(0.95, 0.95, 0.05, 64), '#ffffff', 0, 0.75, -1.1, scene);
mesh(new THREE.CylinderGeometry(0.06, 0.3, 0.73, 24), INK, 0, 0.365, -1.1, scene);

const system = new THREE.Group(); // move this one group, and everything moves
system.position.set(0, 0.98, -1.1);
scene.add(system);
const sun = mesh(new THREE.SphereGeometry(0.1, 32, 24), '#ffc02e', 0, 0, 0, system);
sun.material.emissive.set('#ff9d00');

// Years are real, in Earth years. Sizes and distances are not: at true scale you would see nothing.
const planets = [['Mercury', 0.018, 0.17, 0.24, '#a89f94'], ['Venus', 0.028, 0.24, 0.62, '#e8b765'], ['Earth', 0.03, 0.32, 1, '#3b7bff'], ['Mars', 0.022, 0.4, 1.88, '#e0563a'],
  ['Jupiter', 0.07, 0.53, 11.9, '#d9a878'], ['Saturn', 0.058, 0.69, 29.5, '#e3c98d'], ['Uranus', 0.042, 0.8, 84, '#8fd3d6'], ['Neptune', 0.04, 0.89, 165, '#4666d8']
].map(([name, size, away, years, color], i) => {
  const orbit = new THREE.Group(); // turn the group, and the planet goes round
  orbit.rotation.y = i * 2.1;
  system.add(orbit);
  const planet = mesh(new THREE.SphereGeometry(size, 32, 24), color, away, 0, 0, orbit);
  if (name === 'Saturn') orbit.add(new THREE.Mesh(new THREE.RingGeometry(0.075, 0.11, 48).rotateX(-1.3).translate(away, 0, 0), new THREE.MeshBasicMaterial({ color: '#c9ad74', side: THREE.DoubleSide })));
  system.add(new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(new THREE.Path().absarc(0, 0, away, 0, Math.PI * 2).getPoints(90).map((p) => new THREE.Vector3(p.x, 0, p.y))), new THREE.LineBasicMaterial({ color: '#9aa5ab' })));
  return Object.assign(planet, { orbit, years, text: `${name}: one year is ${years} Earth years` });
});
const sign = label('Point at a planet', { width: 1.3, height: 0.12 });
sign.position.set(0, 1.55, -1.9);
scene.add(sign);

on('frame', (seconds) => {
  for (const planet of planets) planet.orbit.rotation.y += (seconds * 0.8) / planet.years;
  const hit = pointers.filter((p) => p.active).map((p) => p.hits(planets)[0]?.object).find(Boolean);
  const text = hit ? hit.text : 'Point at a planet';
  if (sign.text !== text) sign.write(text);
});
window.game = { planets, sign };
