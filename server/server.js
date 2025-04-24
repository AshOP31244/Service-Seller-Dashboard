// server/server.js
require("dotenv").config();
const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");

const app = express();

// Middleware
app.use(express.json());
app.use(cors({
    origin: 'http://localhost:3000',
    credentials: true
}));

// Connect to MongoDB
console.log("Initializing server...");
connectDB().then(() => {
    console.log("Database connection attempted");
}).catch(err => {
    console.error("Database connection failed:", err.message);
});

// Routes
const jobRoutes = require("./routes/jobRoutes");
const workerAuthRoutes = require("./routes/workerAuth");
const customerAuthRoutes = require("./routes/customerAuth");
const adminRoutes = require("./routes/adminRoutes");

app.use("/api/worker", workerAuthRoutes);
app.use("/api/customer", customerAuthRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/jobs", jobRoutes);

// Basic test route
app.get('/test', (req, res) => {
    res.json({ message: 'Server is running' });
});

// Catch-all route for undefined endpoints
app.use((req, res) => {
  res.status(404).json({ success: false, message: 'Route not found' });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});