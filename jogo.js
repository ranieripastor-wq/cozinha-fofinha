'use strict';
// Cozinha Fofinha: o bichinho pede um prato, a criança põe os ingredientes, mexe e serve.

// Posições de cada camada/objeto numa tela de 360 x 640: [x, y, largura, altura].
const CENA = {
  topo: [14, 16, 332, 44],
  vaso: [10, 338, 50, 72],
  cliente: [214, 250, 150, 200],
  pedido: [204, 112, 150, 96],
  recipiente: [60, 318, 164, 104],
  colher: [134, 262, 26, 92],
  anel: [176, 250, 50, 50],
  prato: [82, 306, 120, 108],
  despensa: [12, 458, 336, 170],
};
const LINHA_DO_BALCAO = 63.2; // % da altura do fundo onde começa o balcão (o cliente fica atrás dele)

const $ = s => document.querySelector(s);
const palco = $('#palco');
const camada = nome => $('#camada-' + nome);
const sortear = lista => lista[Math.floor(Math.random() * lista.length)];
const embaralhar = lista => lista.map(v => [Math.random(), v]).sort((a, b) => a[0] - b[0]).map(v => v[1]);
const esperar = ms => new Promise(r => setTimeout(r, ms));

function colocar(el, [x, y, w, h]) {
  Object.assign(el.style, { left: x / 3.6 + '%', top: y / 6.4 + '%', width: w / 3.6 + '%', height: h / 6.4 + '%' });
  return el;
}
function criar(nomeCamada, classe, html, caixa) {
  const el = document.createElement('div');
  el.className = classe;
  el.innerHTML = html;
  camada(nomeCamada).append(el);
  return caixa ? colocar(el, caixa) : el;
}
// Reinicia uma animação CSS (para poder repetir o mesmo efeito).
function reanimar(el, classe) {
  el.classList.remove(classe); void el.offsetWidth; el.classList.add(classe);
  // tira a classe no fim, para a animação parada (respirar) voltar
  el.addEventListener('animationend', function fim(e) {
    if (e.animationName === 'entrar' || e.animationName === 'aparecer') return;
    el.classList.remove(classe); el.removeEventListener('animationend', fim);
  });
}

// ---------- Som (gerado na hora, sem arquivos), música e voz ----------
// Dois canais separados: efeitos (com a voz) e música. A música abaixa quando a criança ouve uma fala.
const prefs = Object.assign({ efeitos: true, musica: true }, ler('cozinha-som', {}));
let audio, canal = {}, voz, falando = false;
const MUSICA = .5, MUSICA_NA_FALA = .15;
function iniciarAudio() {
  if (audio) return;
  audio = new (window.AudioContext || window.webkitAudioContext)();
  const mestre = audio.createDynamicsCompressor(); // evita estourar quando muita coisa toca junto
  mestre.connect(audio.destination);
  for (const nome of ['efeitos', 'musica']) { canal[nome] = audio.createGain(); canal[nome].connect(mestre); }
  ajustarVolumes();
  setInterval(tocarMusica, 100);
}
function ajustarVolumes() {
  if (!audio) return;
  const t = audio.currentTime;
  canal.efeitos.gain.setTargetAtTime(prefs.efeitos ? 1 : 0, t, .05);
  canal.musica.gain.setTargetAtTime(prefs.musica ? (falando ? MUSICA_NA_FALA : MUSICA) : 0, t, falando ? .08 : .4);
}
function tom(freq, dur = .12, tipo = 'sine', vol = .15, atraso = 0, sobe = 1.5, saida = canal.efeitos) {
  if (!audio) return;
  const t = audio.currentTime + atraso, o = audio.createOscillator(), g = audio.createGain();
  o.type = tipo;
  o.frequency.setValueAtTime(freq, t);
  o.frequency.exponentialRampToValueAtTime(freq * sobe, t + dur);
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(.001, t + dur);
  o.connect(g).connect(saida);
  o.start(t); o.stop(t + dur);
}
// Musiquinha de caixinha de música, em loop (notas MIDI; null = pausa).
const MELODIA = [72, 76, 79, 76, 74, 77, 81, 77, 72, 76, 79, 84, 79, 76, 74, null];
const BAIXO = [48, null, null, null, 53, null, null, null, 55, null, null, null, 48, null, null, null];
const hz = m => 440 * 2 ** ((m - 69) / 12);
let passo = 0, proximaNota = 0;
function tocarMusica() {
  if (audio.state !== 'running') return;
  if (proximaNota < audio.currentTime) proximaNota = audio.currentTime + .05; // não despeja notas atrasadas
  while (proximaNota < audio.currentTime + .3) {
    const m = MELODIA[passo % 16], b = BAIXO[passo % 16], atraso = proximaNota - audio.currentTime;
    if (m) tom(hz(m), .28, 'triangle', .05, atraso, 1.001, canal.musica);
    if (b) tom(hz(b), 1.1, 'sine', .08, atraso, 1.001, canal.musica);
    proximaNota += .3; passo++;
  }
}
// App em segundo plano: silêncio total.
document.addEventListener('visibilitychange', () => {
  if (document.hidden) { audio?.suspend(); voz?.pause(); } else audio?.resume();
});
let aguaSom;
function agua(ligar) {
  if (!audio) return;
  if (!ligar) { aguaSom?.stop(); aguaSom = null; return; }
  const buf = audio.createBuffer(1, audio.sampleRate, audio.sampleRate), d = buf.getChannelData(0);
  for (let k = 0; k < d.length; k++) d[k] = Math.random() * 2 - 1;
  aguaSom = audio.createBufferSource(); aguaSom.buffer = buf; aguaSom.loop = true;
  const f = audio.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 900;
  const g = audio.createGain(); g.gain.value = .05;
  aguaSom.connect(f).connect(g).connect(canal.efeitos); aguaSom.start();
}
const SOM = {
  pop: () => tom(520, .14),
  erro: () => tom(260, .25, 'triangle', .12, 0, .6),
  mexe: () => tom(300 + Math.random() * 120, .06, 'sine', .05),
  pronto: () => [523, 659, 784, 1046].forEach((f, i) => tom(f, .18, 'sine', .12, i * .09, 1.02)),
  derrama: () => [0, .12, .24, .36, .5].forEach(a => tom(700 + Math.random() * 300, .1, 'sine', .04, a, .6)),
  nham: () => [0, .2, .4].forEach(a => tom(170, .1, 'square', .04, a, 1.3)),
};

// Voz de criança: falas gravadas em vozes/*.mp3 (gere de novo com vozes/gerar.py).
const vozes = {};
function falar(chave) {
  if (voz) { voz.pause(); voz.currentTime = 0; }
  if (!prefs.efeitos) return;
  if (!vozes[chave]) {
    const a = vozes[chave] = new Audio(`vozes/${chave}.mp3`);
    a.addEventListener('play', () => { falando = true; ajustarVolumes(); });
    for (const ev of ['ended', 'pause']) a.addEventListener(ev, () => { falando = false; ajustarVolumes(); });
  }
  voz = vozes[chave];
  voz.play().catch(() => {});
}

