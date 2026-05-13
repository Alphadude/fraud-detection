require('dotenv').config();
require('express-async-errors');
const express = require('express');
const cors = require('cors');
const { connectDB } = require('./config/database');
const { connectKafka } = require('./config/kafka');
const fraudRoutes = require('./routes/fraudRoutes');
const logger = require('./utils/logger');

const app = express();

// Middleware
app.use(cors({
    origin: process.env.API_CORS_ORIGIN ? process.env.API_CORS_ORIGIN.split(',') : '*'
}));
app.use(express.json());

// Request Logger Middleware
app.use((req, res, next) => {
    logger.debug(`${req.method} ${req.url}`);
    next();
});

// Routes
app.use('/api', fraudRoutes);
app.use('/', require('./routes/healthRoutes'));

// Error Handler
app.use((err, req, res, next) => {
    logger.error(err.stack);
    res.status(err.status || 500).json({
        error: err.message || 'Internal Server Error'
    });
});

const start = async () => {
    try {
        // Connect Database
        await connectDB();
        
        // Connect Kafka
        await connectKafka();
        
        const PORT = process.env.PORT || 5000;
        app.listen(PORT, () => {
            logger.info(`Server running in ${process.env.NODE_ENV} mode on port ${PORT}`);
        });
    } catch (error) {
        logger.error(`Failed to start server: ${error.message}`);
        process.exit(1);
    }
};

start();
