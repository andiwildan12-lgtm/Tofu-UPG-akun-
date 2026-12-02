import { C, locomotive, carriage, cloud, sun, hills, bird, flower } from '../art.js';

const S = `stroke="${C.ink}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"`;
const S3 = `stroke="${C.ink}" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round"`;

const TRACK = 'M -80 770 C 160 770 240 640 420 650 S 640 800 820 790 S 1000 650 1170 660 S 1400 790 1720 760';

// Lima tujuan. Bentuknya sengaja berbeda-beda (bangunan, halte, gunung, ember, kota) supaya mudah dibedakan anak.
const PLACES = [
  {
    id: 'kereta', x: 300, voice: 'st_kereta', label: 'Stasiun kereta',
    art: `
      <rect x="-118" y="-210" width="236" height="200" rx="10" fill="${C.paper}" ${S}/>
      <path d="M-140 -200 L0 -300 L140 -200 Z" fill="${C.red}" ${S}/>
      <circle cx="0" cy="-232" r="30" fill="${C.paper}" ${S}/>
      <path d="M0 -232 V-252 M0 -232 L14 -224" ${S3}/>
      <rect x="-30" y="-110" width="60" height="100" rx="30" fill="${C.skyD}" ${S}/>
      <rect x="-96" y="-168" width="50" height="50" rx="8" fill="${C.skyL}" ${S3}/>
      <rect x="46" y="-168" width="50" height="50" rx="8" fill="${C.skyL}" ${S3}/>`,
  },
  {
    id: 'bis', x: 560, voice: 'st_bis', label: 'Halte bis',
    art: `
      <rect x="-104" y="-200" width="14" height="190" fill="${C.ink}"/>
      <rect x="70" y="-200" width="14" height="190" fill="${C.ink}"/>
      <path d="M-130 -190 Q-10 -250 110 -190 V-170 H-130 Z" fill="${C.must}" ${S}/>
      <rect x="-90" y="-170" width="160" height="96" fill="${C.skyL}" opacity="0.7" ${S3}/>
      <rect x="-96" y="-66" width="172" height="20" rx="6" fill="${C.red}" ${S3}/>
      <rect x="108" y="-260" width="10" height="250" fill="${C.ink}"/>
      <circle cx="113" cy="-270" r="40" fill="${C.must}" ${S}/>
      <rect x="88" y="-284" width="50" height="30" rx="6" fill="${C.paper}" ${S3}/>
      <circle cx="100" cy="-262" r="5" fill="${C.ink}"/><circle cx="126" cy="-262" r="5" fill="${C.ink}"/>`,
  },
  {
    id: 'terowongan', x: 830, voice: 'st_terowongan', label: 'Terowongan cilukba',
    art: `
      <path d="M-160 0 Q-120 -150 -50 -250 Q0 -310 50 -250 Q120 -150 160 0 Z" fill="${C.skyD}" ${S}/>
      <path d="M-70 -200 Q-40 -240 -20 -232" fill="none" stroke="${C.paper}" stroke-width="10" stroke-linecap="round"/>
      <path d="M-70 0 V-70 Q-70 -120 0 -120 Q70 -120 70 -70 V0 Z" fill="${C.ink}"/>
      <path d="M-70 -70 Q-70 -120 0 -120 Q70 -120 70 -70" fill="none" stroke="${C.creamDD}" stroke-width="14"/>`,
  },
  {
    id: 'cuci', x: 1090, voice: 'st_cuci', label: 'Cuci bis',
    art: `
      <path d="M-90 -170 H90 L72 -6 H-72 Z" fill="${C.sky}" ${S}/>
      <path d="M-90 -170 Q0 -260 90 -170" fill="none" stroke="${C.ink}" stroke-width="8"/>
      <rect x="-96" y="-182" width="192" height="24" rx="10" fill="${C.skyD}" ${S}/>
      <circle cx="-50" cy="-200" r="34" fill="${C.paper}" ${S3}/>
      <circle cx="10" cy="-220" r="42" fill="${C.paper}" ${S3}/>
      <circle cx="62" cy="-196" r="28" fill="${C.paper}" ${S3}/>
      <circle cx="-14" cy="-290" r="20" fill="${C.paper}" ${S3}/>
      <circle cx="40" cy="-310" r="13" fill="${C.paper}" ${S3}/>
      <rect x="-60" y="-110" width="120" height="50" rx="14" fill="${C.must}" ${S}/>`,
  },
  {
    id: 'kota', x: 1340, voice: 'st_kota', label: 'Kota bunyi',
    art: `
      <rect x="-110" y="-180" width="80" height="170" fill="${C.creamDD}" ${S}/>
      <rect x="-40" y="-250" width="90" height="240" fill="${C.paper}" ${S}/>
      <rect x="40" y="-150" width="74" height="140" fill="${C.sky}" ${S}/>
      ${[-205, -160, -115, -70].map((y) => `<rect x="-22" y="${y}" width="20" height="22" fill="${C.skyL}" ${S3}/><rect x="14" y="${y}" width="20" height="22" fill="${C.skyL}" ${S3}/>`).join('')}
      <g transform="translate(0 -300)">
        <path d="M-30 -14 H-8 L18 -36 V36 L-8 14 H-30 Z" fill="${C.red}" ${S}/>
        <path d="M34 -24 Q52 0 34 24 M50 -40 Q78 0 50 40" fill="none" stroke="${C.ink}" stroke-width="7" stroke-linecap="round"/>
      </g>`,
  },
];