// ---------- Salvamento: tudo fica no aparelho e sobrevive ao app fechar ----------
function ler(chave, padrao) {
  try { return JSON.parse(localStorage.getItem(chave)) ?? padrao; } catch { return padrao; }
}
function gravar(chave, valor) {
  try { localStorage.setItem(chave, JSON.stringify(valor)); } catch { /* sem espaço: o jogo segue sem salvar */ }
}

// ---------- Tremidinha de tela (game-feel) ----------
const semMovimento = matchMedia('(prefers-reduced-motion: reduce)');
function tremer(forca) {
  if (semMovimento.matches) return;
  const q = [];
  for (let k = 0; k <= 6; k++) {
    const f = forca * (1 - k / 6) ** 2; // trauma: forte no começo e some depressa
    q.push({ transform: `translate(${(Math.random() - .5) * 2 * f}cqw, ${(Math.random() - .5) * 2 * f}cqw) scale(1.03)` });
  }
  q.push({ transform: 'none' });
  for (const n of ['parede', 'luz', 'cliente', 'moveis', 'objetos']) camada(n).animate(q, { duration: 320, easing: 'linear' });
}

// ---------- Montagem da cena (camadas fixas) ----------
camada('parede').innerHTML = ARTE.fundo;
camada('moveis').innerHTML = ARTE.fundo;
camada('moveis').firstChild.style.clipPath = `inset(${LINHA_DO_BALCAO}% 0 0 0)`;
camada('luz').innerHTML = ARTE.luz;
criar('objetos', 'vaso', ARTE.vaso, CENA.vaso);

const topo = criar('interface', 'topo',
  `<div class="pilula"></div>
   <div class="botoes"><button class="redondo" id="musica"></button><button class="redondo" id="som"></button></div>`, CENA.topo);
const pedido = criar('interface', 'pedido escondido', '', CENA.pedido);
const despensa = criar('interface', 'despensa', '<div class="aba">🧺 Despensa</div><div class="grade"></div>', CENA.despensa);
const anel = criar('interface', 'anel escondido', ARTE.anel, CENA.anel);

const BOTOES_SOM = { som: ['efeitos', '🔊', '🔇', 'sons e vozes'], musica: ['musica', '🎵', '🎵', 'música'] };
function mostrarBotoesSom() {
  for (const [id, [chave, liga, desliga, nome]] of Object.entries(BOTOES_SOM)) {
    const b = $('#' + id);
    b.textContent = prefs[chave] ? liga : desliga;
    b.classList.toggle('desligado', !prefs[chave]);
    b.setAttribute('aria-label', (prefs[chave] ? 'Desligar ' : 'Ligar ') + nome);
  }
}
for (const [id, [chave]] of Object.entries(BOTOES_SOM)) $('#' + id).addEventListener('click', () => {
  prefs[chave] = !prefs[chave];
  if (!prefs.efeitos) voz?.pause();
  gravar('cozinha-som', prefs);
  mostrarBotoesSom();
  ajustarVolumes();
});
mostrarBotoesSom();

// ---------- Estado do jogo ----------
// estado: 'parado' -> 'ingredientes' -> 'mexer' -> 'servir' -> 'comendo'
let estado = 'parado', receita, tipoCliente, clienteEl, recipienteEl, colherEl, pratoEl;
let colocados = [], porcoes = 0, mexido = 0, servidos = 0, apertado = false, ultimoPonto, ultimoVapor = 0;
// Fase atual (guardada no aparelho), pedidos atendidos e erros nesta fase.
// Compra única "Cozinha completa": as GRATIS primeiras fases são livres; o resto libera pela Google Play (android/Loja.java).
const GRATIS = 4;
let completa = ler('cozinha-completa', false);
const faseSalva = () => Math.min(Number(localStorage.getItem('cozinha-fase')) || 0, FASES.length - 1);
const limiteDeFase = () => completa ? FASES.length - 1 : GRATIS - 1;
let faseN = Math.min(faseSalva(), limiteDeFase());
const fase = () => FASES[faseN];
// O meio da fase também fica salvo: se o app fechar, a criança volta com os pedidos já feitos.
const meio = ler('cozinha-meio', null);
const continua = meio?.fase === faseN && meio.atendidos < fase().clientes;
let atendidos = continua ? meio.atendidos : 0, erros = continua ? meio.erros : 0, errosNoPedido = 0;
const salvarMeio = () => gravar('cozinha-meio', { fase: faseN, atendidos, erros });

function atualizarTopo() {
  const f = fase();
  topo.querySelector('.pilula').innerHTML =
    `Fase ${faseN + 1} <span class="bolinhas">${'●'.repeat(atendidos)}${'○'.repeat(f.clientes - atendidos)}</span>`;
  topo.querySelector('.pilula').setAttribute('aria-label', `Fase ${faseN + 1}, ${atendidos} de ${f.clientes} pedidos`);
}

function novoCliente() {
  const opcoes = RECEITAS.filter(r => fase().pratos.includes(r.prato));
  receita = sortear(opcoes.length > 1 ? opcoes.filter(r => r !== receita) : opcoes);
  atualizarTopo();
  tipoCliente = sortear(CLIENTES.filter(c => c !== tipoCliente));
  colocados = []; porcoes = 0; mexido = 0; errosNoPedido = 0; chamou = null; estado = 'ingredientes';
  despensa.classList.remove('descansa');

  camada('cliente').innerHTML = '';
  clienteEl = criar('cliente', 'cliente', `<div class="corpo">${ARTE.clientes[tipoCliente]}</div>`, CENA.cliente);
  clienteEl.addEventListener('pointerdown', () => cocegas(clienteEl));

  recipienteEl?.remove();
  const r = ARTE.recipientes[receita.recipiente];
  recipienteEl = criar('objetos', 'recipiente', `${r.tras}<div class="conteudo"></div>${r.frente}`, CENA.recipiente);
  recipienteEl.dataset.r = receita.recipiente;
  recipienteEl.addEventListener('pointerdown', e => {
    if (estado !== 'mexer') return;
    apertado = true; ultimoPonto = [e.clientX, e.clientY];
    moverColher(e.clientX, e.clientY);
    mexer(.08);
  });

  pedido.innerHTML = `<div class="pedido-nome">${receita.titulo}</div><div class="pedido-itens">${
    receita.ingredientes.map(i => `<div class="item" data-i="${i}">${ARTE.ingredientes[i]}<span class="ok">✓</span></div>`).join('')}</div>`;
  montarDespensa();
  setTimeout(() => { pedido.classList.remove('escondido'); falar('pedido-' + receita.prato); }, 800);
  setTimeout(() => { if (estado === 'ingredientes' && !colocados.length) pedir(); }, 3600);
  reiniciarDica();
}

