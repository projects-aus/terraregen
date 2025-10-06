// Import dependencies
const SerialPort = require('serialport');
const Readline = require('@serialport/parser-readline');
const fetch = require('node-fetch');
const url = 'http://localhost:3000/'; // Server URL

// Defining the serial port
const port = new SerialPort('COM6', {
  baudRate: 9600,
});

// The Serial port parser
const parser = port.pipe(new Readline({ delimiter: '\r\n' }));

// Read the data from the serial port
parser.on('data', async (line) => {
  console.log(`Received data: ${line}`);

  // Assume Arduino sends data in the format "temp:25, humidity:50, light:200"
  const data = line.split(',');
  const temperature = parseInt(data[0].split(':')[1]);
  const humidity = parseInt(data[1].split(':')[1]);
  const lightIntensity = parseInt(data[2].split(':')[1]);

  const body = {
    temperature,
    humidity,
    lightIntensity,
  };

  // Sending Data to the server
  fetch(url, {
    method: 'POST',
    body: JSON.stringify(body),
    headers: { 'Content-Type': 'application/json', Authorization: 'Greenhouse-Sensor' },
  })
    .then((res) => res.json())
    .then((json) => console.log('Data sent successfully:', json))
    .catch((err) => console.error('Error sending data:', err));
});
