import fs from 'fs';
import path from 'path';

const DATA_DIR = path.join(process.cwd(), 'data');
const STATE_FILE = path.join(DATA_DIR, 'balance.json');

// Ensure data dir exists
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

export default class PortfolioManager {
  constructor() {
    this.tiers = [
      { threshold: 100, withdraw: 80, keep: 20 },
      { threshold: 500, withdraw: 400, keep: 100 },
      { threshold: 2000, withdraw: 1500, keep: 500 },
      { threshold: 5000, withdraw: 4000, keep: 1000 },
      { threshold: 10000, withdraw: 8000, keep: 2000 }
    ];
    this.state = this.#loadState();
  }

  #loadState() {
    try {
      if (fs.existsSync(STATE_FILE)) {
        return JSON.parse(fs.readFileSync(STATE_FILE, 'utf-8'));
      }
    } catch (e) {
      console.warn("[PortfolioManager] Failed to read state, using defaults.");
    }
    return {
      currentBalance: 100, // Starts at Tier 1 completion technically
      totalWithdrawn: 0,
      currentTierIndex: 1 // Next milestone is $500
    };
  }

  #saveState() {
    fs.writeFileSync(STATE_FILE, JSON.stringify(this.state, null, 2), 'utf-8');
  }

  /**
   * Applies a simulated P&L to the balance and checks for milestone triggers.
   * @param {number} plAmount 
   * @returns {object} events array of strings if a milestone was hit
   */
  applyTradeResult(plAmount) {
    this.state.currentBalance += plAmount;
    const events = [];

    // Check if we hit the next tier
    const nextTier = this.tiers[this.state.currentTierIndex];
    if (nextTier && this.state.currentBalance >= nextTier.threshold) {
      events.push(`🏆 MILESTONE HIT — TIER ${this.state.currentTierIndex + 1}`);
      events.push(`Combined balance crossed $${nextTier.threshold}!`);
      events.push(`💰 Auto-withdrawing $${nextTier.withdraw} USDC → Polygon wallet`);
      events.push(`Keeping $${nextTier.keep} to continue trading.`);

      this.state.currentBalance = nextTier.keep;
      this.state.totalWithdrawn += nextTier.withdraw;
      this.state.currentTierIndex++;
    }

    this.#saveState();
    return events;
  }

  getState() {
    const nextTier = this.tiers[this.state.currentTierIndex];
    const progress = nextTier 
      ? (this.state.currentBalance / nextTier.threshold) * 100 
      : 100;

    return {
      balance: this.state.currentBalance,
      totalWithdrawn: this.state.totalWithdrawn,
      nextMilestone: nextTier ? nextTier.threshold : "MAX",
      progressPct: Math.min(progress, 100).toFixed(1)
    };
  }
}
