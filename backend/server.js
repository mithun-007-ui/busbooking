require('dotenv').config(); // reads from .env

const express = require('express');
const cors = require('cors');
const authRoutes = require('./routes/authRoutes');
const busRoutes = require('./routes/busRoutes');
const routeRoutes = require('./routes/routeRoutes');
const stopRoutes = require('./routes/stopRoutes');
const bookingRoutes = require('./routes/bookingRoutes');

const app = express();
const PORT = process.env.PORT || 5000;
const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:5173';

// Enable CORS for the React frontend
app.use(
  cors({
    origin: FRONTEND_URL,
    credentials: true,
  })
);

// Parse incoming JSON request bodies
app.use(express.json());

// Basic welcome route
app.get('/', function (req, res) {
  res.json({
    success: true,
    message: 'Welcome to API',
  });
});

// Health-check endpoint
app.get('/api/health', function (req, res) {
  res.json({
    success: true,
    message: 'backend is running',
  });
});

// importing all  routes
app.use('/api/auth', authRoutes);
app.use('/api/buses', busRoutes);
app.use('/api/routes', routeRoutes);
app.use('/api/stops', stopRoutes);
app.use('/api/bookings', bookingRoutes);

// it is used to check start Express server
app.listen(PORT, function () { // used to start the server
  console.log('Backend is running on ' + PORT);
});