function montarDespensa() {
  const vagas = Math.min(fase().extras, 8 - receita.ingredientes.length);
  const outros = embaralhar(Object.keys(ARTE.ingredientes).filter(i => !receita.ingredientes.includes(i))).slice(0, vagas);
  const grade = despensa.querySelector('.grade');
  grade.innerHTML = embaralhar([...receita.ingredientes, ...outros])
    .map(i => `<button class="pote" data-i="${i}" aria-label="${NOMES[i]}">${ARTE.ingredientes[i]}</button>`).join('');
  grade.querySelectorAll('.pote').forEach(b => {
    b.addEventListener('pointerdown', e => pegarIngrediente(e, b));
    b.addEventListener('click', e => { if (e.detail === 0) pegarIngrediente(null, b); }); // teclado
  });
}

// ---------- Arrastar (ou só tocar: o item voa sozinho) ----------
function arrastar(e, origem, html, alvo, aoChegar) {
  e?.preventDefault();
  reiniciarDica();
  const p = palco.getBoundingClientRect(), r = origem.getBoundingClientRect();
  const f = document.createElement('div');
  f.className = 'fantasma';
  f.innerHTML = html;
  Object.assign(f.style, { left: r.left - p.left + 'px', top: r.top - p.top + 'px', width: r.width + 'px', height: r.height + 'px' });
  camada('efeitos').append(f);
  origem.classList.add('pegando');
  if (!e) return levar(f, origem, alvo, aoChegar);

  const x0 = e.clientX, y0 = e.clientY;
  let moveu = false;
  const mover = ev => {
    const dx = ev.clientX - x0, dy = ev.clientY - y0;
    if (Math.hypot(dx, dy) > 10) moveu = true;
    f.style.transform = `translate(${dx}px, ${dy}px) scale(1.2)`;
    olharPara(ev.clientX);
  };
  const soltar = ev => {
    removeEventListener('pointermove', mover);
    removeEventListener('pointerup', soltar);
    removeEventListener('pointercancel', soltar);
    olharPara(null);
    const a = alvo.getBoundingClientRect(), folga = a.width * .25;
    const dentro = ev.type === 'pointerup' && (!moveu ||
      (ev.clientX > a.left - folga && ev.clientX < a.right + folga && ev.clientY > a.top - folga && ev.clientY < a.bottom + folga));
    if (dentro) levar(f, origem, alvo, aoChegar); else voltar(f, origem);
  };
  addEventListener('pointermove', mover);
  addEventListener('pointerup', soltar);
  addEventListener('pointercancel', soltar);
}
async function levar(f, origem, alvo, aoChegar) {
  await voarPara(f, alvo.getBoundingClientRect(), .5);
  if (aoChegar()) { f.remove(); origem.classList.remove('pegando'); } else voltar(f, origem);
}
async function voltar(f, origem) {
  await voarPara(f, origem.getBoundingClientRect(), 1, 0);
  f.remove(); origem.classList.remove('pegando');
}
function voarPara(el, destino, escala, arco = 1) {
  const p = palco.getBoundingClientRect(), r = el.getBoundingClientRect();
  el.getAnimations().forEach(a => a.cancel());
  Object.assign(el.style, { left: r.left - p.left + 'px', top: r.top - p.top + 'px', width: r.width + 'px', height: r.height + 'px', transform: 'none' });
  const dx = destino.left + destino.width / 2 - (r.left + r.width / 2);
  const dy = destino.top + destino.height / 2 - (r.top + r.height / 2);
  const alto = -Math.min(80, Math.abs(dx) * .4 + 30) * arco;
  return el.animate([
    { transform: 'none' },
    { transform: `translate(${dx / 2}px, ${dy / 2 + alto}px) scale(${(1 + escala) / 2})`, offset: .5 },
    { transform: `translate(${dx}px, ${dy}px) scale(${escala})` },
  ], { duration: 450, easing: 'ease-in-out', fill: 'forwards' }).finished;
}

// ---------- Ingredientes ----------
function pegarIngrediente(e, pote) {
  const i = pote.dataset.i;
  if (!podeColocar() || pote.classList.contains('pegando')) return;
  arrastar(e, pote, ARTE.ingredientes[i], recipienteEl, () => {
    if (!podeColocar()) return false;
    if (!receita.ingredientes.includes(i)) { errou(pote); return false; }
    acertou(pote, i);
    return true;
  });
}

// Pode pôr ingrediente enquanto a panela não encheu e ninguém começou a mexer.
const podeColocar = () => (estado === 'ingredientes' || (estado === 'mexer' && mexido === 0)) && porcoes < CHEIO;
const faltando = () => receita.ingredientes.find(i => !colocados.includes(i));
// O bichinho pede o próximo ingrediente pelo nome, e ele pulsa no balão do pedido.
function pedir(prefixo = 'pega') {
  const i = faltando();
  pedido.querySelectorAll('.item').forEach(el => el.classList.toggle('pedindo', el.dataset.i === i));
  if (i) { falar(`${prefixo}-${i}`); reanimar(clienteEl, 'oba'); }
  return i;
}

function acertou(pote, i) {
  const primeira = !colocados.includes(i);
  if (primeira) colocados.push(i);
  porcoes++;
  pedido.querySelector(`.item[data-i="${i}"]`).classList.add('feito');
  cairNaPanela(i);
  despensa.querySelector('.pote.ajuda')?.classList.remove('ajuda');
  SOM.pop();
  tremer(.35);
  brilhos(recipienteEl, 4);
  reanimar(recipienteEl, 'feliz');
  reanimar(clienteEl, 'oba');
  if (porcoes >= CHEIO) { despensa.classList.add('descansa'); if (estado !== 'mexer') comecarMexer(); falar('cheio'); }
  else if (faltando()) pedir('agora');
  else if (estado !== 'mexer') { pedir(); comecarMexer(); falar('mais'); }
  else falar(sortear(['acerto-1', 'acerto-2', 'acerto-3', 'acerto-4']));
}

// ---------- Como cada coisa cai na panela ----------
function cairNaPanela(i) {
  const q = QUEDA[i] || {}, conteudo = recipienteEl.querySelector('.conteudo');
  const nivel = Math.min(1, porcoes / CHEIO); // a pilha sobe a cada porção
  if (q.derrama) return derramar(i, q);
  if (q.quebra) return pedacos(conteudo, nivel, 1, 'gema', ['#ffc928', '#fff7e6']);
  if (q.pica) return pedacos(conteudo, nivel, q.n || 5, q.forma, q.pica);
  const d = document.createElement('div'); // inteiro (massa)
  d.className = 'dentro';
  d.innerHTML = ARTE.ingredientes[i];
  d.style.left = 10 + Math.random() * 55 + '%';
  d.style.bottom = nivel * 30 + '%';
  conteudo.append(d);
}
function pedacos(conteudo, nivel, n, forma, [miolo, casca]) {
  for (let k = 0; k < n; k++) {
    const p = document.createElement('i');
    p.className = 'pedaco ' + forma;
    p.style.background = `radial-gradient(circle at 45% 40%, ${miolo} 45%, ${casca} 75%)`;
    p.style.left = 14 + Math.random() * 62 + '%';
    p.style.bottom = Math.max(0, nivel * 40 + (Math.random() - .5) * 14) + '%';
    p.style.rotate = Math.random() * 360 + 'deg';
    p.style.animationDelay = k * .06 + 's';
    conteudo.append(p);
  }
}
// Leite e farinha: a caixa vira em cima da panela e o líquido (ou o pó) escorre.
function derramar(i, q) {
  const c = centro(recipienteEl);
  const caixa = particula('despejo', ARTE.ingredientes[i], c.x - 1, c.y - 33);
  const jorro = particula('jorro' + (q.po ? ' po' : ''), '', c.x - 2.2, c.y - 16);
  jorro.style.setProperty('--cor', q.derrama);
  jorro.style.height = 16 + c.h * .3 + 'cqw';
  SOM.derrama?.();
  const caldo = recipienteEl.querySelector('.caldo') ||
    recipienteEl.querySelector('.conteudo').appendChild(Object.assign(document.createElement('div'), { className: 'caldo' }));
  setTimeout(() => {
    caldo.style.background = q.derrama;
    caldo.style.height = Math.min(70, 22 + porcoes * 6) + '%';
  }, 450);
  return caixa;
}

