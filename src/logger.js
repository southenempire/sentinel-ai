import fs from 'fs';
import path from 'path';

const DATA_DIR = path.join(process.cwd(), 'data');
const LOG_FILE = path.join(DATA_DIR, 'proof_of_work.json');

// Ensure data dir exists
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

export default class AuditLogger {
  constructor() {
    if (!fs.existsSync(LOG_FILE)) {
      fs.writeFileSync(LOG_FILE, '[]', 'utf-8');
    }
  }

  /**
   * Logs an event to the proof_of_work file.
   * @param {string} eventType e.g., 'TRADE_OPEN', 'MILESTONE', 'ANALYSIS'
   * @param {object} data The event payload
   * @param {object} balances Current portfolio state
   */
  logEvent(eventType, data, balances = {}) {
    try {
      const currentLogs = JSON.parse(fs.readFileSync(LOG_FILE, 'utf-8'));
      
      const entry = {
        timestamp: new Date().toISOString(),
        event_type: eventType,
        data: data,
        ...balances
      };

      currentLogs.push(entry);
      fs.writeFileSync(LOG_FILE, JSON.stringify(currentLogs, null, 2), 'utf-8');
      
      console.log(`[Audit] Logged event: ${eventType}`);
    } catch (e) {
      console.error("[AuditLogger] Failed to log event:", e.message);
    }
  }

  /**
   * Retrieves the latest N logs for the dashboard.
   */
  getRecentLogs(limit = 50) {
    try {
      if (fs.existsSync(LOG_FILE)) {
        const logs = JSON.parse(fs.readFileSync(LOG_FILE, 'utf-8'));
        // Return in reverse chronological order
        return logs.reverse().slice(0, limit);
      }
    } catch (e) {
      console.warn("[AuditLogger] Failed to read logs.");
    }
    return [];
  }
}
