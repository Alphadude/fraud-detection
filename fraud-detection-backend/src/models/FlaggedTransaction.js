const mongoose = process.env.ENABLE_MOCKS === 'true' ? require('../utils/mockDatabase') : require('mongoose');

const flagSchema = new mongoose.Schema({
    type: {
        type: String,
        enum: ['RAPID_TRANSACTIONS', 'HIGH_AMOUNT_DAILY', 'GEO_ANOMALY'],
        required: true
    },
    severity: {
        type: String,
        enum: ['HIGH', 'MEDIUM', 'LOW'],
        required: true
    },
    message: String,
    detectedAt: {
        type: Date,
        default: Date.now
    },
    details: Object
});

const flaggedTransactionSchema = new mongoose.Schema({
    transactionId: {
        type: String,
        required: true,
        index: true
    },
    userId: {
        type: String,
        required: true,
        index: true
    },
    amount: {
        type: Number,
        required: true
    },
    timestamp: {
        type: Date,
        required: true
    },
    flags: [flagSchema],
    flaggedAt: {
        type: Date,
        default: Date.now,
        index: true
    },
    resolutionStatus: {
        type: String,
        enum: ['PENDING', 'LEGITIMATE', 'FRAUD', 'UNDER_REVIEW'],
        default: 'PENDING'
    },
    reviewedBy: String,
    reviewedAt: Date,
    notes: String
}, { timestamps: true });

module.exports = mongoose.model('FlaggedTransaction', flaggedTransactionSchema);