function errou(pote) {
  erros++; errosNoPedido++;
  salvarMeio();
  SOM.erro();
  tremer(1.2);
  reanimar(pote, 'chacoalha');
  reanimar(clienteEl, 'nao');
  falar('erro');
  setTimeout(() => { if (estado === 'ingredientes') pedir(); }, 2200);
  // Duas tentativas erradas: o pote certo pisca e a mãozinha mostra o caminho, para ninguém travar.
  if (errosNoPedido >= 2) {
    const falta = faltando();
    if (falta) despensa.querySelector(`.pote[data-i="${falta}"]`).classList.add('ajuda');
    clearTimeout(timerDica);
    timerDica = setTimeout(dica, 900);
  }
}

// ---------- Mexer ----------
function comecarMexer() {
  estado = 'mexer';
  colherEl = criar('objetos', 'colher', ARTE.colher, CENA.colher);
  anel.classList.remove('escondido');
  atualizarAnel();
  recipienteEl.classList.add('mexer');
  reiniciarDica();
}
function atualizarAnel() {
  anel.querySelector('.progresso').setAttribute('stroke-dasharray', `${mexido * 100} 100`);
}
addEventListener('pointermove', e => {
  if (!apertado || estado !== 'mexer') return;
  const d = Math.hypot(e.clientX - ultimoPonto[0], e.clientY - ultimoPonto[1]);
  ultimoPonto = [e.clientX, e.clientY];
  moverColher(e.clientX, e.clientY);
  mexer(d / palco.clientWidth * .45);
});
addEventListener('pointerup', () => { apertado = false; colherEl?.classList.remove('gira'); });
// A colher acompanha o dedo, presa dentro da boca da panela, e inclina para o lado em que anda.
function moverColher(x, y) {
  if (!colherEl) return;
  const r = recipienteEl.getBoundingClientRect(), rx = r.width * .3, ry = r.height * .14;
  let dx = x - (r.left + r.width / 2), dy = y - (r.top + r.height * .22);
  const fora = Math.hypot(dx / rx, dy / ry);
  if (fora > 1) { dx /= fora; dy /= fora; }
  const p = palco.clientWidth / 100;
  colherEl.classList.add('segue');
  colherEl.style.translate = `${dx / p}cqw ${dy / p}cqw`;
  colherEl.style.rotate = dx / rx * 28 + 'deg';
}

function mexer(quanto) {
  if (mexido === 0) despensa.classList.add('descansa');
  mexido = Math.min(1, mexido + quanto);
  if (!colherEl.classList.contains('segue')) colherEl.classList.add('gira');
  atualizarAnel();
  const agora = performance.now();
  if (agora - ultimoVapor > 180) {
    ultimoVapor = agora;
    SOM.mexe();
    if (receita.quente) vapor(recipienteEl); else brilhos(recipienteEl, 1);
  }
  reiniciarDica();
  if (mexido >= 1) ficouPronto();
}

// ---------- Servir ----------
function ficouPronto() {
  estado = 'servir';
  apertado = false;
  colherEl.remove();
  anel.classList.add('escondido');
  recipienteEl.classList.remove('mexer');
  recipienteEl.classList.add('some');
  SOM.pronto();
  tremer(.6);
  brilhos(recipienteEl, 8);
  pratoEl = criar('objetos', 'prato', ARTE.pratos[receita.prato], CENA.prato);
  pratoEl.tabIndex = 0;
  pratoEl.setAttribute('role', 'button');
  pratoEl.setAttribute('aria-label', `Servir ${receita.titulo}`);
  pratoEl.addEventListener('pointerdown', e => servir(e));
  pratoEl.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); servir(null); } });
  falar('pronto');
  reiniciarDica();
}
function servir(e) {
  if (estado !== 'servir' || pratoEl.classList.contains('pegando')) return;
  arrastar(e, pratoEl, ARTE.pratos[receita.prato], clienteEl, () => { comer(); return true; });
}

async function comer() {
  estado = 'comendo';
  clearTimeout(timerDica);
  pratoEl.remove();
  pedido.classList.add('escondido');
  clienteEl.classList.add('comendo');
  SOM.nham();
  await esperar(1000);
  clienteEl.classList.remove('comendo');
  clienteEl.classList.add('feliz');
  coracoes(clienteEl, 6);
  SOM.pronto();
  servidos++;
  atendidos++;
  atualizarTopo();
  reanimar(topo.querySelector('.pilula'), 'pula');
  const acabou = atendidos >= fase().clientes;
  if (!acabou) salvarMeio();
  falar(sortear(['comer-1', 'comer-2', 'comer-3']));
  await esperar(1900);
  if (!acabou) falar(sortear(['tchau-1', 'tchau-2']));
  clienteEl.classList.add('sai');
  await esperar(750);
  if (acabou) { await lavarLouca(); fimDaFase(); } else novoCliente();
}

