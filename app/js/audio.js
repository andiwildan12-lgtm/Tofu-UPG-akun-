// Mesin suara: narasi (file mp3 ElevenLabs) + bunyi kendaraan yang disintesis langsung.
// Semua bunyi kendaraan dibuat oleh kode, jadi bebas hak cipta dan jalan tanpa internet.

export const VOICE_IDS = [
  'halo', 'mau_kemana', 'kereta', 'merah', 'hijau', 'kucing', 'ayam', 'sapi', 'kambing', 'bebek',
  'palang', 'bis_datang', 'pintu', 'satu', 'dua', 'tiga', 'berangkat', 'klakson', 'sein', 'hujan',
  'kotor', 'busa', 'semprot', 'bersih', 'kemana', 'cilukba', 'ambulans', 'pemadam', 'motor',
  'pesawat', 'kapal', 'sepeda', 'petepete', 'tebak', 'betul', 'bobo', 'st_kereta', 'st_bis',
  'st_cuci', 'st_terowongan', 'st_kota',
  'puji1', 'puji2', 'puji3', 'puji4', 'puji5', 'puji6', 'puji7', 'puji8', 'puji9', 'puji10',
  'j_ayo', 'j_mulai', 'j_merah', 'j_sapi', 'j_sapi_pergi', 'j_stasiun', 'j_kapal', 'j_gelap', 'j_sampai', 'j_balon',
];

let ctx = null;
let master = null;
let sfxBus = null;
let voiceBus = null;
const buffers = new Map();
let currentVoice = null;
let settings = { sound: true, volume: 0.8 };

export function setAudioSettings(s) {
  settings = { ...settings, ...s };
  if (master) master.gain.value = settings.sound ? settings.volume * 0.9 : 0;
}

// Membuat mesin suara (boleh sebelum sentuhan; suara baru keluar setelah unlockAudio).
export function initAudio() {
  if (!ctx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return false;
    ctx = new AC();
    master = ctx.createGain();
    // Pembatas supaya bunyi tidak pernah terlalu keras untuk telinga balita.
    const limiter = ctx.createDynamicsCompressor();
    limiter.threshold.value = -14;
    limiter.ratio.value = 12;
    master.connect(limiter).connect(ctx.destination);
    sfxBus = ctx.createGain();
    sfxBus.gain.value = 0.55;
    sfxBus.connect(master);
    voiceBus = ctx.createGain();
    voiceBus.gain.value = 1;
    voiceBus.connect(master);
    setAudioSettings({});
  }
  return !!ctx;
}

// Harus dipanggil dari sentuhan (aturan browser).
export function unlockAudio() {
  if (!initAudio()) return false;
  if (ctx.state !== 'running') ctx.resume().catch(() => {});
  return true;
}

export async function loadVoices(onProgress) {
  let done = 0;
  let failed = 0;
  await Promise.all(VOICE_IDS.map(async (id) => {
    try {
      const res = await fetch(`audio/${id}.mp3`);
      if (!res.ok) throw new Error(res.status);
      const data = await res.arrayBuffer();
      buffers.set(id, await ctx.decodeAudioData(data));
    } catch (e) {
      failed += 1;
    }
    done += 1;
    onProgress?.(done / VOICE_IDS.length);
  }));
  return { failed };
}

// Satu narasi pada satu waktu: kalimat baru menghentikan kalimat lama,
// supaya suara tidak menumpuk saat anak memencet cepat.
export function say(id) {
  if (!ctx || !buffers.has(id)) return Promise.resolve();
  stopVoice();
  const src = ctx.createBufferSource();
  src.buffer = buffers.get(id);
  src.connect(voiceBus);
  src.start();
  currentVoice = src;
  return new Promise((resolve) => {
    src.onended = () => {
      if (currentVoice === src) currentVoice = null;
      resolve();
    };
  });
}

export function stopVoice() {
  if (currentVoice) {
    try { currentVoice.onended?.(); currentVoice.stop(); } catch (e) { /* sudah berhenti */ }
    currentVoice = null;
  }
}

export function voiceDuration(id) {
  return buffers.get(id)?.duration ?? 0;
}

/* ---------- Bunyi sintesis ---------- */

