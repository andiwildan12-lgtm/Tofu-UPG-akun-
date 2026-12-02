import { initAudio, unlockAudio, loadVoices, say, sfx, sfxThenSay, stopVoice, setAudioSettings, wait } from './audio.js';
import { DEFS, locomotive } from './art.js';
import home from './scenes/home.js';
import kereta from './scenes/kereta.js';
import bis from './scenes/bis.js';
import cuci from './scenes/cuci.js';
import terowongan from './scenes/terowongan.js';
import kota from './scenes/kota.js';
import bobo from './scenes/bobo.js';

const SCENES = { home, kereta, bis, cuci, terowongan, kota, bobo };

const $ = (s) => document.querySelector(s);
const stage = $('#stage');
const iris = $('#iris');
const homeBtn = $('#homeBtn');
const lockBtn = $('#lockBtn');
const parentDlg = $('#parent');

export const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- Pengaturan orang tua (tersimpan di tablet) ---------- */

const KEY = 'tuttutbrum.settings';
const defaults = { timer: 15, sound: true, volume: 0.8 };
let settings = { ...defaults };
try { settings = { ...defaults, ...JSON.parse(localStorage.getItem(KEY) || '{}') }; } catch (e) { /* pakai bawaan */ }
const saveSettings = () => { try { localStorage.setItem(KEY, JSON.stringify(settings)); } catch (e) { /* abaikan */ } };
setAudioSettings(settings);

let sessionStart = 0;
let sleeping = false;

/* ---------- Pengelola adegan ---------- */

let current = null; // { id, cleanup }
let busy = false;
let idleTimer = null;
let hintTargets = [];

function makeSvg(inner) {
  return `<svg viewBox="0 0 1600 1000" preserveAspectRatio="xMidYMid slice" role="application" aria-roledescription="dunia permainan">${DEFS}${inner}</svg>`;
}

// Animasi dengan menghormati pengaturan "kurangi gerakan" (gerak dipersingkat, hasil akhirnya tetap sama).
function anim(el, keyframes, opts = {}) {
  if (!el) return Promise.resolve();
  const o = typeof opts === 'number' ? { duration: opts } : opts;
  const a = el.animate(keyframes, { fill: 'forwards', easing: 'ease-in-out', ...o, duration: reducedMotion ? 1 : o.duration });
  return a.finished.catch(() => {});
}

// Goyangan petunjuk: hanya muncul setelah anak diam 7 detik, satu kali, berhenti begitu ada sentuhan.
function armIdle() {
  clearTimeout(idleTimer);
  if (reducedMotion || sleeping) return;
  idleTimer = setTimeout(() => {
    const live = hintTargets.filter((el) => el.isConnected);
    if (live.length) {
      const el = live[Math.floor(Math.random() * live.length)];
      el.animate([
        { transform: 'translateY(0) rotate(0)' },
        { transform: 'translateY(-14px) rotate(-2deg)' },
        { transform: 'translateY(0) rotate(1.5deg)' },
        { transform: 'translateY(-6px) rotate(0)' },
        { transform: 'translateY(0) rotate(0)' },
      ], { duration: 900, easing: 'ease-out', composite: 'add' });
    }
    armIdle();
  }, 7000);
}

const api = {
  say, sfx, sfxThenSay, stopVoice, wait, anim, reducedMotion,
  svg: makeSvg,
  hint(...els) { hintTargets.push(...els.filter(Boolean)); },
  go: (id, from) => goTo(id, from),
  // Mengikat semua elemen [data-act] ke satu penangan: sentuh, klik, dan keyboard (Enter/Spasi).
  bind(root, handler) {
    root.querySelectorAll('[data-act]').forEach((el) => {
      if (!el.hasAttribute('tabindex')) el.setAttribute('tabindex', '0');
      el.setAttribute('role', 'button');
      el.classList.add('tap');
    });
    const fire = (el, ev) => {
      armIdle();
      handler(el.dataset.act, el, ev);
    };
    const onDown = (ev) => {
      const el = ev.target.closest('[data-act]');
      if (el && root.contains(el)) { ev.preventDefault(); fire(el, ev); }
    };
    const onKey = (ev) => {
      if (ev.key !== 'Enter' && ev.key !== ' ') return;
      const el = ev.target.closest?.('[data-act]');
      if (el && root.contains(el)) { ev.preventDefault(); fire(el, ev); }
    };
    root.addEventListener('pointerdown', onDown);
    root.addEventListener('keydown', onKey);
    return () => {
      root.removeEventListener('pointerdown', onDown);
      root.removeEventListener('keydown', onKey);
    };
  },
  // Mengubah koordinat layar menjadi koordinat gambar (viewBox 1600x1000).
  toSvg(svgEl, clientX, clientY) {
    const pt = svgEl.createSVGPoint();
    pt.x = clientX; pt.y = clientY;
    return pt.matrixTransform(svgEl.getScreenCTM().inverse());
  },
};

async function goTo(id, from) {
  if (busy || (current && current.id === id)) return;
  busy = true;
  const x = from ? `${from.x}px` : '50%';
  const y = from ? `${from.y}px` : '50%';
  iris.style.setProperty('--x', x);
  iris.style.setProperty('--y', y);
  if (current) {
    await anim(iris, [{ clipPath: `circle(0% at ${x} ${y})` }, { clipPath: `circle(150% at ${x} ${y})` }], { duration: 420, easing: 'ease-in' });
  }
  stopVoice();
  current?.cleanup?.();
  hintTargets = [];
  stage.innerHTML = '';
  const scene = SCENES[id];
  const cleanup = scene.mount(stage, api);
  current = { id, cleanup };
  homeBtn.hidden = id === 'home' || id === 'bobo';
  document.title = id === 'home' ? 'Tut Tut Brum' : `${scene.title} | Tut Tut Brum`;
  await anim(iris, [{ clipPath: 'circle(150% at 50% 50%)' }, { clipPath: 'circle(0% at 50% 50%)' }], { duration: 420, easing: 'ease-out' });
  busy = false;
  armIdle();
}