// ---------- Hora de lavar a louça (no fim de cada fase) ----------
// Etapas: ligar a torneira -> esfregar com a esponja -> levar o prato na água -> fechar a torneira -> guardar.
const PIA = {
  pia: [30, 300, 300, 270], torneira: [148, 215, 120, 168], agua: [243, 288, 16, 150],
  prato: [55, 372, 130, 128], esponja: [250, 528, 95, 72], escorredor: [14, 140, 150, 110], bicho: [238, 112, 112, 160],
};
const LAVA_DICA = {
  'lavar-abrir': () => ['torneira', 'torneira'], 'lavar-esfregar': () => ['esponja', 'prato'],
  'lavar-enxaguar': () => ['prato', 'agua'], 'lavar-fechar': () => ['torneira', 'torneira'], 'lavar-guardar': () => ['prato', 'escorredor'],
};
let lava, sujo, espuma;
function lavarLouca(pratos = 2) {
  return new Promise(fim => {
    despensa.classList.add('fora');
    lava = criar('objetos', 'lavar', `${ARTE.fundo}<div class="vidro"></div>`);
    const peca = (classe, html) => colocar(Object.assign(lava.appendChild(document.createElement('div')), { className: classe, innerHTML: html }), PIA[classe]);
    peca('escorredor', ARTE.pia.escorredor);
    peca('pia', ARTE.pia.pia);
    const agua_ = peca('agua', '');
    const torneira = peca('torneira', ARTE.pia.torneira);
    const bicho = peca('bicho', `<div class="corpo">${ARTE.clientes[tipoCliente]}</div>`);
    const esponja = peca('esponja', ARTE.pia.esponja);
    let prato, lavados = 0;
    torneira.setAttribute('role', 'button'); torneira.tabIndex = 0; torneira.setAttribute('aria-label', 'Torneira');
    bicho.addEventListener('pointerdown', () => cocegas(bicho));

    function novoPrato() {
      prato = peca('prato', `${ARTE.pia['prato-vazio']}<div class="sujeira">${'<i></i>'.repeat(5)}</div><div class="espuma">${'<b></b>'.repeat(9)}</div>`);
      prato.querySelectorAll('.sujeira i').forEach(i => Object.assign(i.style, { left: 15 + Math.random() * 55 + '%', top: 20 + Math.random() * 45 + '%', scale: .6 + Math.random() * .7 }));
      prato.querySelectorAll('.espuma b').forEach(b => Object.assign(b.style, { left: 10 + Math.random() * 70 + '%', top: 10 + Math.random() * 60 + '%', scale: .5 + Math.random() }));
      sujo = 1; espuma = 0; pintar();
      etapa('lavar-abrir', lavados ? null : 'lavar-comeca');
    }
    function pintar() {
      prato.style.setProperty('--sujo', sujo);
      prato.style.setProperty('--espuma', espuma);
    }
    function etapa(nome, fala) {
      estado = nome;
      if (fala) { falar(fala); reanimar(bicho, 'oba'); }
      reiniciarDica();
    }
    const tocarTorneira = () => {
      if (estado === 'lavar-abrir') {
        lava.classList.add('aberta'); agua(true); SOM.pop();
        etapa('lavar-esfregar', 'lavar-esfrega');
      } else if (estado === 'lavar-fechar') {
        lava.classList.remove('aberta'); agua(false); SOM.pronto(); brilhos(torneira, 5);
        etapa('lavar-guardar', 'lavar-fechou');
        setTimeout(() => { if (estado === 'lavar-guardar') falar('lavar-guarda'); }, 1800);
      }
    };
    torneira.addEventListener('pointerdown', tocarTorneira);
    torneira.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') tocarTorneira(); });

    // Esponja: segue o dedo; esfregar em cima do prato tira a sujeira e faz espuma.
    esponja.addEventListener('pointerdown', e => {
      if (estado !== 'lavar-esfregar') return;
      e.preventDefault();
      const x0 = e.clientX, y0 = e.clientY;
      let ultimo = [x0, y0];
      esponja.classList.add('na-mao');
      const mover = ev => {
        esponja.style.translate = `${ev.clientX - x0}px ${ev.clientY - y0}px`;
        const r = prato.getBoundingClientRect();
        const em = ev.clientX > r.left && ev.clientX < r.right && ev.clientY > r.top && ev.clientY < r.bottom;
        const d = Math.hypot(ev.clientX - ultimo[0], ev.clientY - ultimo[1]);
        ultimo = [ev.clientX, ev.clientY];
        if (!em || estado !== 'lavar-esfregar') return;
        esfregar(d / palco.clientWidth * .5);
      };
      const soltar = () => {
        removeEventListener('pointermove', mover); removeEventListener('pointerup', soltar); removeEventListener('pointercancel', soltar);
        esponja.classList.remove('na-mao'); esponja.style.translate = '';
      };
      addEventListener('pointermove', mover); addEventListener('pointerup', soltar); addEventListener('pointercancel', soltar);
    });
    esponja.addEventListener('click', e => { if (e.detail === 0 && estado === 'lavar-esfregar') esfregar(1); }); // teclado
    let ultimoSom = 0;
    function esfregar(quanto) {
      sujo = Math.max(0, sujo - quanto); espuma = Math.min(1, espuma + quanto * 1.2); pintar();
      if (performance.now() - ultimoSom > 160) { ultimoSom = performance.now(); SOM.mexe(); brilhos(prato, 1); }
      reiniciarDica();
      if (sujo > 0) return;
      espuma = 1; pintar();
      etapa('lavar-enxaguar', 'lavar-enxagua');
    }

    // Prato: primeiro vai para debaixo da água, depois para o escorredor.
    lava.addEventListener('pointerdown', e => {
      if (!prato?.contains(e.target)) return;
      if (estado === 'lavar-enxaguar') arrastar(e, prato, ARTE.pia['prato-vazio'], agua_, () => {
        espuma = 0; pintar(); SOM.pronto(); brilhos(prato, 8); tremer(.4);
        etapa('lavar-fechar', 'lavar-fecha');
        return false; // o prato volta para a pia, já limpinho
      });
      else if (estado === 'lavar-guardar') arrastar(e, prato, ARTE.pia['prato-vazio'], lava.querySelector('.escorredor'), () => {
        prato.remove(); lavados++;
        const seco = document.createElement('div');
        seco.className = 'seco'; seco.innerHTML = ARTE.pia['prato-vazio'];
        seco.style.left = 14 + lavados * 22 + '%';
        lava.querySelector('.escorredor').append(seco);
        SOM.pop(); coracoes(bicho, 3); reanimar(bicho, 'oba');
        if (lavados < pratos) { estado = 'parado'; setTimeout(novoPrato, 700); return true; }
        estado = 'parado';
        falar('lavar-fim');
        setTimeout(() => { lava.remove(); lava = null; despensa.classList.remove('fora'); fim(); }, 2200);
        return true;
      });
    });
    novoPrato();
  });
}

// ---------- Fim da fase: estrelas e próxima fase ----------
function fimDaFase() {
  estado = 'parado';
  const estrelas = erros === 0 ? 3 : erros <= 2 ? 2 : 1;
  const ultima = faseN === FASES.length - 1;
  const trancada = !ultima && faseN + 1 > limiteDeFase();
  const zerou = faseN === FASES.length - 2;
  const recorde = JSON.parse(localStorage.getItem('cozinha-estrelas') || '{}');
  recorde[faseN] = Math.max(recorde[faseN] || 0, estrelas);
  localStorage.setItem('cozinha-estrelas', JSON.stringify(recorde));
  if (!ultima) localStorage.setItem('cozinha-fase', faseN + 1);
  gravar('cozinha-meio', { fase: ultima ? faseN : faseN + 1, atendidos: 0, erros: 0 });
  confete();
  SOM.pronto();
  falar(zerou ? 'tudo-completo' : 'fase-completa');
  const ganhou = estrelas === 3 ? 2 : 1; // pacotinho é prêmio de jogar, nunca vendido (ECA Digital proíbe caixa-surpresa paga)
  pacotes += ganhou; gravar('cozinha-pacotes', pacotes);
  setTimeout(() => { if (document.querySelector('#abrir-pacote')) falar('pacotinho'); }, 2600);
  const cartao = criar('interface', 'fim-fase', `<div class="cartao-fase">
    <div class="titulo-fase">Fase ${faseN + 1} completa!</div>
    <div class="estrelas">${[1, 2, 3].map(n => `<span class="${n <= estrelas ? 'ganhou' : ''}" style="animation-delay:${n * .25}s">★</span>`).join('')}</div>
    <button class="btn-grande" id="proxima">${ultima ? '▶ Mais festa' : trancada ? '▶ Jogar de novo' : '▶ Próxima fase'}</button>
    <button class="btn-pacote" id="abrir-pacote">📦 Abrir ${ganhou > 1 ? ganhou + ' pacotinhos' : 'pacotinho'}</button>
    ${trancada ? '<button class="btn-texto" id="mais-fases">👪 Mais fases</button>' : ''}</div>`);
  cartao.querySelector('#abrir-pacote').addEventListener('click', e => { e.currentTarget.remove(); abrirPacotes(); });
  cartao.querySelector('#proxima').addEventListener('click', () => {
    cartao.remove();
    if (!ultima && !trancada) faseN++;
    comecarFase(!ultima && !trancada);
  });
  cartao.querySelector('#mais-fases')?.addEventListener('click', () => portaDosPais(telaCompra));
}

