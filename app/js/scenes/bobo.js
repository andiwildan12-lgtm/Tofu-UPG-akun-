import { C, locomotive, carriage } from '../art.js';

const S = `stroke="${C.ink}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"`;

// Penutup sesi: kereta masuk depo dan tidur. Tidak ada yang bisa disentuh di sini,
// supaya waktu main benar-benar selesai. Orang tua membuka lagi lewat gembok.
export default {
  title: 'Kereta bobo',
  mount(stage, api) {
    let stars = '';
    [[160, 140], [380, 90], [620, 170], [900, 110], [1180, 160], [1450, 120], [260, 300], [1020, 280], [1350, 320]].forEach(([x, y], i) => {
      const r = 8 + (i % 3) * 3;
      stars += `<path d="M${x} ${y - r * 2} L${x + r * 0.5} ${y - r * 0.5} L${x + r * 2} ${y} L${x + r * 0.5} ${y + r * 0.5} L${x} ${y + r * 2} L${x - r * 0.5} ${y + r * 0.5} L${x - r * 2} ${y} L${x - r * 0.5} ${y - r * 0.5} Z" fill="${C.must}" opacity="0.85"/>`;
    });
    stage.innerHTML = api.svg(`
      <rect width="1600" height="1000" fill="${C.ink}"/>
      ${stars}
      <g transform="translate(1260 250)"><circle r="80" fill="${C.cream}"/><circle cx="34" cy="-20" r="72" fill="${C.ink}"/></g>
      <rect x="0" y="760" width="1600" height="300" fill="#2B3A55"/>
      <!-- Depo kereta -->
      <g transform="translate(720 770)">
        <rect x="0" y="-400" width="620" height="400" fill="#3B4663" ${S}/>
        <path d="M-40 -390 L310 -560 L660 -390 Z" fill="${C.redD}" ${S}/>
        <path d="M80 0 V-260 Q80 -330 310 -330 Q540 -330 540 -260 V0 Z" fill="#141B2E"/>
        <g class="depo-light"><circle cx="310" cy="-450" r="30" fill="${C.must}" ${S}/></g>
      </g>
      <g transform="translate(-700 770) scale(0.7)"><g id="sleepTrain">
        <g>${carriage(C.red, C.must, 0)}</g>
        <g transform="translate(288 0)">${locomotive()}</g>
      </g></g>
      <!-- Pintu depo menutupi kereta yang sudah masuk -->
      <path d="M800 770 V510 Q800 440 1030 440 Q1260 440 1260 510 V770 Z" fill="#141B2E" class="depo-front" opacity="0"/>
      <text x="800" y="920" text-anchor="middle" fill="${C.cream}" font-family="Baloo 2, system-ui, sans-serif" font-weight="600" font-size="30">Waktu main habis. Orang tua: tahan gembok 3 detik untuk melanjutkan.</text>
    `);
    const svg = stage.querySelector('svg');
    const train = svg.querySelector('#sleepTrain');
    let alive = true;

    (async () => {
      api.sfx('chug', 10, 0.32);
      svg.querySelectorAll('#sleepTrain .wheel').forEach((w) => w.animate([{ transform: 'rotate(0)' }, { transform: 'rotate(720deg)' }], { duration: 3600, easing: 'ease-out' }));
      await api.anim(train, [{ transform: 'translateX(0)' }, { transform: 'translateX(2150px)' }], { duration: 3600, easing: 'ease-out' });
      if (!alive) return;
      await api.anim(svg.querySelector('.depo-front'), [{ opacity: 0 }, { opacity: 1 }], 600);
      api.anim(svg.querySelector('.depo-light'), [{ opacity: 1 }, { opacity: 0.15 }], 1500);
      api.sfx('lullaby');
      await api.wait(600);
      if (alive) api.say('bobo');
    })();

    return () => { alive = false; };
  },
};
