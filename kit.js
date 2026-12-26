// What every project shares: a room, a headset button, and "pointers".
// A pointer is a mouse, a finger, a controller or a pinching hand. Your code treats them all the same.
import * as THREE from 'three';

export const RED = '#d92323', INK = '#101b33', GOLD = '#f5a524', BLUE = '#3b7bff', SKY = '#eef3f6';

export function makeRoom({ mode = 'immersive-vr', eye = [0, 1.6, 1.2], look = [0, 1.2, -1.5], features = [], turn = true, stand = null } = {}) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(SKY);
  const camera = new THREE.PerspectiveCamera(60, innerWidth / innerHeight, 0.05, 60);
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.setSize(innerWidth, innerHeight);
  renderer.xr.enabled = true; // with this on, y = 0 is the real floor
  renderer.shadowMap.enabled = true;
  document.body.append(renderer.domElement);

  // The rig holds you. Move the rig and you move, with your head and hands.
  const rig = new THREE.Group();
  rig.add(camera);
  scene.add(rig);
  camera.position.set(...eye);
  camera.rotation.order = 'YXZ';
  camera.lookAt(...look);

  scene.add(new THREE.HemisphereLight('#ffffff', '#b9c0bd', 2));
  const sun = new THREE.DirectionalLight('#ffffff', 1.8);
  sun.position.set(2, 5, 3);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  Object.assign(sun.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4 });
  scene.add(sun);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(24, 24).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ color: '#dfe5e8' }));
  floor.receiveShadow = true;
  const grid = new THREE.GridHelper(24, 24, '#b9c3c8', '#cbd4d8');
  grid.position.y = 0.002;
  scene.add(floor, grid);

  // --- Pointers ---
  const listeners = { down: [], up: [], frame: [] };
  const on = (name, fn) => listeners[name].push(fn);
  const pointers = [];
  function addPointer(space, kind) {
    const pointer = {
      kind, space, held: false, ray: new THREE.Raycaster(), tip: new THREE.Vector3(), active: kind === 'mouse',
      hits: (things) => pointer.ray.intersectObjects([things].flat(), true)
    };
    pointers.push(pointer);
    return pointer;
  }
  const press = (pointer, held) => { pointer.held = held; read(pointer); listeners[held ? 'down' : 'up'].forEach((fn) => fn(pointer)); };
  const spin = new THREE.Quaternion();
  function read(pointer) {
    const { ray, tip, space, kind } = pointer;
    if (kind === 'mouse') {
      ray.setFromCamera(mouse, camera);
      tip.copy(ray.ray.origin).addScaledVector(ray.ray.direction, 1.5); // a spot in front of you
    } else {
      space.updateWorldMatrix(true, false);
      space.getWorldPosition(ray.ray.origin);
      ray.ray.direction.set(0, 0, -1).applyQuaternion(space.getWorldQuaternion(spin));
      tip.copy(ray.ray.origin);
    }
  }

  // Mouse or finger on a flat screen.
  const mouse = new THREE.Vector2(9, 9), flat = addPointer(null, 'mouse');
  let last = null, turning = false;
  const place = (e) => mouse.set((e.clientX / innerWidth) * 2 - 1, 1 - (e.clientY / innerHeight) * 2);
  renderer.domElement.addEventListener('pointerdown', (e) => {
    place(e);
    flat.busy = false; // a project sets this when the press did something
    press(flat, true);
    turning = turn && !flat.busy;
    last = [e.clientX, e.clientY];
  });
  addEventListener('pointermove', (e) => {
    place(e);
    if (!turning || !last) return;
    camera.rotation.y += (e.clientX - last[0]) * 0.003;
    camera.rotation.x = Math.max(-1.2, Math.min(1.2, camera.rotation.x + (e.clientY - last[1]) * 0.003));
    last = [e.clientX, e.clientY];
  });
  const release = () => { turning = false; if (flat.held) press(flat, false); };
  addEventListener('pointerup', release);
  addEventListener('pointercancel', release);

  // Two controllers, or two hands. A pinch arrives as the same event as a trigger.
  for (const i of [0, 1]) {
    const space = renderer.xr.getController(i), pointer = addPointer(space, 'controller');
    const line = new THREE.Line(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(), new THREE.Vector3(0, 0, -1.5)]), new THREE.LineBasicMaterial({ color: INK }));
    const dot = new THREE.Mesh(new THREE.SphereGeometry(0.012), new THREE.MeshBasicMaterial({ color: RED }));
    space.add(line, dot);
    space.addEventListener('connected', (e) => {
      pointer.active = true;
      pointer.source = e.data;
      line.visible = dot.visible = e.data.targetRayMode === 'tracked-pointer';
    });
    space.addEventListener('disconnected', () => { pointer.active = false; if (pointer.held) press(pointer, false); });
    space.addEventListener('selectstart', () => press(pointer, true));
    space.addEventListener('selectend', () => press(pointer, false));
    rig.add(space);
  }

  // --- The headset button ---
  const button = document.querySelector('#enter'), ar = mode === 'immersive-ar', name = ar ? 'AR' : 'VR';
  let session = null;
  navigator.xr?.isSessionSupported(mode).then((yes) => {
    if (!yes) return;
    button.hidden = false;
    button.textContent = `Enter ${name}`;
  }).catch(() => {});
  button?.addEventListener('click', async () => {
    if (session) return session.end();
    try {
      session = await navigator.xr.requestSession(mode, { requiredFeatures: ar ? features : [], optionalFeatures: ['local-floor', 'hand-tracking', ...(ar ? [] : features)] });
    } catch (problem) { button.textContent = `${name} could not start`; console.warn(problem); return; }
    button.textContent = `Leave ${name}`;
    const eyeBefore = camera.position.clone(), turnBefore = camera.quaternion.clone();
    flat.active = false;
    if (stand) { rig.position.set(stand.x, 0, stand.z); rig.rotation.y = stand.face; } // where you start in a headset
    if (ar) { scene.background = null; floor.visible = grid.visible = false; }
    session.addEventListener('end', () => {
      session = null;
      button.textContent = `Enter ${name}`;
      flat.active = true;
      camera.position.copy(eyeBefore);
      camera.quaternion.copy(turnBefore);
      rig.position.set(0, 0, 0);
      rig.rotation.y = 0;
      scene.background = new THREE.Color(SKY);
      floor.visible = grid.visible = true;
    });
    await renderer.xr.setSession(session);
  });

  addEventListener('resize', () => {
    if (renderer.xr.isPresenting) return;
    camera.aspect = innerWidth / innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(innerWidth, innerHeight);
  });

  const clock = new THREE.Clock();
  renderer.setAnimationLoop((time, frame) => {
    const seconds = Math.min(clock.getDelta(), 0.1);
    for (const pointer of pointers) if (pointer.active) read(pointer);
    listeners.frame.forEach((fn) => fn(seconds, frame));
    renderer.render(scene, camera);
  });
  const room = { scene, camera, renderer, rig, floor, pointers, on };
  window.room = room; // handy in the browser console
  return room;
}

