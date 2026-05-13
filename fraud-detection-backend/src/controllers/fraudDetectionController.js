const fraudDetectionService = require('../services/fraudDetectionService');
const kafkaProducerService = require('../services/kafkaProducerService');
const Transaction = require('../models/Transaction');
const FlaggedTransaction = require('../models/FlaggedTransaction');
const logger = require('../utils/logger');

const checkTransaction = async (req, res) => {
    const { transaction } = req.body;
    if (!transaction) {
        return res.status(400).json({ error: 'Transaction data is required' });
    }

    try {
        const result = await fraudDetectionService.processTransaction(transaction);
        
        // Publish to Kafka
        await kafkaProducerService.produceTransaction(transaction);
        if (result.flagged) {
            await kafkaProducerService.produceFlaggedFraud({
                ...transaction,
                flags: result.flags,
                flaggedAt: new Date()
            });
        }

        res.json({
            transactionId: transaction.transactionId,
            flagged: result.flagged,
            flags: result.flags,
            timestamp: new Date().toISOString()
        });
    } catch (error) {
        logger.error(`Error in checkTransaction: ${error.message}`);
        res.status(500).json({ error: 'Internal server error' });
    }
};

const checkBatch = async (req, res) => {
    const { transactions } = req.body;
    if (!transactions || !Array.isArray(transactions)) {
        return res.status(400).json({ error: 'Transactions array is required' });
    }

    const results = [];
    const summary = { totalProcessed: 0, flagged: 0, clean: 0, errors: 0 };

    for (const tx of transactions) {
        try {
            const result = await fraudDetectionService.processTransaction(tx);
            await kafkaProducerService.produceTransaction(tx);
            
            if (result.flagged) {
                summary.flagged++;
                results.push({ transactionId: tx.transactionId, flagged: true, flags: result.flags });
                await kafkaProducerService.produceFlaggedFraud({ ...tx, flags: result.flags, flaggedAt: new Date() });
            } else {
                summary.clean++;
                results.push({ transactionId: tx.transactionId, flagged: false, flags: [] });
            }
            summary.totalProcessed++;
        } catch (error) {
            summary.errors++;
            results.push({ transactionId: tx.transactionId, error: error.message });
        }
    }

    res.json({ summary, results });
};

const getFlaggedByUser = async (req, res) => {
    const { userId, page = 1, limit = 50 } = req.query;
    if (!userId) {
        return res.status(400).json({ error: 'userId is required' });
    }

    const skip = (page - 1) * limit;
    const transactions = await FlaggedTransaction.find({ userId })
        .sort({ flaggedAt: -1 })
        .skip(skip)
        .limit(parseInt(limit));

    const total = await FlaggedTransaction.countDocuments({ userId });

    res.json({
        userId,
        total,
        count: transactions.length,
        page: parseInt(page),
        limit: parseInt(limit),
        pages: Math.ceil(total / limit),
        transactions
    });
};

const getFraudDetails = async (req, res) => {
    const { id } = req.params;
    const transaction = await FlaggedTransaction.findOne({ transactionId: id });
    if (!transaction) {
        return res.status(404).json({ error: 'Flagged transaction not found' });
    }
    res.json(transaction);
};

const getStats = async (req, res) => {
    const totalFlagged = await FlaggedTransaction.countDocuments();
    const highSeverity = await FlaggedTransaction.countDocuments({ 'flags.severity': 'HIGH' });
    const pending = await FlaggedTransaction.countDocuments({ resolutionStatus: 'PENDING' });

    const fraudTypeDistribution = await FlaggedTransaction.aggregate([
        { $unwind: '$flags' },
        { $group: { _id: '$flags.type', count: { $sum: 1 } } }
    ]);

    const topFraudulentUsers = await FlaggedTransaction.aggregate([
        { $group: { _id: '$userId', flagCount: { $sum: 1 } } },
        { $sort: { flagCount: -1 } },
        { $limit: 10 }
    ]);

    res.json({
        totalFlagged,
        highSeverity,
        pending,
        fraudTypeDistribution,
        topFraudulentUsers,
        serviceMetrics: {
            uptime: process.uptime(),
            memoryUsage: process.memoryUsage()
        }
    });
};

const getHeatmapData = async (req, res) => {
    const { limit = 1000 } = req.query;
    
    // Get transactions with location data
    const transactions = await FlaggedTransaction.find({ 'location.coordinates': { $exists: true } })
        .sort({ flaggedAt: -1 })
        .limit(parseInt(limit));

    const features = transactions.map(tx => ({
        type: 'Feature',
        geometry: {
            type: 'Point',
            coordinates: tx.location.coordinates
        },
        properties: {
            userId: tx.userId,
            amount: tx.amount,
            flaggedAt: tx.flaggedAt,
            flagCount: tx.flags.length,
            severity: tx.flags[0].severity
        }
    }));

    res.json({
        type: 'FeatureCollection',
        features
    });
};

const resolveFraud = async (req, res) => {
    const { id } = req.params;
    const { status, reviewedBy, notes } = req.body;

    const transaction = await FlaggedTransaction.findOneAndUpdate(
        { transactionId: id },
        { 
            resolutionStatus: status,
            reviewedBy,
            notes,
            reviewedAt: new Date()
        },
        { new: true }
    );

    if (!transaction) {
        return res.status(404).json({ error: 'Flagged transaction not found' });
    }

    res.json({
        transactionId: id,
        status: transaction.resolutionStatus,
        message: 'Transaction resolved successfully'
    });
};

module.exports = {
    checkTransaction,
    checkBatch,
    getFlaggedByUser,
    getFraudDetails,
    getStats,
    getHeatmapData,
    resolveFraud
};
