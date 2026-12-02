import { C, locomotive, carriage, cloud, rails, ANIMALS, ANIMAL_ORDER } from '../art.js';

const S = `stroke="${C.ink}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"`;
const RAIL_Y = 760;
const SCALE = 0.72;
const HIDE_X = 450;   // seluruh kereta tersembunyi di dalam gunung
const SHOW_X = 990;   // kereta keluar di sisi kanan
const CAR_COLORS = [C.must, C.sky, C.creamDD, C.paper];

export default {
  title: 'Terowongan cilukba',
  mount(stage, api) {
    stage.innerHTML = api.svg(`
      <rect width="1600" height="1000" fill="${C.sky}"/>
      ${cloud(240, 190, 1)}${cloud(1300, 150, 0.9)}
      <path d="M-100 700 Q300 560 700 640 Q1100 560 1700 680 V1100 H-100 Z" fill="${C.skyL}"/>
      <rect x="0" y="${RAIL_Y - 10}" width="1600" height="400" fill="${C.creamD}"/>
      ${rails(RAIL_Y)}

      <g transform="translate(${HIDE_X} ${RAIL_Y})"><g id="train"><g transform="scale(${SCALE})">
        <g class="car">${carriage(C.must, C.red, 0)}</g>
        <g class="loco" transform="translate(288 0)">${locomotive()}</g>
      </g></g></g>

      <!-- Gunung di depan kereta: kereta "hilang" saat berada di belakangnya -->
      <g class="mountain" data-act="mountain" aria-label="Gunung terowongan" filter="url(#lift)" style="transform-box:fill-box;transform-origin:50% 100%">
        <path d="M360 ${RAIL_Y + 12} Q420 520 560 360 Q680 200 760 230 Q860 170 940 330 Q1010 470 1050 ${RAIL_Y + 12} Z" fill="${C.skyD}" ${S}/>
        <path d="M600 330 Q660 270 700 280" fill="none" stroke="${C.paper}" stroke-width="14" stroke-linecap="round"/>
        <path d="M800 260 Q840 240 870 270" fill="none" stroke="${C.paper}" stroke-width="12" stroke-linecap="round"/>
        <!-- Mulut terowongan kiri dan kanan -->
        <path d="M370 ${RAIL_Y + 12} V${RAIL_Y - 150} Q370 ${RAIL_Y - 220} 450 ${RAIL_Y - 220} V${RAIL_Y + 12} Z" fill="${C.ink}"/>
        <path d="M372 ${RAIL_Y - 150} Q372 ${RAIL_Y - 218} 450 ${RAIL_Y - 218}" fill="none" stroke="${C.creamDD}" stroke-width="18"/>
        <path d="M1040 ${RAIL_Y + 12} V${RAIL_Y - 150} Q1040 ${RAIL_Y - 220} 960 ${RAIL_Y - 220} V${RAIL_Y + 12} Z" fill="${C.ink}"/>
        <path d="M1038 ${RAIL_Y - 150} Q1038 ${RAIL_Y - 218} 960 ${RAIL_Y - 218}" fill="none" stroke="${C.creamDD}" stroke-width="18"/>
        <rect x="440" y="${RAIL_Y - 230}" width="530" height="242" fill="${C.skyD}"/>
      </g>
      <g class="trainTap" data-act="train" aria-label="Kereta" transform="translate(${SHOW_X} ${RAIL_Y})">
        <rect x="-20" y="-200" width="500" height="210" fill="transparent"/>
      </g>
      <g class="sparkles" pointer-events="none"></g>
    `);

    const svg = stage.querySelector('svg');
    const train = svg.querySelector('#train');
    const mountain = svg.querySelector('.mountain');
    const trainTap = svg.querySelector('.trainTap');
    const sparkG = svg.querySelector('.sparkles');
    let state = 'entering'; // entering | hidden | out | leaving
    let round = 0;
    let alive = true;
    const timers = [];

    trainTap.style.display = 'none';

    const spin = (dur) => svg.querySelectorAll('#train .wheel').forEach((w) => w.animate(
      [{ transform: 'rotate(0)' }, { transform: 'rotate(900deg)' }], { duration: dur, easing: 'ease-in-out' },
    ));

    const moveTrain = (fromX, toX, dur, easing = 'ease-in-out') => {
      spin(dur);
      return api.anim(train, [{ transform: `translateX(${fromX}px)` }, { transform: `translateX(${toX}px)` }], { duration: dur, easing });
    };

    const restyle = () => {
      const car = svg.querySelector('#train .car');
      const color = CAR_COLORS[round % CAR_COLORS.length];
      car.innerHTML = carriage(color, color === C.must ? C.red : C.must, 0);
      const pax = car.querySelector('.pax');
      const id = ANIMAL_ORDER[round % ANIMAL_ORDER.length];
      pax.innerHTML = `<g transform="translate(135 -128) scale(0.78)">${ANIMALS[id]()}</g>`;
      car.querySelector('.shutter').style.transform = 'translateY(-90px)';
    };

    const enter = async () => {
      state = 'entering';
      trainTap.style.display = 'none';
      restyle();
      api.sfx('chug', 10, 0.2);
      await moveTrain(-HIDE_X - 600, 0, 2600, 'ease-out');
      if (!alive) return;
      state = 'hidden';
      await api.say('kemana');
    };

    const sparkle = () => {
      sparkG.innerHTML = '';
      [[1080, 470], [1300, 430], [1420, 560], [1180, 600]].forEach(([x, y], i) => {
        sparkG.insertAdjacentHTML('beforeend', `<path d="M${x} ${y - 36} L${x + 9} ${y - 9} L${x + 36} ${y} L${x + 9} ${y + 9} L${x} ${y + 36} L${x - 9} ${y + 9} L${x - 36} ${y} L${x - 9} ${y - 9} Z" fill="${C.green}" stroke="${C.ink}" stroke-width="3"/>`);
        api.anim(sparkG.lastElementChild, [
          { transform: 'scale(0)', transformOrigin: `${x}px ${y}px`, opacity: 1 },
          { transform: 'scale(1.2)', transformOrigin: `${x}px ${y}px`, opacity: 1, offset: 0.4 },
          { transform: 'scale(0.5)', transformOrigin: `${x}px ${y}px`, opacity: 0 },
        ], { duration: 1300, delay: i * 110 });
      });
    };

    const peekaboo = async () => {
      state = 'out';
      api.anim(mountain, [{ transform: 'scale(1,1)' }, { transform: 'scale(1.03,0.97)' }, { transform: 'scale(1,1)' }], { duration: 320, fill: 'none' });
      api.sfx('whoosh');
      await moveTrain(0, SHOW_X - HIDE_X, 900, 'ease-out');
      if (!alive) return;
      api.sfx('sparkle');
      sparkle();
      trainTap.style.display = '';
      await api.say('cilukba');
      if (!alive) return;
      await api.praise(trainTap);
      timers.push(setTimeout(async () => {
        if (!alive || state !== 'out') return;
        state = 'leaving';
        trainTap.style.display = 'none';
        api.sfx('trainHorn');
        await moveTrain(SHOW_X - HIDE_X, 1400, 1800, 'ease-in');
        round += 1;
        if (alive) enter();
      }, 3200));
    };

    const unbind = api.bind(svg, (act) => {
      if (act === 'mountain' && state === 'hidden') peekaboo();
      else if (act === 'mountain' && state === 'entering') api.say('kemana');
      else if (act === 'train') api.sfxThenSay('trainHorn', 'kereta');
    });

    api.hint(mountain);
    enter();

    return () => { alive = false; unbind(); timers.forEach(clearTimeout); };
  },
};
