'use strict';
// Toda a arte do jogo, desenhada em SVG. Cada figura vira uma camada separada que o jogo.js mexe.

const OLHO = '#4a3428';

// Rosto fofo: olhos que piscam, bochechas e boca (fechada ou aberta para comer).
// dy = distância da boca até os olhos (maior para quem tem nariz).
function rosto(x, y, s = 1, dy = 4) {
  return `<g class="rosto">
<g class="olhos">
<ellipse cx="${x - 9 * s}" cy="${y}" rx="${3 * s}" ry="${3.6 * s}" fill="${OLHO}"/>
<ellipse cx="${x + 9 * s}" cy="${y}" rx="${3 * s}" ry="${3.6 * s}" fill="${OLHO}"/>
<circle cx="${x - 8 * s}" cy="${y - 1.3 * s}" r="${1.1 * s}" fill="#fff"/>
<circle cx="${x + 10 * s}" cy="${y - 1.3 * s}" r="${1.1 * s}" fill="#fff"/>
</g>
<ellipse cx="${x - 15 * s}" cy="${y + 5 * s}" rx="${4 * s}" ry="${2.4 * s}" fill="#ff8fa8" opacity=".55"/>
<ellipse cx="${x + 15 * s}" cy="${y + 5 * s}" rx="${4 * s}" ry="${2.4 * s}" fill="#ff8fa8" opacity=".55"/>
<path class="boca" d="M${x - 4 * s} ${y + dy * s}Q${x} ${y + (dy + 4) * s} ${x + 4 * s} ${y + dy * s}" stroke="${OLHO}" stroke-width="${1.6 * s}" fill="none" stroke-linecap="round"/>
<ellipse class="boca-aberta" cx="${x}" cy="${y + (dy + 2) * s}" rx="${3.6 * s}" ry="${3.6 * s}" fill="#b5485e"/>
</g>`;
}

const svg = (vb, corpo, extra = '') => `<svg viewBox="${vb}" ${extra} xmlns="http://www.w3.org/2000/svg">${corpo}</svg>`;

const flor = (x, y, cor) => [0, 72, 144, 216, 288].map(a => {
  const r = a * Math.PI / 180;
  return `<circle cx="${x + Math.cos(r) * 4.5}" cy="${y + Math.sin(r) * 4.5}" r="4" fill="${cor}"/>`;
}).join('') + `<circle cx="${x}" cy="${y}" r="3" fill="#ffe08a"/>`;

const nuvem = svg('0 0 60 30', '<path d="M10 26Q0 26 2 18Q4 10 14 12Q16 2 28 4Q38 0 42 10Q54 8 56 18Q60 26 50 26Z" fill="#fff"/>');

// Corpo das tigelas usado nos pratos prontos.
const tigelaPrato = cor => `<path d="M12 44H108C106 76 86 92 60 92C34 92 14 76 12 44Z" fill="${cor}"/>`;

