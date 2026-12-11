import * as THREE from "three";

const canvas = document.getElementById("canvas");
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.12;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x08141d);
scene.fog = new THREE.Fog(0x08141d, 38, 96);

const camera = new THREE.PerspectiveCamera(56, window.innerWidth / window.innerHeight, 0.1, 120);
camera.position.set(0, 8, -46);

scene.add(new THREE.HemisphereLight(0xbceaff, 0x182631, 2.1));
const sun = new THREE.DirectionalLight(0xfff2dc, 3.2);
sun.position.set(-8, 18, -4);
sun.castShadow = true;
sun.shadow.mapSize.set(1024, 1024);
sun.shadow.camera.left = -16;
sun.shadow.camera.right = 16;
sun.shadow.camera.top = 30;
sun.shadow.camera.bottom = -30;
scene.add(sun);

const ground = new THREE.Mesh(
  new THREE.PlaneGeometry(24, 92),
  new THREE.MeshStandardMaterial({ color: 0x172a34, roughness: 0.92, metalness: 0.04 })
);
ground.rotation.x = -Math.PI / 2;
ground.position.z = 1;
ground.receiveShadow = true;
scene.add(ground);

const road = new THREE.Mesh(
  new THREE.PlaneGeometry(18, 84),
  new THREE.MeshStandardMaterial({ color: 0x203641, roughness: 0.88, metalness: 0.08 })
);
road.rotation.x = -Math.PI / 2;
road.position.set(0, 0.012, 1);
road.receiveShadow = true;
scene.add(road);

const markerMaterial = new THREE.MeshBasicMaterial({ color: 0x668b98, transparent: true, opacity: 0.58 });
for (let z = -37; z <= 37; z += 5) {
  const marker = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.025, 1.45), markerMaterial);
  marker.position.set(0, 0.035, z);
  scene.add(marker);
}

const edgeMaterial = new THREE.MeshStandardMaterial({ color: 0x4bd8e0, emissive: 0x0b8796, emissiveIntensity: 0.48, roughness: 0.36 });
for (const x of [-8.9, 8.9]) {
  const edge = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.065, 84), edgeMaterial);
  edge.position.set(x, 0.04, 1);
  scene.add(edge);
}

const player = new THREE.Group();
const playerBody = new THREE.Mesh(
  new THREE.BoxGeometry(0.88, 1.05, 0.88),
  new THREE.MeshStandardMaterial({ color: 0x53b8ff, emissive: 0x092441, emissiveIntensity: 0.38, roughness: 0.36, metalness: 0.18 })
);
playerBody.position.y = 0.55;
playerBody.castShadow = true;
player.add(playerBody);
const playerTop = new THREE.Mesh(
  new THREE.BoxGeometry(0.34, 0.12, 0.92),
  new THREE.MeshStandardMaterial({ color: 0xb8f6ff, emissive: 0x3aafc0, emissiveIntensity: 0.72, roughness: 0.28 })
);
playerTop.position.set(0, 1.02, 0);
playerTop.castShadow = true;
player.add(playerTop);
scene.add(player);

const obstacles = [];
const obstacleMaterial = new THREE.MeshStandardMaterial({
  color: 0xf45d67,
  emissive: 0x721d2c,
  emissiveIntensity: 0.6,
  roughness: 0.42,
  metalness: 0.08
});
function addObstacle(x, z, width = 1.8, height = 1.08, depth = 1.3) {
  const block = new THREE.Mesh(new THREE.BoxGeometry(width, height, depth), obstacleMaterial);
  block.position.set(x, height / 2, z);
  block.castShadow = true;
  block.receiveShadow = true;
  scene.add(block);

  const stripe = new THREE.Mesh(
    new THREE.BoxGeometry(width + 0.015, 0.095, 0.035),
    new THREE.MeshStandardMaterial({ color: 0xffc2a0, emissive: 0xf34c5c, emissiveIntensity: 0.7, roughness: 0.3 })
  );
  stripe.position.set(x, height * 0.66, z - depth / 2 - 0.021);
  scene.add(stripe);
  obstacles.push(block);
}

addObstacle(0, -23, 1.9, 1.08, 1.35);
addObstacle(3.2, -13, 2.0, 1.0, 1.25);
addObstacle(-3.2, -3, 2.1, 1.12, 1.3);
addObstacle(1.4, 7, 2.0, 1.03, 1.25);
addObstacle(-2.3, 17, 1.9, 1.08, 1.3);
addObstacle(0, 26, 1.9, 1.0, 1.2);

const goalMaterial = new THREE.MeshStandardMaterial({ color: 0x74f5ca, emissive: 0x22b99d, emissiveIntensity: 1.05, roughness: 0.24, metalness: 0.12 });
const goalPostGeometry = new THREE.BoxGeometry(0.34, 3.2, 0.38);
for (const x of [-2.1, 2.1]) {
  const post = new THREE.Mesh(goalPostGeometry, goalMaterial);
  post.position.set(x, 1.6, 32);
  post.castShadow = true;
  scene.add(post);
}
const goalTop = new THREE.Mesh(new THREE.BoxGeometry(4.5, 0.34, 0.38), goalMaterial);
goalTop.position.set(0, 3.2, 32);
goalTop.castShadow = true;
scene.add(goalTop);

