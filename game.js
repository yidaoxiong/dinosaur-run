"use strict";

const canvas = document.getElementById("gameCanvas");
const game = document.getElementById("game");
const menu = document.getElementById("menu");
const start = document.getElementById("startButton");
const pause = document.getElementById("pauseButton");
const sound = document.getElementById("soundButton");
const full = document.getElementById("fullButton");
const summary = document.getElementById("summary");
const buttons = Array.from(document.querySelectorAll("[data-action]"));
const progress = Array.from(document.querySelectorAll("#progress i"));
const meters = ["currentDistance", "bestDistance", "speedValue"].map(id => document.getElementById(id));
const BEST_SCORE_KEY = "dino-runner-best-distance-v1";
const controls = {
  Space: "jump", KeyJ: "jump", ArrowUp: "jump", KeyS: "duck", ArrowDown: "duck",
  KeyK: "boost", ArrowRight: "boost"
};
const held = new Map();
const keys = { jump: false, duck: false, boost: false };
let run = Course.create();
let phase = "ready";
let best = 0;
let idle = 0;
let last = 0;
let accumulator = 0;
let muted = false;
let audio;
try {
  best = Math.max(0, parseInt(localStorage.getItem(BEST_SCORE_KEY), 10) || 0);
  muted = localStorage.getItem("dino-muted") === "1";
} catch { /* Offline and private tabs may disable storage. */ }

function store(key, value) {
  try { localStorage.setItem(key, String(value)); } catch { /* Keep in-memory scores. */ }
}

function tone(hz, end, duration) {
  if (!audio || muted) return;
  const osc = audio.createOscillator();
  const gain = audio.createGain();
  const t = audio.currentTime;
  osc.type = "square";
  osc.frequency.setValueAtTime(hz, t);
  osc.frequency.exponentialRampToValueAtTime(end, t + duration);
  gain.gain.setValueAtTime(0.038, t);
  gain.gain.exponentialRampToValueAtTime(0.0001, t + duration);
  osc.connect(gain).connect(audio.destination);
  osc.start(t);
  osc.stop(t + duration);
}

function unlock() {
  if (muted || !window.AudioContext) return;
  try {
    audio ??= new AudioContext();
    if (audio.state === "suspended") audio.resume().catch(() => {});
  } catch { /* Audio is optional. */ }
}

function resize() {
  const { width, height } = canvas.getBoundingClientRect();
  const scale = Math.min(width / 230, height / 184, Math.max(2, Math.round(width / 410)));
  canvas.width = Math.round(width / scale);
  canvas.height = Math.round(height / scale);
  draw();
}

function updateMeters() {
  const current = Math.floor(run.distance);
  const speed = phase === "running" ? Math.round(run.speed * 0.54) : 0;
  [current, Math.max(best, current), speed].forEach((number, i) => {
    const value = String(number).padStart(i === 2 ? 3 : 5, "0");
    if (meters[i].textContent !== value) meters[i].textContent = value;
  });
}

function updateScene() {
  Pixels.icons(run.index);
  document.getElementById("sceneBadge").textContent = run.name;
  progress.forEach((el, i) => el.classList.toggle("active", run.index === i));
  const labels = run.scene === "air" ? ["上升", "下降", "加速"]
    : run.scene === "sea" ? ["跳船", "俯身", "划桨"] : ["跳跃", "蹲下", "加速"];
  buttons.forEach((btn, i) => {
    btn.querySelector("span").textContent = labels[i];
    btn.title = labels[i] + [" (空格 / J / ↑)", " (S / ↓)", " (K / →)"][i];
  });
}

function setIcon(button, id, label) {
  button.setAttribute("aria-label", label);
  button.title = label;
  button.querySelector("use").setAttribute("href", "#" + id);
}

function clearInputs() {
  held.clear();
  keys.jump = keys.duck = keys.boost = false;
  run.buffer = 0;
  for (const btn of buttons) btn.classList.remove("held");
}

function setPhase(next) {
  clearInputs();
  phase = game.dataset.phase = next;
  const playing = phase === "running";
  menu.hidden = playing;
  pause.hidden = !playing;
  if (!playing) {
    const over = phase === "gameover";
    const paused = phase === "paused";
    const label = over ? "再来一局" : paused ? "继续游戏" : "开始游戏";
    const text = over ? "GAME OVER" : paused ? "PAUSED" : "DINO RUN";
    const logo = document.getElementById("logo");
    Pixels.title(logo, text);
    logo.setAttribute("aria-label", text);
    summary.hidden = !over;
    if (over) summary.textContent = run.over + " · " + Math.floor(run.distance) + " m";
    setIcon(start, over ? "rotate-ccw" : "play", label + " (空格)");
    start.querySelector("span").textContent = label;
  }
  accumulator = 0;
  last = 0;
  updateMeters();
  draw();
}

