// ============================================================================
// Bootstrap: renderer, camera controls, UI, render loop
// ============================================================================
let renderer;
try {
  renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
} catch (err) {
  if (window.__showFallback) window.__showFallback('WebGL is not available in this browser, so the 3D scene cannot be drawn.');
  throw err;
}
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.shadowMap.autoUpdate = false; // scene shadows are static -> rendered once, refreshed on preset change
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.0;
document.body.appendChild(renderer.domElement);
MAX_ANISO = Math.min(8, renderer.capabilities.getMaxAnisotropy());

renderer.domElement.addEventListener('webglcontextlost', (e) => {
  e.preventDefault();
  if (window.__showFallback) window.__showFallback('The graphics context was lost. Reload the page to bring the cottage back.');
});

const world = buildWorld(renderer);
renderer.shadowMap.needsUpdate = true;
const { scene, camera } = world;

const controls = new OrbitControls(camera, renderer.domElement);
const HOME = { pos: new THREE.Vector3(10.8, 5.8, 14.8), target: new THREE.Vector3(0, 1.9, 0.2) };
const HOME_DIR = HOME.pos.clone().sub(HOME.target);
const MIN_DIST = 2.4, MAX_DIST = 72; // zoom range: close enough for wreath/porch close-ups, far enough for the whole property
// pull the camera back on narrow / portrait viewports so the cottage and yard still fit
function fitScale() {
  const a = innerWidth / innerHeight;
  return a < 1 ? Math.min(3.3, Math.max(1, 0.82 / a)) : 1;
}
function homePosition() {
  return HOME.target.clone().add(HOME_DIR.clone().multiplyScalar(fitScale()));
}
let userMoved = false;

camera.position.copy(homePosition());
controls.target.copy(HOME.target);
controls.enableDamping = true;
controls.dampingFactor = 0.06;
controls.minDistance = MIN_DIST;
controls.maxDistance = MAX_DIST;
controls.minPolarAngle = 0.18;
controls.maxPolarAngle = Math.PI * 0.487;
controls.autoRotate = true;
controls.autoRotateSpeed = 0.42;
controls.zoomToCursor = true; // zoom towards whatever is under the cursor / pinch centre
controls.zoomSpeed = 1.7;
controls.update();

// ---------- zoom ----------
// OrbitControls shrinks the view by a tiny fixed percentage per wheel notch and divides the
// delta by devicePixelRatio, which made zooming feel broken. Normalise wheel deltas in the
// capture phase (before OrbitControls reads them) and add a smooth zoom for buttons / keys.
let zoomGoal = null;
const _off = new THREE.Vector3();

function stepZoom(factor) {
  const cur = zoomGoal ?? camera.position.distanceTo(controls.target);
  zoomGoal = Math.min(MAX_DIST, Math.max(MIN_DIST, cur * factor));
}

function applyZoomGoal(dt) {
  if (zoomGoal === null) return;
  _off.copy(camera.position).sub(controls.target);
  const d = _off.length();
  if (d < 1e-4) { zoomGoal = null; return; }
  const nd = d + (zoomGoal - d) * (1 - Math.exp(-Math.min(dt, 0.05) * 11));
  camera.position.copy(controls.target).addScaledVector(_off, nd / d);
  if (Math.abs(nd - zoomGoal) < 0.004) zoomGoal = null;
}

window.addEventListener('wheel', (e) => {
  if (e.target !== renderer.domElement) return;
  zoomGoal = null;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  // mouse-wheel notches get an extra 1.6x; trackpad pinch (ctrl+wheel) keeps its own pace
  const boosted = e.deltaY * dpr * (e.ctrlKey ? 1 : 1.6);
  try {
    Object.defineProperty(e, 'deltaY', { value: Math.max(-900, Math.min(900, boosted)) });
  } catch (_) { /* read-only delta in some browsers: OrbitControls still zooms, just slower */ }
}, { capture: true, passive: true });

