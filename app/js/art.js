// Gambar gaya potongan kertas. Semua digambar sendiri, tidak meniru karakter kartun yang ada.
// Kendaraan sengaja tanpa wajah: ekspresinya datang dari gerak dan suara.

export const C = {
  ink: '#1F2A44',
  cream: '#F4EBDD',
  creamD: '#E6D7BD',
  creamDD: '#D6C29F',
  paper: '#FFFDF8',
  red: '#C8442F',
  redD: '#9E3323',
  must: '#E5A823',
  mustD: '#B8831A',
  sky: '#8FB8D8',
  skyL: '#C3DAEC',
  skyD: '#6E9CC2',
  sea: '#5D8DB8',
  green: '#2E9E5B',
  mud: '#7A5A35',
  grey: '#7D8597',
};

const S = `stroke="${C.ink}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"`;
const S3 = `stroke="${C.ink}" stroke-width="3.5" stroke-linejoin="round" stroke-linecap="round"`;

// Bayangan kertas hanya untuk benda yang bisa disentuh (penanda "ini bisa dipencet").
export const DEFS = `
<defs>
  <filter id="lift" x="-20%" y="-20%" width="140%" height="150%">
    <feDropShadow dx="0" dy="8" stdDeviation="0" flood-color="${C.ink}" flood-opacity="0.2"/>
  </filter>
  <filter id="liftSm" x="-20%" y="-20%" width="140%" height="150%">
    <feDropShadow dx="0" dy="5" stdDeviation="0" flood-color="${C.ink}" flood-opacity="0.18"/>
  </filter>
  <clipPath id="winClip"><rect x="58" y="-184" width="154" height="84" rx="14"/></clipPath>
  ${[40, 185, 330, 475].map((x, i) => `<clipPath id="seatClip${i}"><rect x="${x}" y="-338" width="122" height="110" rx="14"/></clipPath>`).join('')}
</defs>`;

export function wheel(cx, cy, r) {
  return `<g class="wheel" style="transform-origin:${cx}px ${cy}px">
    <circle cx="${cx}" cy="${cy}" r="${r}" fill="${C.ink}"/>
    <circle cx="${cx}" cy="${cy}" r="${r * 0.62}" fill="${C.creamDD}" ${S3}/>
    <path d="M${cx - r * 0.55} ${cy}H${cx + r * 0.55}M${cx} ${cy - r * 0.55}V${cy + r * 0.55}" ${S3}/>
    <circle cx="${cx}" cy="${cy}" r="${r * 0.2}" fill="${C.ink}"/>
  </g>`;
}

// Lokomotif menghadap kanan. Titik (0,0) = pojok kiri bawah di atas rel.
export function locomotive(body = C.red, trim = C.must) {
  return `
  <rect x="-6" y="-66" width="336" height="26" rx="6" fill="${C.ink}"/>
  <path d="M318 -66 L360 -20 L318 -20 Z" fill="${C.creamDD}" ${S}/>
  <rect x="0" y="-232" width="128" height="176" rx="12" fill="${body}" ${S}/>
  <rect x="-14" y="-254" width="156" height="30" rx="10" fill="${C.ink}"/>
  <rect x="22" y="-208" width="84" height="66" rx="12" fill="${C.skyL}" ${S}/>
  <rect x="118" y="-168" width="194" height="112" rx="22" fill="${body}" ${S}/>
  <rect x="118" y="-130" width="194" height="24" fill="${trim}" ${S3}/>
  <rect x="222" y="-226" width="46" height="62" fill="${C.ink}"/>
  <rect x="210" y="-246" width="70" height="22" rx="6" fill="${C.ink}"/>
  <path d="M150 -168 a26 26 0 0 1 52 0 Z" fill="${trim}" ${S}/>
  <circle cx="314" cy="-140" r="17" fill="${C.paper}" ${S}/>
  ${wheel(58, -34, 36)}${wheel(188, -28, 30)}${wheel(272, -28, 30)}`;
}