function comecarFase(anunciar, continuar = false) {
  if (!continuar) { atendidos = 0; erros = 0; }
  atualizarTopo();
  const faixa = criar('interface', 'faixa-fase', `Fase ${faseN + 1}<small>${fase().nome}</small>`);
  faixa.addEventListener('animationend', () => faixa.remove());
  if (anunciar) falar('nova-fase');
  setTimeout(novoCliente, anunciar ? 1600 : 900);
}

// ---------- Efeitos ----------
function centro(el) {
  const p = palco.getBoundingClientRect(), r = el.getBoundingClientRect(), u = p.width / 100;
  return { x: (r.left - p.left + r.width / 2) / u, y: (r.top - p.top) / u, w: r.width / u, h: r.height / u };
}
function particula(classe, html, x, y) {
  const d = document.createElement('div');
  d.className = classe;
  d.innerHTML = html;
  d.style.left = x + 'cqw';
  d.style.top = y + 'cqw';
  d.addEventListener('animationend', () => d.remove());
  camada('efeitos').append(d);
  return d;
}
function vapor(el) {
  const c = centro(el);
  particula('vapor', '', c.x + (Math.random() - .5) * c.w * .5, c.y + c.h * .25);
}
function brilhos(el, n) {
  const c = centro(el), cores = ['#ffd25e', '#ff8fa8', '#8fd6c2', '#fff'];
  for (let k = 0; k < n; k++) {
    const b = particula('brilho', '✦', c.x + (Math.random() - .5) * c.w * .9, c.y + Math.random() * c.h * .4);
    b.style.color = sortear(cores);
    b.style.animationDelay = k * .05 + 's';
  }
}
function coracoes(el, n) {
  const c = centro(el);
  for (let k = 0; k < n; k++) {
    const h = particula('coracao', '♥', c.x + (Math.random() - .5) * c.w * .6, c.y + c.h * .3);
    h.style.setProperty('--dx', (Math.random() - .5) * 20 + 'cqw');
    h.style.animationDelay = k * .12 + 's';
  }
}
function confete() {
  const cores = ['#ff8fa8', '#ffd25e', '#8fd6c2', '#a9dcff', '#ffb766'];
  for (let k = 0; k < 40; k++) {
    const c = particula('confete', '', Math.random() * 100, -5);
    c.style.background = sortear(cores);
    c.style.setProperty('--dx', (Math.random() - .5) * 40 + 'cqw');
    c.style.animationDelay = Math.random() * .6 + 's';
  }
}

// ---------- Dica: uma mãozinha mostra o que fazer quando a criança fica parada ----------
let timerDica, chamou;
function reiniciarDica() {
  clearTimeout(timerDica);
  document.querySelectorAll('.mao').forEach(m => m.remove());
  timerDica = setTimeout(dica, 6000);
}
// ---------- O bichinho conversa com a criança ----------
let ultimaCocega = 0;
function cocegas(el) {
  if (performance.now() - ultimaCocega < 1500 || el.classList.contains('sai')) return;
  ultimaCocega = performance.now();
  reanimar(el, 'oba');
  coracoes(el, 2);
  SOM.pop();
  if (estado !== 'comendo') falar(sortear(['cocegas-1', 'cocegas-2', 'cocegas-3']));
  reiniciarDica();
}
// Inclina o corpo na direção do dedo da criança enquanto ela arrasta.
function olharPara(x) {
  const corpo = clienteEl?.querySelector('.corpo');
  if (!corpo) return;
  if (x === null) return corpo.style.removeProperty('--olha');
  const r = clienteEl.getBoundingClientRect();
  corpo.style.setProperty('--olha', Math.max(-8, Math.min(8, (x - (r.left + r.width / 2)) / r.width * 10)) + 'deg');
}

function dica() {
  let de, para;
  if (estado === 'ingredientes') {
    de = despensa.querySelector(`.pote[data-i="${faltando()}"]`); para = recipienteEl;
  } else if (estado === 'mexer') { de = para = recipienteEl; }
  else if (estado === 'servir') { de = pratoEl; para = clienteEl; }
  else if (lava && LAVA_DICA[estado]) [de, para] = LAVA_DICA[estado]().map(n => lava.querySelector('.' + n));
  if (!de) return;
  if (estado === 'ingredientes') pedir();
  else if (chamou !== estado) { chamou = estado; falar(sortear(['chamar-1', 'chamar-2', 'chamar-3'])); reanimar(clienteEl, 'oba'); }
  const p = palco.getBoundingClientRect();
  const ponto = el => { const r = el.getBoundingClientRect(); return [r.left - p.left + r.width / 2, r.top - p.top + r.height / 2]; };
  const [x1, y1] = ponto(de), [x2, y2] = ponto(para);
  const mao = document.createElement('div');
  mao.className = 'mao';
  mao.textContent = '👆';
  camada('efeitos').append(mao);
  const t = (x, y) => `translate(${x}px, ${y}px)`;
  const quadros = estado === 'mexer'
    ? [{ transform: t(x1 - 30, y1) }, { transform: t(x1 + 30, y1 + 8) }, { transform: t(x1 - 30, y1) }]
    : [{ transform: t(x1, y1), opacity: 0 }, { transform: t(x1, y1), opacity: 1, offset: .15 },
       { transform: t(x2, y2), opacity: 1, offset: .85 }, { transform: t(x2, y2), opacity: 0 }];
  mao.animate(quadros, { duration: 1600, iterations: 3, easing: 'ease-in-out' }).finished.then(() => {
    if (!mao.isConnected) return;
    mao.remove();
    timerDica = setTimeout(dica, 8000);
  }, () => {});
}

