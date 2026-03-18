# Shrimp Farm Monitoring System

A real-time monitoring system for shrimp farms using ESP32 for data collection and a React web application for visualization.

## Setup and Running

### Step 1: Start the Backend Server

The backend server connects to the ESP32 via serial port and exposes the sensor data via a REST API.

On Windows, simply run:

```
start_server.bat
```

Or manually:

```
pip install -r requirements.txt
python server.py
```

This will start a Flask server on http://localhost:5000 that reads data from the ESP32 and provides it to the frontend.

### Step 2: Start the React Frontend

In a separate terminal, run:

```
npm install
npm run dev
```

The web application should now be running and will automatically fetch data from the backend.

## Data Format

The ESP32 sends data in the following format:
- Index 0: Air Temperature
- Index 1: Humidity
- Index 2: Power Source (1 = AC Power, 0 = Battery)
- Index 3: Battery Level (%)

## Troubleshooting

- If the ESP32 is not connecting, check that it's connected to the correct COM port (default is COM4).
- If the frontend cannot connect to the backend, ensure the Flask server is running and accessible.
- Check the console logs in both the server terminal and browser developer tools for any error messages. 