homeBtn.addEventListener('click', (e) => {
  goTo('home', { x: e.clientX || 60, y: e.clientY || 60 });
});

/* ---------- Layar mulai ---------- */

const startBtn = $('#startBtn');
const startLabel = startBtn.querySelector('.start-label');
$('#startLoco').innerHTML = DEFS + `<g transform="translate(0 0)">${locomotive()}</g>`;

async function prepare() {
  if (!initAudio()) {
    startLabel.textContent = 'Ayo main!';
    $('#startNote').textContent = 'Browser ini tidak mendukung suara. Game tetap bisa dimainkan tanpa suara.';
    startBtn.disabled = false;
    return;
  }
  const { failed } = await loadVoices((p) => { startLabel.textContent = `Menyiapkan suara ${Math.round(p * 100)}%`; });
  if (failed) {
    $('#startNote').textContent = `${failed} suara gagal dimuat. Coba muat ulang halaman saat ada internet. Game tetap bisa dimainkan.`;
  }
  startLabel.textContent = 'Ayo main!';
  startBtn.disabled = false;
  startBtn.focus();
}

startBtn.addEventListener('click', async () => {
  unlockAudio();
  // Layar penuh + kunci posisi mendatar (didukung di Android saat layar penuh).
  try { await document.documentElement.requestFullscreen?.({ navigationUI: 'hide' }); } catch (e) { /* tidak wajib */ }
  try { await screen.orientation?.lock?.('landscape'); } catch (e) { /* tidak wajib */ }
  $('#start').hidden = true;
  sessionStart = Date.now();
  await goTo('home');
  say('halo');
});

/* ---------- Waktu main habis: kereta bobo ---------- */

function checkTimer() {
  if (!sessionStart || sleeping || !settings.timer) return;
  if (Date.now() - sessionStart >= settings.timer * 60000) sleep();
}
setInterval(checkTimer, 5000);

async function sleep() {
  if (sleeping) return;
  sleeping = true;
  clearTimeout(idleTimer);
  // Tunggu transisi yang sedang berjalan selesai.
  while (busy) await wait(100);
  await goTo('bobo');
}

function wake() {
  sleeping = false;
  sessionStart = Date.now();
  goTo('home');
}

/* ---------- Pintu orang tua: tahan gembok 3 detik ---------- */

const HOLD_MS = 3000;
let holdStart = 0;
let holdRaf = 0;

function holdTick() {
  const p = Math.min(1, (performance.now() - holdStart) / HOLD_MS);
  lockBtn.style.setProperty('--p', p);
  if (p >= 1) { endHold(); openParent(); return; }
  holdRaf = requestAnimationFrame(holdTick);
}
function startHold(e) {
  e?.preventDefault?.();
  if (holdStart) return;
  holdStart = performance.now();
  lockBtn.classList.add('holding');
  holdRaf = requestAnimationFrame(holdTick);
}
function endHold() {
  cancelAnimationFrame(holdRaf);
  holdStart = 0;
  lockBtn.classList.remove('holding');
  lockBtn.style.setProperty('--p', 0);
}
lockBtn.addEventListener('pointerdown', startHold);
['pointerup', 'pointerleave', 'pointercancel'].forEach((ev) => lockBtn.addEventListener(ev, endHold));
lockBtn.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') startHold(e); });
lockBtn.addEventListener('keyup', endHold);
lockBtn.addEventListener('contextmenu', (e) => e.preventDefault());

const timeLeft = $('#timeLeft');
function renderTimeLeft() {
  if (!settings.timer) { timeLeft.textContent = 'Tanpa batas waktu. Disarankan tetap memakai batas.'; return; }
  if (!sessionStart) { timeLeft.textContent = `Batas ${settings.timer} menit mulai dihitung saat anak menekan "Ayo main".`; return; }
  const left = Math.max(0, settings.timer * 60000 - (Date.now() - sessionStart));
  const m = Math.floor(left / 60000);
  const s = Math.floor((left % 60000) / 1000);
  timeLeft.textContent = sleeping ? 'Kereta sedang bobo. Tekan "Kembali main" untuk mulai lagi.' : `Sisa waktu main: ${m} menit ${s} detik.`;
}

function openParent() {
  const form = parentDlg.querySelector('form');
  form.timer.value = String(settings.timer);
  $('#soundOn').checked = settings.sound;
  $('#volume').value = settings.volume;
  renderTimeLeft();
  parentDlg.showModal();
}

parentDlg.addEventListener('change', (e) => {
  if (e.target.name === 'timer') settings.timer = Number(e.target.value);
  if (e.target.id === 'soundOn') settings.sound = e.target.checked;
  if (e.target.id === 'volume') settings.volume = Number(e.target.value);
  setAudioSettings(settings);
  saveSettings();
  renderTimeLeft();
});
$('#volume').addEventListener('input', (e) => {
  settings.volume = Number(e.target.value);
  setAudioSettings(settings);
});
$('#resetTimer').addEventListener('click', () => {
  if (sessionStart) sessionStart = Date.now();
  renderTimeLeft();
});
$('#exitGame').addEventListener('click', () => {
  parentDlg.close();
  sleep();
});
parentDlg.addEventListener('close', () => {
  if (sleeping && parentDlg.returnValue === 'close') wake();
  parentDlg.returnValue = '';
});

/* ---------- Mode offline ---------- */

if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}

document.addEventListener('contextmenu', (e) => e.preventDefault());
prepare();
