# GuardianAI: High-Volume Financial Fraud Detection System

GuardianAI is a state-of-the-art, real-time fraud detection system designed to process 10,000+ transactions per second. It utilizes advanced in-memory data structures and geo-spatial indexing to identify suspicious patterns across three tiers of detection.

## 🚀 System Architecture

```ascii
+-------------------+      +-------------------+      +-------------------+
|   Transaction     |      |   Fraud Engine    |      |   Alert System    |
|     Source        | ---> | (Node.js/Express) | ---> | (Kafka/Frontend)  |
+-------------------+      +---------+---------+      +-------------------+
                                     |
                                     v
                           +---------+---------+
                           |     Database      |
                           | (MongoDB/GeoJSON) |
                           +-------------------+
```

## 🛠 Features

- **Three-Tier Detection System**:
  - **Rapid Transactions**: Detects bursts of activity (>5 tx/min) using O(1) sliding windows.
  - **High Daily Amount**: Tracks total daily spending against thresholds (>$10,000).
  - **Geo-Spatial Anomaly**: Identifies impossible travel speeds or different locations within 2 minutes.
- **Real-time Monitoring**: Interactive dashboard with live stats and charts.
- **Fraud Heatmap**: Global visualization of fraud hotspots using Leaflet.
- **Review Center**: Detailed transaction investigation and resolution workflow.

## 📦 Tech Stack

- **Backend**: Node.js, Express, MongoDB (Mongoose), Kafka (KafkaJS).
- **Frontend**: React, Vite, Zustand, Tailwind CSS, Leaflet, Recharts.
- **Infrastructure**: Docker, Docker Compose, Zookeeper.

## 🚦 Getting Started

### Prerequisites
- Node.js 20+
- Docker & Docker Compose (Optional if using **Mock Mode**)

### Quick Start (Two Options)

#### Option A: Zero-Infrastructure "Mock Mode" (Recommended for testing)
Run the entire system without MongoDB or Kafka using our in-memory mocking layer.
```bash
# 1. Start the Backend
cd fraud-detection-backend
npm install
ENABLE_MOCKS=true npm run dev

# 2. Start the Frontend (New Terminal)
cd fraud-detection-frontend
npm install
npm run dev
```

#### Option B: Full Infrastructure (Docker)
Run the production-ready stack with real MongoDB and Kafka.
```bash
docker-compose up --build -d
```

### 📊 Loading Test Data
After starting the system, you can populate it with 1,000+ test transactions to see the detection engine in action:
```bash
# In the root directory
node generate_dataset.js
cd fraud-detection-backend
node seed_large.js
```

## 📈 Dashboard
Access the management dashboard at: **[http://localhost:5173](http://localhost:5173)**

## 📄 Documentation
Refer to [SETUP_GUIDE.md](./SETUP_GUIDE.md) for detailed configuration, environment variables, and manual testing procedures.

## 📄 License
Enterprise Licensed. Proprietary.
