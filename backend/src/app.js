const express = require('express');
const cors = require('cors');
const authRoutes = require('./authentication/authRoutes');
const errorHandler = require('./errors/errorHandler');

const app = express();

const movieRoutes = require('./routes/movieRoutes');

app.use(cors({ origin: process.env.FRONTEND_URL }));
app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/movies', movieRoutes);

app.use(errorHandler);

module.exports = app;