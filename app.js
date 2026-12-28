const TAGS = [
  'Tiro in porta',
  'Gol',
  'Passaggi chiave',
  'Palla intercettata',
  'Pressione contro pressing',
  'Angolo difensivo',
  'Punizioni laterali',
  'Parata',
  'Duello vinto',
  'Dribbling vinto',
  'Palla recuperata',
  'Tackle',
  'Angolo offensivo',
  'Cross',
  'Intervento difensivo',
  'Errore',
  'Palla persa'
];

const DEFAULT_HOME_LINEUP = `1 Portiere
4 Difensore 1
5 Difensore 2
6 Difensore 3
7 Difensore 4
8 Centrocampista 1
9 Centrocampista 2
10 Centrocampista 3
11 Attaccante 1
12 Attaccante 2
13 Attaccante 3`;

const DEFAULT_AWAY_LINEUP = `1 Portiere
2 Difensore 1
3 Difensore 2
4 Difensore 3
5 Difensore 4
6 Centrocampista 1
7 Centrocampista 2
8 Centrocampista 3
9 Attaccante 1
10 Attaccante 2
11 Attaccante 3`;

const POSITIONS = [
  { x: 150, y: 360 },
  { x: 50, y: 280 },
  { x: 110, y: 280 },
  { x: 190, y: 280 },
  { x: 250, y: 280 },
  { x: 70, y: 180 },
  { x: 150, y: 180 },
  { x: 230, y: 180 },
  { x: 70, y: 80 },
  { x: 150, y: 80 },
  { x: 230, y: 80 }
];

const state = {
  match: null,
  clips: [],
  events: [],
  cutStart: null,
  lineMode: false,
  dashed: false,
  unitLine: null,
  selectedPlayers: {
    home: [],
    away: []
  }
};

const matchForm = document.getElementById('match-form');
const homeTeamInput = document.getElementById('home-team');
const awayTeamInput = document.getElementById('away-team');
const matchDateInput = document.getElementById('match-date');
const matchSummary = document.getElementById('match-summary');
const videoInput = document.getElementById('video-input');
const videoPlayer = document.getElementById('video-player');
const timelineSlider = document.getElementById('timeline-slider');
const timelineMarkers = document.getElementById('timeline-markers');
const eventsTableBody = document.querySelector('#events-table tbody');
const cutStatus = document.getElementById('cut-status');
const clipList = document.getElementById('clip-list');
const homeLineup = document.getElementById('home-lineup');
const awayLineup = document.getElementById('away-lineup');
const pitch = document.getElementById('pitch');
const pitchStatus = document.getElementById('pitch-status');
const tagToolbar = document.getElementById('tag-toolbar');
const reportContent = document.getElementById('report-content');

