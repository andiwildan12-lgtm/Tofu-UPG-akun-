import { C, bus, cloud, sun, hills, ANIMALS, bird } from '../art.js';

const S = `stroke="${C.ink}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"`;
const S3 = `stroke="${C.ink}" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round"`;
const BUS_X = 470;
const ROAD_Y = 830;
const RIDERS = ['kucing', 'ayam', 'bebek'];
const WAIT_X = [190, 290, 390];
const WAIT_Y = 640;
const SEAT_X = [40, 185, 330];

function rider(id) {
  return `<ellipse cx="0" cy="78" rx="38" ry="44" fill="${id === 'kucing' ? C.grey : id === 'ayam' ? C.paper : C.must}" ${S}/>
    <g transform="scale(0.8)">${ANIMALS[id]()}</g>`;
}

export default {
  title: 'Halte bis',
  mount(stage, api) {
    stage.innerHTML = api.svg(`
      <rect width="1600" height="1000" fill="${C.sky}"/>
      <g class="sky-sun">${sun(1300, 170)}</g>
      ${cloud(560, 170, 1)}${cloud(980, 230, 0.8)}
      <g class="rain-cloud" opacity="0" pointer-events="none">${cloud(800, 160, 1.6)}${cloud(1180, 200, 1.3)}${cloud(420, 210, 1.2)}</g>
      ${hills(560, [C.skyL, C.creamD])}
      ${bird(240, 360, 0.9)}${bird(1480, 420, 0.8)}
      <rect x="0" y="720" width="1600" height="110" fill="${C.creamD}"/>
      <rect x="0" y="${ROAD_Y - 30}" width="1600" height="300" fill="${C.creamDD}"/>
      <path d="M0 ${ROAD_Y - 30} H1600" stroke="${C.ink}" stroke-width="5"/>
      <path d="M0 ${ROAD_Y + 90} H1600" stroke="${C.paper}" stroke-width="10" stroke-dasharray="70 50"/>

      <!-- Halte -->
      <g transform="translate(150 ${ROAD_Y - 30})">
        <rect x="0" y="-300" width="16" height="300" fill="${C.ink}"/>
        <rect x="280" y="-300" width="16" height="300" fill="${C.ink}"/>
        <path d="M-30 -290 Q148 -370 326 -290 V-262 H-30 Z" fill="${C.must}" ${S}/>
        <rect x="16" y="-262" width="264" height="150" fill="${C.skyL}" opacity="0.6"/>
        <rect x="20" y="-70" width="256" height="20" rx="6" fill="${C.red}" ${S3}/>
      </g>
      <g id="waiting">
        ${RIDERS.map((id, i) => `<g class="rider" data-i="${i}" transform="translate(${WAIT_X[i]} ${WAIT_Y})"><g class="rider-in">${rider(id)}</g></g>`).join('')}
      </g>

      <g transform="translate(${BUS_X} ${ROAD_Y})">
        <g id="bus" aria-label="Bis">${bus()}</g>
      </g>
      <g class="rain" pointer-events="none"></g>
    `);

    const svg = stage.querySelector('svg');
    const busEl = svg.querySelector('#bus');
    const doorL = busEl.querySelector('.door-l');
    const doorR = busEl.querySelector('.door-r');
    const wiper = busEl.querySelector('.wiper');
    const rainG = svg.querySelector('.rain');
    const lamps = [...busEl.querySelectorAll('.sein .lamp')];
    const riders = [...svg.querySelectorAll('.rider')];
    let boarding = false;
    let raining = false;
    let arriving = true;
    let alive = true;

    // Pintu bis yang terbuka memperlihatkan bagian dalam yang gelap.
    busEl.querySelector('.door').insertAdjacentHTML('afterbegin', `<rect x="630" y="-332" width="102" height="222" fill="${C.ink}"/>`);

    const spinWheels = (dur) => busEl.parentElement.querySelectorAll('.wheel').forEach((w) => w.animate(
      [{ transform: 'rotate(0)' }, { transform: 'rotate(900deg)' }], { duration: dur, easing: 'ease-in-out' },
    ));

    const arrive = async () => {
      arriving = true;
      busEl.querySelectorAll('.seat .pax').forEach((p) => { p.innerHTML = ''; });
      riders.forEach((r) => { r.style.display = ''; r.querySelector('.rider-in').style.transform = ''; });
      riders.forEach((r, i) => api.anim(r.querySelector('.rider-in'), [{ transform: 'scale(0)' }, { transform: 'scale(1)' }], { duration: 300, delay: 200 + i * 120, fill: 'none' }));
      spinWheels(2000);
      api.sfx('motor');
      await api.anim(busEl, [{ transform: 'translateX(-1500px)' }, { transform: 'translateX(0)' }], { duration: 2000, easing: 'ease-out' });
      if (!alive) return;
      api.sfx('busHorn');
      await api.say('bis_datang');
      arriving = false;
    };

    const openDoor = (open) => Promise.all([
      api.anim(doorL, [{ transform: `translateX(${open ? 0 : -44}px)` }, { transform: `translateX(${open ? -44 : 0}px)` }], 350),
      api.anim(doorR, [{ transform: `translateX(${open ? 0 : 44}px)` }, { transform: `translateX(${open ? 44 : 0}px)` }], 350),
    ]);

    const board = async () => {
      boarding = true;
      api.sfx('doorPsh');
      await openDoor(true);
      await api.say('pintu');
      const counts = ['satu', 'dua', 'tiga'];
      for (let i = 0; i < riders.length && alive; i += 1) {
        const r = riders[i];
        const inner = r.querySelector('.rider-in');
        // Lompat melengkung dari halte ke jendela kursinya.
        const tx = BUS_X + SEAT_X[i] + 61 - WAIT_X[i];
        const ty = ROAD_Y - 283 - WAIT_Y;
        api.sfx('hop');
        api.say(counts[i]);
        await api.anim(inner, [
          { transform: 'translate(0,0) scale(1)' },
          { transform: `translate(${tx * 0.5}px, ${ty - 220}px) scale(0.95)` },
          { transform: `translate(${tx}px, ${ty}px) scale(0.7)` },
        ], { duration: 800, easing: 'ease-in-out' });
        r.style.display = 'none';
        const pax = busEl.querySelectorAll('.seat .pax')[i];
        pax.innerHTML = `<g transform="translate(${SEAT_X[i] + 61} -270) scale(0.72)"><g class="pop">${ANIMALS[RIDERS[i]]()}</g></g>`;
        api.anim(pax.querySelector('.pop'), [{ transform: 'translateY(90px)' }, { transform: 'translateY(0)' }], { duration: 260, easing: 'ease-out' });
        api.sfx('pop');
        await api.wait(650);
      }
      if (!alive) return;
      await api.praise(busEl);
      if (!alive) return;
      api.sfx('doorPsh');
      await openDoor(false);
      await api.say('berangkat');
      api.sfx('busHorn');
      spinWheels(2200);
      api.sfx('motor');
      await api.anim(busEl, [{ transform: 'translateX(0)' }, { transform: 'translateX(1400px)' }], { duration: 2200, easing: 'ease-in' });
      if (!alive) return;
      await api.wait(600);
      await arrive();
      boarding = false;
    };

    const blink = () => {
      api.sfx('tickTock', 6);
      lamps.forEach((l) => l.animate(
        [{ fill: C.redD }, { fill: '#FF7A3D' }, { fill: C.redD }],
        { duration: 800, iterations: 3, easing: 'steps(2, jump-none)' },
      ));
      api.say('sein');
    };

    const rain = async () => {
      if (raining) return;
      raining = true;
      const cloudG = svg.querySelector('.rain-cloud');
      api.anim(cloudG, [{ opacity: 0 }, { opacity: 1 }], 500);
      let drops = '';
      for (let i = 0; i < 46; i += 1) {
        const x = Math.random() * 1700 - 50;
        drops += `<path d="M${x} -40 l-10 44" stroke="${C.skyD}" stroke-width="6" stroke-linecap="round"/>`;
      }
      rainG.innerHTML = `<g class="drops">${drops}</g>`;
      const g = rainG.firstElementChild;
      if (!api.reducedMotion) g.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(1080px)' }], { duration: 700, iterations: 6 });
      api.sfx('rain', 4.2);
      api.sfx('wiper', 5);
      api.say('hujan');
      await api.anim(wiper, [
        { transform: 'rotate(0)' }, { transform: 'rotate(-70deg)' }, { transform: 'rotate(0)' },
        { transform: 'rotate(-70deg)' }, { transform: 'rotate(0)' }, { transform: 'rotate(-70deg)' }, { transform: 'rotate(0)' },
      ], { duration: 3600, easing: 'ease-in-out', fill: 'none' });
      rainG.innerHTML = '';
      await api.anim(cloudG, [{ opacity: 1 }, { opacity: 0 }], 600);
      raining = false;
    };

    const unbind = api.bind(svg, (act) => {
      if (act === 'door') {
        if (!boarding && !arriving) board();
      } else if (act === 'horn') {
        api.sfxThenSay('busHorn', 'klakson');
      } else if (act === 'sein') {
        blink();
      } else if (act === 'wiper') {
        rain();
      }
    });

    busEl.querySelector('.door').setAttribute('aria-label', 'Pintu bis');
    busEl.querySelector('.horn').setAttribute('aria-label', 'Klakson');
    busEl.querySelectorAll('.sein').forEach((s) => s.setAttribute('aria-label', 'Lampu sein'));
    busEl.querySelector('.windshield').setAttribute('aria-label', 'Kaca depan dan wiper');
    api.hint(busEl.querySelector('.door'), busEl.querySelector('.horn'), busEl.querySelector('.windshield'));
    arrive();

    return () => { alive = false; unbind(); };
  },
};