const now = () => ctx.currentTime;

function env(gainNode, t0, attack, hold, release, peak = 1) {
  const g = gainNode.gain;
  g.setValueAtTime(0.0001, t0);
  g.exponentialRampToValueAtTime(peak, t0 + attack);
  g.setValueAtTime(peak, t0 + attack + hold);
  g.exponentialRampToValueAtTime(0.0001, t0 + attack + hold + release);
}

function osc(type, freq, t0, dur, out, peak = 0.4, attack = 0.02, release = 0.15) {
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, t0);
  env(g, t0, attack, Math.max(0, dur - attack - release), release, peak);
  o.connect(g).connect(out);
  o.start(t0);
  o.stop(t0 + dur + 0.05);
  return o;
}

let noiseBuf = null;
function noise(t0, dur, out, { type = 'bandpass', freq = 1000, q = 1, peak = 0.5, attack = 0.01, release = 0.2, sweepTo = null } = {}) {
  if (!noiseBuf) {
    noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
    const d = noiseBuf.getChannelData(0);
    for (let i = 0; i < d.length; i += 1) d[i] = Math.random() * 2 - 1;
  }
  const src = ctx.createBufferSource();
  src.buffer = noiseBuf;
  src.loop = true;
  const f = ctx.createBiquadFilter();
  f.type = type;
  f.frequency.setValueAtTime(freq, t0);
  if (sweepTo) f.frequency.exponentialRampToValueAtTime(sweepTo, t0 + dur);
  f.Q.value = q;
  const g = ctx.createGain();
  env(g, t0, attack, Math.max(0, dur - attack - release), release, peak);
  src.connect(f).connect(g).connect(out);
  src.start(t0);
  src.stop(t0 + dur + 0.05);
}

function lowpass(freq, out) {
  const f = ctx.createBiquadFilter();
  f.type = 'lowpass';
  f.frequency.value = freq;
  f.connect(out);
  return f;
}

