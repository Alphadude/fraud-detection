const axios = require('axios');
const fs = require('fs');

const seedData = async () => {
    try {
        const data = JSON.parse(fs.readFileSync('../large_dataset.json', 'utf8'));
        console.log(`Sending ${data.length} transactions to backend...`);
        
        // Send in batches of 50 to avoid overloading or timeouts
        const batchSize = 50;
        for (let i = 0; i < data.length; i += batchSize) {
            const batch = data.slice(i, i + batchSize);
            await axios.post('http://localhost:5000/api/transactions/batch', { transactions: batch });
            process.stdout.write(`\rProgress: ${Math.min(i + batchSize, data.length)}/${data.length}`);
        }
        console.log('\nSeeding complete!');
    } catch (error) {
        console.error('Error seeding data:', error.message);
    }
};

seedData();
