import { C, bus, cloud, sun } from '../art.js';

const S = `stroke="${C.ink}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"`;
const S3 = `stroke="${C.ink}" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round"`;
const BX = 340;
const BY = 790;
const SPOTS = [[110, -210], [250, -300], [400, -170], [540, -280], [700, -190], [820, -290], [600, -140], [180, -140]];

function blob(cx, cy, r, seed) {
  const pts = [];
  for (let i = 0; i < 9; i += 1) {
    const a = (i / 9) * Math.PI * 2;
    const rr = r * (0.72 + 0.4 * Math.abs(Math.sin(seed * 7.3 + i * 2.1)));
    pts.push([cx + Math.cos(a) * rr, cy + Math.sin(a) * rr]);
  }
  let d = `M${pts[0][0]} ${pts[0][1]}`;
  for (let i = 0; i < pts.length; i += 1) {
    const p = pts[i];
    const n = pts[(i + 1) % pts.length];
    d += ` Q${p[0]} ${p[1]} ${(p[0] + n[0]) / 2} ${(p[1] + n[1]) / 2}`;
  }
  return `${d} Z`;
}

export default {
  title: 'Cuci bis',
  mount(stage, api) {
    stage.innerHTML = api.svg(`
      <rect width="1600" height="1000" fill="${C.skyL}"/>
      ${sun(720, 110)}${cloud(1150, 130, 1)}
      <rect x="0" y="640" width="1600" height="400" fill="${C.creamD}"/>
      <rect x="0" y="${BY - 20}" width="1600" height="300" fill="${C.skyD}" opacity="0.35"/>
      <path d="M0 ${BY - 20} H1600" stroke="${C.ink}" stroke-width="5"/>
      <!-- Gerbang cuci -->
      <rect x="250" y="250" width="30" height="530" fill="${C.ink}"/>
      <rect x="1330" y="250" width="30" height="530" fill="${C.ink}"/>
      <rect x="230" y="220" width="1150" height="50" rx="16" fill="${C.sky}" ${S}/>
      ${[400, 560, 720, 880, 1040, 1200].map((x) => `<circle cx="${x}" cy="245" r="10" fill="${C.paper}"/>`).join('')}

      <g transform="translate(${BX} ${BY})">
        <g id="bus" class="scrub" data-act="scrub" aria-label="Bis kotor, gosok untuk membersihkan">${bus()}</g>
      </g>

      <!-- Spons -->
      <g class="sponge" data-act="sponge" aria-label="Spons" transform="translate(170 900)" filter="url(#lift)">
        <rect x="-90" y="-90" width="180" height="150" fill="transparent"/>
        <rect x="-70" y="-50" width="140" height="80" rx="18" fill="${C.must}" ${S}/>
        ${[[-40, -20], [0, 0], [36, -14], [-14, 12]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="7" fill="${C.mustD}"/>`).join('')}
      </g>

      <!-- Selang air -->
      <g class="hose" data-act="hose" aria-label="Selang air" transform="translate(1420 900)" filter="url(#lift)">
        <rect x="-120" y="-200" width="200" height="270" fill="transparent"/>
        <circle cx="0" cy="0" r="62" fill="${C.sky}" ${S}/>
        <circle cx="0" cy="0" r="40" fill="none" stroke="${C.ink}" stroke-width="10"/>
        <circle cx="0" cy="0" r="16" fill="${C.ink}"/>
        <path d="M-20 -58 Q-60 -110 -60 -150" fill="none" stroke="${C.ink}" stroke-width="20" stroke-linecap="round"/>
        <path d="M-20 -58 Q-60 -110 -60 -150" fill="none" stroke="${C.green}" stroke-width="10" stroke-linecap="round"/>
        <g class="nozzle" transform="translate(-60 -160) rotate(-30)">
          <rect x="-22" y="-40" width="44" height="60" rx="10" fill="${C.red}" ${S}/>
          <rect x="-12" y="-66" width="24" height="30" rx="6" fill="${C.ink}"/>
        </g>
      </g>
      <g class="water" pointer-events="none"></g>
      <g class="sparkles" pointer-events="none"></g>
    `);

    const svg = stage.querySelector('svg');
    const busEl = svg.querySelector('#bus');
    const mudG = busEl.querySelector('.mud');
    const foamG = busEl.querySelector('.foam');
    const waterG = svg.querySelector('.water');
    const sparkG = svg.querySelector('.sparkles');
    const hose = svg.querySelector('.hose');
    // Di sini seluruh bis adalah satu area gosok: bagian-bagian bis (pintu, klakson) tidak dipakai.
    busEl.querySelectorAll('[data-act]').forEach((el) => el.removeAttribute('data-act'));
    let spots = [];
    let bubbles = 0;
    let lastPt = null;
    let foamAnnounced = false;
    let washing = false;
    let alive = true;
    const pointers = new Set();
    const timers = [];

    const dirty = async (announce) => {
      mudG.innerHTML = '';
      foamG.innerHTML = '';
      bubbles = 0;
      foamAnnounced = false;
      spots = SPOTS.map(([x, y], i) => ({ x, y, scrub: 0 }));
      for (let i = 0; i < spots.length && alive; i += 1) {
        const s = spots[i];
        mudG.insertAdjacentHTML('beforeend', `<path class="m" d="${blob(s.x, s.y, 58, i + 1)}" fill="${C.mud}" opacity="0.92"/>`);
        s.el = mudG.lastElementChild;
        api.anim(s.el, [{ transform: 'scale(0.2)', transformOrigin: `${s.x}px ${s.y}px` }, { transform: 'scale(1)', transformOrigin: `${s.x}px ${s.y}px` }], { duration: 220, easing: 'ease-out' });
        if (announce) { api.sfx('splat'); await api.wait(120); }
      }
      if (announce && alive) api.say('kotor');
    };

    const addBubble = (x, y) => {
      if (bubbles > 160) return;
      bubbles += 1;
      const r = 16 + Math.random() * 22;
      foamG.insertAdjacentHTML('beforeend', `<circle cx="${x}" cy="${y}" r="${r}" fill="${C.paper}" stroke="${C.ink}" stroke-width="3"/>`);
      const c = foamG.lastElementChild;
      api.anim(c, [{ transform: 'scale(0)', transformOrigin: `${x}px ${y}px` }, { transform: 'scale(1)', transformOrigin: `${x}px ${y}px` }], { duration: 160, easing: 'ease-out' });
      if (Math.random() < 0.45) api.sfx('squish');
    };

    const scrubAt = (clientX, clientY) => {
      const p = api.toSvg(svg, clientX, clientY);
      scrubLocal(p.x - BX, p.y - BY);
    };

    const scrubLocal = (x, y) => {
      if (x < 0 || x > 920 || y < -370 || y > -60) return;
      if (lastPt && Math.hypot(x - lastPt.x, y - lastPt.y) < 26) return;
      lastPt = { x, y };
      addBubble(x, y);
      spots.forEach((s) => {
        if (Math.hypot(s.x - x, s.y - y) < 90) {
          s.scrub += 1;
          if (s.el) s.el.setAttribute('opacity', String(Math.max(0.25, 0.92 - s.scrub * 0.13)));
        }
      });
      if (!foamAnnounced && spots.length && spots.every((s) => s.scrub >= 3)) {
        foamAnnounced = true;
        api.say('busa');
        timers.push(setTimeout(() => { if (!washing) api.say('semprot'); }, 2600));
        api.anim(hose, [{ transform: 'translate(1420px,900px) scale(1)' }, { transform: 'translate(1420px,880px) scale(1.12)' }, { transform: 'translate(1420px,900px) scale(1)' }], { duration: 700, iterations: 2, fill: 'none' });
      }
    };

    const onMove = (e) => {
      if (!pointers.has(e.pointerId) || washing) return;
      scrubAt(e.clientX, e.clientY);
    };
    const onUp = (e) => { pointers.delete(e.pointerId); lastPt = null; };
    // Gosokan boleh dimulai di mana saja (jari balita sering mulai di luar bis), kecuali di spons/selang.
    const onDown = (e) => {
      if (e.target.closest('.hose, .sponge') || washing) return;
      pointers.add(e.pointerId);
      lastPt = null;
      scrubAt(e.clientX, e.clientY);
    };
    svg.addEventListener('pointerdown', onDown);
    svg.addEventListener('pointermove', onMove);
    svg.addEventListener('pointerup', onUp);
    svg.addEventListener('pointercancel', onUp);

    const sparkle = () => {
      sparkG.innerHTML = '';
      const pts = [[460, 380], [760, 300], [1080, 420], [620, 560], [960, 600], [1220, 330]];
      pts.forEach(([x, y], i) => {
        sparkG.insertAdjacentHTML('beforeend', `<path d="M${x} ${y - 40} L${x + 10} ${y - 10} L${x + 40} ${y} L${x + 10} ${y + 10} L${x} ${y + 40} L${x - 10} ${y + 10} L${x - 40} ${y} L${x - 10} ${y - 10} Z" fill="${C.green}" stroke="${C.ink}" stroke-width="3"/>`);
        const el = sparkG.lastElementChild;
        api.anim(el, [
          { transform: 'scale(0)', transformOrigin: `${x}px ${y}px`, opacity: 1 },
          { transform: 'scale(1.2)', transformOrigin: `${x}px ${y}px`, opacity: 1, offset: 0.4 },
          { transform: 'scale(0.6)', transformOrigin: `${x}px ${y}px`, opacity: 0 },
        ], { duration: 1400, delay: i * 120, easing: 'ease-out' });
      });
    };

    const wash = async () => {
      if (washing) return;
      washing = true;
      api.sfx('spray', 2.4);
      // Pancaran air menyapu dari kanan ke kiri, busa dan lumpur hilang mengikuti.
      waterG.innerHTML = `<g class="jet"><path d="M1360 740 Q1000 420 700 420" fill="none" stroke="${C.sky}" stroke-width="34" stroke-linecap="round" stroke-dasharray="40 26"/>
        <path d="M1360 740 Q1000 420 700 420" fill="none" stroke="${C.paper}" stroke-width="10" stroke-linecap="round" stroke-dasharray="20 46"/></g>`;
      const jet = waterG.firstElementChild;
      jet.querySelectorAll('path').forEach((p) => p.animate([{ strokeDashoffset: 0 }, { strokeDashoffset: -264 }], { duration: 400, iterations: 6 }));
      api.anim(jet, [
        { transform: 'translate(0,0)' }, { transform: 'translate(-420px,-40px)' }, { transform: 'translate(-60px,40px)' },
      ], { duration: 2400, easing: 'ease-in-out' });
      const all = [...foamG.children, ...mudG.children].sort((a, b) => (b.getBBox().x - a.getBBox().x));
      all.forEach((el, i) => {
        api.anim(el, [{ opacity: el.getAttribute('opacity') ?? 1 }, { opacity: 0 }], { duration: 300, delay: 300 + (i / all.length) * 1700 });
      });
      await api.wait(2400);
      if (!alive) return;
      waterG.innerHTML = '';
      foamG.innerHTML = '';
      mudG.innerHTML = '';
      spots = [];
      sparkle();
      api.sfx('sparkle');
      api.confetti();
      api.sfx('fanfare');
      await api.wait(500);
      await api.say('bersih');
      timers.push(setTimeout(async () => {
        if (!alive) return;
        await dirty(true);
        washing = false;
      }, 3500));
    };

    const unbind = api.bind(svg, (act, el, ev) => {
      if (act === 'scrub') {
        // Sentuhan sudah ditangani onDown. Keyboard: setiap Enter menggosok satu noda lumpur berikutnya.
        if (washing || ev.type !== 'keydown') return;
        const s = spots.find((q) => q.scrub < 3);
        if (s) { for (let i = 0; i < 3; i += 1) { lastPt = null; scrubLocal(s.x + (i - 1) * 30, s.y); } }
      } else if (act === 'hose') {
        wash();
      } else if (act === 'sponge') {
        api.anim(el, [{ transform: 'translate(170px,900px) rotate(0)' }, { transform: 'translate(170px,880px) rotate(-12deg)' }, { transform: 'translate(170px,900px) rotate(8deg)' }, { transform: 'translate(170px,900px) rotate(0)' }], { duration: 600, fill: 'none' });
        api.say('kotor');
      }
    });

    api.hint(svg.querySelector('.sponge'), hose);
    dirty(false).then(() => api.wait(400)).then(() => alive && api.say('kotor'));

    return () => {
      alive = false;
      unbind();
      timers.forEach(clearTimeout);
      svg.removeEventListener('pointerdown', onDown);
      svg.removeEventListener('pointermove', onMove);
      svg.removeEventListener('pointerup', onUp);
      svg.removeEventListener('pointercancel', onUp);
    };
  },
};
