'use strict';
// Cozinha Fofinha: o bichinho pede um prato, a criança põe os ingredientes, mexe e serve.

// Posições de cada camada/objeto numa tela de 360 x 640: [x, y, largura, altura].
const CENA = {
  topo: [14, 16, 332, 44],
  ceu: [48, 86, 164, 126],
  vaso: [8, 312, 46, 72],
  pendurados: [[44, 236, 24, 58, 'concha'], [72, 236, 24, 58, 'espatula'], [100, 236, 24, 50, 'caneca']],
  cliente: [228, 214, 128, 182],
  pedido: [204, 104, 150, 96],
  recipiente: [62, 294, 160, 100],
  colher: [134, 236, 28, 100],
  anel: [176, 228, 50, 50],
  prato: [86, 282, 112, 94],
  despensa: [12, 456, 336, 172],
};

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
  el.querySelectorAll('.olhos').forEach(o => { o.style.animationDelay = -Math.random() * 4 + 's'; });
  camada(nomeCamada).append(el);
  return caixa ? colocar(el, caixa) : el;
}
// Reinicia uma animação CSS (para poder repetir o mesmo efeito).
function reanimar(el, classe) { el.classList.remove(classe); void el.offsetWidth; el.classList.add(classe); }

// ---------- Som (gerado na hora, sem arquivos) e voz ----------
let audio, somLigado = true, voz;
function tom(freq, dur = .12, tipo = 'sine', vol = .15, atraso = 0, sobe = 1.5) {
  if (!somLigado || !audio) return;
  const t = audio.currentTime + atraso, o = audio.createOscillator(), g = audio.createGain();
  o.type = tipo;
  o.frequency.setValueAtTime(freq, t);
  o.frequency.exponentialRampToValueAtTime(freq * sobe, t + dur);
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(.001, t + dur);
  o.connect(g).connect(audio.destination);
  o.start(t); o.stop(t + dur);
}
const SOM = {
  pop: () => tom(520, .14),
  erro: () => tom(260, .25, 'triangle', .12, 0, .6),
  mexe: () => tom(300 + Math.random() * 120, .06, 'sine', .05),
  pronto: () => [523, 659, 784, 1046].forEach((f, i) => tom(f, .18, 'sine', .12, i * .09, 1.02)),
  nham: () => [0, .2, .4].forEach(a => tom(170, .1, 'square', .04, a, 1.3)),
};

// Voz de criança: falas gravadas em vozes/*.mp3 (gere de novo com vozes/gerar.py).
const vozes = {};
function falar(chave) {
  if (voz) { voz.pause(); voz.currentTime = 0; }
  if (!somLigado) return;
  voz = vozes[chave] ??= new Audio(`vozes/${chave}.mp3`);
  voz.play().catch(() => {});
}

// ---------- Montagem da cena (camadas fixas) ----------
camada('parede').innerHTML = ARTE.parede;
camada('moveis').innerHTML = ARTE.moveis;
criar('ceu', 'ceu', ARTE.ceu, CENA.ceu);
criar('objetos', 'vaso', ARTE.vaso, CENA.vaso);
CENA.pendurados.forEach(([x, y, w, h, nome], i) => {
  criar('objetos', 'pendurado', ARTE.utensilios[nome], [x, y, w, h]).style.animationDelay = -i * .9 + 's';
});

const topo = criar('interface', 'topo',
  `<div class="pilula" aria-label="Pratos servidos">⭐ <b id="servidos">0</b></div>
   <button class="redondo" id="som" aria-label="Desligar som">🔊</button>`, CENA.topo);
const pedido = criar('interface', 'pedido escondido', '', CENA.pedido);
const despensa = criar('interface', 'despensa', '<div class="aba">🧺 Despensa</div><div class="grade"></div>', CENA.despensa);
const anel = criar('interface', 'anel escondido', ARTE.anel, CENA.anel);

$('#som').addEventListener('click', e => {
  somLigado = !somLigado;
  e.currentTarget.textContent = somLigado ? '🔊' : '🔇';
  e.currentTarget.setAttribute('aria-label', somLigado ? 'Desligar som' : 'Ligar som');
  if (!somLigado) voz?.pause();
});

// ---------- Estado do jogo ----------
// estado: 'parado' -> 'ingredientes' -> 'mexer' -> 'servir' -> 'comendo'
let estado = 'parado', receita, tipoCliente, clienteEl, recipienteEl, colherEl, pratoEl;
let colocados = [], mexido = 0, servidos = 0, apertado = false, ultimoPonto, ultimoVapor = 0;

