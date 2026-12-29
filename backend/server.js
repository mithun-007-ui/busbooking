// Load environment variables from .env
require('dotenv').config();

const express = require('express');
const cors = require('cors');
const authRoutes = require('./routes/authRoutes');
const busRoutes = require('./routes/busRoutes');
const routeRoutes = require('./routes/routeRoutes');
const stopRoutes = require('./routes/stopRoutes');
const bookingRoutes = require('./routes/bookingRoutes');
const reviewRoutes = require('./routes/reviewRoutes');
const complaintRoutes = require('./routes/complaintRoutes');
const offerRoutes = require('./routes/offerRoutes');

const app = express();
const PORT = process.env.PORT || 5000;

const allowedOrigins = [
  'http://localhost:5173',
  'https://busbooking-ochre.vercel.app',
  'https://busbooking-n0memdaye-mithun-007-uis-projects.vercel.app',
];

if (process.env.FRONTEND_URL) {
  process.env.FRONTEND_URL.split(',').forEach(function (url) {
    const cleanUrl = url.trim();
    if (cleanUrl && !allowedOrigins.includes(cleanUrl)) {
      allowedOrigins.push(cleanUrl);
    }
  });
}

function isAllowedOrigin(origin) {
  if (!origin) return true;
  if (allowedOrigins.includes(origin)) return true;
  // Also allow Vercel preview deployments for this project
  if (origin.startsWith('https://busbooking-') && origin.endsWith('.vercel.app')) {
    return true;
  }
  return false;
}

const corsOptions = {
  origin: function (origin, callback) {
    if (isAllowedOrigin(origin)) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true,
};

// Enable CORS before route registration (also handles OPTIONS preflight requests)
app.use(cors(corsOptions));

// Parse incoming JSON request bodies
app.use(express.json());

// Basic welcome route
app.get('/', function (req, res) {
  res.json({
    success: true,
    message: 'Welcome to Sakura Travels API',
  });
});

// Health-check endpoint
app.get('/api/health', function (req, res) {
  res.json({
    success: true,
    message: 'Sakura Travels backend is running',
  });
});

// Application routes
app.use('/api/auth', authRoutes);
app.use('/api/buses', busRoutes);
app.use('/api/routes', routeRoutes);
app.use('/api/stops', stopRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/complaints', complaintRoutes);
app.use('/api/offers', offerRoutes);

// Start Express server
app.listen(PORT, function () {
  console.log('Backend is running on ' + PORT);
});
