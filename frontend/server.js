// server.js

const express = require('express');
const cors = require('cors');
const authRoutes = require('./routes/auth'); // Import the signup route

const app = express();

// Middleware
app.use(cors()); // Enable CORS for cross-origin requests
app.use(express.json()); // Parse incoming JSON requests

// Routes
app.use('/signup', authRoutes); // Mount the signup route

// Start the server
const PORT = 3000;
app.listen(PORT, () => {
  console.log(`Backend server is running at http://localhost:${PORT}`);
});
