import { C, locomotive, carriage, cloud, sun, rails, bird, flower, ANIMALS, CITY } from '../art.js';

// Perjalanan Jauh: kereta jalan-jalan melewati 6 perhentian. Tiap perhentian butuh satu sentuhan dari anak,
// lalu dipuji. Di antara perhentian, burung, bunga, awan, dan kereta sendiri tetap bisa dipencet.

const S = `stroke="${C.ink}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"`;
const S3 = `stroke="${C.ink}" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round"`;
const RAIL_Y = 720;
const TRAIN_X = 150;
const TRAIN_S = 0.62;
const WORLD_END = 13700;

// Posisi kamera untuk tiap perhentian (benda pentingnya tampil sekitar x 1000 sampai 1300 di layar).
const STOP = { start: 0, signal: 1300, sapi: 3100, stasiun: 5100, kapal: 6900, gelap: 10050, pantai: 12000 };
const TUNNEL = { in0: 9300, in1: 9650, out0: 10550, out1: 10950 };
const RIVER = [7450, 8550];

function farHills() {
  let d = 'M-100 640';
  for (let x = -100; x <= 6200; x += 400) {
    const y = 470 + ((x / 400) % 3) * 40;
    d += ` Q${x + 200} ${y - 90} ${x + 400} ${560 + ((x / 400) % 2) * 30}`;
  }
  return `<path d="${d} V1000 H-100 Z" fill="${C.skyL}"/>`;
}

function tree(x, s = 1, c = C.green) {
  return `<g transform="translate(${x} ${RAIL_Y - 40}) scale(${s})">
    <rect x="-12" y="-120" width="24" height="120" fill="${C.mud}" ${S3}/>
    <circle cx="0" cy="-170" r="70" fill="${c}" ${S}/>
    <circle cx="-34" cy="-130" r="44" fill="${c}" ${S}/>
    <circle cx="38" cy="-136" r="46" fill="${c}" ${S}/>
  </g>`;
}

function house(x, roof = C.red) {
  return `<g transform="translate(${x} ${RAIL_Y - 40})">
    <rect x="-90" y="-150" width="180" height="150" fill="${C.paper}" ${S}/>
    <path d="M-115 -145 L0 -240 L115 -145 Z" fill="${roof}" ${S}/>
    <rect x="-24" y="-80" width="48" height="80" rx="6" fill="${C.skyD}" ${S3}/>
    <rect x="-74" y="-120" width="40" height="40" rx="6" fill="${C.skyL}" ${S3}/>
    <rect x="34" y="-120" width="40" height="40" rx="6" fill="${C.skyL}" ${S3}/>
  </g>`;
}

function signalArt(x) {
  return `<g class="j-signal" data-act="signal" aria-label="Lampu sinyal" transform="translate(${x} ${RAIL_Y - 30})" filter="url(#lift)">
    <rect x="-100" y="-470" width="200" height="470" fill="transparent"/>
    <rect x="-9" y="-260" width="18" height="260" fill="${C.ink}"/>
    <rect x="-70" y="-440" width="140" height="210" rx="40" fill="${C.ink}"/>
    <circle class="lamp-red" cx="0" cy="-385" r="42" fill="${C.red}" stroke="${C.paper}" stroke-width="5"/>
    <circle class="lamp-green" cx="0" cy="-285" r="42" fill="#2B3A55" stroke="${C.paper}" stroke-width="5"/>
  </g>`;
}

function cowArt(x) {
  return `<g transform="translate(${x} ${RAIL_Y})"><g class="j-cow">
    <rect x="-30" y="-70" width="20" height="70" rx="6" fill="${C.paper}" ${S3}/>
    <rect x="70" y="-70" width="20" height="70" rx="6" fill="${C.paper}" ${S3}/>
    <rect x="-60" y="-70" width="20" height="70" rx="6" fill="${C.paper}" ${S3}/>
    <rect x="100" y="-70" width="20" height="70" rx="6" fill="${C.paper}" ${S3}/>
    <rect x="-80" y="-200" width="220" height="140" rx="60" fill="${C.paper}" ${S}/>
    <path d="M-20 -200 Q10 -160 -30 -130 Q-60 -150 -50 -190 Z" fill="${C.ink}"/>
    <circle cx="70" cy="-120" r="22" fill="${C.ink}"/>
    <path d="M140 -170 Q170 -150 160 -110" fill="none" stroke="${C.ink}" stroke-width="6" stroke-linecap="round"/>
    <g transform="translate(-100 -190) scale(0.95)">${ANIMALS.sapi()}</g>
  </g></g>`;
}