// A mesh in one line. It throws a shadow.
export function mesh(shape, color, x = 0, y = 0, z = 0, parent = null) {
  const m = new THREE.Mesh(shape, new THREE.MeshStandardMaterial({ color, roughness: 0.6 }));
  m.position.set(x, y, z);
  m.castShadow = m.receiveShadow = true;
  parent?.add(m);
  return m;
}

// Words in 3D: a picture of text on a small sheet.
export function label(text, { height = 0.1, width = 1.2, back = '#ffffff', color = INK } = {}) {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = Math.round((1024 * height) / width);
  const draw = canvas.getContext('2d'), texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  const sheet = new THREE.Mesh(new THREE.PlaneGeometry(width, height), new THREE.MeshBasicMaterial({ map: texture }));
  sheet.write = (words) => {
    draw.fillStyle = back;
    draw.fillRect(0, 0, canvas.width, canvas.height);
    draw.fillStyle = color;
    draw.textAlign = 'center';
    draw.textBaseline = 'middle';
    draw.font = `700 ${canvas.height * 0.52}px Plus Jakarta Sans, system-ui, sans-serif`;
    draw.fillText(words, canvas.width / 2, canvas.height * 0.54, canvas.width * 0.94);
    texture.needsUpdate = true;
    sheet.text = words;
  };
  sheet.write(text);
  return sheet;
}
