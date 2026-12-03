const http = require('http');
const https = require('https');
const express = require('express');
const mqtt = require('mqtt');
const WebSocket = require('ws');

const PORT = process.env.PORT || 3000;
const MQTT_URL = process.env.MQTT_URL || 'mqtt://localhost:1883';
const WEATHER_URL = 'https://api.open-meteo.com/v1/forecast?latitude=51.4123&longitude=-0.3007&current=temperature_2m,relative_humidity_2m,weathercode,windspeed_10m&timezone=Europe/London';
const WEATHER_INTERVAL_MS = 5 * 60 * 1000;

const app = express();
app.use(express.static('public'));
const server = http.createServer(app);
const wss = new WebSocket.Server({ server });

let lastWeather = null;

function broadcast(topic, data) {
  const payload = JSON.stringify({ topic, data });
  wss.clients.forEach(client => {
    if (client.readyState === WebSocket.OPEN) client.send(payload);
  });
}

// New browsers get the cached forecast straight away instead of triggering a refetch for everyone
wss.on('connection', ws => {
  if (lastWeather) ws.send(JSON.stringify({ topic: 'weather/forecast', data: lastWeather }));
});

const mqttClient = mqtt.connect(MQTT_URL);
mqttClient.on('connect', () => {
  console.log(`Connected to MQTT broker at ${MQTT_URL}`);
  mqttClient.subscribe('home/sensor/#');
});
mqttClient.on('error', err => console.error('MQTT error:', err.message));
mqttClient.on('message', (topic, message) => {
  console.log(`${topic}: ${message}`);
  broadcast(topic, message.toString());
});

function fetchWeather() {
  https.get(WEATHER_URL, res => {
    let body = '';
    res.on('data', chunk => body += chunk);
    res.on('end', () => {
      try {
        const current = JSON.parse(body).current;
        if (!current) throw new Error(`no "current" field (HTTP ${res.statusCode})`);
        lastWeather = JSON.stringify(current);
        broadcast('weather/forecast', lastWeather);
      } catch (err) {
        console.error('Bad weather response:', err.message);
      }
    });
  }).on('error', err => console.error('Weather fetch failed:', err.message));
}

fetchWeather();
setInterval(fetchWeather, WEATHER_INTERVAL_MS);

server.listen(PORT, () => console.log(`Dashboard running at http://localhost:${PORT}`));
