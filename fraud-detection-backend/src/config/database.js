const mongoose = require('mongoose');
const logger = require('../utils/logger');

const connectDB = async () => {
    if (process.env.ENABLE_MOCKS === 'true') {
        const mockMongoose = require('../utils/mockDatabase');
        await mockMongoose.connect();
        return;
    }
    try {
        const conn = await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/fraud_detection');
        logger.info(`MongoDB Connected: ${conn.connection.host}`);
        
        // Create indexes
        await createIndexes();
    } catch (error) {
        logger.error(`Error: ${error.message}`);
        process.exit(1);
    }
};

const createIndexes = async () => {
    try {
        const mongooseModel = process.env.ENABLE_MOCKS === 'true' ? require('../utils/mockDatabase') : mongoose;
        const Transaction = mongooseModel.model('Transaction');
        const FlaggedTransaction = mongooseModel.model('FlaggedTransaction');

        // transactions indexes
        await Transaction.collection.createIndex({ userId: 1, timestamp: -1 });
        await Transaction.collection.createIndex({ timestamp: -1 });
        await Transaction.collection.createIndex({ userId: 1, amount: 1 });
        await Transaction.collection.createIndex({ 'location.coordinates': '2dsphere' });

        // flagged_transactions indexes
        await FlaggedTransaction.collection.createIndex({ userId: 1, flaggedAt: -1 });
        await FlaggedTransaction.collection.createIndex({ 'flags.type': 1, flaggedAt: -1 });
        await FlaggedTransaction.collection.createIndex({ flaggedAt: 1 }, { expireAfterSeconds: 7776000 }); // 90 days TTL

        logger.info('Database indexes created successfully');
    } catch (error) {
        logger.error(`Error creating indexes: ${error.message}`);
    }
};

module.exports = { connectDB };
