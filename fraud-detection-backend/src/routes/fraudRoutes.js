const express = require('express');
const router = express.Router();
const fraudController = require('../controllers/fraudDetectionController');

// Transaction checks
router.post('/transactions/check', fraudController.checkTransaction);
router.post('/transactions/batch', fraudController.checkBatch);

// Fraud queries
router.get('/fraud-check', fraudController.getFlaggedByUser);
router.get('/fraud-check/details/:id', fraudController.getFraudDetails);
router.get('/fraud-stats', fraudController.getStats);
router.get('/fraud-heatmap', fraudController.getHeatmapData);

// Resolution
router.put('/fraud/:id/resolve', fraudController.resolveFraud);

module.exports = router;