function stationArt(x0, x1) {
  return `<g>
    <rect x="${x0}" y="${RAIL_Y - 100}" width="${x1 - x0}" height="70" fill="${C.creamDD}" ${S}/>
    <rect x="${x0 + 60}" y="${RAIL_Y - 400}" width="16" height="300" fill="${C.ink}"/>
    <rect x="${x1 - 76}" y="${RAIL_Y - 400}" width="16" height="300" fill="${C.ink}"/>
    <path d="M${x0 - 20} ${RAIL_Y - 390} H${x1 + 20} L${x1 - 20} ${RAIL_Y - 450} H${x0 + 20} Z" fill="${C.red}" ${S}/>
    <rect x="${(x0 + x1) / 2 - 110}" y="${RAIL_Y - 380}" width="220" height="60" rx="12" fill="${C.paper}" ${S}/>
    <path d="M${(x0 + x1) / 2 - 70} ${RAIL_Y - 340} h20 l10 -20 l10 20 h20" fill="none" stroke="${C.ink}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
    <circle cx="${(x0 + x1) / 2 + 40}" cy="${RAIL_Y - 350}" r="16" fill="${C.must}" ${S3}/>
  </g>`;
}

const PAX = ['kucing', 'ayam', 'kambing'];

function riverArt() {
  const [a, b] = RIVER;
  return `<g>
    <rect x="${a}" y="${RAIL_Y + 10}" width="${b - a}" height="400" fill="${C.sea}"/>
    <path d="M${a} ${RAIL_Y + 120} ${Array.from({ length: 12 }, (_, i) => `q 45 -18 90 0`).join(' ')}" fill="none" stroke="${C.skyL}" stroke-width="6" stroke-linecap="round"/>
    <rect x="${a - 50}" y="${RAIL_Y - 8}" width="${b - a + 100}" height="36" fill="${C.redD}" ${S}/>
    ${[a + 200, b - 200].map((px) => `<rect x="${px - 30}" y="${RAIL_Y + 28}" width="60" height="320" fill="${C.creamDD}" ${S}/>`).join('')}
    ${Array.from({ length: 11 }, (_, i) => `<path d="M${a - 50 + i * 109} ${RAIL_Y - 8} l54 -70 l55 70" fill="none" stroke="${C.redD}" stroke-width="12" stroke-linejoin="round"/>`).join('')}
    <path d="M${a - 50} ${RAIL_Y - 78} H${b + 50}" stroke="${C.redD}" stroke-width="12"/>
    <g transform="translate(${(a + b) / 2} ${RAIL_Y + 250}) scale(0.75)"><g class="j-ship" data-act="kapal" aria-label="Kapal" filter="url(#lift)">
      <rect x="-210" y="-210" width="420" height="220" fill="transparent"/>
      ${CITY.kapal()}
    </g></g>
  </g>`;
}

function mountainArt() {
  return `<g>
    <path d="M9500 ${RAIL_Y} Q9700 300 10050 180 Q10300 60 10550 200 Q10900 320 11150 ${RAIL_Y} Z" fill="${C.skyD}" ${S}/>
    <path d="M9950 260 Q10050 200 10120 210" fill="none" stroke="${C.paper}" stroke-width="12" stroke-linecap="round"/>
    <path d="M9640 ${RAIL_Y} V${RAIL_Y - 120} Q9640 ${RAIL_Y - 200} 9740 ${RAIL_Y - 200} Q9840 ${RAIL_Y - 200} 9840 ${RAIL_Y - 120} V${RAIL_Y} Z" fill="${C.ink}"/>
    <path d="M10810 ${RAIL_Y} V${RAIL_Y - 120} Q10810 ${RAIL_Y - 200} 10910 ${RAIL_Y - 200} Q11010 ${RAIL_Y - 200} 11010 ${RAIL_Y - 120} V${RAIL_Y} Z" fill="${C.ink}"/>
  </g>`;
}

