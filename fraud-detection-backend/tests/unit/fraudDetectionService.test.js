const fraudService = require('../../src/services/fraudDetectionService');
const Transaction = require('../../src/models/Transaction');

jest.mock('../../src/models/Transaction');

describe('FraudDetectionService', () => {
    beforeEach(() => {
        jest.clearAllMocks();
    });

    describe('detectRapidTransactions', () => {
        test('should detect rapid transactions (>5 per min)', async () => {
            const userId = 'user_rapid';
            const timestamp = new Date().toISOString();
            
            // Send 4 transactions
            for (let i = 0; i < 4; i++) {
                const flags = await fraudService.detectFraud({ userId, timestamp, amount: 10, location: {} });
                expect(flags).toHaveLength(0);
            }
            
            // 5th transaction should trigger flag
            const flags = await fraudService.detectFraud({ userId, timestamp, amount: 10, location: {} });
            expect(flags).toHaveLength(1);
            expect(flags[0].type).toBe('RAPID_TRANSACTIONS');
        });
    });

    describe('detectHighAmountDaily', () => {
        test('should detect high daily amount (>$10,000)', async () => {
            const userId = 'user_high';
            const timestamp = '2024-01-01T10:00:00Z';
            
            // Spend $9000
            await fraudService.detectFraud({ userId, timestamp, amount: 9000, location: {} });
            
            // Spend another $2000 (total $11,000)
            const flags = await fraudService.detectFraud({ userId, timestamp, amount: 2000, location: {} });
            
            expect(flags.some(f => f.type === 'HIGH_AMOUNT_DAILY')).toBe(true);
        });
    });

    describe('detectGeoAnomaly', () => {
        test('should detect impossible travel speed', async () => {
            const userId = 'user_geo';
            const now = new Date();
            const oneMinAgo = new Date(now.getTime() - 60000);
            
            // Mock previous transaction in New York
            const mockLastTx = {
                userId,
                timestamp: oneMinAgo,
                location: {
                    name: 'New York',
                    coordinates: [-74.0060, 40.7128]
                }
            };

            Transaction.findOne.mockReturnValue({
                sort: jest.fn().mockResolvedValue(mockLastTx)
            });

            // Current transaction in Los Angeles (impossible in 1 minute)
            const currentTx = {
                userId,
                timestamp: now.toISOString(),
                amount: 100,
                location: {
                    name: 'Los Angeles',
                    coordinates: [-118.2437, 34.0522]
                }
            };

            const flags = await fraudService.detectFraud(currentTx);
            expect(flags.some(f => f.type === 'GEO_ANOMALY')).toBe(true);
        });
    });
});