const goalFloor = new THREE.Mesh(
  new THREE.PlaneGeometry(4.2, 1.8),
  new THREE.MeshBasicMaterial({ color: 0x44e7bc, transparent: true, opacity: 0.2, side: THREE.DoubleSide })
);
goalFloor.rotation.x = -Math.PI / 2;
goalFloor.position.set(0, 0.045, 32);
scene.add(goalFloor);

const startZ = -35;
const finishZ = 32;
const fullDistance = finishZ - startZ;
const moveSpeed = 7.6;
const gravity = 20;
const jumpSpeed = 8.2;
const keyState = new Set();
const joystick = { x: 0, z: 0 };
let jumpQueued = false;
let jumpHeld = false;
let velocityY = 0;
let gameState = "ready";
let elapsedSeconds = 0;
let lastFrameTime = performance.now();
let lastCrashTime = -Infinity;
let toastTimer = 0;

const startOverlay = document.getElementById("start-overlay");
const pauseOverlay = document.getElementById("pause-overlay");
const finishOverlay = document.getElementById("finish-overlay");
const startButton = document.getElementById("start-button");
const resumeButton = document.getElementById("resume-button");
const restartButton = document.getElementById("restart-button");
const pauseButton = document.getElementById("pause-button");
const timerLabel = document.getElementById("timer");
const distanceLabel = document.getElementById("distance");
const progressFill = document.getElementById("progress-fill");
const toast = document.getElementById("toast");
const resultTime = document.getElementById("result-time");

function formatTime(seconds) {
  const total = Math.max(0, Math.floor(seconds));
  const minutes = String(Math.floor(total / 60)).padStart(2, "0");
  const secs = String(total % 60).padStart(2, "0");
  return `${minutes}:${secs}`;
}

function updateHud() {
  timerLabel.textContent = formatTime(elapsedSeconds);
  const traveled = THREE.MathUtils.clamp(player.position.z - startZ, 0, fullDistance);
  distanceLabel.textContent = `${Math.round(traveled)} m`;
  progressFill.style.width = `${(traveled / fullDistance) * 100}%`;
}

function showToast(message) {
  toast.textContent = message;
  toast.classList.add("visible");
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => toast.classList.remove("visible"), 1350);
}

function resetPlayer() {
  player.position.set(0, 0, startZ);
  velocityY = 0;
  joystick.x = 0;
  joystick.z = 0;
  resetKnob();
  updateHud();
}

function setGameState(nextState) {
  gameState = nextState;
  startOverlay.hidden = nextState !== "ready";
  pauseOverlay.hidden = nextState !== "paused";
  finishOverlay.hidden = nextState !== "finished";
  pauseButton.hidden = nextState !== "running";
}

function beginGame() {
  if (gameState === "finished") {
    elapsedSeconds = 0;
    resetPlayer();
  }
  if (gameState === "ready") {
    elapsedSeconds = 0;
    resetPlayer();
  }
  lastFrameTime = performance.now();
  setGameState("running");
}

function pauseGame() {
  if (gameState === "running") setGameState("paused");
}

function resumeGame() {
  if (gameState !== "paused") return;
  lastFrameTime = performance.now();
  setGameState("running");
}

function finishGame() {
  resultTime.textContent = formatTime(elapsedSeconds);
  setGameState("finished");
}

startButton.addEventListener("click", beginGame);
restartButton.addEventListener("click", beginGame);
resumeButton.addEventListener("click", resumeGame);
pauseButton.addEventListener("click", pauseGame);

