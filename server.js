const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const tradeRoutes = require('./routes/tradeRoutes');
const routerx = require('./routes/noteRoutes');

const app = express();

// 1. MUST BE FIRST
app.use(cors()); // Start with the simplest version to rule out config errors
app.use(express.json());

// 2. Routes
app.use('/api', tradeRoutes);
app.use('/api/notes', routerx);


app.get("/", (req, res) => {
    res.send("Backend is running");
});

// 3. Connect DB THEN start server
mongoose.connect(process.env.MONGO_URI)
  .then(() => {
    console.log('✅ MongoDB Connected');
    app.listen(5001, () => console.log('🚀 Server running on port 500q'));
  })
  .catch(err => console.error('❌ Connection Error:', err));