// ---------- UI wiring ----------
const presetBtns = [...document.querySelectorAll('[data-preset]')];
const rotateBtn = document.getElementById('rotateBtn');
const resetBtn = document.getElementById('resetBtn');
const zoomInBtn = document.getElementById('zoomIn');
const zoomOutBtn = document.getElementById('zoomOut');
let autoWanted = true; // single source of truth for the auto-rotate toggle
let idleTimer = 0;

function syncRotate() {
  controls.autoRotate = autoWanted;
  rotateBtn.classList.toggle('active', autoWanted);
}

function setPreset(name) {
  world.applyPreset(name);
  document.body.classList.toggle('night-ui', name === 'night');
  presetBtns.forEach(b => {
    const on = b.dataset.preset === name;
    b.classList.toggle('active', on);
    b.classList.toggle('dark-hud', name === 'night' && !on);
  });
}
presetBtns.forEach(b => b.addEventListener('click', () => setPreset(b.dataset.preset)));

rotateBtn.addEventListener('click', () => {
  autoWanted = !autoWanted;
  clearTimeout(idleTimer);
  syncRotate();
});

zoomInBtn.addEventListener('click', () => stepZoom(0.78));
zoomOutBtn.addEventListener('click', () => stepZoom(1.28));

window.addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  if (e.key === '+' || e.key === '=') { stepZoom(0.82); e.preventDefault(); }
  else if (e.key === '-' || e.key === '_') { stepZoom(1.22); e.preventDefault(); }
  else if (e.key === '0') { resetView(); }
});

// pause auto-rotate while the user is interacting, resume after 4s idle if still enabled
controls.addEventListener('start', () => { controls.autoRotate = false; userMoved = true; zoomGoal = null; });
controls.addEventListener('end', () => {
  clearTimeout(idleTimer);
  idleTimer = setTimeout(syncRotate, 4000);
});

function resetView() {
  zoomGoal = null;
  // flush OrbitControls damping inertia so the reset lands exactly on the home view
  const wasDamping = controls.enableDamping;
  controls.enableDamping = false;
  controls.update();
  camera.position.copy(homePosition());
  controls.target.copy(HOME.target);
  controls.update();
  controls.enableDamping = wasDamping;
  clearTimeout(idleTimer);
  syncRotate();
  userMoved = false;
}
resetBtn.addEventListener('click', resetView);
renderer.domElement.addEventListener('dblclick', resetView);

// keep the orbit target near the property even after zoom-to-cursor or panning
const _tgt = new THREE.Vector3(), _shift = new THREE.Vector3();
function clampTarget() {
  const t = controls.target;
  _tgt.set(t.x, Math.max(0.25, Math.min(6.5, t.y)), t.z);
  const r = Math.hypot(_tgt.x, _tgt.z);
  if (r > 11) { _tgt.x *= 11 / r; _tgt.z *= 11 / r; }
  if (_tgt.distanceToSquared(t) > 1e-8) {
    _shift.copy(_tgt).sub(t);
    t.copy(_tgt);
    camera.position.add(_shift);
  }
}

addEventListener('resize', () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.setSize(innerWidth, innerHeight);
  if (!userMoved) {
    camera.position.copy(homePosition());
    controls.update();
  }
});

// ---------- loop ----------
const clock = new THREE.Clock();
let elapsed = 0, revealed = false;
setPreset('day');

function frame() {
  const dt = Math.min(clock.getDelta(), 0.05);
  elapsed += dt;
  // camera first so cloud billboards face the camera in the same frame
  applyZoomGoal(dt);
  controls.update();
  clampTarget();
  world.update(dt, elapsed);
  renderer.render(scene, camera);
  if (!revealed) { revealed = true; renderer.domElement.classList.add('ready'); }
  requestAnimationFrame(frame);
}
frame();

// small hook for debugging / automated checks
window.__app = { world, controls, renderer, camera, setPreset, resetView, stepZoom };