// ---------- Abertura ----------
const abertura = criar('interface', 'abertura',
  `<div class="logo">Cozinha<br>Fofinha</div><div class="mascote">${ARTE.clientes.coelho}</div>
   <button class="btn-grande" id="jogar">▶ Jogar · Fase ${faseN + 1}</button>
   <button class="btn-pais" id="pais" aria-label="Área dos pais">👪 Pais</button>
   <button class="btn-album" id="album">📒 Álbum</button>`);
abertura.querySelector('.mascote').addEventListener('pointerdown', e => {
  iniciarAudio(); cocegas(e.currentTarget);
});
function jogar(continuar = true) {
  iniciarAudio();
  if (passouDoTempo()) return descansar();
  jogando = true;
  falar('comecar');
  abertura.classList.add('sai');
  setTimeout(() => abertura.remove(), 450);
  comecarFase(false, continuar);
}
$('#jogar').addEventListener('click', () => jogar());
$('#pais').addEventListener('click', () => portaDosPais(abrirAreaDosPais));
$('#album').addEventListener('click', () => { iniciarAudio(); abrirAlbum(); });

// ---------- Álbum de figurinhas e pacotinhos ----------
// Figurinhas: os pratos, os ingredientes e os bichinhos. Cada pacotinho traz 3, sempre priorizando as que faltam.
const FIGURINHAS = [
  ...RECEITAS.map(r => ({ id: 'prato:' + r.prato, nome: r.titulo, html: ARTE.pratos[r.prato], grupo: 'Pratos' })),
  ...Object.keys(ARTE.ingredientes).map(i => ({ id: 'ing:' + i, nome: NOMES[i][0].toUpperCase() + NOMES[i].slice(1), html: ARTE.ingredientes[i], grupo: 'Ingredientes' })),
  ...CLIENTES.map(c => ({ id: 'amigo:' + c, nome: { coelho: 'Coelhinho', gato: 'Gatinho', urso: 'Ursinho' }[c], html: ARTE.clientes[c], grupo: 'Amigos' })),
];
let album = ler('cozinha-album', []), pacotes = ler('cozinha-pacotes', 0);
// o primeiro pacotinho vem de presente, para a criança já ver o álbum começando
if (!localStorage.getItem('cozinha-pacotes')) { pacotes = 1; gravar('cozinha-pacotes', 1); }

function sortearFigurinhas(n) {
  const faltam = embaralhar(FIGURINHAS.filter(f => !album.includes(f.id)));
  const repetidas = embaralhar(FIGURINHAS.filter(f => album.includes(f.id)));
  return [...faltam, ...repetidas].slice(0, n);
}

function abrirPacotes(depois) {
  if (pacotes <= 0) return depois?.();
  const tela = criar('interface', 'fim-fase pacote-tela', `<div class="pacote" role="button" tabindex="0" aria-label="Abrir pacotinho">
    <div class="pacote-topo"></div><div class="pacote-logo">Figurinhas<br><small>Cozinha Fofinha</small></div>
    <div class="pacote-bicho">${ARTE.clientes.coelho}</div><div class="pacote-conta">${pacotes}</div></div>
    <div class="cartas"></div><button class="btn-grande escondido-b" id="pacote-ok">Guardar no álbum</button>`);
  const pacote = tela.querySelector('.pacote');
  falar('abrir-pacote');
  const abrir = () => {
    if (pacote.classList.contains('abrindo')) return;
    pacote.classList.add('abrindo');
    SOM.pop(); tremer(.5);
    pacotes--; gravar('cozinha-pacotes', pacotes);
    const tiradas = sortearFigurinhas(3);
    let novas = 0;
    setTimeout(() => {
      pacote.classList.add('aberto');
      SOM.pronto(); brilhos(pacote, 10);
      tela.querySelector('.cartas').innerHTML = tiradas.map((f, k) => {
        const nova = !album.includes(f.id);
        if (nova) { album.push(f.id); novas++; }
        return `<div class="carta ${nova ? 'nova' : 'repetida'}" style="animation-delay:${.2 + k * .35}s">
          <div class="carta-img">${f.html}</div><div class="carta-nome">${f.nome}</div>
          <span class="selo">${nova ? 'NOVA!' : 'repetida'}</span></div>`;
      }).join('');
      gravar('cozinha-album', album);
      setTimeout(() => {
        falar(album.length === FIGURINHAS.length ? 'album-completo' : novas ? 'album-novo' : 'acerto-2');
        if (novas) confete();
        tela.querySelector('#pacote-ok').classList.remove('escondido-b');
      }, 1400);
    }, 650);
  };
  pacote.addEventListener('click', abrir);
  pacote.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') abrir(); });
  tela.querySelector('#pacote-ok').addEventListener('click', () => {
    tela.remove();
    if (pacotes > 0) abrirPacotes(depois); else depois?.();
  });
}

function abrirAlbum() {
  const grupos = ['Pratos', 'Ingredientes', 'Amigos'];
  const tela = criar('interface', 'fim-fase album-tela', `<div class="album">
    <div class="album-topo"><div class="titulo-pais">📒 Meu álbum</div>
      <div class="album-conta">${album.length} de ${FIGURINHAS.length}</div>
      <button class="redondo" id="album-fechar" aria-label="Fechar álbum">✕</button></div>
    ${pacotes ? `<button class="btn-pacote" id="album-pacote">📦 Abrir ${pacotes} ${pacotes > 1 ? 'pacotinhos' : 'pacotinho'}</button>` : ''}
    <div class="album-paginas">${grupos.map(g => `<div class="album-grupo">${g}</div><div class="album-grade">${
      FIGURINHAS.filter(f => f.grupo === g).map(f => album.includes(f.id)
        ? `<button class="carta mini" aria-label="${f.nome}"><div class="carta-img">${f.html}</div><div class="carta-nome">${f.nome}</div></button>`
        : `<div class="carta mini falta" aria-label="Figurinha que falta"><div class="carta-img">${f.html}</div><div class="carta-nome">?</div></div>`).join('')
    }</div>`).join('')}</div></div>`);
  tela.querySelector('#album-fechar').addEventListener('click', () => tela.remove());
  tela.querySelector('#album-pacote')?.addEventListener('click', () => { tela.remove(); abrirPacotes(abrirAlbum); });
  tela.querySelectorAll('button.carta').forEach(c => c.addEventListener('click', () => { reanimar(c, 'pula'); SOM.pop(); }));
}

// ---------- Área dos pais: atrás de uma conta que só adulto resolve ----------
const LIMITES = [0, 15, 30, 60]; // minutos por dia; 0 = sem limite
const hoje = () => new Date().toLocaleDateString('sv'); // AAAA-MM-DD
let jogando = false;
function tempoDeHoje() {
  const t = ler('cozinha-tempo', {});
  return t.dia === hoje() ? t.seg : 0;
}
const passouDoTempo = () => prefs.limite > 0 && tempoDeHoje() >= prefs.limite * 60;
setInterval(() => {
  if (!jogando || document.hidden) return;
  gravar('cozinha-tempo', { dia: hoje(), seg: tempoDeHoje() + 15 });
  // só para no começo de um pedido, nunca no meio da receita
  if (passouDoTempo() && estado === 'ingredientes' && colocados.length === 0) descansar();
}, 15000);