export function carriage(body = C.red, trim = C.must, idx = 0) {
  return `
  <rect x="-18" y="-60" width="24" height="12" fill="${C.ink}"/>
  <rect x="0" y="-206" width="270" height="152" rx="16" fill="${body}" ${S}/>
  <rect x="-8" y="-226" width="286" height="30" rx="12" fill="${C.ink}"/>
  <rect x="0" y="-92" width="270" height="18" fill="${trim}" ${S3}/>
  <g class="window" data-idx="${idx}">
    <rect x="58" y="-184" width="154" height="84" rx="14" fill="${C.skyL}"/>
    <g clip-path="url(#winClip)">
      <g class="pax"></g>
      <g class="shutter">
        <rect x="58" y="-184" width="154" height="84" fill="${C.creamD}"/>
        <path d="M58 -160H212M58 -138H212M58 -116H212" stroke="${C.creamDD}" stroke-width="6"/>
      </g>
    </g>
    <rect x="58" y="-184" width="154" height="84" rx="14" fill="none" ${S}/>
  </g>
  ${wheel(62, -30, 30)}${wheel(208, -30, 30)}`;
}

// Bis menghadap kanan. Panjang 900, tinggi body 300.
export function bus(body = C.must) {
  return `
  <g class="bus-body">
    <path d="M30 -370 H840 Q890 -370 900 -320 L918 -150 Q922 -70 880 -60 H30 Q0 -60 0 -90 V-340 Q0 -370 30 -370 Z" fill="${body}" ${S}/>
    <rect x="0" y="-112" width="920" height="40" fill="${C.ink}"/>
    <rect x="18" y="-170" width="600" height="20" fill="${C.paper}" opacity="0.55"/>
    ${[40, 185, 330, 475].map((x, i) => `
      <g class="seat" data-seat="${i}">
        <rect x="${x}" y="-338" width="122" height="110" rx="14" fill="${C.skyL}"/>
        <g clip-path="url(#seatClip${i})"><g class="pax"></g></g>
        <rect x="${x}" y="-338" width="122" height="110" rx="14" fill="none" ${S}/>
      </g>`).join('')}
    <g class="door" data-act="door">
      <rect x="622" y="-340" width="118" height="236" rx="10" fill="${C.mustD}" ${S}/>
      <g class="door-l"><rect x="630" y="-332" width="51" height="222" rx="6" fill="${C.skyL}" ${S3}/></g>
      <g class="door-r"><rect x="681" y="-332" width="51" height="222" rx="6" fill="${C.skyL}" ${S3}/></g>
    </g>
    <g class="windshield" data-act="wiper">
      <path d="M762 -340 H858 Q878 -340 882 -318 L896 -196 H762 Z" fill="${C.skyL}" ${S}/>
      <g class="rain-drops"></g>
      <g class="wiper" style="transform-origin:790px -200px"><path d="M790 -200 L860 -300" stroke="${C.ink}" stroke-width="8" stroke-linecap="round"/></g>
    </g>
    <g class="sein sein-front" data-act="sein"><circle cx="904" cy="-176" r="58" fill="transparent"/><circle class="lamp" cx="904" cy="-176" r="22" fill="${C.redD}" ${S}/></g>
    <g class="sein sein-back" data-act="sein"><circle cx="16" cy="-176" r="58" fill="transparent"/><circle class="lamp" cx="16" cy="-176" r="22" fill="${C.redD}" ${S}/></g>
    <g class="horn" data-act="horn">
      <rect x="800" y="-150" width="160" height="110" fill="transparent"/>
      <circle cx="894" cy="-96" r="26" fill="${C.paper}" ${S}/>
      <circle cx="894" cy="-96" r="10" fill="${C.must}"/>
    </g>
    <g class="mud"></g>
    <g class="foam"></g>
  </g>
  ${wheel(190, -58, 54)}${wheel(740, -58, 54)}`;
}

/* ---------- Hewan (kepala, pusat 0,0, lebar sekitar 100) ---------- */

