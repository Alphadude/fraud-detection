const fs = require('fs');

const generateDataset = (count = 1000) => {
    const transactions = [];
    const users = ['user_alpha', 'user_beta', 'user_gamma', 'user_delta', 'user_epsilon'];
    const merchants = ['Amazon', 'Starbucks', 'Apple', 'Uber', 'Walmart', 'Target', 'Best Buy', 'Steam', 'Netflix', 'Airbnb'];
    const locations = [
        { name: 'New York', coordinates: [-74.006, 40.7128] },
        { name: 'London', coordinates: [-0.1276, 51.5074] },
        { name: 'Tokyo', coordinates: [139.6503, 35.6762] },
        { name: 'Paris', coordinates: [2.3522, 48.8566] },
        { name: 'Dubai', coordinates: [55.2708, 25.2048] },
        { name: 'Berlin', coordinates: [13.405, 52.52] },
        { name: 'Sydney', coordinates: [151.2093, -33.8688] }
    ];

    let baseTime = new Date('2026-05-13T08:00:00Z').getTime();

    // 1. Generate Normal Transactions
    for (let i = 0; i < count; i++) {
        const user = users[Math.floor(Math.random() * users.length)];
        const merchant = merchants[Math.floor(Math.random() * merchants.length)];
        const location = locations[Math.floor(Math.random() * locations.length)];
        const amount = Math.floor(Math.random() * 500) + 10;
        
        // Spread transactions over 12 hours
        const timestamp = new Date(baseTime + Math.random() * 12 * 60 * 60 * 1000);

        transactions.push({
            transactionId: `TX_NORM_${i.toString().padStart(4, '0')}`,
            userId: user,
            amount: amount,
            timestamp: timestamp.toISOString(),
            merchant: merchant,
            location: location
        });
    }

    // 2. Fraud Pattern: Rapid Transactions (> 5 in < 1 min)
    const rapidUser = 'user_rapid';
    const rapidBaseTime = new Date('2026-05-13T14:00:00Z').getTime();
    for (let i = 0; i < 7; i++) {
        transactions.push({
            transactionId: `TX_FRAUD_RAPID_${i}`,
            userId: rapidUser,
            amount: 15,
            timestamp: new Date(rapidBaseTime + i * 5000).toISOString(), // Every 5 seconds
            merchant: 'Vending Machine',
            location: locations[0]
        });
    }

    // 3. Fraud Pattern: High Amount (> $10,000 in a day)
    const whaleUser = 'user_whale';
    transactions.push({
        transactionId: 'TX_FRAUD_HIGH_1',
        userId: whaleUser,
        amount: 12000,
        timestamp: new Date('2026-05-13T15:00:00Z').toISOString(),
        merchant: 'Luxury Watches',
        location: locations[1]
    });

    // 4. Fraud Pattern: Geo Anomaly (Different locations within 2 mins)
    const travelerUser = 'user_traveler';
    const geoTime = new Date('2026-05-13T16:00:00Z').getTime();
    transactions.push({
        transactionId: 'TX_FRAUD_GEO_1',
        userId: travelerUser,
        amount: 50,
        timestamp: new Date(geoTime).toISOString(),
        merchant: 'Cafe Paris',
        location: locations[3] // Paris
    });
    transactions.push({
        transactionId: 'TX_FRAUD_GEO_2',
        userId: travelerUser,
        amount: 100,
        timestamp: new Date(geoTime + 90 * 1000).toISOString(), // 90 seconds later
        merchant: 'Sushi Tokyo',
        location: locations[2] // Tokyo (Impossible!)
    });

    // Sort by timestamp
    transactions.sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));

    fs.writeFileSync('large_dataset.json', JSON.stringify(transactions, null, 2));
    console.log(`Generated ${transactions.length} transactions in large_dataset.json`);
};

generateDataset(1000);
