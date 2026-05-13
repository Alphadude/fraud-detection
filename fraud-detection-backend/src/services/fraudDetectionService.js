const { SlidingWindow, DailyAggregator } = require('../utils/dataStructures');
const Transaction = require('../models/Transaction');
const FlaggedTransaction = require('../models/FlaggedTransaction');
const logger = require('../utils/logger');

// Initialize in-memory structures
const rapidWindow = new SlidingWindow(parseInt(process.env.WINDOW_SIZE_MINUTES || 1) * 60 * 1000);
const dailyAggregator = new DailyAggregator();

const detectFraud = async (transaction) => {
    const flags = [];
    const { userId, amount, timestamp, location } = transaction;

    // Pattern 1: Rapid Transactions
    const isRapid = await detectRapidTransactions(userId, timestamp);
    if (isRapid) {
        flags.push({
            type: 'RAPID_TRANSACTIONS',
            severity: 'HIGH',
            message: 'Detected 5 or more transactions within 1 minute',
            details: { count: rapidWindow.getCount(userId) }
        });
    }

    // Pattern 2: High Daily Amount
    const dailyData = await detectHighAmountDaily(userId, timestamp, amount);
    if (dailyData.exceeded) {
        flags.push({
            type: 'HIGH_AMOUNT_DAILY',
            severity: 'HIGH',
            message: `Total daily transactions exceed $${process.env.DAILY_LIMIT || 10000}`,
            details: { totalAmount: dailyData.totalAmount, exceededBy: dailyData.totalAmount - (process.env.DAILY_LIMIT || 10000) }
        });
    }

    // Pattern 3: Geo-Spatial Anomaly
    const geoAnomaly = await detectGeoAnomaly(userId, timestamp, location);
    if (geoAnomaly.flagged) {
        flags.push({
            type: 'GEO_ANOMALY',
            severity: 'MEDIUM',
            message: 'Impossible travel speed detected between transactions',
            details: geoAnomaly.details
        });
    }

    return flags;
};

const detectRapidTransactions = async (userId, timestamp) => {
    rapidWindow.add(userId, timestamp);
    const count = rapidWindow.getCount(userId, new Date(timestamp).getTime());
    return count >= (parseInt(process.env.TRANSACTION_LIMIT) || 5);
};

const detectHighAmountDaily = async (userId, timestamp, amount) => {
    const data = dailyAggregator.addTransaction(userId, timestamp, amount);
    const limit = parseInt(process.env.DAILY_LIMIT) || 10000;
    return {
        exceeded: data.amount > limit,
        totalAmount: data.amount
    };
};

const detectGeoAnomaly = async (userId, timestamp, currentLocation) => {
    try {
        // Get the most recent transaction before this one
        const lastTx = await Transaction.findOne({ 
            userId, 
            timestamp: { $lt: new Date(timestamp) } 
        }).sort({ timestamp: -1 });

        if (!lastTx || !lastTx.location || !lastTx.location.coordinates) {
            return { flagged: false };
        }

        const [lon1, lat1] = lastTx.location.coordinates;
        const [lon2, lat2] = currentLocation.coordinates;

        const distance = calculateDistance(lat1, lon1, lat2, lon2);
        const timeDiffMs = new Date(timestamp) - new Date(lastTx.timestamp);
        const timeDiffMinutes = timeDiffMs / (1000 * 60);

        if (timeDiffMinutes <= 0) return { flagged: false };

        // User spec: Transactions from different locations within 2 minutes
        if (distance > 0 && timeDiffMinutes <= 2) {
            return {
                flagged: true,
                details: {
                    distance: distance.toFixed(2),
                    timeDiff: timeDiffMinutes.toFixed(2),
                    previousLocation: lastTx.location.name,
                    previousTime: lastTx.timestamp,
                    reason: 'Different location within 2 minutes'
                }
            };
        }

        const timeDiffHours = timeDiffMinutes / 60;
        const speed = distance / timeDiffHours;

        // Fallback to high speed detection for longer intervals
        if (distance > 100 && speed > 500) {
            return {
                flagged: true,
                details: {
                    distance: distance.toFixed(2),
                    speed: speed.toFixed(2),
                    previousLocation: lastTx.location.name,
                    previousTime: lastTx.timestamp,
                    reason: 'Impossible travel speed'
                }
            };
        }

        return { flagged: false };
    } catch (error) {
        logger.error(`Geo Anomaly Detection Error: ${error.message}`);
        return { flagged: false };
    }
};

const calculateDistance = (lat1, lon1, lat2, lon2) => {
    const R = 6371; // Earth radius in km
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = 
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
        Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
};

const processTransaction = async (transactionData) => {
    try {
        // Save transaction to DB
        const transaction = new Transaction(transactionData);
        await transaction.save();

        // Run fraud detection
        const flags = await detectFraud(transactionData);

        if (flags.length > 0) {
            // Save flagged transaction
            const flaggedTx = new FlaggedTransaction({
                ...transactionData,
                flags,
                flaggedAt: new Date()
            });
            await flaggedTx.save();
            
            logger.warn(`Fraud detected for user ${transactionData.userId} in transaction ${transactionData.transactionId}`);
            return { flagged: true, flags };
        }

        return { flagged: false, flags: [] };
    } catch (error) {
        logger.error(`Error processing transaction: ${error.message}`);
        throw error;
    }
};

module.exports = {
    detectFraud,
    processTransaction
};