export const ANIMALS = {
  kucing() {
    return `
      <path d="M-40 -22 L-34 -66 L-6 -38 Z M40 -22 L34 -66 L6 -38 Z" fill="${C.grey}" ${S}/>
      <circle cx="0" cy="0" r="44" fill="${C.grey}" ${S}/>
      <circle cx="-15" cy="-6" r="6" fill="${C.ink}"/><circle cx="15" cy="-6" r="6" fill="${C.ink}"/>
      <path d="M-7 10 L7 10 L0 18 Z" fill="${C.red}"/>
      <path d="M-14 26 Q0 34 14 26" fill="none" ${S3}/>
      <path d="M-26 12 H-54 M-26 20 L-52 28 M26 12 H54 M26 20 L52 28" ${S3}/>`;
  },
  ayam() {
    return `
      <circle cx="-14" cy="-46" r="13" fill="${C.red}" ${S3}/><circle cx="2" cy="-52" r="14" fill="${C.red}" ${S3}/><circle cx="18" cy="-44" r="12" fill="${C.red}" ${S3}/>
      <circle cx="0" cy="0" r="42" fill="${C.paper}" ${S}/>
      <circle cx="-13" cy="-8" r="6" fill="${C.ink}"/><circle cx="13" cy="-8" r="6" fill="${C.ink}"/>
      <path d="M-12 6 L12 6 L0 24 Z" fill="${C.must}" ${S3}/>
      <path d="M-6 24 Q0 42 6 24" fill="${C.red}" ${S3}/>`;
  },
  sapi() {
    return `
      <path d="M-34 -36 Q-52 -60 -40 -70 M34 -36 Q52 -60 40 -70" fill="none" stroke="${C.creamDD}" stroke-width="12" stroke-linecap="round"/>
      <ellipse cx="-50" cy="-18" rx="20" ry="11" fill="${C.paper}" ${S3}/><ellipse cx="50" cy="-18" rx="20" ry="11" fill="${C.paper}" ${S3}/>
      <rect x="-38" y="-46" width="76" height="92" rx="34" fill="${C.paper}" ${S}/>
      <path d="M-38 -16 Q-22 -30 -12 -40 L-24 -44 Q-38 -40 -38 -26 Z" fill="${C.ink}"/>
      <circle cx="18" cy="-22" r="9" fill="${C.ink}"/>
      <circle cx="-14" cy="-6" r="6" fill="${C.ink}"/><circle cx="14" cy="-6" r="6" fill="${C.ink}"/>
      <ellipse cx="0" cy="24" rx="32" ry="20" fill="${C.creamDD}" ${S3}/>
      <circle cx="-10" cy="24" r="4" fill="${C.ink}"/><circle cx="10" cy="24" r="4" fill="${C.ink}"/>`;
  },
  kambing() {
    return `
      <path d="M-18 -36 Q-36 -74 -6 -66 M18 -36 Q36 -74 6 -66" fill="none" stroke="${C.ink}" stroke-width="9" stroke-linecap="round"/>
      <ellipse cx="-44" cy="-12" rx="20" ry="9" fill="${C.creamDD}" ${S3} transform="rotate(20 -44 -12)"/>
      <ellipse cx="44" cy="-12" rx="20" ry="9" fill="${C.creamDD}" ${S3} transform="rotate(-20 44 -12)"/>
      <ellipse cx="0" cy="0" rx="34" ry="46" fill="${C.creamD}" ${S}/>
      <circle cx="-13" cy="-10" r="6" fill="${C.ink}"/><circle cx="13" cy="-10" r="6" fill="${C.ink}"/>
      <path d="M-8 20 Q0 26 8 20" fill="none" ${S3}/>
      <path d="M-8 40 L0 64 L8 40 Z" fill="${C.creamDD}" ${S3}/>`;
  },
  bebek() {
    return `
      <circle cx="0" cy="-4" r="40" fill="${C.must}" ${S}/>
      <path d="M-4 -46 Q4 -60 12 -46" fill="none" stroke="${C.must}" stroke-width="10" stroke-linecap="round"/>
      <circle cx="-14" cy="-12" r="6" fill="${C.ink}"/><circle cx="14" cy="-12" r="6" fill="${C.ink}"/>
      <ellipse cx="0" cy="14" rx="30" ry="12" fill="${C.mustD}" ${S3}/>`;
  },
};

export const ANIMAL_ORDER = ['kucing', 'ayam', 'sapi', 'kambing', 'bebek'];

/* ---------- Latar ---------- */

export function cloud(x, y, s = 1) {
  return `<g transform="translate(${x} ${y}) scale(${s})"><g class="cloud fun" data-fun="cloud">
    <path d="M-80 20 Q-90 -14 -54 -16 Q-46 -50 -8 -44 Q20 -66 48 -38 Q86 -40 84 0 Q96 22 70 26 H-62 Q-84 28 -80 20 Z" fill="${C.paper}" ${S3}/>
  </g></g>`;
}

export function sun(x, y) {
  return `<g transform="translate(${x} ${y})"><g class="sun fun" data-fun="sun">
    ${[0, 45, 90, 135, 180, 225, 270, 315].map((a) => `<rect x="-7" y="-92" width="14" height="24" rx="7" fill="${C.must}" transform="rotate(${a})"/>`).join('')}
    <circle r="58" fill="${C.must}" ${S3}/><circle r="40" fill="${C.must}" stroke="${C.paper}" stroke-width="4" opacity="0.7"/></g></g>`;
}

