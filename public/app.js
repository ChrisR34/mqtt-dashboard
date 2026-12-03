const $ = id => document.getElementById(id);
const MAX_POINTS = 20;
const MAX_LOG = 50;

const tempHistory = [];
const timeLabels = [];

const tempChart = new Chart($('tempChart'), {
  type: 'line',
  data: {
    labels: timeLabels,
    datasets: [{
      data: tempHistory,
      borderWidth: 2,
      pointRadius: 0,
      pointHoverRadius: 4,
      fill: true,
      tension: 0.35
    }]
  },
  options: {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { display: false } },
    scales: {
      x: { ticks: { color: '#64748b', font: { size: 11 }, maxTicksLimit: 6 }, grid: { display: false } },
      y: { ticks: { color: '#64748b', font: { size: 11 }, callback: v => +v.toFixed(2) + '°' }, grid: { color: 'rgba(148,163,184,0.08)' } }
    }
  }
});

function applyTheme(theme) {
  document.body.dataset.theme = theme;
  localStorage.setItem('theme', theme);
  document.querySelectorAll('[data-theme-btn]').forEach(b => b.setAttribute('aria-pressed', b.dataset.themeBtn === theme));
  const color = getComputedStyle(document.body).getPropertyValue('--chart').trim();
  Object.assign(tempChart.data.datasets[0], { borderColor: color, backgroundColor: color + '22' });
  tempChart.update();
}

document.querySelectorAll('[data-theme-btn]').forEach(b => b.onclick = () => applyTheme(b.dataset.themeBtn));
applyTheme(document.body.dataset.theme);

function weatherIcon(code) {
  if (code === 0) return '☀️';
  if (code <= 3) return '🌤️';
  if (code <= 48) return '🌫️';
  if (code <= 55) return '🌦️';
  if (code <= 65) return '🌧️';
  if (code <= 75) return '🌨️';
  if (code <= 82) return '🌧️';
  return '⛈️';
}

function addTemp(value) {
  $('temp').textContent = value.toFixed(1);
  tempHistory.push(value);
  timeLabels.push(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }));
  if (tempHistory.length > MAX_POINTS) { tempHistory.shift(); timeLabels.shift(); }

  const avg = tempHistory.reduce((a, b) => a + b, 0) / tempHistory.length;
  $('tempMin').textContent = Math.min(...tempHistory).toFixed(1) + '°C';
  $('tempAvg').textContent = avg.toFixed(1) + '°C';
  $('tempMax').textContent = Math.max(...tempHistory).toFixed(1) + '°C';
  tempChart.update();
}

function log(text) {
  const list = $('log-list');
  list.querySelector('.empty')?.remove();
  const li = document.createElement('li');
  li.innerHTML = `<time>${new Date().toLocaleTimeString()}</time>`;
  li.append(text);
  list.prepend(li);
  if (list.children.length > MAX_LOG) list.lastChild.remove();
}

function handle({ topic, data }) {
  if (topic === 'weather/forecast') {
    const w = JSON.parse(data);
    $('forecast').textContent = w.temperature_2m.toFixed(1);
    $('weather-icon').textContent = weatherIcon(w.weathercode);
    $('wind').textContent = w.windspeed_10m.toFixed(1);
    log(`Kingston weather: ${w.temperature_2m}°C, ${w.relative_humidity_2m}% RH, wind ${w.windspeed_10m} km/h`);
    return;
  }
  if (topic.includes('temp')) addTemp(parseFloat(data));
  else if (topic.includes('rh')) $('humidity').textContent = parseFloat(data).toFixed(1);
  log(`${topic}: ${data}`);
}

function connect() {
  const ws = new WebSocket(`${location.protocol === 'https:' ? 'wss' : 'ws'}://${location.host}`);
  const status = $('status');
  ws.onopen = () => { status.textContent = 'Live'; status.className = 'connected'; };
  ws.onclose = () => {
    status.textContent = 'Reconnecting…';
    status.className = '';
    setTimeout(connect, 3000);
  };
  ws.onmessage = e => handle(JSON.parse(e.data));
}

connect();
