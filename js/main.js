
import * as THREE from "three";
import { OrbitControls } from "https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/controls/OrbitControls.js";
import { createBouquet } from "./bouquet.js";

const holder = document.getElementById("bouquet-scene");
const button = document.getElementById("build-button");
const message = document.getElementById("message");

// Membuat scene 3D
const scene = new THREE.Scene();

const camera = new THREE.PerspectiveCamera(
  35,
  holder.clientWidth / holder.clientHeight,
  0.1,
  100
);

camera.position.set(0, 0.15, 11);
camera.lookAt(0, 0, 0);

// Membuat renderer
const renderer = new THREE.WebGLRenderer({
  antialias: true,
  alpha: true
});

renderer.setSize(holder.clientWidth, holder.clientHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.outputColorSpace = THREE.SRGBColorSpace;

holder.appendChild(renderer.domElement);

// Lapisan kilauan magic (hanya 5 detik saat rangkaian dimulai)
const magicCanvas = document.createElement("canvas");
magicCanvas.className = "magic-overlay";
holder.appendChild(magicCanvas);
const magicCtx = magicCanvas.getContext("2d");
let magicStartTime = performance.now();
const MAGIC_DURATION = 6000;

function resizeMagicCanvas() {
  const rect = holder.getBoundingClientRect();
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  magicCanvas.width = Math.round(rect.width * dpr);
  magicCanvas.height = Math.round(rect.height * dpr);
  magicCanvas.style.width = `${rect.width}px`;
  magicCanvas.style.height = `${rect.height}px`;
  magicCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
}
resizeMagicCanvas();

// Partikel tersebar mengitari buket, bergerak seperti debu peri
const magicParticles = Array.from({ length: 54 }, (_, i) => ({
  angle: (i / 54) * Math.PI * 2 + Math.random() * 0.18,
  radius: 75 + Math.random() * 145,
  size: 1.2 + Math.random() * 2.8,
  phase: Math.random() * Math.PI * 2,
  speed: 0.7 + Math.random() * 1.1,
  rise: 18 + Math.random() * 48,
  color: ["#fff9ff", "#ffd4e8", "#f6b6d5", "#ffe8ae"][i % 4]
}));

function drawMagic(time) {
  const elapsed = time - magicStartTime;
  magicCtx.clearRect(0, 0, magicCanvas.width, magicCanvas.height);
  if (elapsed < 0 || elapsed >= MAGIC_DURATION) return;

  const w = holder.clientWidth;
  const h = holder.clientHeight;
  const cx = w / 2;
  const cy = h * 0.49;
  const progress = elapsed / MAGIC_DURATION;
  const fade = progress < 0.68 ? 1 : Math.max(0, (1 - progress) / 0.32);
  const t = elapsed / 1000;

  magicCtx.save();
  magicCtx.globalAlpha = fade;
  magicCtx.globalCompositeOperation = "lighter";

  // Pendar lembut di belakang buket pada awal efek
  const glow = magicCtx.createRadialGradient(cx, cy, 8, cx, cy, 205);
  glow.addColorStop(0, "rgba(255,220,239,0.17)");
  glow.addColorStop(0.65, "rgba(255,226,241,0.08)");
  glow.addColorStop(1, "rgba(255,226,241,0)");
  magicCtx.fillStyle = glow;
  magicCtx.fillRect(0, 0, w, h);

  magicParticles.forEach((p, i) => {
    const a = p.angle + t * p.speed * 0.48;
    const drift = Math.sin(t * 2.4 + p.phase) * 13;
    const x = cx + Math.cos(a) * (p.radius + drift);
    const y = cy + Math.sin(a) * (p.radius * 0.66 + drift) - (progress * p.rise);
    const twinkle = 0.25 + 0.75 * Math.pow((Math.sin(t * 5 + p.phase) + 1) / 2, 3);
    const r = p.size * (0.65 + twinkle * 0.65);

    magicCtx.globalAlpha = fade * twinkle;
    magicCtx.shadowBlur = 12;
    magicCtx.shadowColor = p.color;
    magicCtx.fillStyle = p.color;
    magicCtx.beginPath();
    magicCtx.arc(x, y, r, 0, Math.PI * 2);
    magicCtx.fill();

    // Kilau bintang kecil sesekali
    if (i % 4 === 0) {
      magicCtx.lineWidth = 1.15;
      magicCtx.beginPath();
      magicCtx.moveTo(x - r * 2.8, y);
      magicCtx.lineTo(x + r * 2.8, y);
      magicCtx.moveTo(x, y - r * 2.8);
      magicCtx.lineTo(x, y + r * 2.8);
      magicCtx.strokeStyle = "rgba(255,250,255,0.95)";
      magicCtx.stroke();
    }
  });

  // Dua jejak lengkung seperti sapuan tongkat peri
  magicCtx.globalAlpha = fade * 0.48;
  magicCtx.lineWidth = 1.5;
  magicCtx.strokeStyle = "rgba(255,220,239,0.8)";
  magicCtx.shadowBlur = 14;
  magicCtx.shadowColor = "#ffc5e2";
  for (let j = 0; j < 2; j++) {
    const start = t * 1.9 + j * Math.PI;
    magicCtx.beginPath();
    magicCtx.ellipse(cx, cy, 155 + j * 12, 108 + j * 10, 0, start, start + 0.72);
    magicCtx.stroke();
  }

  magicCtx.restore();
}

// Kontrol putar buket 3D
const controls = new OrbitControls(camera, renderer.domElement);

controls.enableDamping = true;
controls.dampingFactor = 0.06;

controls.enableRotate = true;
controls.enableZoom = true;
controls.enablePan = false;

controls.minDistance = 7;
controls.maxDistance = 16;

controls.target.set(0, 0, 0);
controls.update();

renderer.domElement.style.touchAction = "none";
// Pencahayaan
const ambientLight = new THREE.AmbientLight(0xffffff, 2);
scene.add(ambientLight);

const mainLight = new THREE.DirectionalLight(0xffffff, 2.5);
mainLight.position.set(-3, 6, 8);
scene.add(mainLight);

// Membuat buket
const bouquet = createBouquet(THREE, scene);

let startTime = performance.now();
magicStartTime = startTime;
let isBuilding = true;
let messageShown = false;

// Fungsi merangkai ulang buket
function rebuildBouquet() {
  bouquet.reset();

  startTime = performance.now();
  magicStartTime = startTime;
  isBuilding = true;
  messageShown = false;

  message.classList.remove("show");
  button.textContent = "Merangkai bunga... ♡";
  button.disabled = true;
}

// Tombol interaksi
button.addEventListener("click", rebuildBouquet);

// Animasi utama
function animate(time) {
  requestAnimationFrame(animate);

  if (isBuilding) {
    const finished = bouquet.update(time, startTime);

    if (finished && !messageShown) {
      isBuilding = false;
      messageShown = true;

      message.classList.add("show");
      button.textContent = "Rangkai lagi ♡";
      button.disabled = false;
    }
  }

  drawMagic(time);
  controls.update();
  renderer.render(scene, camera);
}

// Menyesuaikan tampilan layar
function resizeScene() {
  const width = holder.clientWidth;
  const height = holder.clientHeight;

  camera.aspect = width / height;
  camera.updateProjectionMatrix();

  renderer.setSize(width, height);
  resizeMagicCanvas();
}

window.addEventListener("resize", resizeScene);

// Mulai animasi
requestAnimationFrame(animate);