const ARTE = {
  // ---------- Camadas de fundo (tela inteira 360 x 640) ----------
  ceu: `<svg class="ceu-fundo" viewBox="0 0 164 126" preserveAspectRatio="none">
<defs><linearGradient id="gceu" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#a9dcff"/><stop offset="1" stop-color="#e8f6ff"/></linearGradient></defs>
<rect width="164" height="126" fill="url(#gceu)"/>
<circle cx="128" cy="30" r="22" fill="#fff3b0" opacity=".35"/><circle cx="128" cy="30" r="14" fill="#fff3b0"/>
</svg>
<div class="nuvem lenta" style="top:6%">${nuvem}</div>
<div class="nuvem lenta" style="top:30%;animation-delay:-25s">${nuvem}</div>
<div class="nuvem rapida" style="top:18%;animation-delay:-8s">${nuvem}</div>
<svg class="morros" viewBox="0 0 164 126" preserveAspectRatio="none">
<path d="M0 96Q40 70 80 92T164 84V126H0Z" fill="#c6e8b6"/>
<rect x="96" y="80" width="14" height="12" fill="#fff6ec"/><path d="M94 81L103 72L112 81Z" fill="#ff9fb0"/>
<rect x="116" y="84" width="11" height="9" fill="#fff6ec"/><path d="M114 85L121.5 78L129 85Z" fill="#ffd25e"/>
<path d="M0 108Q50 90 100 106T164 102V126H0Z" fill="#a6d79a"/>
<circle cx="28" cy="96" r="8" fill="#8fcb82"/><rect x="27" y="100" width="2" height="8" fill="#b98b62"/>
</svg>`,

  parede: svg('0 0 360 640', `
<defs><pattern id="azulejo" width="24" height="16" patternUnits="userSpaceOnUse"><rect width="24" height="16" fill="#fff6ec"/><path d="M0 0H24M0 0V16" stroke="#f1dcc8" stroke-width="1.5"/></pattern></defs>
<path fill-rule="evenodd" fill="#fbefe4" d="M0 0H360V640H0Z M48 86H212V212H48Z"/>
<rect x="0" y="292" width="360" height="100" fill="url(#azulejo)"/>
<rect x="42" y="80" width="176" height="138" rx="14" fill="none" stroke="#fffaf4" stroke-width="12"/>
<rect x="36" y="74" width="188" height="150" rx="18" fill="none" stroke="#efd6bf" stroke-width="2"/>
<path d="M130 86V212M48 149H212" stroke="#fffaf4" stroke-width="6"/>
<rect x="30" y="216" width="200" height="12" rx="6" fill="#f3dcc6"/>
<rect x="248" y="88" width="100" height="7" rx="3.5" fill="#e8c9ab"/>
<rect x="254" y="60" width="22" height="6" rx="3" fill="#f7a8b8"/><rect x="256" y="64" width="18" height="24" rx="5" fill="#ffd6de"/>
<rect x="280" y="66" width="20" height="5" rx="2.5" fill="#8fd6c2"/><rect x="282" y="70" width="16" height="18" rx="4" fill="#cdeee4"/>
<rect x="304" y="56" width="22" height="6" rx="3" fill="#ffd25e"/><rect x="306" y="60" width="18" height="28" rx="5" fill="#ffe9a8"/>
<path d="M338 74a4 4 0 0 1 7 0a4 4 0 0 1 7 0q0 6-7 11q-7-5-7-11z" fill="#ffb8c8"/>
<path d="M302 252a8 8 0 0 1 14 0a8 8 0 0 1 14 0q0 12-14 22q-14-10-14-22z" fill="#ffd6de"/>
<rect x="38" y="232" width="100" height="5" rx="2.5" fill="#d9b394"/>
`, 'preserveAspectRatio="none"'),

  moveis: svg('0 0 360 640', `
<rect x="0" y="386" width="360" height="254" fill="#f7e5d1"/>
<rect x="8" y="402" width="110" height="38" rx="8" fill="#fbeedf" stroke="#ecd3ba" stroke-width="2"/>
<rect x="125" y="402" width="110" height="38" rx="8" fill="#fbeedf" stroke="#ecd3ba" stroke-width="2"/>
<rect x="242" y="402" width="110" height="38" rx="8" fill="#fbeedf" stroke="#ecd3ba" stroke-width="2"/>
<rect x="53" y="418" width="20" height="5" rx="2.5" fill="#e3b47e"/><rect x="170" y="418" width="20" height="5" rx="2.5" fill="#e3b47e"/><rect x="287" y="418" width="20" height="5" rx="2.5" fill="#e3b47e"/>
<rect x="0" y="376" width="360" height="16" rx="4" fill="#fffaf3"/>
<rect x="0" y="390" width="360" height="4" fill="#ecd3ba"/>
<rect x="76" y="371" width="132" height="8" rx="4" fill="#ece4dc"/>
`, 'preserveAspectRatio="none"'),

  // ---------- Objetos da cena ----------
  vaso: svg('0 0 46 72', `
<path d="M23 40V14M23 40L11 20M23 40L35 22" stroke="#7cc070" stroke-width="2.5" stroke-linecap="round"/>
${flor(23, 12, '#ffb8c8')}${flor(11, 20, '#fff')}${flor(35, 22, '#ffb8c8')}
<path d="M10 40H36L33 68Q23 72 13 68Z" fill="#cdeee4"/>
<rect x="8" y="38" width="30" height="6" rx="3" fill="#b2e3d5"/>`),

  utensilios: {
    concha: svg('0 0 24 58', `<circle cx="12" cy="4" r="3" fill="none" stroke="#c9a27e" stroke-width="2"/>
<rect x="10" y="6" width="4" height="34" rx="2" fill="#9fd0c6"/><path d="M2 40H22Q22 54 12 54Q2 54 2 40Z" fill="#9fd0c6"/>`),
    espatula: svg('0 0 24 58', `<circle cx="12" cy="4" r="3" fill="none" stroke="#c9a27e" stroke-width="2"/>
<rect x="10" y="6" width="4" height="30" rx="2" fill="#e3b47e"/><rect x="4" y="34" width="16" height="20" rx="4" fill="#ffd25e"/>
<path d="M9 40V50M15 40V50" stroke="#f2b93a" stroke-width="2"/>`),
    caneca: svg('0 0 24 50', `<circle cx="12" cy="4" r="3" fill="none" stroke="#c9a27e" stroke-width="2"/>
<path d="M12 7V14" stroke="#c9a27e" stroke-width="2"/><path d="M19 22Q26 22 26 30Q26 36 19 36" stroke="#ffb8c8" stroke-width="3" fill="none"/>
<rect x="2" y="14" width="18" height="24" rx="5" fill="#ffd6de"/>
<path d="M6 24a3 3 0 0 1 5 0a3 3 0 0 1 5 0q0 4-5 7q-5-3-5-7z" fill="#ff8fa8"/>`),
  },

  colher: svg('0 0 28 100', '<rect x="11" y="0" width="6" height="70" rx="3" fill="#d9a46c"/><ellipse cx="14" cy="80" rx="11" ry="15" fill="#e3b47e"/>'),

  anel: `<svg viewBox="0 0 60 60"><circle cx="30" cy="30" r="24" fill="#fffaf3" stroke="#f3dcc6" stroke-width="6"/>
<circle class="progresso" cx="30" cy="30" r="24" fill="none" stroke="#ff8fa8" stroke-width="6" stroke-linecap="round" pathLength="100" stroke-dasharray="0 100" transform="rotate(-90 30 30)"/></svg><span>🥄</span>`,

  // ---------- Ingredientes (100 x 100) ----------
  ingredientes: Object.fromEntries(Object.entries({
    morango: `<path d="M50 92C22 76 12 48 22 34C32 22 68 22 78 34C88 48 78 76 50 92Z" fill="#ff6f86"/>
<g fill="#ffe08a"><ellipse cx="32" cy="44" rx="2" ry="3"/><ellipse cx="68" cy="44" rx="2" ry="3"/><ellipse cx="40" cy="74" rx="2" ry="3"/><ellipse cx="60" cy="74" rx="2" ry="3"/><ellipse cx="50" cy="82" rx="2" ry="3"/></g>
<path d="M30 32L38 18L48 27L56 14L62 27L72 20L70 33Q50 40 30 32Z" fill="#6cc46c"/>${rosto(50, 54, .9)}`,
    banana: `<path d="M16 28C18 68 52 90 86 72C82 68 78 64 76 60C54 66 34 52 30 26Z" fill="#ffd84d"/>
<path d="M16 28L14 20L22 22L30 26Z" fill="#a0784a"/><path d="M86 72L92 74L88 78Z" fill="#a0784a"/>${rosto(52, 70, .7)}`,
    maca: `<path d="M50 30C32 18 12 32 16 56C20 80 38 94 50 86C62 94 80 80 84 56C88 32 68 18 50 30Z" fill="#ff7a6b"/>
<path d="M50 30Q48 18 54 12" stroke="#8a5a3a" stroke-width="4" fill="none" stroke-linecap="round"/>
<path d="M54 20Q66 8 76 16Q66 26 54 20Z" fill="#6cc46c"/><ellipse cx="32" cy="44" rx="5" ry="8" fill="#fff" opacity=".35"/>${rosto(50, 60, .9)}`,
    cenoura: `<path d="M44 26Q38 12 30 8M50 26Q50 10 52 4M56 26Q62 12 72 8" stroke="#6cc46c" stroke-width="7" stroke-linecap="round" fill="none"/>
<path d="M28 34C36 24 64 24 72 34L54 92C52 97 48 97 46 92Z" fill="#ff9f43"/>
<path d="M42 64H48M52 76H57" stroke="#e8822a" stroke-width="3" stroke-linecap="round"/>${rosto(50, 44, .75)}`,
    tomate: `<circle cx="50" cy="56" r="34" fill="#ff5e5e"/>
<path d="M50 26L44 16L50 20L56 14L56 24L68 22L58 30L50 28L42 31L32 22L44 24Z" fill="#6cc46c"/>
<ellipse cx="32" cy="46" rx="5" ry="8" fill="#fff" opacity=".35"/>${rosto(50, 58, .9)}`,
    batata: `<path d="M14 58C12 36 34 26 54 28C78 30 90 44 86 62C82 80 62 86 44 84C26 82 15 74 14 58Z" fill="#e8bf86"/>
<g fill="#c99a5e"><circle cx="26" cy="46" r="2.4"/><circle cx="74" cy="42" r="2.4"/><circle cx="72" cy="74" r="2.4"/><circle cx="30" cy="74" r="2"/></g>${rosto(50, 56, .9)}`,
    ovo: `<ellipse cx="50" cy="54" rx="28" ry="36" fill="#fffaf0" stroke="#efdfc8" stroke-width="2"/>
<ellipse cx="40" cy="36" rx="5" ry="8" fill="#fff"/>${rosto(50, 60, .8)}`,
    leite: `<path d="M28 30L50 12L72 30Z" fill="#cfe9fb"/><rect x="44" y="6" width="12" height="8" rx="2" fill="#8cc8f0"/>
<rect x="28" y="30" width="44" height="60" rx="6" fill="#fff" stroke="#e3eef5" stroke-width="2"/>
<rect x="28" y="70" width="44" height="12" fill="#8cc8f0"/>${rosto(50, 50, .8)}`,
    farinha: `<path d="M36 36Q42 18 50 22Q58 18 64 36" fill="#f6ead6" stroke="#e8d6b8" stroke-width="2"/>
<path d="M24 36Q50 26 76 36L80 86Q50 96 20 86Z" fill="#f6ead6" stroke="#e8d6b8" stroke-width="2"/>
<rect x="38" y="30" width="24" height="5" rx="2.5" fill="#ff9fb0"/>${rosto(50, 56, .85)}`,
    pao: `<path d="M12 62C12 34 88 34 88 62V76Q50 86 12 76Z" fill="#e9a95b"/>
<path d="M30 42L36 48M48 38L54 44M66 42L72 48" stroke="#c98a3f" stroke-width="3" stroke-linecap="round"/>${rosto(50, 62, .85)}`,
    queijo: `<path d="M10 70L74 30L92 48V84H10Z" fill="#ffd45c"/>
<g fill="#f2b93a"><circle cx="80" cy="54" r="5"/><circle cx="22" cy="78" r="4"/><circle cx="84" cy="76" r="3"/></g>${rosto(52, 66, .8)}`,
    alface: `<path d="M50 14C62 14 66 24 74 26C86 28 90 42 86 52C92 62 86 78 74 80C66 90 54 92 50 88C46 92 34 90 26 80C14 78 8 62 14 52C10 42 14 28 26 26C34 24 38 14 50 14Z" fill="#8fd16a"/>
<ellipse cx="50" cy="56" rx="26" ry="24" fill="#a9df85"/>${rosto(50, 54, .9)}`,
  }).map(([nome, corpo]) => [nome, svg('0 0 100 100', corpo)])),

  // ---------- Recipientes (160 x 100): "tras" fica atrás dos ingredientes, "frente" na frente ----------
  recipientes: {
    tigela: {
      tras: svg('0 0 160 100', '<ellipse cx="80" cy="40" rx="70" ry="12" fill="#ffb8c8"/><ellipse cx="80" cy="41" rx="62" ry="8" fill="#f79fb3"/>'),
      frente: svg('0 0 160 100', `<path d="M10 40H150C148 78 120 96 80 96C40 96 12 78 10 40Z" fill="#ffd6de"/>
<path d="M10 40Q80 56 150 40" stroke="#ffb8c8" stroke-width="5" fill="none" stroke-linecap="round"/>${rosto(80, 70, 1.2)}`),
    },
    panela: {
      tras: svg('0 0 160 100', '<ellipse cx="80" cy="34" rx="58" ry="10" fill="#e9b949"/>'),
      frente: svg('0 0 160 100', `<rect x="4" y="44" width="22" height="10" rx="5" fill="#f2c45a"/><rect x="134" y="44" width="22" height="10" rx="5" fill="#f2c45a"/>
<path d="M22 34H138V80Q138 94 124 94H36Q22 94 22 80Z" fill="#ffe08a"/>
<path d="M22 34Q80 46 138 34" stroke="#ffd25e" stroke-width="6" fill="none" stroke-linecap="round"/>
<rect x="30" y="50" width="6" height="28" rx="3" fill="#fff" opacity=".45"/>${rosto(80, 64, 1.2)}`),
    },
    frigideira: {
      tras: svg('0 0 160 100', '<rect x="118" y="50" width="40" height="11" rx="5.5" fill="#c9a27e"/><ellipse cx="68" cy="56" rx="58" ry="22" fill="#8cc9bd"/><ellipse cx="68" cy="54" rx="50" ry="17" fill="#5fa79a"/>'),
      frente: svg('0 0 160 100', `<path d="M10 56Q10 84 68 84Q126 84 126 56Q120 72 68 72Q16 72 10 56Z" fill="#9bd3c9"/>${rosto(68, 76, .7)}`),
    },
    tabua: {
      tras: svg('0 0 160 100', ''),
      frente: svg('0 0 160 100', `<rect x="14" y="56" width="132" height="32" rx="12" fill="#e3b47e"/>
<rect x="14" y="56" width="132" height="8" rx="4" fill="#efc896"/><circle cx="132" cy="72" r="5" fill="#c99560"/>${rosto(70, 74, .9)}`),
    },
  },

  // ---------- Pratos prontos (120 x 100) ----------
  pratos: {
    salada: svg('0 0 120 100', `<ellipse cx="60" cy="44" rx="48" ry="10" fill="#b2e3d5"/>
<circle cx="40" cy="38" r="10" fill="#ff6f86"/><circle cx="60" cy="34" r="9" fill="#ffe48a"/><circle cx="78" cy="38" r="10" fill="#ff8a7a"/>
<circle cx="50" cy="42" r="7" fill="#ffd84d"/><circle cx="70" cy="43" r="7" fill="#ff6f86"/>
<path d="M58 26Q62 16 70 18Q66 26 58 26Z" fill="#6cc46c"/>
${tigelaPrato('#cdeee4')}<path d="M12 44Q60 56 108 44" stroke="#b2e3d5" stroke-width="4" fill="none"/>${rosto(60, 68, 1)}`),
    sopa: svg('0 0 120 100', `<ellipse cx="60" cy="44" rx="48" ry="10" fill="#ffab5e"/>
<g fill="#ff7a3d"><rect x="36" y="40" width="7" height="5" rx="1.5"/><rect x="66" y="38" width="7" height="5" rx="1.5"/></g>
<g fill="#fff3c4"><rect x="50" y="42" width="7" height="5" rx="1.5"/><rect x="80" y="43" width="6" height="5" rx="1.5"/></g>
<circle cx="58" cy="38" r="2.5" fill="#6cc46c"/>
${tigelaPrato('#ffd6de')}<path d="M12 44Q60 56 108 44" stroke="#ffb8c8" stroke-width="4" fill="none"/>${rosto(60, 68, 1)}`),
    panqueca: svg('0 0 120 100', `<ellipse cx="60" cy="82" rx="54" ry="12" fill="#fff" stroke="#f1e3d3" stroke-width="2"/>
${[70, 58, 46].map(y => `<ellipse cx="60" cy="${y + 4}" rx="40" ry="10" fill="#e3a752"/><ellipse cx="60" cy="${y}" rx="40" ry="10" fill="#f6c97a"/>`).join('')}
<path d="M30 46Q60 36 90 46Q86 54 80 52Q78 62 74 52Q60 58 46 52Q42 60 40 52Q32 54 30 46Z" fill="#c07a34" opacity=".9"/>
<rect x="52" y="34" width="16" height="10" rx="3" fill="#fff1a8"/>${rosto(60, 68, .9)}`),
    sanduiche: svg('0 0 120 100', `<rect x="16" y="64" width="88" height="20" rx="9" fill="#f3c27d"/>
<path d="M14 62Q22 54 30 62T46 62T62 62T78 62T94 62T106 62V68H14Z" fill="#8fd16a"/>
<path d="M20 58L100 58L92 66L28 66Z" fill="#ffd45c"/>
<ellipse cx="44" cy="56" rx="14" ry="4" fill="#ff5e5e"/><ellipse cx="76" cy="56" rx="14" ry="4" fill="#ff5e5e"/>
<path d="M16 52C16 26 104 26 104 52Q104 58 96 58H24Q16 58 16 52Z" fill="#e9a95b"/>${rosto(60, 42, 1)}`),
  },

  // ---------- Clientes (120 x 170) ----------
  clientes: {
    coelho: svg('0 0 120 170', `<ellipse cx="60" cy="150" rx="42" ry="30" fill="#ffd6e0"/>
<g class="orelhas"><g stroke="#efdcd3" stroke-width="2" fill="#fff"><ellipse cx="42" cy="36" rx="12" ry="32"/><ellipse cx="78" cy="36" rx="12" ry="32"/></g>
<ellipse cx="42" cy="38" rx="6" ry="22" fill="#ffc9d6"/><ellipse cx="78" cy="38" rx="6" ry="22" fill="#ffc9d6"/></g>
<circle cx="60" cy="92" r="40" fill="#fff" stroke="#efdcd3" stroke-width="2"/>
${rosto(60, 86, 1.4, 7)}<ellipse cx="60" cy="92.5" rx="3" ry="2" fill="#ff8fa8"/>`),
    gato: svg('0 0 120 170', `<ellipse cx="60" cy="150" rx="42" ry="30" fill="#cde9ff"/>
<path d="M24 74L30 28L58 56Z" fill="#ffb766"/><path d="M96 74L90 28L62 56Z" fill="#ffb766"/>
<path d="M30 62L33 40L48 56Z" fill="#ffd9b0"/><path d="M90 62L87 40L72 56Z" fill="#ffd9b0"/>
<circle cx="60" cy="92" r="40" fill="#ffc98a"/>
<path d="M52 56L54 66M60 54V66M68 56L66 66" stroke="#f0a14f" stroke-width="3.5" stroke-linecap="round"/>
<path d="M22 98H36M22 106L36 103M98 98H84M98 106L84 103" stroke="#d08a4a" stroke-width="1.6" stroke-linecap="round"/>
${rosto(60, 86, 1.4, 7)}<path d="M57 91H63L60 94Z" fill="#ff8fa8"/>`),
    urso: svg('0 0 120 170', `<ellipse cx="60" cy="150" rx="42" ry="30" fill="#fff1b8"/>
<circle cx="28" cy="58" r="15" fill="#c99a6e"/><circle cx="92" cy="58" r="15" fill="#c99a6e"/>
<circle cx="28" cy="58" r="8" fill="#ebc7a2"/><circle cx="92" cy="58" r="8" fill="#ebc7a2"/>
<circle cx="60" cy="92" r="40" fill="#d8ab7d"/>
<ellipse cx="60" cy="102" rx="18" ry="13" fill="#f1d3b4"/>
${rosto(60, 84, 1.4, 8)}<ellipse cx="60" cy="91" rx="4" ry="3" fill="#5a3e2e"/>`),
  },
};