function formatTime(value) {
  const total = Number.isFinite(value) ? Math.max(0, value) : 0;
  const minutes = Math.floor(total / 60);
  const seconds = Math.floor(total % 60);
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

function escapeHtml(value) {
  return String(value)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}

function hasVideo() {
  return Boolean(videoPlayer.getAttribute('src'));
}

function videoDuration() {
  return Number.isFinite(videoPlayer.duration) && videoPlayer.duration > 0 ? videoPlayer.duration : 100;
}

function updateMatchSummary() {
  if (!state.match) {
    matchSummary.textContent = 'Nessuna partita salvata.';
    return;
  }
  matchSummary.textContent = `${state.match.homeTeam} - ${state.match.awayTeam} · ${state.match.date}`;
}

function loadMatch() {
  try {
    const saved = JSON.parse(localStorage.getItem('scoutingMatch'));
    if (saved) {
      state.match = saved;
      homeTeamInput.value = saved.homeTeam || '';
      awayTeamInput.value = saved.awayTeam || '';
      matchDateInput.value = saved.date || '';
    }
  } catch {
    state.match = null;
  }
  updateMatchSummary();
}

function saveLineups() {
  localStorage.setItem('scoutingLineups', JSON.stringify({
    home: homeLineup.value,
    away: awayLineup.value
  }));
}

function loadLineups() {
  try {
    const saved = JSON.parse(localStorage.getItem('scoutingLineups'));
    if (saved) {
      homeLineup.value = saved.home || '';
      awayLineup.value = saved.away || '';
    }
  } catch {
  }
  if (!homeLineup.value.trim()) homeLineup.value = DEFAULT_HOME_LINEUP;
  if (!awayLineup.value.trim()) awayLineup.value = DEFAULT_AWAY_LINEUP;
}

function parseLineup(text) {
  return text
    .split('\n')
    .map(line => line.trim())
    .filter(Boolean)
    .slice(0, 11)
    .map((line, index) => {
      const match = line.match(/^(\d+)\s+(.+)$/);
      if (match) {
        return { number: match[1], name: match[2] };
      }
      return { number: String(index + 1), name: line };
    });
}

function svgElement(name, attributes = {}) {
  const element = document.createElementNS('http://www.w3.org/2000/svg', name);
  Object.entries(attributes).forEach(([key, value]) => element.setAttribute(key, value));
  return element;
}

function createPitch(teamKey, teamName) {
  const players = parseLineup(teamKey === 'home' ? homeLineup.value : awayLineup.value);
  const selected = state.selectedPlayers[teamKey];
  const svg = svgElement('svg', { viewBox: '0 0 300 400', role: 'img' });

  const title = svgElement('text', { x: 150, y: 18, 'text-anchor': 'middle' });
  title.textContent = teamName;
  svg.appendChild(title);

  svg.appendChild(svgElement('rect', { x: 5, y: 5, width: 290, height: 390, fill: 'none', stroke: '#dcfce7' }));
  svg.appendChild(svgElement('line', { x1: 5, y1: 200, x2: 295, y2: 200, stroke: '#dcfce7' }));
  svg.appendChild(svgElement('circle', { cx: 150, cy: 200, r: 30, fill: 'none', stroke: '#dcfce7' }));
  svg.appendChild(svgElement('rect', { x: 75, y: 5, width: 150, height: 55, fill: 'none', stroke: '#dcfce7' }));
  svg.appendChild(svgElement('rect', { x: 75, y: 340, width: 150, height: 55, fill: 'none', stroke: '#dcfce7' }));

  players.forEach((player, index) => {
    const position = POSITIONS[index];
    const circle = svgElement('circle', {
      cx: position.x,
      cy: position.y,
      r: 10,
      class: selected.includes(index) ? 'selected' : ''
    });
    circle.addEventListener('click', () => selectPlayer(teamKey, index));
    svg.appendChild(circle);

    const label = svgElement('text', { x: position.x, y: position.y + 22, 'text-anchor': 'middle' });
    label.textContent = `${player.number} ${player.name}`;
    svg.appendChild(label);
  });

  for (let index = 1; index < selected.length; index += 1) {
    const from = POSITIONS[selected[index - 1]];
    const to = POSITIONS[selected[index]];
    if (!from || !to) continue;
    svg.appendChild(svgElement('line', {
      x1: from.x,
      y1: from.y,
      x2: to.x,
      y2: to.y,
      class: state.dashed ? 'dashed' : ''
    }));
  }

  const unitRanges = {
    defense: [1, 4],
    midfield: [5, 7],
    attack: [8, 10]
  };
  const rangesToDraw = state.unitLine === 'all'
    ? Object.values(unitRanges)
    : state.unitLine
      ? [unitRanges[state.unitLine]]
      : [];

  rangesToDraw.forEach(([start, end]) => {
    if (players.length <= end) return;
    for (let index = start + 1; index <= end; index += 1) {
      const from = POSITIONS[index - 1];
      const to = POSITIONS[index];
      svg.appendChild(svgElement('line', {
        x1: from.x,
        y1: from.y,
        x2: to.x,
        y2: to.y,
        class: state.dashed ? 'dashed' : ''
      }));
    }
  });

  return svg;
}

function renderPitch() {
  pitch.replaceChildren();
  const homeName = homeTeamInput.value.trim() || 'Squadra di casa';
  const awayName = awayTeamInput.value.trim() || 'Squadra fuori';
  pitch.appendChild(createPitch('home', homeName));
  pitch.appendChild(createPitch('away', awayName));
}

function selectPlayer(teamKey, index) {
  if (!state.lineMode) return;
  const selected = state.selectedPlayers[teamKey];
  if (!selected.includes(index)) selected.push(index);
  renderPitch();
}

function renderClips() {
  if (state.clips.length === 0) {
    clipList.innerHTML = '<li>Nessun taglio manuale.</li>';
    return;
  }
  clipList.innerHTML = state.clips
    .map((clip, index) => `<li>Clip ${index + 1}: ${formatTime(clip.start)} – ${formatTime(clip.end)}</li>`)
    .join('');
}

function renderEvents() {
  eventsTableBody.innerHTML = state.events
    .map(event => `<tr><td>${formatTime(event.time)}</td><td>${escapeHtml(event.label)}</td><td>${escapeHtml(event.action)}</td></tr>`)
    .join('');

  const duration = videoDuration();
  timelineMarkers.innerHTML = state.events
    .map(event => {
      const left = Math.min(100, Math.max(0, (event.time / duration) * 100));
      return `<span style="left:${left}%">${escapeHtml(event.label)}</span>`;
    })
    .join('');
}

function addEvent(label, action) {
  state.events.push({
    time: hasVideo() ? videoPlayer.currentTime : 0,
    label,
    action
  });
  renderEvents();
}

function skip(seconds) {
  if (!hasVideo()) return;
  const duration = Number.isFinite(videoPlayer.duration) ? videoPlayer.duration : Infinity;
  videoPlayer.currentTime = Math.min(duration, Math.max(0, videoPlayer.currentTime + seconds));
}

function buildTagToolbar() {
  TAGS.forEach(tag => {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = tag;
    button.addEventListener('click', () => addEvent(tag, 'Tag'));
    tagToolbar.appendChild(button);
  });
}

function generateReport() {
  const match = state.match || {
    homeTeam: homeTeamInput.value.trim(),
    awayTeam: awayTeamInput.value.trim(),
    date: matchDateInput.value.trim()
  };
  const clips = state.clips.length
    ? state.clips.map((clip, index) => `<li>Clip ${index + 1}: ${formatTime(clip.start)} – ${formatTime(clip.end)}</li>`).join('')
    : '<li>Nessun taglio manuale.</li>';
  const events = state.events.length
    ? state.events.map(event => `<tr><td>${formatTime(event.time)}</td><td>${escapeHtml(event.label)}</td></tr>`).join('')
    : '<tr><td colspan="2">Nessun evento.</td></tr>';

  reportContent.innerHTML = `
    <h3>Report partita</h3>
    <p><strong>Squadra di casa:</strong> ${escapeHtml(match.homeTeam || '—')}</p>
    <p><strong>Squadra fuori:</strong> ${escapeHtml(match.awayTeam || '—')}</p>
    <p><strong>Data:</strong> ${escapeHtml(match.date || '—')}</p>
    <h3>Eventi</h3>
    <table>
      <thead><tr><th>Tempo</th><th>Evento</th></tr></thead>
      <tbody>${events}</tbody>
    </table>
    <h3>Tagli manuali</h3>
    <ul>${clips}</ul>
    <h3>Formazioni</h3>
    <p><strong>Casa:</strong> ${escapeHtml(homeLineup.value.replaceAll('\n', ', '))}</p>
    <p><strong>Fuori:</strong> ${escapeHtml(awayLineup.value.replaceAll('\n', ', '))}</p>
    <p class="muted">Statistiche automatiche da completare con dati evento/tracking.</p>
  `;
}

matchForm.addEventListener('submit', event => {
  event.preventDefault();
  state.match = {
    homeTeam: homeTeamInput.value.trim(),
    awayTeam: awayTeamInput.value.trim(),
    date: matchDateInput.value
  };
  localStorage.setItem('scoutingMatch', JSON.stringify(state.match));
  updateMatchSummary();
  renderPitch();
});

videoInput.addEventListener('change', () => {
  const file = videoInput.files[0];
  if (!file) return;
  const previousSrc = videoPlayer.getAttribute('src');
  if (previousSrc?.startsWith('blob:')) URL.revokeObjectURL(previousSrc);
  videoPlayer.src = URL.createObjectURL(file);
  videoPlayer.load();
  cutStatus.textContent = `Video caricato: ${file.name}`;
});

videoPlayer.addEventListener('loadedmetadata', () => {
  timelineSlider.max = videoPlayer.duration || 100;
  timelineSlider.value = 0;
});

videoPlayer.addEventListener('timeupdate', () => {
  timelineSlider.value = videoPlayer.currentTime;
});

timelineSlider.addEventListener('input', () => {
  if (hasVideo()) videoPlayer.currentTime = Number(timelineSlider.value);
});

document.getElementById('back-10').addEventListener('click', () => skip(-10));
document.getElementById('back-5').addEventListener('click', () => skip(-5));
document.getElementById('forward-5').addEventListener('click', () => skip(5));
document.getElementById('forward-10').addEventListener('click', () => skip(10));

document.getElementById('cut-start').addEventListener('click', () => {
  if (!hasVideo()) {
    cutStatus.textContent = 'Carica prima un video.';
    return;
  }
  state.cutStart = videoPlayer.currentTime;
  cutStatus.textContent = `Inizio taglio: ${formatTime(state.cutStart)}`;
});

document.getElementById('cut-end').addEventListener('click', () => {
  if (!hasVideo() || state.cutStart === null) {
    cutStatus.textContent = 'Imposta prima l’inizio taglio.';
    return;
  }
  const end = videoPlayer.currentTime;
  if (end <= state.cutStart) {
    cutStatus.textContent = 'Il fine taglio deve essere dopo l’inizio.';
    return;
  }
  state.clips.push({ start: state.cutStart, end });
  state.cutStart = null;
  cutStatus.textContent = 'Taglio manuale aggiunto all’elenco.';
  renderClips();
});

document.getElementById('clear-cuts').addEventListener('click', () => {
  state.clips = [];
  state.cutStart = null;
  cutStatus.textContent = 'Tagli manuali cancellati.';
  renderClips();
});

document.querySelectorAll('[data-action]').forEach(button => {
  button.addEventListener('click', () => {
    const action = button.dataset.action;
    if (action === 'phase-defensive' || action === 'phase-offensive') {
      const label = action === 'phase-defensive' ? 'Fase difensiva' : 'Fase offensiva';
      button.classList.toggle('active');
      addEvent(label, 'Fase');
      return;
    }
    if (action === 'team-line') {
      state.lineMode = !state.lineMode;
      state.unitLine = state.lineMode ? 'all' : null;
      button.classList.toggle('active', state.lineMode);
      pitchStatus.textContent = state.lineMode
        ? 'Clicca i giocatori sul campetto per connetterli.'
        : 'Inserisci una riga per giocatore: numero e nome.';
      renderPitch();
      return;
    }
    if (action === 'dashed-line') {
      state.dashed = !state.dashed;
      button.classList.toggle('active', state.dashed);
      renderPitch();
      return;
    }
    if (action === 'continuous-line') {
      state.dashed = false;
      renderPitch();
      addEvent('Linea continua', 'Annotazione');
      return;
    }
    if (action === 'line-defense' || action === 'line-midfield' || action === 'line-attack') {
      const unit = action === 'line-defense' ? 'defense' : action === 'line-midfield' ? 'midfield' : 'attack';
      const label = action === 'line-defense' ? 'Linea difesa' : action === 'line-midfield' ? 'Linea centrocampo' : 'Linea attacco';
      state.unitLine = unit;
      renderPitch();
      addEvent(label, 'Annotazione');
      return;
    }
    if (action === 'spotlight') addEvent('Faretto dall’alto', 'Annotazione');
    if (action === 'player-circle') addEvent('Cerchio giocatore', 'Annotazione');
  });
});

homeLineup.addEventListener('input', () => {
  state.selectedPlayers.home = [];
  saveLineups();
  renderPitch();
});

awayLineup.addEventListener('input', () => {
  state.selectedPlayers.away = [];
  saveLineups();
  renderPitch();
});

document.getElementById('generate-report').addEventListener('click', generateReport);
document.getElementById('print-report').addEventListener('click', () => {
  if (!reportContent.innerHTML.trim()) generateReport();
  window.print();
});

loadMatch();
loadLineups();
buildTagToolbar();
renderClips();
renderEvents();
renderPitch();