function beachArt() {
  const x = 12150;
  const sand = 11850;
  return `<g>
    <rect x="${x}" y="440" width="${WORLD_END - x}" height="300" fill="${C.sea}"/>
    <path d="M${x} 470 ${Array.from({ length: 16 }, () => 'q 50 -16 100 0').join(' ')}" fill="none" stroke="${C.skyL}" stroke-width="6" stroke-linecap="round"/>
    <rect x="${sand}" y="${RAIL_Y - 30}" width="${WORLD_END - sand + 200}" height="400" fill="${C.must}" opacity="0.55"/>
    <g transform="translate(13300 ${RAIL_Y - 40})">
      <rect x="-8" y="-260" width="16" height="260" fill="${C.ink}"/>
      <path d="M-150 -240 Q0 -330 150 -240 Z" fill="${C.red}" ${S}/>
      <path d="M-50 -240 Q0 -320 50 -240" fill="${C.paper}" ${S3}/>
    </g>
    <g transform="translate(12980 ${RAIL_Y})">
      <rect x="-20" y="-110" width="40" height="110" fill="${C.red}" ${S}/>
      <rect x="-50" y="-110" width="100" height="30" rx="8" fill="${C.ink}"/>
    </g>
  </g>`;
}

function decor() {
  let s = '';
  const avoid = [[2200, 2600], [3900, 4500], [5400, 6800], [RIVER[0] - 100, RIVER[1] + 100], [9400, 11200], [12100, WORLD_END]];
  const free = (x) => !avoid.some(([a, b]) => x > a && x < b);
  const trees = [500, 900, 1650, 2900, 3400, 4800, 5100, 7000, 9000, 11500, 11900];
  trees.forEach((x, i) => { if (free(x)) s += tree(x, 0.8 + (i % 3) * 0.15, i % 2 ? C.green : '#3F8F5A'); });
  [1250, 4700, 8900, 11700].forEach((x, i) => { if (free(x)) s += house(x, i % 2 ? C.sky : C.red); });
  const fl = [300, 700, 1100, 1900, 2750, 3200, 3600, 5000, 6950, 7200, 8800, 9200, 11400, 11800];
  fl.forEach((x, i) => { s += flower(x, RAIL_Y + 150 + (i % 3) * 40, [C.red, C.must, C.paper][i % 3], 0.9); });
  [[650, 330], [1800, 260], [3300, 300], [4950, 280], [7250, 300], [9100, 260], [11600, 320]].forEach(([x, y]) => { s += bird(x, y, 1); });
  return s;
}

