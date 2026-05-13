const { producer } = require('../config/kafka');
const logger = require('../utils/logger');

const produceTransaction = async (transaction) => {
    if (process.env.ENABLE_KAFKA_PRODUCER !== 'true') return;
    
    try {
        await producer.send({
            topic: process.env.KAFKA_TRANSACTION_TOPIC || 'transactions',
            messages: [
                { 
                    key: transaction.userId, 
                    value: JSON.stringify(transaction) 
                }
            ],
        });
    } catch (error) {
        logger.error(`Kafka Produce Error: ${error.message}`);
    }
};

const produceFlaggedFraud = async (flaggedTx) => {
    if (process.env.ENABLE_KAFKA_PRODUCER !== 'true') return;

    try {
        await producer.send({
            topic: process.env.KAFKA_FRAUD_TOPIC || 'flagged-frauds',
            messages: [
                { 
                    key: flaggedTx.userId, 
                    value: JSON.stringify({
                        transactionId: flaggedTx.transactionId,
                        userId: flaggedTx.userId,
                        flags: flaggedTx.flags,
                        severity: flaggedTx.flags[0].severity,
                        detectedAt: flaggedTx.flaggedAt
                    }) 
                }
            ],
        });
    } catch (error) {
        logger.error(`Kafka Produce Fraud Error: ${error.message}`);
    }
};

module.exports = {
    produceTransaction,
    produceFlaggedFraud
};
