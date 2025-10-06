// Import dependencies
const express = require('express');
const { join } = require('path');
const cors = require('cors');
const { lookup } = require('geoip-lite');

// Setup Express app
const app = express();
const port = 3000;

// Use CORS and JSON parsing middleware
app.use(cors());
app.use(express.json());

// In-memory data storage for sensor data
const greenhouseData = {
  temperature: 0,
  humidity: 0,
  lightIntensity: 0,
};

// Dummy function to simulate IP-based location (you can modify if needed)
app.set('trust proxy', true);

// When a POST request is received, update sensor data
app.post('/', (req, res) => {
  console.log('Data received from Arduino:', req.body);

  // Check authorization
  if (req.headers.authorization !== 'Greenhouse-Sensor') {
    console.log('Unauthorized request');
    return res.status(401).send('Unauthorized request');
  }

  const { temperature, humidity, lightIntensity } = req.body;

  if (temperature && humidity && lightIntensity) {
    greenhouseData.temperature = temperature;
    greenhouseData.humidity = humidity;
    greenhouseData.lightIntensity = lightIntensity;

    res.json({ message: 'Data received and stored' });
  } else {
    console.log('Invalid data received');
    res.status(400).send('Invalid data');
  }
});

// Serve the main page
app.get('/', (req, res) => {
  res.sendFile(join(__dirname, 'index.html'));
});

// Provide live sensor data to the frontend
app.get('/data', (req, res) => {
  res.json(greenhouseData);
});

// Start the server
app.listen(port, () => {
  console.log(`Server running on http://localhost:${port}`);
});
