import { C, locomotive, carriage, cloud, hills, rails, bird, flower, ANIMALS, ANIMAL_ORDER } from '../art.js';

const S = `stroke="${C.ink}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"`;
const RAIL_Y = 760;

export default {
  title: 'Stasiun kereta',
  mount(stage, api) {
    stage.innerHTML = api.svg(`
      <rect width="1600" height="1000" fill="${C.sky}"/>
      ${cloud(300, 180, 1)}${cloud(980, 130, 0.85)}
      ${hills(600, [C.skyL, C.creamD])}
      ${bird(700, 300, 0.9)}${bird(1500, 380, 0.8)}
      <rect x="0" y="${RAIL_Y - 10}" width="1600" height="400" fill="${C.creamD}"/>
      <rect x="0" y="${RAIL_Y + 60}" width="1600" height="200" fill="${C.creamDD}"/>
      <path d="M0 ${RAIL_Y + 60} H1600" stroke="${C.ink}" stroke-width="5"/>
      ${rails(RAIL_Y)}
      ${flower(520, 950, C.must)}${flower(900, 960, C.paper)}${flower(1500, 950, C.red)}

      <!-- Sinyal kereta -->
      <g class="signal" data-act="signal" aria-label="Lampu sinyal" transform="translate(1310 ${RAIL_Y})" filter="url(#lift)">
        <rect x="-90" y="-450" width="180" height="450" fill="transparent"/>
        <rect x="-9" y="-260" width="18" height="260" fill="${C.ink}"/>
        <rect x="-70" y="-440" width="140" height="210" rx="40" fill="${C.ink}"/>
        <circle class="lamp-red" cx="0" cy="-385" r="42" fill="${C.red}" stroke="${C.paper}" stroke-width="5"/>
        <circle class="lamp-green" cx="0" cy="-285" r="42" fill="#2B3A55" stroke="${C.paper}" stroke-width="5"/>
      </g>

      <!-- Kereta -->
      <g transform="translate(330 ${RAIL_Y}) scale(0.85)">
        <g id="train">
          <g class="car" data-act="car" data-car="0" aria-label="Gerbong satu">${carriage(C.red, C.must, 0)}</g>
          <g class="car" data-act="car" data-car="1" aria-label="Gerbong dua" transform="translate(288 0)">${carriage(C.red, C.must, 1)}</g>
          <g class="loco" data-act="loco" aria-label="Lokomotif" transform="translate(576 0)">
            ${locomotive()}
            <g class="steam"></g>
          </g>
        </g>
      </g>

      <!-- Palang pintu perlintasan (latar depan) -->
      <g class="palang" data-act="palang" aria-label="Palang pintu kereta" transform="translate(190 ${RAIL_Y + 140})" filter="url(#lift)">
        <rect x="-80" y="-360" width="160" height="440" fill="transparent"/>
        <rect x="-10" y="-300" width="20" height="300" fill="${C.ink}"/>
        <rect x="-56" y="-300" width="112" height="56" rx="26" fill="${C.ink}"/>
        <circle class="bell-l" cx="-26" cy="-272" r="18" fill="#5A2A22"/>
        <circle class="bell-r" cx="26" cy="-272" r="18" fill="#5A2A22"/>
        <g class="arm" style="transform-origin:0px -40px; transform: rotate(-82deg)">
          <rect x="0" y="-52" width="330" height="24" rx="10" fill="${C.paper}" ${S}/>
          ${[40, 120, 200, 280].map((x) => `<rect x="${x}" y="-50" width="36" height="20" fill="${C.red}"/>`).join('')}
        </g>
        <circle cx="0" cy="-40" r="16" fill="${C.ink}"/>
      </g>
    `);

    const svg = stage.querySelector('svg');
    const train = svg.querySelector('#train');
    const loco = svg.querySelector('.loco');
    const lampRed = svg.querySelector('.lamp-red');
    const lampGreen = svg.querySelector('.lamp-green');
    const arm = svg.querySelector('.palang .arm');
    const bells = [svg.querySelector('.bell-l'), svg.querySelector('.bell-r')];
    let tripping = false;
    let nextAnimal = 0;
    const timers = [];

    const setSignal = (green) => {
      lampRed.setAttribute('fill', green ? '#5A2A22' : C.red);
      lampGreen.setAttribute('fill', green ? C.green : '#2B3A55');
    };

    const spinWheels = (dur) => svg.querySelectorAll('#train .wheel').forEach((w) => w.animate(
      [{ transform: 'rotate(0)' }, { transform: 'rotate(1080deg)' }], { duration: dur, easing: 'ease-in-out' },
    ));

    const puff = () => {
      const steam = loco.querySelector('.steam');
      for (let i = 0; i < 3; i += 1) {
        steam.insertAdjacentHTML('beforeend', `<circle cx="245" cy="-262" r="26" fill="${C.paper}" stroke="${C.ink}" stroke-width="4"/>`);
        const c = steam.lastElementChild;
        api.anim(c, [
          { transform: 'translate(0,0) scale(0.4)', opacity: 1 },
          { transform: `translate(${-40 - i * 50}px, ${-120 - i * 40}px) scale(${1.4 + i * 0.3})`, opacity: 0 },
        ], { duration: 1300, delay: i * 220, easing: 'ease-out' }).then(() => c.remove());
      }
    };

    // Kereta berangkat ke kanan, memutar, lalu kembali dari kiri dan berhenti.
    const trip = async () => {
      tripping = true;
      setSignal(true);
      api.sfx('chug', 12, 0.2);
      spinWheels(2400);
      await api.anim(train, [{ transform: 'translateX(0)' }, { transform: 'translateX(1700px)' }], { duration: 2400, easing: 'ease-in' });
      train.style.transform = 'translateX(-1700px)';
      await api.wait(500);
      api.sfx('chug', 12, 0.2);
      spinWheels(2600);
      await api.anim(train, [{ transform: 'translateX(-1700px)' }, { transform: 'translateX(0)' }], { duration: 2600, easing: 'ease-out' });
      setSignal(false);
      api.sfx('signal');
      await api.say('merah');
      await api.praise(train);
      tripping = false;
    };

    const peek = async (car) => {
      const win = car.querySelector('.window');
      const shutter = win.querySelector('.shutter');
      const pax = win.querySelector('.pax');
      const id = ANIMAL_ORDER[nextAnimal % ANIMAL_ORDER.length];
      nextAnimal += 1;
      if (pax.firstElementChild) {
        await api.anim(pax.firstElementChild, [{ transform: 'translateY(0)' }, { transform: 'translateY(110px)' }], 180);
      }
      pax.innerHTML = `<g transform="translate(135 -128) scale(0.78)"><g class="pop">${ANIMALS[id]()}</g></g>`;
      api.anim(shutter, [{ transform: 'translateY(0)' }, { transform: 'translateY(-90px)' }], { duration: 260 });
      api.sfx('pop');
      api.anim(pax.querySelector('.pop'), [
        { transform: 'translateY(120px)' }, { transform: 'translateY(-10px)' }, { transform: 'translateY(0)' },
      ], { duration: 420, delay: 120, easing: 'ease-out' });
      await api.say(id);
      // Semua lima hewan sudah muncul: puji.
      if (nextAnimal % ANIMAL_ORDER.length === 0) api.praise(car);
    };

    const unbind = api.bind(svg, async (act, el) => {
      if (act === 'loco') {
        api.anim(loco, [{ transform: 'translate(576px,0)' }, { transform: 'translate(576px,-10px)' }, { transform: 'translate(576px,0)' }], { duration: 300, fill: 'none' });
        puff();
        api.sfx('steam');
        api.sfxThenSay('trainHorn', 'kereta');
      } else if (act === 'car') {
        peek(el);
      } else if (act === 'signal') {
        if (tripping) return;
        api.sfx('signal');
        setSignal(true);
        await api.say('hijau');
        trip();
      } else if (act === 'palang') {
        if (tripping) return;
        tripping = true;
        api.sfx('bell', 6);
        bells.forEach((b, i) => b.animate([{ fill: '#5A2A22' }, { fill: C.red }, { fill: '#5A2A22' }], { duration: 900, delay: i * 450, iterations: 3 }));
        await api.anim(arm, [{ transform: 'rotate(-82deg)' }, { transform: 'rotate(0deg)' }], { duration: 900, easing: 'ease-out' });
        await api.say('palang');
        await trip();
        await api.anim(arm, [{ transform: 'rotate(0deg)' }, { transform: 'rotate(-82deg)' }], { duration: 900 });
      }
    });

    api.hint(loco, ...svg.querySelectorAll('.car'), svg.querySelector('.signal'), svg.querySelector('.palang'));

    return () => {
      unbind();
      timers.forEach(clearTimeout);
    };
  },
};
