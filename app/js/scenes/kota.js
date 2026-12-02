import { C, CITY, cloud } from '../art.js';

const S = `stroke="${C.ink}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"`;
const S3 = `stroke="${C.ink}" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round"`;

// Kendaraan, posisinya, nama untuk pembaca layar, dan gerak khasnya saat disentuh.
const VEHICLES = [
  { id: 'pesawat', x: 470, y: 330, s: 1.05, label: 'Pesawat', move: 'fly', hit: [-200, -180, 400, 210] },
  { id: 'kapal', x: 1180, y: 560, s: 0.95, label: 'Kapal laut', move: 'bob', hit: [-210, -220, 420, 230] },
  { id: 'motor', x: 560, y: 660, s: 1, label: 'Motor', move: 'drive', hit: [-110, -160, 220, 170] },
  { id: 'sepeda', x: 860, y: 660, s: 1, label: 'Sepeda', move: 'drive', hit: [-110, -170, 220, 180] },
  { id: 'ambulans', x: 320, y: 880, s: 1, label: 'Ambulans', move: 'drive', hit: [-165, -200, 330, 210] },
  { id: 'petepete', x: 770, y: 880, s: 1, label: 'Pete-pete', move: 'drive', hit: [-165, -190, 330, 200] },
  { id: 'pemadam', x: 1220, y: 880, s: 1, label: 'Mobil pemadam kebakaran', move: 'drive', hit: [-185, -200, 370, 210] },
];

