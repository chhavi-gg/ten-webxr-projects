// 8. Take a block, put it down, and it clicks into place.
import * as THREE from 'three';
import { makeRoom, mesh, LIME, CORAL, BLUE } from '../kit.js';

const { scene, on, pointers } = makeRoom({ eye: [0, 1.55, 0.5], look: [0, 0.9, -0.9] });
const SIZE = 0.12, TOP = 0.75, HALF = 4; // one block, the table height, and blocks from the middle to the edge
const table = mesh(new THREE.BoxGeometry(SIZE * HALF * 2, 0.05, SIZE * HALF * 2), '#ffffff', 0, TOP - 0.025, -0.9, scene);
mesh(new THREE.BoxGeometry(0.6, TOP - 0.05, 0.4), '#c9d1d5', 0, (TOP - 0.05) / 2, -0.9, scene);
const lines = new THREE.GridHelper(SIZE * HALF * 2, HALF * 2, '#a9b4b9', '#a9b4b9');
lines.position.set(0, TOP + 0.002, -0.9);
scene.add(lines);

const blocks = [];
const cell = (v) => Math.round((v - SIZE / 2) / SIZE) * SIZE + SIZE / 2;
function add(color, x, level, z) { blocks.push(mesh(new THREE.BoxGeometry(SIZE * 0.98, SIZE * 0.98, SIZE * 0.98), color, x, TOP + SIZE * (level + 0.5), z, scene)); }
[LIME, CORAL, BLUE, '#ffffff'].forEach((color, i) => { for (let k = 0; k < 4; k++) add(color, (i - 1.5) * SIZE * 2, k % 2, -0.9 + (k < 2 ? 1 : 3) * SIZE / 2 + SIZE); });

const ghost = new THREE.Mesh(new THREE.BoxGeometry(SIZE, SIZE, SIZE), new THREE.MeshBasicMaterial({ color: '#0d0d0d', wireframe: true }));
ghost.visible = false;
scene.add(ghost);

// Where would it land? In this column, on top of what is there.
function landing(position, block) {
  const edge = SIZE * (HALF - 0.5), clamp = THREE.MathUtils.clamp;
  const x = clamp(cell(position.x), -edge, edge), z = clamp(cell(position.z + 0.9), -edge, edge) - 0.9;
  const below = blocks.filter((b) => b !== block && !b.carried && Math.abs(b.position.x - x) < 0.01 && Math.abs(b.position.z - z) < 0.01).length;
  return new THREE.Vector3(x, TOP + SIZE * (below + 0.5), z);
}
const free = (block) => !blocks.some((b) => b !== block && Math.abs(b.position.x - block.position.x) < 0.01 && Math.abs(b.position.z - block.position.z) < 0.01 && b.position.y > block.position.y);

on('down', (pointer) => {
  const block = pointer.hits(blocks)[0]?.object;
  if (!block || block.carried || !free(block)) return; // only the top one can be taken
  pointer.busy = true;
  pointer.carry = block;
  block.carried = true;
  // Remember where the block is, seen from the hand. That way it doesn't jump into your palm.
  if (pointer.space) pointer.space.attach(block);
});
on('up', (pointer) => {
  const block = pointer.carry;
  if (!block) return;
  scene.attach(block);
  block.position.copy(landing(block.position, block));
  block.rotation.set(0, 0, 0);
  block.carried = false;
  pointer.carry = null;
  ghost.visible = false;
});
const at = new THREE.Vector3(), sheet = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
on('frame', () => {
  for (const pointer of pointers) {
    const block = pointer.carry;
    if (!block) continue;
    if (pointer.kind === 'mouse') { // slide it over the table, a bit above everything
      sheet.constant = -(TOP + SIZE * 1.5);
      if (pointer.ray.ray.intersectPlane(sheet, at)) { const land = landing(at, block); block.position.set(at.x, Math.max(at.y, land.y + SIZE * 0.6), at.z); }
    }
    block.getWorldPosition(at);
    ghost.position.copy(landing(at, block));
    ghost.visible = true;
  }
});
window.game = { blocks, table };