const SFX = {
  // Klakson kereta: akor dua nada, dua kali.
  trainHorn(t) {
    const lp = lowpass(1800, sfxBus);
    [0, 0.75].forEach((d) => {
      osc('sawtooth', 311, t + d, 0.6, lp, 0.18, 0.05, 0.2);
      osc('sawtooth', 392, t + d, 0.6, lp, 0.16, 0.05, 0.2);
      osc('square', 466, t + d, 0.6, lp, 0.06, 0.05, 0.2);
    });
    return 1.5;
  },
  chug(t, count = 8, gap = 0.22) {
    for (let i = 0; i < count; i += 1) {
      noise(t + i * gap, 0.14, sfxBus, { type: 'lowpass', freq: 700, peak: i % 2 ? 0.25 : 0.4, release: 0.1 });
    }
    return count * gap;
  },
  steam(t) {
    noise(t, 0.9, sfxBus, { type: 'highpass', freq: 3000, peak: 0.18, attack: 0.05, release: 0.6 });
    return 0.9;
  },
  bell(t, times = 3) {
    for (let i = 0; i < times; i += 1) {
      const t0 = t + i * 0.45;
      osc('sine', 1318, t0, 0.5, sfxBus, 0.25, 0.005, 0.45);
      osc('sine', 3290, t0, 0.3, sfxBus, 0.08, 0.005, 0.28);
    }
    return times * 0.45;
  },
  click(t, high = true) {
    osc('square', high ? 1900 : 1400, t, 0.03, sfxBus, 0.12, 0.002, 0.02);
    return 0.05;
  },
  signal(t) {
    osc('triangle', 660, t, 0.12, sfxBus, 0.2, 0.005, 0.1);
    osc('triangle', 990, t + 0.12, 0.18, sfxBus, 0.2, 0.005, 0.15);
    return 0.3;
  },
  busHorn(t) {
    const lp = lowpass(2500, sfxBus);
    [0, 0.3].forEach((d) => {
      osc('square', 440, t + d, 0.2, lp, 0.14, 0.01, 0.05);
      osc('square', 554, t + d, 0.2, lp, 0.12, 0.01, 0.05);
    });
    return 0.55;
  },
  doorPsh(t) {
    noise(t, 0.7, sfxBus, { type: 'bandpass', freq: 2500, q: 0.6, peak: 0.45, attack: 0.01, release: 0.5, sweepTo: 900 });
    return 0.7;
  },
  pop(t) {
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(320, t);
    o.frequency.exponentialRampToValueAtTime(900, t + 0.12);
    env(g, t, 0.005, 0.05, 0.1, 0.3);
    o.connect(g).connect(sfxBus);
    o.start(t);
    o.stop(t + 0.2);
    return 0.2;
  },
  hop(t) {
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = 'triangle';
    o.frequency.setValueAtTime(300, t);
    o.frequency.exponentialRampToValueAtTime(700, t + 0.25);
    env(g, t, 0.01, 0.15, 0.1, 0.22);
    o.connect(g).connect(sfxBus);
    o.start(t);
    o.stop(t + 0.3);
    return 0.3;
  },
  tickTock(t, n = 6) {
    for (let i = 0; i < n; i += 1) SFX.click(t + i * 0.4, i % 2 === 0);
    return n * 0.4;
  },
  rain(t, dur = 4) {
    noise(t, dur, sfxBus, { type: 'highpass', freq: 1800, peak: 0.16, attack: 0.6, release: 1 });
    return dur;
  },
  wiper(t, n = 4) {
    for (let i = 0; i < n; i += 1) {
      noise(t + i * 0.7, 0.45, sfxBus, { type: 'bandpass', freq: 600, q: 2, peak: 0.25, attack: 0.1, release: 0.2, sweepTo: 1400 });
    }
    return n * 0.7;
  },
  squish(t) {
    const f = 500 + Math.random() * 600;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(f, t);
    o.frequency.exponentialRampToValueAtTime(f * 1.8, t + 0.08);
    env(g, t, 0.003, 0.02, 0.06, 0.14);
    o.connect(g).connect(sfxBus);
    o.start(t);
    o.stop(t + 0.12);
    return 0.12;
  },
  splat(t) {
    noise(t, 0.25, sfxBus, { type: 'lowpass', freq: 500, peak: 0.5, release: 0.2 });
    return 0.25;
  },
  spray(t, dur = 2.2) {
    noise(t, dur, sfxBus, { type: 'highpass', freq: 2200, peak: 0.3, attack: 0.05, release: 0.4 });
    return dur;
  },
  // Aksen "berhasil": arpeggio naik. Dipakai hanya di momen hijau/berhasil.
  sparkle(t) {
    [1047, 1319, 1568, 2093].forEach((f, i) => osc('sine', f, t + i * 0.08, 0.3, sfxBus, 0.16, 0.005, 0.25));
    return 0.6;
  },
  whoosh(t) {
    noise(t, 0.8, sfxBus, { type: 'bandpass', freq: 300, q: 1.2, peak: 0.4, attack: 0.3, release: 0.4, sweepTo: 1600 });
    return 0.8;
  },
  ambulans(t) {
    for (let i = 0; i < 4; i += 1) {
      osc('triangle', i % 2 ? 770 : 960, t + i * 0.42, 0.42, sfxBus, 0.22, 0.01, 0.02);
    }
    return 1.7;
  },
  pemadam(t) {
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = 'sawtooth';
    o.frequency.setValueAtTime(500, t);
    o.frequency.linearRampToValueAtTime(1150, t + 0.9);
    o.frequency.linearRampToValueAtTime(500, t + 1.8);
    env(g, t, 0.1, 1.5, 0.2, 0.12);
    o.connect(g).connect(lowpass(2200, sfxBus));
    o.start(t);
    o.stop(t + 1.9);
    return 1.9;
  },
  motor(t) {
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    const lfo = ctx.createOscillator();
    const lfoGain = ctx.createGain();
    o.type = 'sawtooth';
    o.frequency.setValueAtTime(70, t);
    o.frequency.linearRampToValueAtTime(140, t + 0.5);
    o.frequency.linearRampToValueAtTime(90, t + 0.8);
    o.frequency.linearRampToValueAtTime(170, t + 1.4);
    lfo.frequency.value = 22;
    lfoGain.gain.value = 0.12;
    lfo.connect(lfoGain).connect(g.gain);
    env(g, t, 0.05, 1.2, 0.3, 0.22);
    o.connect(g).connect(lowpass(900, sfxBus));
    o.start(t); lfo.start(t);
    o.stop(t + 1.6); lfo.stop(t + 1.6);
    return 1.6;
  },
  pesawat(t) {
    noise(t, 2, sfxBus, { type: 'bandpass', freq: 400, q: 0.8, peak: 0.35, attack: 0.6, release: 0.8, sweepTo: 1400 });
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = 'sine';
    o.frequency.setValueAtTime(900, t);
    o.frequency.linearRampToValueAtTime(1400, t + 2);
    env(g, t, 0.6, 0.6, 0.8, 0.05);
    o.connect(g).connect(sfxBus);
    o.start(t);
    o.stop(t + 2.1);
    return 2;
  },
  kapal(t) {
    const lp = lowpass(600, sfxBus);
    osc('sawtooth', 110, t, 1.6, lp, 0.3, 0.15, 0.4);
    osc('sawtooth', 138, t, 1.6, lp, 0.2, 0.15, 0.4);
    return 1.6;
  },
  sepeda(t) {
    [0, 0.28].forEach((d) => {
      osc('sine', 2600, t + d, 0.35, sfxBus, 0.18, 0.002, 0.33);
      osc('sine', 3900, t + d, 0.25, sfxBus, 0.07, 0.002, 0.23);
    });
    return 0.7;
  },
  petepete(t) {
    const lp = lowpass(2200, sfxBus);
    [0, 0.25].forEach((d) => {
      osc('square', 523, t + d, 0.18, lp, 0.13, 0.01, 0.05);
      osc('square', 659, t + d, 0.18, lp, 0.1, 0.01, 0.05);
    });
    SFX.motor(t + 0.5);
    return 1.8;
  },
  // Jingle pendek saat berhasil: tiga nada naik.
  fanfare(t) {
    [523, 659, 784, 1047].forEach((f, i) => {
      osc('triangle', f, t + i * 0.11, i === 3 ? 0.5 : 0.14, sfxBus, 0.22, 0.01, i === 3 ? 0.4 : 0.08);
    });
    return 0.9;
  },
  tweet(t) {
    [0, 0.16, 0.32].forEach((d) => {
      const o = osc('sine', 2400, t + d, 0.12, sfxBus, 0.16, 0.005, 0.08);
      o.frequency.exponentialRampToValueAtTime(3600, t + d + 0.1);
    });
    return 0.5;
  },
  moo(t) {
    const lp = lowpass(700, sfxBus);
    const o = osc('sawtooth', 150, t, 1.3, lp, 0.3, 0.15, 0.4);
    o.frequency.linearRampToValueAtTime(175, t + 0.4);
    o.frequency.linearRampToValueAtTime(120, t + 1.3);
    return 1.4;
  },
  dor(t) {
    noise(t, 0.12, sfxBus, { type: 'lowpass', freq: 2500, peak: 0.7, attack: 0.002, release: 0.1 });
    osc('sine', 180, t, 0.12, sfxBus, 0.4, 0.002, 0.1);
    return 0.2;
  },
  lampOn(t) {
    osc('sine', 880, t, 0.08, sfxBus, 0.2, 0.003, 0.05);
    osc('sine', 1320, t + 0.08, 0.25, sfxBus, 0.18, 0.003, 0.2);
    return 0.35;
  },
  lullaby(t) {
    [784, 659, 523, 587, 523].forEach((f, i) => osc('sine', f, t + i * 0.5, 0.48, sfxBus, 0.12, 0.05, 0.3));
    return 2.5;
  },
};

// Memainkan bunyi sintesis; mengembalikan durasinya dalam detik.
export function sfx(name, ...args) {
  if (!ctx || !SFX[name]) return 0;
  return SFX[name](now() + 0.01, ...args);
}

// Bunyi kendaraan dulu, lalu nama + tiruan bunyinya oleh narator.
export function sfxThenSay(name, voiceId, gap = 0.1) {
  const d = sfx(name);
  return wait((d + gap) * 1000).then(() => say(voiceId));
}

export const wait = (ms) => new Promise((r) => setTimeout(r, ms));
