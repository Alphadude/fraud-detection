const { SlidingWindow, DailyAggregator } = require('../../src/utils/dataStructures');

describe('SlidingWindow', () => {
    let window;
    const windowSize = 60000; // 1 minute

    beforeEach(() => {
        window = new SlidingWindow(windowSize);
    });

    test('should add transactions and return correct count', () => {
        const userId = 'user1';
        const now = Date.now();
        
        window.add(userId, now);
        window.add(userId, now - 10000);
        window.add(userId, now - 20000);
        
        expect(window.getCount(userId)).toBe(3);
    });

    test('should remove transactions outside the window', () => {
        const userId = 'user1';
        const now = Date.now();
        
        window.add(userId, now - 70000); // Outside window
        window.add(userId, now);
        
        expect(window.getCount(userId)).toBe(1);
    });

    test('should handle multiple users independently', () => {
        window.add('user1', Date.now());
        window.add('user2', Date.now());
        window.add('user2', Date.now());
        
        expect(window.getCount('user1')).toBe(1);
        expect(window.getCount('user2')).toBe(2);
    });
});

describe('DailyAggregator', () => {
    let aggregator;

    beforeEach(() => {
        aggregator = new DailyAggregator();
    });

    test('should accumulate amounts for the same day', () => {
        const userId = 'user1';
        const timestamp = '2024-01-01T10:00:00Z';
        
        aggregator.addTransaction(userId, timestamp, 100);
        aggregator.addTransaction(userId, timestamp, 200);
        
        const result = aggregator.getDailyTotal(userId, '2024-01-01');
        expect(result.amount).toBe(300);
        expect(result.count).toBe(2);
    });

    test('should track different days separately', () => {
        const userId = 'user1';
        
        aggregator.addTransaction(userId, '2024-01-01T10:00:00Z', 100);
        aggregator.addTransaction(userId, '2024-01-02T10:00:00Z', 200);
        
        expect(aggregator.getDailyTotal(userId, '2024-01-01').amount).toBe(100);
        expect(aggregator.getDailyTotal(userId, '2024-01-02').amount).toBe(200);
    });
});