function janela(html) {
  const j = criar('interface', 'fim-fase janela', `<div class="cartao-fase cartao-pais">${html}</div>`);
  j.querySelectorAll('.fechar').forEach(b => b.addEventListener('click', () => { j.remove(); j.dispatchEvent(new Event('fechou')); }));
  return j;
}

function portaDosPais(depois) {
  const a = 3 + Math.floor(Math.random() * 7), b = 3 + Math.floor(Math.random() * 7);
  let digitado = '';
  const j = janela(`<div class="titulo-pais">Só para adultos</div>
    <p>Quanto é ${a} × ${b}?</p><div class="visor" aria-live="polite">&nbsp;</div>
    <div class="teclado">${[1, 2, 3, 4, 5, 6, 7, 8, 9, '⌫', 0, 'OK'].map(t => `<button data-t="${t}">${t}</button>`).join('')}</div>
    <button class="btn-texto fechar">Voltar</button>`);
  const visor = j.querySelector('.visor');
  j.querySelector('.teclado').addEventListener('click', e => {
    const t = e.target.dataset.t;
    if (t === undefined) return;
    if (t === '⌫') digitado = digitado.slice(0, -1);
    else if (t === 'OK') {
      if (Number(digitado) === a * b) { j.remove(); return depois(); }
      digitado = ''; reanimar(visor, 'chacoalha');
    } else if (digitado.length < 3) digitado += t;
    visor.textContent = digitado || '\u00a0';
  });
}

function abrirAreaDosPais() {
  const min = Math.round(tempoDeHoje() / 60);
  const j = janela(`<div class="titulo-pais">Área dos pais</div>
    <label class="linha"><span>Música</span><input type="checkbox" id="p-musica" ${prefs.musica ? 'checked' : ''}></label>
    <label class="linha"><span>Sons e vozes</span><input type="checkbox" id="p-efeitos" ${prefs.efeitos ? 'checked' : ''}></label>
    <div class="linha"><span>Tempo por dia</span><div class="opcoes">${LIMITES.map(m =>
      `<button data-m="${m}" class="${(prefs.limite || 0) === m ? 'ativo' : ''}">${m ? m + ' min' : 'Livre'}</button>`).join('')}</div></div>
    <p class="nota">Hoje: ${min} min de jogo.</p>
    ${completa ? '<p class="nota">✓ Cozinha completa: todas as fases liberadas.</p>'
      : `<button class="btn-texto" id="p-comprar">Liberar as ${FASES.length - GRATIS} fases da Cozinha completa</button>`}
    <button class="btn-texto" id="p-zero">Recomeçar da fase 1</button>
    <p class="nota">Sem anúncios, sem compras escondidas e sem coleta de dados. Tudo fica só neste aparelho.</p>
    <button class="btn-grande fechar">Pronto</button>`);
  for (const chave of ['musica', 'efeitos']) j.querySelector('#p-' + chave).addEventListener('change', e => {
    prefs[chave] = e.target.checked; gravar('cozinha-som', prefs); mostrarBotoesSom(); ajustarVolumes();
  });
  j.querySelector('.opcoes').addEventListener('click', e => {
    if (!e.target.dataset.m) return;
    prefs.limite = Number(e.target.dataset.m); gravar('cozinha-som', prefs);
    j.querySelectorAll('.opcoes button').forEach(b => b.classList.toggle('ativo', b === e.target));
  });
  j.querySelector('#p-comprar')?.addEventListener('click', () => { j.remove(); telaCompra(); });
  j.querySelector('#p-zero').addEventListener('click', e => {
    if (e.target.dataset.certeza) {
      for (const k of ['cozinha-fase', 'cozinha-meio', 'cozinha-estrelas']) localStorage.removeItem(k);
      return location.reload();
    }
    e.target.dataset.certeza = 1; e.target.textContent = 'Toque de novo para apagar o progresso';
  });
  return j;
}

// Tela de compra: só abre depois da porta dos pais. Texto para o adulto, sem pressão na criança.
function telaCompra() {
  const preco = window.Loja?.preco?.() || '';
  const j = janela(`<div class="titulo-pais">Cozinha completa</div>
    <p class="nota">Libera as fases ${GRATIS + 1} a ${FASES.length}, com todas as receitas e a festa na cozinha.
    Pagamento único, sem assinatura e sem anúncios. Vale também em outros aparelhos com a mesma conta Google.</p>
    ${window.Loja ? `<button class="btn-grande" id="c-comprar">${preco ? 'Comprar por ' + preco : 'Comprar'}</button>`
      : '<p class="nota">A compra é feita no app da Google Play.</p>'}
    <p class="nota" id="c-aviso"></p>
    <button class="btn-texto fechar">Agora não</button>`);
  j.querySelector('#c-comprar')?.addEventListener('click', () => {
    if (!window.Loja.comprar()) j.querySelector('#c-aviso').textContent = 'A loja não respondeu. Confira a internet e tente de novo.';
  });
}
// Chamado pelo app Android (Loja.java) ao abrir e depois de uma compra.
window.lojaEstado = liberada => {
  const antes = completa;
  completa = !!liberada;
  gravar('cozinha-completa', completa);
  if (completa && !antes) {
    document.querySelectorAll('.janela').forEach(j => j.remove());
    if (estado === 'parado' && document.querySelector('.abertura')) {
      faseN = Math.min(faseSalva(), limiteDeFase());
      $('#jogar').textContent = `▶ Jogar · Fase ${faseN + 1}`;
    } else {
      confete(); falar('obrigado-compra');
      // quem estava no cartão de "Jogar de novo" já pode seguir
      document.querySelector('#mais-fases')?.remove();
      const prox = document.querySelector('#proxima');
      if (prox && prox.textContent.includes('de novo')) {
        prox.textContent = '▶ Próxima fase';
        prox.replaceWith(prox.cloneNode(true));
        document.querySelector('#proxima').addEventListener('click', () => {
          document.querySelector('.fim-fase')?.remove(); faseN++; comecarFase(true);
        });
      }
    }
  }
  if (!completa && antes && faseN > limiteDeFase() && estado === 'parado') faseN = limiteDeFase(); // reembolso
};

function descansar() {
  jogando = false;
  clearTimeout(timerDica);
  falar('descansar');
  const j = criar('interface', 'fim-fase descanso', `<div class="cartao-fase">
    <div class="mascote dormindo">${ARTE.clientes[tipoCliente || 'coelho']}</div>
    <div class="titulo-fase">Hora de descansar!</div><p>A cozinha abre de novo amanhã.</p>
    <button class="btn-texto" id="d-pais">👪 Pais</button></div>`);
  j.querySelector('#d-pais').addEventListener('click', () => portaDosPais(() => {
    // se os pais liberarem mais tempo, a cozinha volta de onde parou
    abrirAreaDosPais().addEventListener('fechou', () => {
      if (passouDoTempo()) return;
      j.remove(); jogando = true;
      document.querySelector('.abertura')?.remove();
      if (estado === 'parado') comecarFase(false, true); else reiniciarDica();
    });
  }));
}
