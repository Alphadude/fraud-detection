const express = require('express');
const router = express.Router();
const mongoose = require('mongoose');

router.get('/health', (req, res) => {
    res.json({
        status: 'UP',
        timestamp: new Date().toISOString(),
        uptime: process.uptime()
    });
});

router.get('/health/detailed', async (req, res) => {
    const dbStatus = mongoose.connection.readyState === 1 ? 'UP' : 'DOWN';
    
    res.json({
        status: dbStatus === 'UP' ? 'UP' : 'DEGRADED',
        timestamp: new Date().toISOString(),
        checks: {
            database: { status: dbStatus },
            api: { status: 'UP' }
        }
    });
});

module.exports = router;