const movementCodes = new Set(["KeyW", "KeyA", "KeyS", "KeyD", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"]);
window.addEventListener("keydown", (event) => {
  if (movementCodes.has(event.code) || event.code === "Space") event.preventDefault();
  if (event.repeat && event.code === "Space") return;
  keyState.add(event.code);

  if (event.code === "Space") jumpQueued = true;
  if (event.code === "Escape") {
    if (gameState === "running") pauseGame();
    else if (gameState === "paused") resumeGame();
  }
  if (event.code === "Enter" && gameState === "ready") beginGame();
});

window.addEventListener("keyup", (event) => keyState.delete(event.code));
window.addEventListener("blur", () => {
  keyState.clear();
  jumpHeld = false;
  if (gameState === "running") pauseGame();
});

const jumpButton = document.getElementById("jump-btn");
jumpButton.addEventListener("pointerdown", (event) => {
  event.preventDefault();
  jumpHeld = true;
  jumpQueued = true;
  jumpButton.setPointerCapture(event.pointerId);
});
function releaseJump() { jumpHeld = false; }
jumpButton.addEventListener("pointerup", releaseJump);
jumpButton.addEventListener("pointercancel", releaseJump);
jumpButton.addEventListener("lostpointercapture", releaseJump);

const stickArea = document.getElementById("stick-area");
const stickBase = document.getElementById("stick-base");
const stickKnob = document.getElementById("stick-knob");
const maxStickRadius = 30;
let stickPointerId = null;

function resetKnob() {
  stickKnob.style.transform = "translate(-50%, -50%)";
}

function updateStick(clientX, clientY) {
  const rect = stickBase.getBoundingClientRect();
  const centerX = rect.left + rect.width / 2;
  const centerY = rect.top + rect.height / 2;
  let dx = clientX - centerX;
  let dy = clientY - centerY;
  const length = Math.hypot(dx, dy);
  if (length > maxStickRadius) {
    dx = (dx / length) * maxStickRadius;
    dy = (dy / length) * maxStickRadius;
  }
  joystick.x = dx / maxStickRadius;
  joystick.z = -dy / maxStickRadius;
  stickKnob.style.transform = `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px))`;
}

stickArea.addEventListener("pointerdown", (event) => {
  event.preventDefault();
  stickPointerId = event.pointerId;
  stickArea.setPointerCapture(event.pointerId);
  updateStick(event.clientX, event.clientY);
});
stickArea.addEventListener("pointermove", (event) => {
  if (event.pointerId === stickPointerId) updateStick(event.clientX, event.clientY);
});
function releaseStick(event) {
  if (event.pointerId !== stickPointerId) return;
  stickPointerId = null;
  joystick.x = 0;
  joystick.z = 0;
  resetKnob();
}
stickArea.addEventListener("pointerup", releaseStick);
stickArea.addEventListener("pointercancel", releaseStick);
stickArea.addEventListener("lostpointercapture", releaseStick);

const playerBounds = new THREE.Box3();
const obstacleBounds = new THREE.Box3();
const finishBounds = new THREE.Box3(new THREE.Vector3(-1.82, 0, 31.1), new THREE.Vector3(1.82, 3.5, 33.2));
const cameraTarget = new THREE.Vector3();
const lookTarget = new THREE.Vector3();

function checkObstacleCollision() {
  playerBounds.setFromObject(player);
  for (const obstacle of obstacles) {
    obstacleBounds.setFromObject(obstacle);
    if (playerBounds.intersectsBox(obstacleBounds)) return true;
  }
  return false;
}

function animate(now) {
  requestAnimationFrame(animate);
  const dt = Math.min((now - lastFrameTime) / 1000, 0.05);
  lastFrameTime = now;

  if (gameState === "running") {
    elapsedSeconds += dt;

    let moveX = joystick.x;
    let moveZ = joystick.z;
    if (keyState.has("KeyA") || keyState.has("ArrowLeft")) moveX -= 1;
    if (keyState.has("KeyD") || keyState.has("ArrowRight")) moveX += 1;
    if (keyState.has("KeyW") || keyState.has("ArrowUp")) moveZ += 1;
    if (keyState.has("KeyS") || keyState.has("ArrowDown")) moveZ -= 1;
    const inputLength = Math.hypot(moveX, moveZ);
    if (inputLength > 1) {
      moveX /= inputLength;
      moveZ /= inputLength;
    }
    // The camera looks toward +Z from behind, so screen-right is world -X.
    player.position.x -= moveX * moveSpeed * dt;
    player.position.z += moveZ * moveSpeed * dt;
    player.position.x = THREE.MathUtils.clamp(player.position.x, -8.25, 8.25);
    player.position.z = THREE.MathUtils.clamp(player.position.z, startZ - 2, finishZ + 2);

    const onGround = player.position.y <= 0.0001 && velocityY <= 0;
    if (jumpQueued && onGround) velocityY = jumpSpeed;
    jumpQueued = false;

    velocityY -= gravity * dt;
    player.position.y += velocityY * dt;
    if (player.position.y < 0) {
      player.position.y = 0;
      velocityY = 0;
    }

    if (now - lastCrashTime > 900 && checkObstacleCollision()) {
      lastCrashTime = now;
      resetPlayer();
      showToast("OOPS! BACK TO START");
    } else {
      playerBounds.setFromObject(player);
      if (playerBounds.intersectsBox(finishBounds)) finishGame();
    }
    updateHud();
  }

  goalFloor.material.opacity = 0.17 + (Math.sin(now * 0.003) + 1) * 0.045;
  goalTop.rotation.y = Math.sin(now * 0.0015) * 0.025;

  cameraTarget.set(player.position.x * 0.56, 8.5 + player.position.y * 0.65, player.position.z - 11.5);
  camera.position.lerp(cameraTarget, 1 - Math.exp(-5 * dt));
  lookTarget.set(player.position.x * 0.3, player.position.y + 0.9, player.position.z + 7.5);
  camera.lookAt(lookTarget);
  renderer.render(scene, camera);
}

window.addEventListener("resize", () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
});

resetPlayer();
setGameState("ready");
requestAnimationFrame(animate);
