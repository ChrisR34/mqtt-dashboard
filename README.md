# MQTT Sensor Dashboard

A real-time IoT dashboard for home temperature and humidity, built with Node.js, MQTT and WebSockets.

## Features

- Live temperature and humidity readings from an ESP32 + DHT22 sensor
- Current outside weather for any location via the Open-Meteo API
- Temperature history chart with min / avg / max
- Live message log, auto-reconnect if the server restarts
- Light, Neon and Lime themes, remembered per browser

## Tech stack

- **Backend:** Node.js, Express, WebSockets
- **Broker:** Mosquitto MQTT
- **Frontend:** HTML, CSS, JavaScript, Chart.js
- **Hardware:** ESP32 + DHT22 sensor (coming soon)
- **Weather API:** Open-Meteo (free, no API key)

## How to run

Requires [Node.js](https://nodejs.org) 18+ and the [Mosquitto](https://mosquitto.org/download/) MQTT broker.

```sh
git clone https://github.com/ChrisR34/mqtt-dashboard.git
cd mqtt-dashboard
npm install

mosquitto -d    # start the broker in the background (macOS: brew install mosquitto)
npm start       # then open http://localhost:3000
```

Stop with `Ctrl+C`, then `pkill mosquitto` to stop the broker.

## Testing without hardware

Sensors publish to `home/sensor/temp` and `home/sensor/rh`. In a second terminal:

```sh
mosquitto_pub -t home/sensor/temp -m 21.4
mosquitto_pub -t home/sensor/rh -m 48
```

Or simulate a sensor that sends a new random reading every 10 seconds (stop with `Ctrl+C`):

```sh
while true; do mosquitto_pub -t home/sensor/temp -m "$((RANDOM%5+19)).$((RANDOM%10))"; mosquitto_pub -t home/sensor/rh -m $((RANDOM%20+40)); sleep 10; done
```

## Configuration

- `PORT` (default `3000`) and `MQTT_URL` (default `mqtt://localhost:1883`) can be set as environment variables.
- `LAT` and `LON` set the weather location (default: Kingston upon Thames), e.g. `LAT=48.85 LON=2.35 npm start`.