function play() {
  if (phase === "running") return;
  unlock();
  if (phase !== "paused") {
    run = Course.create();
    updateScene();
  }
  setPhase("running");
  tone(392, 784, 0.18);
}

function togglePause() {
  if (phase === "running") setPhase("paused");
  else if (phase === "paused") play();
}

function down(source, action) {
  if (phase !== "running" || held.has(source)) return;
  held.set(source, action);
  if (!keys[action]) {
    keys[action] = true;
    Course.press(run, action);
    if (action === "boost") tone(210, 460, 0.13);
    buttons.find(b => b.dataset.action === action).classList.add("held");
  }
}

function up(source) {
  const action = held.get(source);
  held.delete(source);
  if (!action || Array.from(held.values()).includes(action)) return;
  keys[action] = false;
  buttons.find(b => b.dataset.action === action).classList.remove("held");
}

function draw() {
  Pixels.render(canvas, run, phase === "ready" ? idle : run.time, phase, keys);
}

function frame(now) {
  const elapsed = last ? Math.min(0.1, (now - last) / 1000) : 0;
  last = now;
  if (phase === "running") {
    // Keep at least a second of runway visible ahead on narrow screens.
    accumulator += elapsed * Math.min(1, canvas.width / 295);
    while (accumulator >= Course.dt) {
      accumulator -= Course.dt;
      const segment = run.segment;
      const jump = run.jump;
      Course.step(run, keys);
      if (!jump && run.jump) tone(350, 830, 0.16);
      if (segment !== run.segment) {
        updateScene();
        tone(523, 1046, 0.32);
      }
      if (run.over) {
        best = Math.max(best, Math.floor(run.distance));
        store(BEST_SCORE_KEY, best);
        setPhase("gameover");
        tone(280, 55, 0.5);
        break;
      }
    }
    updateMeters();
    draw();
  } else if (phase === "ready") {
    idle += elapsed;
    draw();
  }
  requestAnimationFrame(frame);
}

window.addEventListener("keydown", event => {
  const { code } = event;
  if (event.altKey || event.metaKey || event.ctrlKey) return;
  if (!controls[code] && !["Space", "Escape", "KeyP"].includes(code)) return;
  if (code === "Escape" && document.fullscreenElement) return;
  event.preventDefault();
  if (event.repeat) return;
  if (code === "Space" && phase !== "running") play();
  else if (code === "KeyP" || code === "Escape") togglePause();
  else down(code, controls[code]);
});
window.addEventListener("keyup", e => up(e.code));
for (const btn of buttons) {
  btn.addEventListener("pointerdown", e => {
    if (e.button !== 0) return;
    e.preventDefault();
    btn.setPointerCapture(e.pointerId);
    if (phase === "ready") play();
    down(e.pointerId, btn.dataset.action);
  });
  for (const event of ["pointerup", "pointercancel", "lostpointercapture"]) {
    btn.addEventListener(event, e => up(e.pointerId));
  }
  btn.addEventListener("keydown", e => {
    if (e.code === "Enter") down(btn, btn.dataset.action);
  });
  btn.addEventListener("keyup", () => up(btn));
  btn.addEventListener("blur", () => up(btn));
}
canvas.addEventListener("pointerdown", e => {
  if (phase !== "running") return;
  canvas.setPointerCapture(e.pointerId);
  down(e.pointerId, "jump");
});
canvas.addEventListener("lostpointercapture", e => up(e.pointerId));

start.addEventListener("click", play);
pause.addEventListener("click", togglePause);
function soundIcon() {
  setIcon(sound, muted ? "volume-x" : "volume-2", muted ? "开启音效" : "关闭音效");
}
sound.addEventListener("click", () => {
  muted = !muted;
  store("dino-muted", muted ? 1 : 0);
  soundIcon();
  unlock();
  tone(523, 784, 0.12);
});
full.hidden = !document.fullscreenEnabled;
full.addEventListener("click", async () => {
  try {
    if (document.fullscreenElement) await document.exitFullscreen();
    else await game.requestFullscreen();
  } catch { full.hidden = true; }
});
document.addEventListener("fullscreenchange", () => {
  const active = document.fullscreenElement;
  setIcon(full, active ? "minimize" : "maximize", active ? "退出全屏" : "全屏");
  resize();
});
function autoPause() {
  if (phase === "running") setPhase("paused");
}
window.addEventListener("blur", autoPause);
document.addEventListener("visibilitychange", () => {
  if (document.hidden) autoPause();
});
window.addEventListener("resize", resize);

soundIcon();
updateScene();
resize();
setPhase("ready");
requestAnimationFrame(frame);
