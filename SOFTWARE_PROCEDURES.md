# Software Operations Procedures

## 🛡 Incident Response

### Fraud Detection
When a transaction is flagged, it enters the **PENDING** state in the `flagged_transactions` collection and appears in the **Review Center** on the dashboard.

### Resolution Workflow
1. **Analyze**: Open the Review Center and expand the flagged transaction.
2. **Investigate**: Check the flags (Rapid, High Amount, or Geo Anomaly).
3. **Action**:
   - If legitimate: Mark as **LEGITIMATE**.
   - If confirmed fraud: Mark as **FRAUD**.
4. **Notes**: Provide detailed reasoning for the resolution.

## 📊 Monitoring

### System Health
- Monitor `/health/detailed` for database connectivity issues.
- Use **Kafka UI** (port 8080) to monitor message throughput on the `transactions` and `flagged-frauds` topics.

### Log Management
- Backend logs are output to stdout/stderr in JSON format (Winston).
- Log levels:
  - `debug`: Detailed request/algorithm flow.
  - `info`: System events and connection status.
  - `warn`: Fraud detection alerts.
  - `error`: System failures.

## 💾 Database Maintenance

### Index Management
Indexes are automatically created on startup. If you modify schemas, ensure you run `connectDB` which triggers `createIndexes`.

### TTL Cleanup
The system automatically purges flagged transactions after 90 days using MongoDB TTL indexes on the `flaggedAt` field.

## ⚙️ Configuration Tuning
Adjust thresholds in the backend `.env`:
- `DAILY_LIMIT`: Maximum daily spend before flagging.
- `TRANSACTION_LIMIT`: Number of transactions per minute before flagging.
- `WINDOW_SIZE_MINUTES`: Time window for rapid transaction detection.
