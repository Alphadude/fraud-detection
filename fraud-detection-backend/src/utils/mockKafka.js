const EventEmitter = require('events');
const logger = require('./logger');

class MockKafka extends EventEmitter {
    constructor() {
        super();
        this.topics = new Set();
    }

    producer() {
        return {
            connect: async () => logger.info('Mock Kafka Producer connected'),
            send: async ({ topic, messages }) => {
                logger.debug(`Mock Kafka: Sending to ${topic}`);
                messages.forEach(m => {
                    this.emit(`message:${topic}`, JSON.parse(m.value));
                });
            },
            disconnect: async () => {}
        };
    }

    consumer({ groupId }) {
        return {
            connect: async () => logger.info(`Mock Kafka Consumer connected (Group: ${groupId})`),
            subscribe: async ({ topic }) => {
                this.topics.add(topic);
                logger.info(`Mock Kafka: Subscribed to ${topic}`);
            },
            run: async ({ eachMessage }) => {
                this.on('message:any', async (data) => {
                    // This is a bit simplified, but works for mocking
                    await eachMessage({
                        topic: 'mock-topic',
                        partition: 0,
                        message: { value: Buffer.from(JSON.stringify(data)) }
                    });
                });
            },
            disconnect: async () => {}
        };
    }
}

const mockKafkaInstance = new MockKafka();
const producer = mockKafkaInstance.producer();
const consumer = mockKafkaInstance.consumer({ groupId: 'mock-group' });

module.exports = { 
    kafka: mockKafkaInstance,
    producer,
    consumer,
    connectKafka: async () => {
        logger.info('Kafka Mock initialized');
    }
};