export function hills(y, colors = [C.skyL, C.creamD]) {
  return `
    <path d="M-200 ${y} Q100 ${y - 170} 380 ${y - 60} Q620 ${y - 220} 900 ${y - 70} Q1180 ${y - 190} 1800 ${y - 40} V${y + 600} H-200 Z" fill="${colors[0]}"/>
    <path d="M-200 ${y + 40} Q240 ${y - 70} 620 ${y + 10} Q980 ${y - 100} 1300 ${y} Q1550 ${y - 60} 1800 ${y + 10} V${y + 600} H-200 Z" fill="${colors[1]}"/>`;
}

export function rails(y, x0 = -300, x1 = 1900) {
  let sleepers = '';
  for (let x = x0; x < x1; x += 46) sleepers += `<rect x="${x}" y="${y - 6}" width="26" height="24" rx="3" fill="${C.mustD}" opacity="0.8"/>`;
  return `${sleepers}<rect x="${x0}" y="${y - 6}" width="${x1 - x0}" height="9" fill="${C.ink}"/>`;
}

/* ---------- Kendaraan Kota Bunyi (pusat 0,0 di bawah tengah) ---------- */

export const CITY = {
  ambulans() {
    return `
      <path d="M-150 -40 V-150 Q-150 -166 -134 -166 H60 Q76 -166 84 -150 L120 -100 H140 Q154 -100 154 -86 V-40 Z" fill="${C.paper}" ${S}/>
      <path d="M70 -150 L104 -104 H70 Z" fill="${C.skyL}" ${S3}/>
      <rect x="-150" y="-92" width="304" height="22" fill="${C.red}"/>
      <path d="M-60 -150 h24 v24 h24 v24 h-24 v24 h-24 v-24 h-24 v-24 h24 Z" fill="${C.red}" ${S3}/>
      <g class="siren"><rect x="-10" y="-190" width="44" height="24" rx="8" fill="${C.red}" ${S3}/><rect class="siren-light" x="-4" y="-186" width="32" height="14" rx="5" fill="${C.redD}"/></g>
      ${wheel(-90, -36, 30)}${wheel(96, -36, 30)}`;
  },
  pemadam() {
    return `
      <rect x="-170" y="-150" width="250" height="110" rx="10" fill="${C.red}" ${S}/>
      <path d="M80 -150 H120 Q140 -150 150 -126 L170 -80 V-40 H80 Z" fill="${C.red}" ${S}/>
      <path d="M96 -136 H124 L142 -92 H96 Z" fill="${C.skyL}" ${S3}/>
      <rect x="-170" y="-92" width="340" height="16" fill="${C.must}"/>
      <g><rect x="-160" y="-186" width="220" height="18" rx="4" fill="${C.creamDD}" ${S3}/>
      ${[-140, -100, -60, -20, 20].map((x) => `<rect x="${x}" y="-186" width="6" height="18" fill="${C.ink}"/>`).join('')}</g>
      <rect class="siren-light" x="96" y="-172" width="40" height="20" rx="6" fill="${C.must}" ${S3}/>
      ${wheel(-110, -36, 32)}${wheel(110, -36, 32)}`;
  },
  petepete() {
    return `
      <path d="M-150 -40 V-140 Q-150 -160 -130 -160 H70 Q92 -160 104 -136 L132 -90 Q150 -86 150 -66 V-40 Z" fill="${C.sea}" ${S}/>
      ${[-128, -64].map((x) => `<rect x="${x}" y="-146" width="54" height="46" rx="8" fill="${C.skyL}" ${S3}/>`).join('')}
      <rect x="0" y="-146" width="40" height="100" rx="6" fill="${C.skyD}" ${S3}/>
      <path d="M58 -146 H80 Q92 -146 98 -132 L118 -96 H58 Z" fill="${C.skyL}" ${S3}/>
      <rect x="-150" y="-92" width="300" height="12" fill="${C.paper}" opacity="0.8"/>
      <rect x="-120" y="-176" width="150" height="16" rx="4" fill="${C.ink}"/>
      ${wheel(-90, -36, 28)}${wheel(96, -36, 28)}`;
  },
  motor() {
    return `
      ${wheel(-62, -34, 32)}${wheel(66, -34, 32)}
      <path d="M-62 -34 L-14 -84 H40 L66 -34" fill="none" stroke="${C.ink}" stroke-width="9" stroke-linecap="round"/>
      <path d="M-40 -96 Q-30 -116 20 -110 L40 -84 H-20 Z" fill="${C.must}" ${S}/>
      <path d="M30 -84 L52 -136 H72" fill="none" stroke="${C.ink}" stroke-width="8" stroke-linecap="round"/>
      <rect x="-6" y="-80" width="42" height="34" rx="8" fill="${C.grey}" ${S3}/>
      <circle cx="70" cy="-120" r="12" fill="${C.paper}" ${S3}/>`;
  },
  sepeda() {
    return `
      ${wheel(-62, -40, 38)}${wheel(66, -40, 38)}
      <path d="M-62 -40 L-14 -40 L30 -100 L-30 -100 Z M-14 -40 L-38 -118 M30 -100 L66 -40 M30 -100 L22 -132" fill="none" stroke="${C.red}" stroke-width="9" stroke-linejoin="round" stroke-linecap="round"/>
      <path d="M-56 -122 H-22" stroke="${C.ink}" stroke-width="10" stroke-linecap="round"/>
      <path d="M6 -134 H40" stroke="${C.ink}" stroke-width="8" stroke-linecap="round"/>
      <circle class="bell" cx="44" cy="-146" r="11" fill="${C.must}" ${S3}/>`;
  },
  pesawat() {
    return `
      <path d="M-170 -60 Q-180 -96 -140 -96 H120 Q176 -96 186 -66 Q176 -40 120 -40 H-130 Q-166 -40 -170 -60 Z" fill="${C.paper}" ${S}/>
      <path d="M-150 -92 L-176 -160 H-140 L-96 -96 Z" fill="${C.red}" ${S}/>
      <path d="M-20 -62 L-70 6 H-30 L50 -62 Z" fill="${C.red}" ${S}/>
      ${[-100, -60, -20, 20, 60, 100].map((x) => `<circle cx="${x}" cy="-74" r="10" fill="${C.skyL}" ${S3}/>`).join('')}
      <path d="M140 -88 Q170 -84 176 -70 H140 Z" fill="${C.skyL}" ${S3}/>`;
  },
  kapal() {
    return `
      <rect x="-40" y="-200" width="56" height="70" fill="${C.red}" ${S}/>
      <rect x="-40" y="-200" width="56" height="16" fill="${C.ink}"/>
      <rect x="-130" y="-136" width="210" height="64" rx="8" fill="${C.paper}" ${S}/>
      ${[-110, -70, -30, 10, 50].map((x) => `<circle cx="${x + 10}" cy="-104" r="11" fill="${C.skyL}" ${S3}/>`).join('')}
      <path d="M-200 -76 H200 L160 -10 H-170 Z" fill="${C.red}" ${S}/>
      <path d="M-186 -54 H186" stroke="${C.paper}" stroke-width="8"/>`;
  },
};