function novoCliente() {
  receita = sortear(RECEITAS.filter(r => r !== receita));
  tipoCliente = sortear(CLIENTES.filter(c => c !== tipoCliente));
  colocados = []; mexido = 0; estado = 'ingredientes';
  despensa.classList.remove('descansa');

  camada('cliente').innerHTML = '';
  clienteEl = criar('cliente', 'cliente', `<div class="corpo">${ARTE.clientes[tipoCliente]}</div>`, CENA.cliente);

  recipienteEl?.remove();
  const r = ARTE.recipientes[receita.recipiente];
  recipienteEl = criar('objetos', 'recipiente', `${r.tras}<div class="conteudo"></div>${r.frente}`, CENA.recipiente);
  recipienteEl.dataset.r = receita.recipiente;
  recipienteEl.addEventListener('pointerdown', e => {
    if (estado !== 'mexer') return;
    apertado = true; ultimoPonto = [e.clientX, e.clientY];
    mexer(.08);
  });

  pedido.innerHTML = `<div class="pedido-nome">${receita.titulo}</div><div class="pedido-itens">${
    receita.ingredientes.map(i => `<div class="item" data-i="${i}">${ARTE.ingredientes[i]}<span class="ok">✓</span></div>`).join('')}</div>`;
  montarDespensa();
  setTimeout(() => { pedido.classList.remove('escondido'); falar('pedido-' + receita.prato); }, 800);
  reiniciarDica();
}

function montarDespensa() {
  const outros = embaralhar(Object.keys(ARTE.ingredientes).filter(i => !receita.ingredientes.includes(i))).slice(0, 5);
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
  };
  const soltar = ev => {
    removeEventListener('pointermove', mover);
    removeEventListener('pointerup', soltar);
    removeEventListener('pointercancel', soltar);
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
  if (estado !== 'ingredientes' || colocados.includes(i) || pote.classList.contains('pegando')) return;
  arrastar(e, pote, ARTE.ingredientes[i], recipienteEl, () => {
    if (estado !== 'ingredientes') return false;
    if (!receita.ingredientes.includes(i)) { errou(pote); return false; }
    acertou(pote, i);
    return true;
  });
}

function acertou(pote, i) {
  colocados.push(i);
  pote.classList.add('usado');
  pedido.querySelector(`.item[data-i="${i}"]`).classList.add('feito');
  const d = document.createElement('div');
  d.className = 'dentro';
  d.innerHTML = ARTE.ingredientes[i];
  d.style.left = Math.max(0, Math.min(70, (colocados.length - 1) * 35 + Math.random() * 8 - 4)) + '%';
  d.style.animationDelay = colocados.length * -.3 + 's';
  recipienteEl.querySelector('.conteudo').append(d);
  SOM.pop();
  brilhos(recipienteEl, 4);
  reanimar(recipienteEl, 'feliz');
  if (colocados.length === receita.ingredientes.length) setTimeout(comecarMexer, 500);
  else falar(sortear(['acerto-1', 'acerto-2', 'acerto-3', 'acerto-4']));
}

function errou(pote) {
  SOM.erro();
  reanimar(pote, 'chacoalha');
  reanimar(clienteEl, 'nao');
  falar('erro');
}

// ---------- Mexer ----------
function comecarMexer() {
  estado = 'mexer';
  despensa.classList.add('descansa');
  falar('mexe');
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
  mexer(d / palco.clientWidth * .45);
});
addEventListener('pointerup', () => { apertado = false; colherEl?.classList.remove('gira'); });

function mexer(quanto) {
  mexido = Math.min(1, mexido + quanto);
  colherEl.classList.add('gira');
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
  $('#servidos').textContent = servidos;
  reanimar(topo.querySelector('.pilula'), 'pula');
  const festa = servidos % 5 === 0;
  falar(festa ? 'festa' : sortear(['comer-1', 'comer-2', 'comer-3']));
  if (festa) confete();
  await esperar(festa ? 2600 : 1900);
  clienteEl.classList.add('sai');
  await esperar(750);
  novoCliente();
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
let timerDica;
function reiniciarDica() {
  clearTimeout(timerDica);
  document.querySelectorAll('.mao').forEach(m => m.remove());
  timerDica = setTimeout(dica, 6000);
}
function dica() {
  let de, para;
  if (estado === 'ingredientes') {
    const falta = receita.ingredientes.find(i => !colocados.includes(i));
    de = despensa.querySelector(`.pote[data-i="${falta}"]`); para = recipienteEl;
  } else if (estado === 'mexer') { de = para = recipienteEl; }
  else if (estado === 'servir') { de = pratoEl; para = clienteEl; }
  if (!de) return;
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
   <button class="btn-grande" id="jogar">▶ Jogar</button>`);
$('#jogar').addEventListener('click', () => {
  audio ??= new (window.AudioContext || window.webkitAudioContext)();
  falar('comecar');
  abertura.classList.add('sai');
  setTimeout(() => abertura.remove(), 450);
  novoCliente();
});
