const axios = require('axios');
const fs = require('fs');
const path = require('path');

const locationMap = {
    "New York, USA": [-74.006, 40.7128],
    "London, UK": [-0.1276, 51.5074],
    "Toronto, Canada": [-79.3832, 43.6532],
    "Port Harcourt, Nigeria": [7.0085, 4.8156],
    "Berlin, Germany": [13.405, 52.52],
    "Lagos, Nigeria": [3.3792, 6.5244],
    "Abuja, Nigeria": [7.3986, 9.0765]
};

const importData = async () => {
    try {
        const filePath = path.join(__dirname, '../fraud-detection-frontend/dataset.json');
        const rawData = JSON.parse(fs.readFileSync(filePath, 'utf8'));
        
        console.log(`Processing ${rawData.length} transactions from frontend dataset...`);
        
        const mappedData = rawData.map(tx => ({
            ...tx,
            location: {
                name: tx.location,
                coordinates: locationMap[tx.location] || [0, 0]
            }
        }));

        // Send in batches of 100
        const batchSize = 100;
        for (let i = 0; i < mappedData.length; i += batchSize) {
            const batch = mappedData.slice(i, i + batchSize);
            await axios.post('http://localhost:5000/api/transactions/batch', { transactions: batch });
            process.stdout.write(`\rProgress: ${Math.min(i + batchSize, mappedData.length)}/${mappedData.length}`);
        }
        
        console.log('\nImport and decision processing complete!');
    } catch (error) {
        console.error('Error importing data:', error.message);
    }
};

importData();
