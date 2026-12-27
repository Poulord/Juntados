import { categories } from './catalogo.js';

const game = document.querySelector('#game');
const config = { count: 5, impostors: 1, category: 'random', hint: 'none', seconds: 90, names: [] };
const seen = new Map();
let round;
let timer;
// Adaptación Juntamos: recuperación de la ronda local sin modificar el original.
let lastStage = 'setup';
let localDeadline;
const safeSession={getItem(key){try{return window.sessionStorage.getItem(key)}catch{return null}},setItem(key,value){try{window.sessionStorage.setItem(key,value)}catch{}},removeItem(key){try{window.sessionStorage.removeItem(key)}catch{}}};
const localKey = 'juntamos-impostor-local';
window.addEventListener('beforeunload', () => {
  if (!round || lastStage === 'setup' || lastStage === 'result') { safeSession.removeItem(localKey); return; }
  safeSession.setItem(localKey, JSON.stringify({saved:Date.now(),config,seen:[...seen].map(([key,value])=>[key,[...value]]),round:{...round,impostors:[...round.impostors]},stage:lastStage,deadline:localDeadline}));
});

const options = (min, max, selected) => Array.from({length:max-min+1}, (_, i) => {
  const value = min+i;
  return '<option '+(value===selected?'selected':'')+'>'+value+'</option>';
}).join('');
const pick = items => items[Math.floor(Math.random()*items.length)];
const maxImpostors = count => Math.floor((count-1)/2);
const escapeText = value => String(value).replace(/[&<>"']/g, char =>
  ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[char]);

function button(text, handler, primary = true) {
  const element = document.createElement('button');
  element.textContent = text;
  element.className = primary ? 'primary' : '';
  element.addEventListener('click', handler);
  game.append(element);
  return element;
}

function setup() {
  lastStage = 'setup'; safeSession.removeItem(localKey);
  game.innerHTML = `<h2>Configurar partida</h2>
    <div class="row"><label>Jugadores<select id="count">${options(3,10,config.count)}</select></label>
    <label>Impostores<select id="impostors">${options(1,maxImpostors(config.count),config.impostors)}</select></label></div>
    <label>Categoría<select id="category"><option value="random">🎲 Aleatoria · Todas las categorías</option>
    ${categories.map(c => `<option value="${c.id}">${c.icon} ${c.name} · ${c.entries.length}</option>`).join('')}</select></label>
    <label>Pista para impostores<select id="hint"><option value="none">Sin pista</option><option value="category">Solo la categoría</option><option value="related">Pista relacionada</option><option value="letter">Primera letra</option></select></label>
    <label>⏱️ Tiempo de debate<select id="seconds">
    ${[15,30,45,60,90,120,180,300].map(seconds => `<option value="${seconds}">${formatTime(seconds)}</option>`).join('')}
    </select></label>
    <small>Nombres opcionales. Se usarán los números si los dejas vacíos.</small>
    <div class="names">${Array.from({length:config.count},(_,i)=>`<label>Jugador ${i+1}<input data-player="${i}" value="${escapeText(config.names[i]||'')}" maxlength="24" autocomplete="off" placeholder="Jugador ${i+1}"></label>`).join('')}</div>`;
  for (const key of ['category','hint','impostors','seconds']) {
    const select = game.querySelector('#'+key);
    select.value = config[key];
    select.onchange = () => { config[key] = ['impostors','seconds'].includes(key) ? Number(select.value) : select.value; };
  }
  game.querySelectorAll('[data-player]').forEach(input => {
    input.oninput = () => { config.names[Number(input.dataset.player)] = input.value; };
  });
  game.querySelector('#count').onchange = event => {
    config.count = Number(event.target.value);
    config.impostors = Math.min(config.impostors,maxImpostors(config.count));
    setup();
    game.querySelector('#count').focus();
  };
  button('Repartir roles →', start);
}

function start() {
  const category = config.category === 'random' ? pick(categories) : categories.find(c=>c.id===config.category);
  const used = seen.get(category.id) || new Set();
  if (used.size === category.entries.length) used.clear();
  const entry = pick(category.entries.filter(item=>!used.has(item.word)));
  used.add(entry.word);
  seen.set(category.id,used);
  const players = Array.from({length:config.count},(_,i)=>({
    id:i, name:config.names[i]?.trim() || 'Jugador '+(i+1)
  }));
  const available = [...players];
  const impostors = new Set();
  for (let i=0;i<config.impostors;i++) {
    impostors.add(available.splice(Math.floor(Math.random()*available.length),1)[0].id);
  }
  round = {category,entry,players,impostors,index:0,first:pick(players),voter:0,tally:players.map(()=>0)};
  handoff();
}

function screen(title, description, phase) {
  game.innerHTML = '<div class="eyebrow"></div><h2 tabindex="-1"></h2><p></p>';
  game.querySelector('.eyebrow').textContent = phase;
  const heading = game.querySelector('h2');
  heading.textContent = title;
  game.querySelector('p').textContent = description;
  heading.focus();
}

function handoff() {
  lastStage = 'handoff';
  screen(round.players[round.index].name,'Pásale el móvil. Que solo mire esta persona.', `ROL ${round.index+1} DE ${round.players.length}`);
  button('Ver mi rol', reveal);
}
function reveal() {
  lastStage = 'handoff';
  const player = round.players[round.index];
  const spy = round.impostors.has(player.id);
  const clues = {none:'',category:round.category.name,related:round.entry.hint,letter:round.entry.word[0]};
  screen(player.name,spy?'Improvisa una pista y mézclate con el grupo.':'Recuerda la palabra y da una pista sin decirla.','SOLO PARA TI');
  secret(spy?'Eres impostor':round.entry.word,spy && clues[config.hint] ? 'Tu pista · '+clues[config.hint] : '',spy);
  button('Ocultar y continuar', () => {
    round.index++;
    if (round.index < round.players.length) handoff();
    else debateReady();
  });
}
function secret(title, detail, spy=false) {
  const card = document.createElement('div');
  card.className = 'secret';
  const strong = document.createElement('strong');
  strong.textContent = title;
  if (spy) strong.className = 'danger';
  card.append(strong);
  if (detail) {
    const text = document.createElement('p');
    text.textContent = detail;
    card.append(text);
  }
  game.append(card);
}
function formatTime(seconds) {
  return Math.floor(seconds / 60)+':'+String(seconds % 60).padStart(2,'0');
}

function debateReady() {
  lastStage = 'debateReady';
  screen('Empieza '+round.first.name,'Dad una pista por persona y debatid antes de votar. Arrancad el reloj cuando estéis preparados.','02 · DEBATE');
  button('Iniciar debate · '+formatTime(config.seconds), discussion);
}

function discussion() {
  lastStage = 'discussion';
  screen('¿Quién está improvisando?', 'Cuando acabe el tiempo, pasad el móvil para votar en secreto.', '02 · DEBATE');
  const deadline = localDeadline || Date.now() + config.seconds * 1000;
  localDeadline = deadline;
  const clock = document.createElement('div');
  clock.className = 'clock';
  clock.setAttribute('role','timer');
  game.append(clock);
  function tick() {
    const remaining = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
    clock.textContent = formatTime(remaining);
    clock.style.setProperty('--progress', (remaining / config.seconds * 100)+'%');
    clock.classList.toggle('urgent',remaining <= 10);
    if (!remaining) beginVote();
  }
  function beginVote() {
    localDeadline = undefined;
    clearInterval(timer);
    voteHandoff();
  }
  button('Terminar debate y votar',beginVote,false);
  timer = setInterval(tick,200);
  tick();
}

function voteHandoff() {
  lastStage = 'voteHandoff';
  screen(round.players[round.voter].name,'Pásale el móvil. Su voto será secreto.',`03 · VOTO ${round.voter+1} DE ${round.players.length}`);
  button('Abrir mi papeleta', vote);
}

function vote() {
  lastStage = 'voteHandoff';
  const voter = round.players[round.voter];
  const required = round.impostors.size;
  const selected = new Set();
  screen('¿De quién sospechas?',required === 1 ? 'Elige a una persona.' : `Elige a ${required} personas.`,'03 · VOTACIÓN');
  const candidates = document.createElement('div');
  candidates.className = 'ballot';
  game.append(candidates);
  for (const player of round.players.filter(player => player.id !== voter.id)) {
    const option = document.createElement('button');
    option.textContent = `${player.id+1}. ${player.name}`;
    option.setAttribute('aria-pressed','false');
    option.onclick = () => {
      if (selected.has(player.id)) selected.delete(player.id);
      else if (selected.size < required) selected.add(player.id);
      option.setAttribute('aria-pressed',String(selected.has(player.id)));
      confirm.disabled = selected.size !== required;
      confirm.textContent = `Confirmar voto · ${selected.size}/${required}`;
    };
    candidates.append(option);
  }
  const confirm = button(`Confirmar voto · 0/${required}`, () => {
    if (selected.size !== required) return;
    for (const id of selected) round.tally[id]++;
    round.voter++;
    if (round.voter < round.players.length) voteHandoff();
    else result();
  });
  confirm.disabled = true;
}

function result() {
  lastStage = 'result'; safeSession.removeItem(localKey);
  const ranked = [...round.players].sort((a,b) => round.tally[b.id]-round.tally[a.id]);
  const count = round.impostors.size;
  const tied = round.tally[ranked[count-1].id] === round.tally[ranked[count].id];
  const found = ranked.slice(0,count).every(player => round.impostors.has(player.id));
  const title = tied ? '⚖️ Empate en la votación' : found ? '🏆 ¡Gana el grupo!' : '🕵️ ¡Ganan los impostores!';
  screen(title,tied ? 'Hay un empate en el último puesto necesario para decidir a quién acusa el grupo.' : 'Así terminó la investigación.', '04 · RESULTADO');
  const spies = round.players.filter(player => round.impostors.has(player.id));
  secret(spies.map(player=>player.name).join(' · '), (count===1?'Impostor':'Impostores')+' · Palabra: '+round.entry.word,true);
  const scores = document.createElement('ol');
  scores.className = 'tally';
  for (const player of ranked) {
    const item = document.createElement('li');
    const votes = round.tally[player.id];
    const name = document.createElement('span');
    name.textContent = `${player.id+1}. ${player.name}`;
    const amount = document.createElement('strong');
    amount.textContent = `${votes} ${votes===1?'voto':'votos'}`;
    item.append(name,amount);
    item.style.setProperty('--votes', (votes / (round.players.length-1) * 100)+'%');
    scores.append(item);
  }
  game.append(scores);
  button('Jugar otra ronda',start);
  button('Cambiar configuración',setup,false);
}
try {
  const saved = JSON.parse(safeSession.getItem(localKey));
  if (saved && Date.now()-saved.saved < 86400000) {
    Object.assign(config,saved.config); round=saved.round;round.impostors=new Set(round.impostors);
    for (const [key,value] of saved.seen) seen.set(key,new Set(value));
    localDeadline=saved.deadline;
    ({handoff,debateReady,discussion,voteHandoff}[saved.stage]||handoff)();
  } else setup();
} catch { safeSession.removeItem(localKey);setup(); }