export default {
  title: 'Perjalanan jauh',
  mount(stage, api) {
    stage.innerHTML = api.svg(`
      <rect width="1600" height="1000" fill="${C.sky}"/>
      ${sun(1400, 140)}
      <g id="far">
        ${farHills()}
        ${cloud(300, 170, 1)}${cloud(1100, 120, 0.8)}${cloud(1900, 200, 1)}${cloud(2700, 140, 0.9)}${cloud(3600, 190, 1.1)}${cloud(4400, 130, 0.8)}${cloud(5300, 180, 1)}
      </g>
      <g id="world">
        <rect x="-200" y="${RAIL_Y + 10}" width="${RIVER[0] + 200}" height="400" fill="${C.creamD}"/>
        <rect x="${RIVER[1]}" y="${RAIL_Y + 10}" width="${WORLD_END - RIVER[1] + 400}" height="400" fill="${C.creamD}"/>
        ${mountainArt()}
        ${beachArt()}
        ${decor()}
        ${riverArt()}
        ${rails(RAIL_Y, -200, 13000)}
        ${signalArt(STOP.signal + 1100)}
        <g id="cowSpot">${cowArt(STOP.sapi + 1080)}</g>
        ${stationArt(STOP.stasiun + 820, STOP.stasiun + 1420)}
        <g id="paxWait">
          ${PAX.map((id, i) => `<g class="j-pax" data-act="pax" data-i="${i}" aria-label="Penumpang ${id}" transform="translate(${STOP.stasiun + 1000 + i * 150} ${RAIL_Y - 150})" filter="url(#lift)">
            <rect x="-65" y="-80" width="130" height="150" fill="transparent"/>
            <g class="pax-in">${ANIMALS[id]()}</g>
          </g>`).join('')}
        </g>
      </g>
      <rect id="dark" width="1600" height="1000" fill="${C.ink}" opacity="0" pointer-events="none"/>
      <polygon id="beam" points="${TRAIN_X + (864 + 330) * TRAIN_S},${RAIL_Y - 140 * TRAIN_S} 1650,${RAIL_Y - 260} 1650,${RAIL_Y + 60}" fill="${C.must}" opacity="0" pointer-events="none"/>
      <g id="jtrain" data-act="train" aria-label="Kereta" transform="translate(${TRAIN_X} ${RAIL_Y}) scale(${TRAIN_S})">
        <g transform="translate(0 0)">${carriage(C.sky, C.must, 0)}</g>
        <g transform="translate(288 0)">${carriage(C.must, C.red, 1)}</g>
        <g transform="translate(576 0)">${carriage(C.red, C.must, 2)}</g>
        <g class="loco" transform="translate(864 0)">${locomotive()}<g class="steam"></g></g>
      </g>
      <g id="fx"></g>
    `);

    const svg = stage.querySelector('svg');
    const far = svg.querySelector('#far');
    const world = svg.querySelector('#world');
    const dark = svg.querySelector('#dark');
    const beam = svg.querySelector('#beam');
    const train = svg.querySelector('#jtrain');
    const fx = svg.querySelector('#fx');
    const windows = [...train.querySelectorAll('.window')];
    const loco = train.querySelector('.loco');

    let alive = true;
    let cam = 0;
    let raf = 0;
    let driving = false;
    let waitFor = null; // apa yang sedang ditunggu: 'train' | 'signal' | 'sapi' | 'pax' | 'kapal' | 'lamp' | 'balloon'
    let prompt = null;
    let lastTap = performance.now();
    let lampOn = false;
    let boarded = 0;
    let wheelAnims = [];
    const timers = [];

    const darkness = (c) => {
      if (c <= TUNNEL.in0 || c >= TUNNEL.out1) return 0;
      if (c < TUNNEL.in1) return (c - TUNNEL.in0) / (TUNNEL.in1 - TUNNEL.in0);
      if (c > TUNNEL.out0) return 1 - (c - TUNNEL.out0) / (TUNNEL.out1 - TUNNEL.out0);
      return 1;
    };

    const setCam = (c) => {
      cam = c;
      world.setAttribute('transform', `translate(${-c} 0)`);
      far.setAttribute('transform', `translate(${-c * 0.3} 0)`);
      const k = darkness(c);
      dark.setAttribute('opacity', String(k * (lampOn ? 0.62 : 0.88)));
      beam.setAttribute('opacity', String(lampOn ? k * 0.5 : 0));
      if (!k && lampOn && c > TUNNEL.out1) lampOn = false;
    };
    setCam(0);

    const wheels = (on) => {
      wheelAnims.forEach((a) => a.cancel());
      wheelAnims = [];
      if (!on || api.reducedMotion) return;
      train.querySelectorAll('.wheel').forEach((w) => {
        wheelAnims.push(w.animate([{ transform: 'rotate(0)' }, { transform: 'rotate(360deg)' }], { duration: 600, iterations: Infinity }));
      });
    };

    const puff = () => {
      const steam = loco.querySelector('.steam');
      for (let i = 0; i < 3; i += 1) {
        steam.insertAdjacentHTML('beforeend', `<circle cx="245" cy="-262" r="26" fill="${C.paper}" stroke="${C.ink}" stroke-width="4"/>`);
        const c = steam.lastElementChild;
        api.anim(c, [
          { transform: 'translate(0,0) scale(0.4)', opacity: 1 },
          { transform: `translate(${-60 - i * 60}px, ${-120 - i * 40}px) scale(${1.4 + i * 0.3})`, opacity: 0 },
        ], { duration: 1300, delay: i * 220, easing: 'ease-out' }).then(() => c.remove());
      }
    };

    // Kereta jalan ke perhentian berikutnya (kamera bergeser, kereta tetap di kiri layar).
    const drive = (to) => new Promise((resolve) => {
      driving = true;
      const from = cam;
      const dur = api.reducedMotion ? 1 : Math.max(2500, (to - from) * 2.2);
      api.sfx('trainHorn');
      api.sfx('chug', Math.round(dur / 220), 0.22);
      puff();
      wheels(true);
      const t0 = performance.now();
      const step = (t) => {
        if (!alive) return;
        const k = Math.min(1, (t - t0) / dur);
        // Pelan di awal dan akhir, lancar di tengah.
        const e = k < 0.5 ? 2 * k * k : 1 - ((-2 * k + 2) ** 2) / 2;
        setCam(from + (to - from) * e);
        if (k < 1) raf = requestAnimationFrame(step);
        else { wheels(false); driving = false; resolve(); }
      };
      raf = requestAnimationFrame(step);
    });

    const ask = async (what, voice) => {
      waitFor = what;
      prompt = voice;
      lastTap = performance.now();
      if (voice) await api.say(voice);
    };

    // Kalau anak diam lama saat ditunggu, ajak lagi dengan kalimat yang sama.
    const nudge = setInterval(() => {
      if (!alive || !waitFor || !prompt || driving) return;
      if (performance.now() - lastTap > 10000) { lastTap = performance.now(); api.say(prompt); }
    }, 1000);

    const done = async (el) => {
      waitFor = null;
      await api.praise(el);
    };

    const setSignal = (green) => {
      const s = svg.querySelector('.j-signal');
      s.querySelector('.lamp-red').setAttribute('fill', green ? '#5A2A22' : C.red);
      s.querySelector('.lamp-green').setAttribute('fill', green ? C.green : '#2B3A55');
    };

    // Alur perjalanan.
    const journey = {
      async start() {
        await api.wait(300);
        await api.say('j_ayo');
        if (!alive) return;
        await ask('train', 'j_mulai');
      },
      async afterStart() {
        await drive(STOP.signal);
        if (!alive) return;
        api.sfx('signal');
        await ask('signal', 'j_merah');
      },
      async afterSignal() {
        await drive(STOP.sapi);
        if (!alive) return;
        api.sfx('moo');
        await api.wait(900);
        await ask('sapi', 'j_sapi');
      },
      async afterSapi() {
        await drive(STOP.stasiun);
        if (!alive) return;
        api.sfx('bell', 3);
        await ask('pax', 'j_stasiun');
      },
      async afterPax() {
        await drive(STOP.kapal);
        if (!alive) return;
        await ask('kapal', 'j_kapal');
      },
      async afterKapal() {
        await drive(STOP.gelap);
        if (!alive) return;
        await ask('lamp', 'j_gelap');
      },
      async afterLamp() {
        await drive(STOP.pantai);
        if (!alive) return;
        api.sfx('bell', 2);
        api.confetti();
        await api.say('j_sampai');
        if (!alive) return;
        await api.praise(train);
        if (!alive) return;
        releaseBalloons();
        await ask('balloon', 'j_balon');
      },
    };

    /* ---------- Balon di pantai ---------- */
    const BAL = [C.red, C.must, C.sky, C.green, C.paper];
    let balloonsLeft = 0;
    const releaseBalloons = () => {
      fx.innerHTML = '';
      balloonsLeft = BAL.length;
      BAL.forEach((c, i) => {
        const x = 820 + i * 150;
        const y = 300 + (i % 2) * 90;
        fx.insertAdjacentHTML('beforeend', `
          <g transform="translate(${x} ${y})"><g class="balloon" data-act="balloon" aria-label="Balon" filter="url(#liftSm)">
            <rect x="-70" y="-90" width="140" height="200" fill="transparent"/>
            <path d="M0 70 Q-14 110 6 150" fill="none" stroke="${C.ink}" stroke-width="3"/>
            <ellipse cx="0" cy="0" rx="58" ry="70" fill="${c}" ${S}/>
            <path d="M-8 68 L8 68 L0 80 Z" fill="${c}" ${S3}/>
            <path d="M-26 -34 Q-34 -10 -26 8" fill="none" stroke="${C.paper}" stroke-width="8" stroke-linecap="round" opacity="0.7"/>
          </g></g>`);
        const b = fx.lastElementChild.firstElementChild;
        b.style.transformBox = 'fill-box';
        b.style.transformOrigin = 'center';
        api.anim(b, [{ transform: 'translateY(700px)' }, { transform: 'translateY(0)' }], { duration: 1800 + i * 200, easing: 'ease-out' }).then(() => {
          if (!b.isConnected || api.reducedMotion) return;
          b.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(-16px)' }, { transform: 'translateY(0)' }], { duration: 2000 + i * 150, iterations: Infinity, composite: 'add' });
        });
      });
      fx.querySelectorAll('[data-act]').forEach((el) => {
        el.setAttribute('tabindex', '0');
        el.setAttribute('role', 'button');
        el.classList.add('tap');
      });
      api.hint(...fx.querySelectorAll('.balloon'));
    };

    const popBalloon = async (el) => {
      if (el.dataset.popped) return;
      el.dataset.popped = '1';
      api.sfx('dor');
      const r = el.getBoundingClientRect();
      api.confetti(r.left + r.width / 2, r.top + r.height / 2);
      el.getAnimations().forEach((a) => a.cancel());
      await api.anim(el, [{ transform: 'scale(1)', opacity: 1 }, { transform: 'scale(1.5)', opacity: 0 }], { duration: 180 });
      el.parentNode?.remove();
      balloonsLeft -= 1;
      if (balloonsLeft === 0) {
        waitFor = null;
        await api.wait(400);
        await api.praise();
        if (!alive) return;
        await api.wait(1200);
        if (alive) api.go('home', { x: window.innerWidth / 2, y: window.innerHeight / 2 });
      }
    };

    /* ---------- Penumpang naik ---------- */
    const COUNT = ['satu', 'dua', 'tiga'];
    const board = async (el) => {
      if (el.dataset.gone) return;
      el.dataset.gone = '1';
      const i = Number(el.dataset.i);
      const id = PAX[i];
      const seat = boarded;
      boarded += 1;
      const from = el.getBoundingClientRect();
      const win = windows[seat].getBoundingClientRect();
      const a = api.toSvg(svg, from.left + from.width / 2, from.top + from.height / 2);
      const b = api.toSvg(svg, win.left + win.width / 2, win.top + win.height / 2);
      el.style.display = 'none';
      fx.insertAdjacentHTML('beforeend', `<g transform="translate(${a.x} ${a.y})"><g class="flyer">${ANIMALS[id]()}</g></g>`);
      const flyer = fx.lastElementChild;
      api.sfx('hop');
      api.say(COUNT[seat]);
      await api.anim(flyer.firstElementChild, [
        { transform: 'translate(0,0) scale(1)' },
        { transform: `translate(${(b.x - a.x) * 0.5}px, ${b.y - a.y - 220}px) scale(0.9)` },
        { transform: `translate(${b.x - a.x}px, ${b.y - a.y}px) scale(0.6)` },
      ], { duration: 800 });
      flyer.remove();
      const w = windows[seat];
      w.querySelector('.pax').innerHTML = `<g transform="translate(135 -128) scale(0.78)">${ANIMALS[id]()}</g>`;
      api.anim(w.querySelector('.shutter'), [{ transform: 'translateY(0)' }, { transform: 'translateY(-90px)' }], { duration: 260 });
      api.sfx('pop');
      if (boarded === PAX.length) {
        await api.wait(700);
        await done(train);
        if (alive) journey.afterPax();
      }
    };

    const unbind = api.bind(svg, async (act, el) => {
      lastTap = performance.now();
      if (act === 'train') {
        if (waitFor === 'train') {
          waitFor = null;
          api.stopVoice();
          journey.afterStart();
        } else if (waitFor === 'sapi') {
          waitFor = null;
          api.stopVoice();
          api.sfx('trainHorn');
          puff();
          await api.wait(900);
          api.sfx('moo');
          const cow = svg.querySelector('.j-cow');
          await api.anim(cow, [{ transform: 'translate(0,0)' }, { transform: 'translate(120px,-30px)' }, { transform: 'translate(260px,140px)' }], { duration: 1600 });
          await api.say('j_sapi_pergi');
          await done(cow);
          if (alive) journey.afterSapi();
        } else if (waitFor === 'lamp') {
          waitFor = null;
          api.stopVoice();
          api.sfx('lampOn');
          lampOn = true;
          setCam(cam);
          await api.wait(500);
          await done(train);
          if (alive) journey.afterLamp();
        } else {
          // Di luar perhentian, kereta tetap bisa dipencet: klakson dan asap.
          api.sfx('trainHorn');
          puff();
        }
      } else if (act === 'signal' && waitFor === 'signal') {
        waitFor = null;
        api.stopVoice();
        api.sfx('signal');
        setSignal(true);
        await api.say('hijau');
        await done(el);
        if (alive) journey.afterSignal();
      } else if (act === 'pax' && waitFor === 'pax') {
        board(el);
      } else if (act === 'kapal' && waitFor === 'kapal') {
        waitFor = null;
        api.stopVoice();
        api.sfx('kapal');
        await api.anim(el, [{ transform: 'translateX(0)' }, { transform: 'translateX(-30px)' }, { transform: 'translateX(0)' }], { duration: 600, fill: 'none' });
        await api.say('kapal');
        await done(el);
        api.anim(el, [{ transform: 'translateX(0)' }, { transform: 'translateX(900px)' }], { duration: 3000, easing: 'ease-in' });
        if (alive) journey.afterKapal();
      } else if (act === 'kapal') {
        api.sfx('kapal');
      } else if (act === 'balloon') {
        popBalloon(el);
      }
    });

    api.hint(train, svg.querySelector('.j-signal'), ...svg.querySelectorAll('.j-pax'), svg.querySelector('.j-ship'));
    journey.start();

    return () => {
      alive = false;
      unbind();
      cancelAnimationFrame(raf);
      clearInterval(nudge);
      timers.forEach(clearTimeout);
      wheels(false);
    };
  },
};