// Burung kecil (bisa dipencet di mana saja: terbang dan berkicau).
export function bird(x, y, s = 1) {
  return `<g transform="translate(${x} ${y}) scale(${s})"><g class="bird fun" data-fun="bird">
    <rect x="-50" y="-50" width="100" height="90" fill="transparent"/>
    <ellipse cx="0" cy="0" rx="30" ry="22" fill="${C.skyD}" ${S3}/>
    <circle cx="24" cy="-16" r="15" fill="${C.skyD}" ${S3}/>
    <path d="M37 -18 L52 -13 L37 -9 Z" fill="${C.must}" ${S3}/>
    <circle cx="27" cy="-19" r="3.5" fill="${C.ink}"/>
    <path class="wing" d="M-12 -4 Q-2 -34 14 -8 Z" fill="${C.skyL}" ${S3}/>
    <path d="M-28 -2 L-46 -14 L-42 6 Z" fill="${C.skyD}" ${S3}/>
  </g></g>`;
}

// Bunga (dipencet: mekar dan bergoyang).
export function flower(x, y, color = C.red, s = 1) {
  return `<g transform="translate(${x} ${y}) scale(${s})"><g class="flower fun" data-fun="flower">
    <rect x="-40" y="-110" width="80" height="120" fill="transparent"/>
    <path d="M0 0 V-60" stroke="${C.green}" stroke-width="7" stroke-linecap="round"/>
    <path d="M0 -26 Q-24 -40 -28 -20 Q-14 -14 0 -26 Z" fill="${C.green}" ${S3}/>
    ${[0, 72, 144, 216, 288].map((a) => `<ellipse cx="0" cy="-86" rx="12" ry="18" fill="${color}" ${S3} transform="rotate(${a} 0 -66)"/>`).join('')}
    <circle cx="0" cy="-66" r="11" fill="${C.must}" ${S3}/>
  </g></g>`;
}
