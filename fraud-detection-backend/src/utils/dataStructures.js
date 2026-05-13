/**
 * Sliding Window for tracking transactions within a time period.
 * Optimized for O(1) insertion.
 */
class SlidingWindow {
    constructor(windowSizeMs) {
        this.windowSizeMs = windowSizeMs;
        this.windows = new Map(); // userId -> Array of timestamps
    }

    add(userId, timestamp) {
        if (!this.windows.has(userId)) {
            this.windows.set(userId, []);
        }
        const userWindow = this.windows.get(userId);
        const timeValue = new Date(timestamp).getTime();
        userWindow.push(timeValue);
        this.cleanup(userId, timeValue);
    }

    cleanup(userId, referenceTime) {
        const timeToCompare = referenceTime || Date.now();
        const userWindow = this.windows.get(userId);
        if (!userWindow) return;

        while (userWindow.length > 0 && (timeToCompare - userWindow[0]) > this.windowSizeMs) {
            userWindow.shift();
        }

        if (userWindow.length === 0) {
            this.windows.delete(userId);
        }
    }

    getCount(userId, referenceTime) {
        this.cleanup(userId, referenceTime);
        return (this.windows.get(userId) || []).length;
    }
}

/**
 * Transaction Queue for batch processing.
 */
class TransactionQueue {
    constructor(maxSize = 10000) {
        this.queue = [];
        this.maxSize = maxSize;
    }

    enqueue(transaction) {
        if (this.queue.length >= this.maxSize) {
            return false;
        }
        this.queue.push(transaction);
        return true;
    }

    dequeue() {
        return this.queue.shift();
    }

    dequeueBatch(batchSize) {
        return this.queue.splice(0, batchSize);
    }

    isEmpty() {
        return this.queue.length === 0;
    }

    size() {
        return this.queue.length;
    }
}

/**
 * Daily Aggregator for tracking total amounts per user per day.
 */
class DailyAggregator {
    constructor() {
        this.data = new Map(); // userId -> { dateString -> { amount, count } }
    }

    addTransaction(userId, timestamp, amount) {
        const date = new Date(timestamp).toISOString().split('T')[0];
        
        if (!this.data.has(userId)) {
            this.data.set(userId, {});
        }
        
        const userData = this.data.get(userId);
        if (!userData[date]) {
            userData[date] = { amount: 0, count: 0 };
        }
        
        userData[date].amount += amount;
        userData[date].count += 1;
        
        return userData[date];
    }

    getDailyTotal(userId, date) {
        const userData = this.data.get(userId);
        if (!userData || !userData[date]) {
            return { amount: 0, count: 0 };
        }
        return userData[date];
    }
}

module.exports = { SlidingWindow, TransactionQueue, DailyAggregator };
