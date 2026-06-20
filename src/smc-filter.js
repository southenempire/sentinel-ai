import SentinelAgent from "./agent.js";

/**
 * SMCFilter — Emulates Smart Money Concepts (MNSR, CRT, Turtle Soup)
 * by chaining multiple advanced CMC Agent Hub skills to build execution confluence.
 */
export default class SMCFilter {
  /**
   * @param {SentinelAgent} agent
   */
  constructor(agent) {
    this.agent = agent;
  }

  /**
   * Evaluates a single candidate token across three advanced skills.
   * @param {string} symbol
   * @returns {Promise<object>} The SMC setup evaluation result
   */
  async evaluateCandidate(symbol) {
    console.log(`\n[SMC Filter] Initiating Deep Scan for $${symbol}...`);
    let mnsrPassed = false;
    let turtleSoupPassed = false;
    let crtPassed = false;

    // 1. MNSR (Market Narrative Structure Reaction) -> Breakout Detection
    try {
      console.log(`  └─ Checking MNSR Structure (Accumulation Breakout)...`);
      const mnsrRes = await this.agent.executeSkill("detect_accumulation_breakout_transition", {
        symbol: symbol,
        lookback_days: 14
      });
      const mnsrText = this.#extractText(mnsrRes).toLowerCase();
      // If it's breaking out or in accumulation, we count it as a structural pass
      if (mnsrText.includes("breakout") || mnsrText.includes("accumulation") || mnsrText.includes("transition")) {
        mnsrPassed = true;
      }
    } catch (err) {
      console.warn(`  [!] MNSR check failed for $${symbol}: ${err.message}`);
    }

    // 2. Turtle Soup (Liquidity Sweeps) -> Perp Contract Analysis
    try {
      console.log(`  └─ Checking Turtle Soup Sweeps (Perp Liquidation)...`);
      const perpRes = await this.agent.executeSkill("perp_contract_analysis", {
        symbol: symbol,
        timeframe: "4h"
      });
      const perpText = this.#extractText(perpRes).toLowerCase();
      // If there's negative funding, squeeze setup, or liquidation swept
      if (perpText.includes("squeeze") || perpText.includes("negative funding") || perpText.includes("absorption") || perpText.includes("liquidation")) {
        turtleSoupPassed = true;
      }
    } catch (err) {
      console.warn(`  [!] Turtle Soup check failed for $${symbol}: ${err.message}`);
    }

    // 3. CRT (Candle Range Theory & Context) -> Altcoin Profile
    try {
      console.log(`  └─ Checking CRT Context (Altcoin Profile)...`);
      const crtRes = await this.agent.executeSkill("build_altcoin_market_context_profile", {
        symbol: symbol
      });
      const crtText = this.#extractText(crtRes).toLowerCase();
      // If whales are accumulating or it has live protocol data
      if (crtText.includes("accumulation") || !crtText.includes("unavailable")) {
        crtPassed = true;
      }
    } catch (err) {
      console.warn(`  [!] CRT check failed for $${symbol}: ${err.message}`);
    }

    // Scoring Confluence
    let score = 0;
    const components = [];
    if (mnsrPassed) { score += 0.5; components.push("MNSR"); }
    if (turtleSoupPassed) { score += 0.25; components.push("Turtle Soup"); }
    if (crtPassed) { score += 0.25; components.push("CRT"); }

    let setupType = components.length > 0 ? components.join(" + ") : "FAILED";
    let positionSizeMultiplier = score;

    console.log(`[SMC Filter] $${symbol} Result: Setup: ${setupType} | Multiplier: ${positionSizeMultiplier}x`);

    return {
      symbol,
      setupType,
      positionSizeMultiplier,
      confidence: score * 100,
      mnsrPassed,
      turtleSoupPassed,
      crtPassed
    };
  }

  /**
   * Helper to extract text from MCP response.
   */
  #extractText(result) {
    if (!result) return '';
    if (typeof result === 'string') return result;
    if (!result.content) return JSON.stringify(result);
    if (!Array.isArray(result.content)) return String(result.content);
    return result.content
      .filter((block) => block.type === "text")
      .map((block) => block.text)
      .join("\n");
  }
}
