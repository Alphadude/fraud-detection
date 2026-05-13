# Setup & Installation Guide

This guide provides detailed instructions for setting up GuardianAI on your local machine.

## 1. Prerequisites

- **Node.js**: v20.x or higher
- **NPM**: v10.x or higher
- **Docker**: (Optional) Required for "Option B" full infrastructure setup.

---

## 2. Option A: Local Setup with "Mock Mode"
This mode is ideal if you want to test the system immediately without setting up MongoDB or Kafka. It uses an in-memory database and event bus.

### Backend Setup
1. Navigate to the backend directory:
   ```bash
   cd fraud-detection-backend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Configure environment:
   Create a `.env` file in `fraud-detection-backend/`:
   ```env
   PORT=5000
   ENABLE_MOCKS=true
   ENABLE_KAFKA_PRODUCER=true
   TRANSACTION_LIMIT=5
   DAILY_LIMIT=10000
   ```
4. Start the server:
   ```bash
   npm run dev
   ```

### Frontend Setup
1. Navigate to the frontend directory:
   ```bash
   cd fraud-detection-frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the dashboard:
   ```bash
   npm run dev
   ```
   Access at [http://localhost:5173](http://localhost:5173).

---

## 3. Option B: Docker Setup (Full Infrastructure)
Use this for the production-ready experience with persistent storage and real streaming.

1. From the root directory, run:
   ```bash
   docker-compose up --build
   ```
2. Verify services:
   - **Backend**: [http://localhost:5000/health](http://localhost:5000/health)
   - **Frontend**: [http://localhost:5173](http://localhost:5173)
   - **Kafka UI**: [http://localhost:8080](http://localhost:8080)

---

## 4. Seeding Test Data

We provide a script to generate and seed a large dataset of transactions with specific fraud patterns.

1. **Generate the Dataset**:
   In the root directory, run:
   ```bash
   node generate_dataset.js
   ```
   This creates `large_dataset.json` with 1,000+ transactions.

2. **Seed the Backend**:
   While the backend is running, execute:
   ```bash
   cd fraud-detection-backend
   node seed_large.js
   ```

---

## 5. Fraud Detection Rules
The system is configured to flag three types of activity:
- **RAPID_TRANSACTIONS**: 5+ transactions from the same user within 1 minute.
- **HIGH_AMOUNT_DAILY**: Total daily transactions exceeding $10,000.
- **GEO_ANOMALY**: Transactions from different locations within 2 minutes or impossible travel speeds.

---

## 6. Verification & API Testing

### API Health Check
```bash
curl http://localhost:5000/health
```

### Manual Fraud Trigger
Test the "High Amount" rule:
```bash
curl -X POST http://localhost:5000/api/transactions/check \
-H "Content-Type: application/json" \
-d '{
  "transaction": {
    "transactionId": "MANUAL_TX_001",
    "userId": "user_tester",
    "amount": 15000,
    "timestamp": "'$(date -u +"%Y-%m-%dT%H:%M:%SZ")'",
    "merchant": "Global Lux",
    "location": {
      "name": "New York",
      "coordinates": [-74.006, 40.7128]
    }
  }
}'
```