export default {
  title: 'Kota bunyi',
  mount(stage, api) {
    stage.innerHTML = api.svg(`
      <rect width="1600" height="1000" fill="${C.sky}"/>
      ${cloud(900, 150, 0.9)}${cloud(200, 140, 0.7)}
      <!-- Daratan kota di kiri, laut di kanan -->
      <path d="M0 470 H140 V360 H230 V420 H300 V320 H400 V400 H470 V350 H560 V470 H920 V600 H0 Z" fill="${C.skyL}"/>
      <rect x="920" y="460" width="700" height="150" fill="${C.sea}"/>
      <path d="M920 470 Q960 450 1000 470 T1080 470 T1160 470 T1240 470 T1320 470 T1400 470 T1480 470 T1560 470 T1640 470" fill="none" stroke="${C.skyL}" stroke-width="8"/>
      <rect x="0" y="590" width="1600" height="120" fill="${C.creamD}"/>
      <path d="M0 590 H1600" stroke="${C.ink}" stroke-width="5"/>
      <rect x="0" y="700" width="1600" height="320" fill="${C.creamDD}"/>
      <path d="M0 700 H1600" stroke="${C.ink}" stroke-width="5"/>
      <path d="M0 960 H1600" stroke="${C.paper}" stroke-width="10" stroke-dasharray="70 50"/>

      ${VEHICLES.map((v) => `
        <g transform="translate(${v.x} ${v.y}) scale(${v.s})">
          <g class="veh" data-act="${v.id}" aria-label="${v.label}" filter="url(#liftSm)">
            <rect x="${v.hit[0]}" y="${v.hit[1]}" width="${v.hit[2]}" height="${v.hit[3]}" fill="transparent"/>
            ${CITY[v.id]()}
          </g>
        </g>`).join('')}

      <!-- Tombol tebak bunyi: gambar telinga -->
      <g class="ear" data-act="tebak" aria-label="Tebak bunyi" transform="translate(1340 230)" filter="url(#lift)">
        <circle r="104" fill="${C.must}" ${S}/>
        <path d="M-30 30 Q-52 -10 -36 -44 Q-14 -84 26 -70 Q62 -54 56 -14 Q52 14 26 30 Q8 44 10 64 Q8 86 -18 84" fill="${C.paper}" ${S}/>
        <path d="M-6 -30 Q18 -44 30 -20 Q36 0 16 12" fill="none" ${S3}/>
        <path d="M78 -40 Q96 0 78 40" fill="none" stroke="${C.ink}" stroke-width="7" stroke-linecap="round" class="wave"/>
      </g>
      <g class="sparkles" pointer-events="none"></g>
    `);

    const svg = stage.querySelector('svg');
    const sparkG = svg.querySelector('.sparkles');
    const ear = svg.querySelector('.ear');
    let target = null;
    let rounds = 0;
    let last = null;
    let alive = true;
    const timers = [];

    const moveVeh = (el, v) => {
      const lights = el.querySelectorAll('.siren-light');
      lights.forEach((l) => l.animate([{ fill: C.redD }, { fill: C.must }, { fill: C.redD }], { duration: 500, iterations: 4 }));
      if (v.move === 'drive') {
        api.anim(el, [
          { transform: 'translateX(0)' }, { transform: 'translateX(40px) translateY(-6px)' },
          { transform: 'translateX(-20px)' }, { transform: 'translateX(0)' },
        ], { duration: 1400, fill: 'none' });
        el.querySelectorAll('.wheel').forEach((w) => w.animate([{ transform: 'rotate(0)' }, { transform: 'rotate(540deg)' }], { duration: 1400 }));
      } else if (v.move === 'fly') {
        api.anim(el, [
          { transform: 'translate(0,0) rotate(0)' }, { transform: 'translate(120px,-50px) rotate(-6deg)' },
          { transform: 'translate(-60px,-20px) rotate(4deg)' }, { transform: 'translate(0,0) rotate(0)' },
        ], { duration: 2000, fill: 'none' });
      } else {
        api.anim(el, [
          { transform: 'translateY(0) rotate(0)' }, { transform: 'translateY(-12px) rotate(-3deg)' },
          { transform: 'translateY(4px) rotate(2deg)' }, { transform: 'translateY(0) rotate(0)' },
        ], { duration: 1600, fill: 'none' });
      }
    };

    const sparkleAt = (el) => {
      const r = el.getBBox();
      const m = el.getCTM();
      const cx = m.a * (r.x + r.width / 2) + m.e;
      const cy = m.d * (r.y + r.height / 2) + m.f;
      sparkG.innerHTML = '';
      [[-120, -90], [130, -70], [-90, 80], [110, 90]].forEach(([dx, dy], i) => {
        const x = cx + dx; const y = cy + dy;
        sparkG.insertAdjacentHTML('beforeend', `<path d="M${x} ${y - 32} L${x + 8} ${y - 8} L${x + 32} ${y} L${x + 8} ${y + 8} L${x} ${y + 32} L${x - 8} ${y + 8} L${x - 32} ${y} L${x - 8} ${y - 8} Z" fill="${C.green}" stroke="${C.ink}" stroke-width="3"/>`);
        api.anim(sparkG.lastElementChild, [
          { transform: 'scale(0)', transformOrigin: `${x}px ${y}px`, opacity: 1 },
          { transform: 'scale(1.2)', transformOrigin: `${x}px ${y}px`, opacity: 1, offset: 0.4 },
          { transform: 'scale(0.5)', transformOrigin: `${x}px ${y}px`, opacity: 0 },
        ], { duration: 1300, delay: i * 100 });
      });
    };

    const play = (v, el) => {
      moveVeh(el, v);
      return api.sfxThenSay(v.id, v.id);
    };

    const ask = async () => {
      const pool = VEHICLES.filter((v) => v.id !== last);
      target = pool[Math.floor(Math.random() * pool.length)];
      last = target.id;
      api.anim(ear, [{ transform: 'translate(1340px,230px) scale(1)' }, { transform: 'translate(1340px,230px) scale(1.1)' }, { transform: 'translate(1340px,230px) scale(1)' }], { duration: 500, fill: 'none' });
      await api.say('tebak');
      if (alive && target) api.sfx(target.id);
    };

    const unbind = api.bind(svg, async (act, el) => {
      if (act === 'tebak') {
        if (target) { api.sfx(target.id); return; } // ulangi bunyi yang sedang ditebak
        ask();
        return;
      }
      const v = VEHICLES.find((q) => q.id === act);
      if (!v) return;
      if (target && v.id === target.id) {
        target = null;
        sparkleAt(el);
        moveVeh(el, v);
        rounds += 1;
        await api.praise(el, rounds % 2 ? 'betul' : undefined);
        if (alive) api.say(v.id);
      } else if (target) {
        // Salah pilih tidak dihukum: anak tetap belajar nama kendaraan yang ia sentuh, lalu bunyi tebakan diulang.
        await play(v, el);
        timers.push(setTimeout(() => { if (alive && target) api.sfx(target.id); }, 700));
      } else {
        play(v, el);
      }
    });

    api.hint(ear, ...svg.querySelectorAll('.veh'));

    return () => { alive = false; unbind(); timers.forEach(clearTimeout); };
  },
};
