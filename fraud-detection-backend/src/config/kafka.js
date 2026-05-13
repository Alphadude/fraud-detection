const { Kafka } = require('kafkajs');
const logger = require('../utils/logger');

if (process.env.ENABLE_MOCKS === 'true') {
    module.exports = require('../utils/mockKafka');
} else {
    const kafka = new Kafka({
        clientId: 'fraud-detection-system',
        brokers: (process.env.KAFKA_BROKERS || 'localhost:9092').split(','),
        retry: {
            initialRetryTime: 100,
            retries: 8
        }
    });

    const producer = kafka.producer();
    const consumer = kafka.consumer({ groupId: process.env.KAFKA_GROUP_ID || 'fraud-detection-group' });

    const connectKafka = async () => {
        try {
            await producer.connect();
            logger.info('Kafka Producer connected');
            
            await consumer.connect();
            logger.info('Kafka Consumer connected');
            
            // Subscribe to transaction topic if needed
            await consumer.subscribe({ 
                topic: process.env.KAFKA_TRANSACTION_TOPIC || 'transactions', 
                fromBeginning: false 
            });
            
        } catch (error) {
            logger.error(`Kafka Connection Error: ${error.message}`);
        }
    };

    module.exports = { kafka, producer, consumer, connectKafka };
}
