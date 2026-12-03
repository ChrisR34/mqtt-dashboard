# MQTT Sensor Dashboard

A real-time IoT dashboard for home temperature and humidity, built with Node.js, MQTT and WebSockets.

## Features

- Live temperature and humidity readings from an ESP32 + DHT22 sensor
- Current weather for Kingston upon Thames via the Open-Meteo API
- Temperature history chart with min / avg / max
- Live message log, auto-reconnect if the server restarts

## Tech stack

- **Backend:** Node.js, Express, WebSockets
- **Broker:** Mosquitto MQTT
- **Frontend:** HTML, CSS, JavaScript, Chart.js
- **Hardware:** ESP32 + DHT22 sensor (coming soon)
- **Weather API:** Open-Meteo (free, no API key)

## How to run

1. Install and start Mosquitto: `brew install mosquitto && mosquitto`
2. `npm install`
3. `npm start`
4. Open http://localhost:3000

Sensors publish to `home/sensor/temp` and `home/sensor/rh`. To test without hardware:

```sh
mosquitto_pub -t home/sensor/temp -m 21.4
mosquitto_pub -t home/sensor/rh -m 48
```

`PORT` and `MQTT_URL` can be set as environment variables.