export default {
  title: 'Rel utama',
  mount(stage, api) {
    stage.innerHTML = api.svg(`
      <rect width="1600" height="1000" fill="${C.sky}"/>
      ${sun(1440, 150)}
      ${cloud(260, 170, 1.1)}${cloud(760, 120, 0.9)}${cloud(1130, 210, 0.8)}
      ${hills(560, [C.skyL, C.creamD])}
      <rect x="0" y="760" width="1600" height="300" fill="${C.creamD}"/>
      <path d="${TRACK}" fill="none" stroke="${C.mustD}" stroke-width="44" stroke-dasharray="16 22" opacity="0.85"/>
      <path d="${TRACK}" fill="none" stroke="${C.ink}" stroke-width="34"/>
      <path d="${TRACK}" fill="none" stroke="${C.creamD}" stroke-width="20"/>
      <path id="trackPath" d="${TRACK}" fill="none" stroke="none"/>
      <g id="places"></g>
      ${flower(120, 900, C.red)}${flower(470, 930, C.must)}${flower(980, 915, C.paper)}${flower(1480, 900, C.red)}
      ${bird(640, 300, 0.9)}${bird(1250, 330, 0.8)}
      <g id="homeTrain"><g id="homeTrainInner" data-act="jalan" aria-label="Jalan-jalan naik kereta" transform="scale(0.42)">
        <rect x="-320" y="-300" width="700" height="320" fill="transparent"/>
        <g transform="translate(-300 0)">${carriage(C.red, C.must)}</g>
        <g transform="translate(-14 0)">${locomotive()}</g>
      </g></g>
    `);
    const svg = stage.querySelector('svg');
    const path = svg.querySelector('#trackPath');
    const total = path.getTotalLength();

    // Cari panjang lintasan yang paling dekat dengan koordinat x tertentu.
    const lenAtX = (x) => {
      let best = 0; let bestD = Infinity;
      for (let l = 0; l <= total; l += 4) {
        const d = Math.abs(path.getPointAtLength(l).x - x);
        if (d < bestD) { bestD = d; best = l; }
      }
      return best;
    };

    const placesG = svg.querySelector('#places');
    PLACES.forEach((p) => {
      p.len = lenAtX(p.x);
      const pt = path.getPointAtLength(p.len);
      placesG.insertAdjacentHTML('beforeend', `
        <g transform="translate(${pt.x} ${pt.y - 18})">
          <g class="place" data-act="${p.id}" aria-label="${p.label}" filter="url(#lift)">
            <rect x="-150" y="-330" width="300" height="340" fill="transparent"/>
            ${p.art}
          </g>
        </g>`);
    });

    const train = svg.querySelector('#homeTrain');
    let trainLen = lenAtX(200);
    const placeTrain = (l) => {
      const a = path.getPointAtLength(Math.max(0, l - 2));
      const b = path.getPointAtLength(Math.min(total, l + 2));
      const ang = (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI;
      train.setAttribute('transform', `translate(${(a.x + b.x) / 2} ${(a.y + b.y) / 2 + 4}) rotate(${ang})`);
    };
    placeTrain(trainLen);

    let moving = false;
    let raf = 0;
    const driveTo = (target) => new Promise((resolve) => {
      const from = trainLen;
      const dist = Math.abs(target - from);
      const dur = api.reducedMotion ? 1 : Math.min(2200, Math.max(900, dist * 2.2));
      const t0 = performance.now();
      svg.querySelectorAll('#homeTrain .wheel').forEach((w) => w.animate([{ transform: 'rotate(0)' }, { transform: `rotate(${target > from ? 720 : -720}deg)` }], { duration: dur }));
      const step = (t) => {
        const k = Math.min(1, (t - t0) / dur);
        const e = k < 0.5 ? 2 * k * k : 1 - ((-2 * k + 2) ** 2) / 2;
        trainLen = from + (target - from) * e;
        placeTrain(trainLen);
        if (k < 1) raf = requestAnimationFrame(step); else resolve();
      };
      raf = requestAnimationFrame(step);
    });

    const unbind = api.bind(svg, async (act, el) => {
      if (moving) return;
      if (act === 'jalan') {
        moving = true;
        api.say('j_ayo');
        api.sfx('trainHorn');
        el.animate([{ transform: 'scale(0.42) translateY(0)' }, { transform: 'scale(0.42) translateY(-40px)' }, { transform: 'scale(0.42) translateY(0)' }], { duration: 500 });
        await api.wait(1400);
        const r = el.getBoundingClientRect();
        moving = false;
        api.go('jalan', { x: r.left + r.width / 2, y: r.top + r.height / 2 });
        return;
      }
      const p = PLACES.find((q) => q.id === act);
      if (!p) return;
      moving = true;
      api.anim(el, [{ transform: 'translateY(0)' }, { transform: 'translateY(-26px)' }, { transform: 'translateY(0)' }], { duration: 420, fill: 'none' });
      api.say(p.voice);
      api.sfx('chug', 6, 0.22);
      await driveTo(p.len);
      api.sfx('trainHorn');
      await api.wait(500);
      const r = el.getBoundingClientRect();
      moving = false;
      api.go(p.id, { x: r.left + r.width / 2, y: r.top + r.height / 2 });
    });

    api.hint(...svg.querySelectorAll('.place'), svg.querySelector('#homeTrainInner'));
    const greet = setTimeout(() => api.say('mau_kemana'), 6000);

    return () => {
      unbind();
      cancelAnimationFrame(raf);
      clearTimeout(greet);
    };
  },
};
