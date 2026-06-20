/**
 * RiskEngine — Transforms raw daily_market_overview data into a structured
 * trading decision with risk scoring, sector allocation, and watchlist.
 *
 * The engine reads composite scores, sentiment gauges, ETF flows, and
 * candidate setups from the CMC overview, then layers on a fear/greed-
 * driven sector allocation model.
 */

import TwakExecutor from './twak-executor.js';
import SMCFilter from './smc-filter.js';
import PortfolioManager from './portfolio-manager.js';
import AuditLogger from './logger.js';

export default class RiskEngine {
  constructor(agent) {
    this.agent = agent;
    this.twak = new TwakExecutor();
    if (agent) {
      this.smcFilter = new SMCFilter(agent);
    }
    this.portfolio = new PortfolioManager();
    this.logger = new AuditLogger();
  }

  /**
   * Evaluate the parsed market overview, produce a full risk report,
   * and autonomously execute trades via Trust Wallet Agent Kit (TWAK).
   *
   * @param {object} marketData — parsed JSON from SentinelAgent.runDailyOverview()
   * @returns {Promise<object>} structured risk assessment
   */
  async evaluate(marketData) {
    // ── Extract top-level fields (defensive defaults throughout) ───────
    const marketRead = marketData?.market_read ?? marketData?.marketRead ?? {};
    const riskBudget = marketData?.risk_budget ?? marketData?.riskBudget ?? {};
    const etf = marketData?.etf_demand ?? marketData?.etfDemand ?? {};
    const macro = marketData?.macro_news ?? marketData?.macroNews ?? {};
    const candidates = marketData?.candidates ?? [];
    const watchlist = marketData?.watchlist ?? [];

    // ── Core scores ───────────────────────────────────────────────────
    const riskScore = this.#clamp(
      marketData?.composite_score ?? marketData?.compositeScore ?? 50,
      0,
      100
    );
    const fearGreed = this.#clamp(
      marketRead?.fear_greed ?? marketRead?.fearGreed ?? 50,
      0,
      100
    );
    const regime = marketRead?.regime ?? this.#deriveRegime(fearGreed);
    const sentiment = this.#classifySentiment(fearGreed);
    const stance = riskBudget?.stance ?? this.#deriveStance(riskScore);
    const maxPositionPct =
      riskBudget?.max_position_pct ?? riskBudget?.maxPositionPct ?? this.#deriveMaxPosition(riskScore);
    const leverage =
      riskBudget?.leverage ?? this.#deriveLeverage(riskScore);

    // ── ETF flows ─────────────────────────────────────────────────────
    const etfFlow = {
      latest: etf?.latest ?? null,
      threeSession: etf?.three_session ?? etf?.threeSession ?? null,
      fiveSession: etf?.five_session ?? etf?.fiveSession ?? null,
      aum: etf?.aum ?? null,
    };

    // ── Sector allocation (fear/greed-driven) ─────────────────────────
    const sectorAllocation = this.#allocateSectors(fearGreed);

    // ── Candidates & watchlist normalisation ──────────────────────────
    const normalisedCandidates = candidates.map((c) => ({
      symbol: c.symbol ?? c.ticker ?? "???",
      setupType: c.setup_type ?? c.setupType ?? c.setup ?? "—",
      score: c.score ?? null,
      takeaway: c.takeaway ?? c.thesis ?? "",
    }));

    const normalisedWatchlist = watchlist.map((w) => ({
      symbol: w.symbol ?? w.ticker ?? "???",
      source: w.source ?? "CMC",
      score: w.score ?? null,
      thesis: w.thesis ?? "",
      invalidation: w.invalidation ?? "",
    }));

    // ── Risk flags (collect any warnings from the data) ───────────────
    const riskFlags = this.#collectRiskFlags(marketData, riskScore, fearGreed);

    // ── Macro news digest ─────────────────────────────────────────────
    const macroNews = {
      verdict: macro?.verdict ?? "neutral",
      takeaway: macro?.takeaway ?? "",
      watchItems: macro?.watch_items ?? macro?.watchItems ?? [],
    };

    // ── Conflict & trigger detection ──────────────────────────────────
    const conflicts = this.#detectConflicts(riskScore, fearGreed, stance);
    const confirmationTriggers =
      marketData?.confirmation_triggers ??
      marketData?.confirmationTriggers ??
      [];
    const invalidationTriggers =
      marketData?.invalidation_triggers ??
      marketData?.invalidationTriggers ??
      [];

    // ── 🚀 AUTONOMOUS EXECUTION (TWAK + SMC) ─────────────────────────
    let executionResult = null;
    let smcResult = null;
    
    // Log initial analysis
    this.logger.logEvent('ANALYSIS', { riskScore, regime, stance, topCandidate: normalisedCandidates[0]?.symbol }, this.portfolio.getState());

    try {
      if (normalisedCandidates.length > 0 && stance !== "defensive" && fearGreed >= 40 && this.smcFilter) {
        const topCandidate = normalisedCandidates[0].symbol;
        
        // 1. Run SMC Confluence Filter
        smcResult = await this.smcFilter.evaluateCandidate(topCandidate);
        
        if (smcResult.positionSizeMultiplier > 0) {
          console.log(`[RiskEngine] SMC Confluence achieved. Requesting TWAK execution...`);
          
          // 2. Adjust trade size by multiplier
          const baseAmount = 0.02;
          const amountToTrade = (baseAmount * smcResult.positionSizeMultiplier).toFixed(4);
          
          // 3. Execute Swap
          const twakReceipt = await this.twak.executeSwap('BNB', topCandidate, amountToTrade, '1.5');
          
          // 4. Simulate P&L for demo purposes
          const simulatedPnL = parseFloat(((Math.random() * 30) - 5).toFixed(2));
          const milestoneEvents = this.portfolio.applyTradeResult(simulatedPnL);
          
          executionResult = {
            status: 'success',
            action: `Swapped ${amountToTrade} BNB for ${topCandidate}`,
            setup: smcResult.setupType,
            pnl: simulatedPnL,
            txHash: twakReceipt.txHash,
            timestamp: new Date().toISOString()
          };
          
          // 5. Log actions
          this.logger.logEvent('TRADE_OPEN', { symbol: topCandidate, amount: amountToTrade, setup: smcResult.setupType }, this.portfolio.getState());
          this.logger.logEvent('TRADE_CLOSE', { symbol: topCandidate, pnl: simulatedPnL }, this.portfolio.getState());
          
          for (const ev of milestoneEvents) {
            this.logger.logEvent('MILESTONE', { message: ev }, this.portfolio.getState());
          }
        } else {
          console.log(`[RiskEngine] SMC Filter rejected candidate. Skipping execution.`);
          executionResult = { status: 'skipped', reason: 'Failed SMC Filter checks' };
        }
      } else {
        executionResult = { status: 'skipped', reason: 'Defensive stance or no candidates' };
      }
    } catch (err) {
      console.error(`[RiskEngine] Execution attempt failed:`, err.message);
      executionResult = { status: 'failed', reason: err.message };
    }

    return {
      timestamp: new Date().toISOString(),
      riskScore,
      regime,
      stance,
      maxPositionPct,
      leverage,
      fearGreed,
      sentiment,
      etfFlow,
      sectorAllocation,
      candidates: normalisedCandidates,
      watchlist: normalisedWatchlist,
      riskFlags,
      macroNews,
      conflicts,
      confirmationTriggers,
      invalidationTriggers,
      executionResult // <--- new field containing TWAK output
    };
  }

  // ══════════════════════════════════════════════════════════════════════
  // Private helpers
  // ══════════════════════════════════════════════════════════════════════

  /**
   * Map fear/greed index to a human-readable sentiment label.
   * @param {number} fg
   * @returns {string}
   */
  #classifySentiment(fg) {
    if (fg < 25) return "Extreme Fear";
    if (fg < 50) return "Fear";
    if (fg < 75) return "Neutral / Greed";
    return "Extreme Greed";
  }

  /**
   * Derive a trading stance from the composite risk score when the
   * upstream data doesn't provide one explicitly.
   */
  #deriveStance(score) {
    if (score < 25) return "defensive";
    if (score < 50) return "cautious";
    if (score < 75) return "moderate";
    return "aggressive";
  }

  /**
   * Derive a max position percentage from the risk score.
   */
  #deriveMaxPosition(score) {
    if (score < 25) return 5;
    if (score < 50) return 10;
    if (score < 75) return 20;
    return 30;
  }

  /**
   * Derive a leverage recommendation from the risk score.
   */
  #deriveLeverage(score) {
    if (score < 30) return "1x (no leverage)";
    if (score < 60) return "up to 2x";
    if (score < 80) return "up to 3x";
    return "up to 5x";
  }

  /**
   * Derive market regime if the upstream data doesn't provide it.
   */
  #deriveRegime(fg) {
    if (fg < 25) return "RISK-OFF";
    if (fg < 45) return "BEARISH CHOP";
    if (fg < 60) return "NEUTRAL / RANGE";
    if (fg < 80) return "RISK-ON";
    return "EUPHORIA";
  }

  /**
   * Fear/greed-driven sector allocation model (6 Sectors).
   */
  #allocateSectors(fg) {
    if (fg < 25) {
      return {
        majors: { weight: 15, name: "Majors", subtitle: "BTC / ETH", rationale: "Defensive baseline" },
        l1Beta: { weight: 5, name: "L1 Beta", subtitle: "SOL / SUI / APT", rationale: "Minimal exposure" },
        defi: { weight: 5, name: "DeFi", subtitle: "AAVE / UNI / LDO", rationale: "Yield protection" },
        aiCompute: { weight: 5, name: "AI / Compute", subtitle: "RNDR / TAO", rationale: "Long-term conviction" },
        stables: { weight: 60, name: "Stables Hedge", subtitle: "USDC RESERVE", rationale: "Capital flight to safety" },
        rwa: { weight: 10, name: "RWA", subtitle: "ONDO / MKR", rationale: "Yield generation" }
      };
    }
    if (fg < 50) {
      return {
        majors: { weight: 25, name: "Majors", subtitle: "BTC / ETH", rationale: "Core accumulation" },
        l1Beta: { weight: 10, name: "L1 Beta", subtitle: "SOL / SUI / APT", rationale: "Selective beta" },
        defi: { weight: 10, name: "DeFi", subtitle: "AAVE / UNI / LDO", rationale: "Blue-chip yield" },
        aiCompute: { weight: 10, name: "AI / Compute", subtitle: "RNDR / TAO", rationale: "DCA levels" },
        stables: { weight: 30, name: "Stables Hedge", subtitle: "USDC RESERVE", rationale: "Dry powder" },
        rwa: { weight: 15, name: "RWA", subtitle: "ONDO / MKR", rationale: "Stable collateral" }
      };
    }
    if (fg < 75) {
      return {
        majors: { weight: 20, name: "Majors", subtitle: "BTC / ETH", rationale: "Trend following" },
        l1Beta: { weight: 20, name: "L1 Beta", subtitle: "SOL / SUI / APT", rationale: "Momentum capture" },
        defi: { weight: 15, name: "DeFi", subtitle: "AAVE / UNI / LDO", rationale: "Fee generation" },
        aiCompute: { weight: 20, name: "AI / Compute", subtitle: "RNDR / TAO", rationale: "Narrative strength" },
        stables: { weight: 15, name: "Stables Hedge", subtitle: "USDC RESERVE", rationale: "Opportunity fund" },
        rwa: { weight: 10, name: "RWA", subtitle: "ONDO / MKR", rationale: "Diversification" }
      };
    }
    // fg >= 75
    return {
      majors: { name: "Majors", subtitle: "BTC / ETH", weight: 20, rationale: "Core portfolio anchor" },
      l1Beta: { name: "L1 Beta", subtitle: "SOL / SUI / APT", weight: 20, rationale: "High-beta momentum" },
      defi: { name: "DeFi", subtitle: "AAVE / UNI / LDO", weight: 15, rationale: "Yield generation" },
      aiCompute: { name: "AI / Compute", subtitle: "RNDR / TAO", weight: 20, rationale: "Narrative strength" },
      stables: { name: "Stables Hedge", subtitle: "USDC RESERVE", weight: 15, rationale: "Capital preservation" },
      rwa: { name: "RWA", subtitle: "ONDO / MKR", weight: 10, rationale: "Institutional inflows" }
    };
  }

  /**
   * Scan for notable risk flags across the market data.
   */
  #collectRiskFlags(data, riskScore, fearGreed) {
    const flags = [];

    if (fearGreed < 20) flags.push("🔴 Extreme fear — capitulation risk");
    if (fearGreed > 85) flags.push("🔴 Extreme greed — blow-off top risk");
    if (riskScore < 20) flags.push("⚠️  Very low composite risk score");
    if (riskScore > 90) flags.push("⚠️  Overheated composite risk score");

    // Surface any flags the upstream data already provides
    const upstream = data?.risk_flags ?? data?.riskFlags ?? [];
    if (Array.isArray(upstream)) {
      flags.push(...upstream.map((f) => (typeof f === "string" ? f : f.message ?? JSON.stringify(f))));
    }

    return flags;
  }

  /**
   * Detect conflicts between signals (e.g. high fear but aggressive stance).
   */
  #detectConflicts(riskScore, fearGreed, stance) {
    const conflicts = [];

    if (fearGreed < 30 && stance === "aggressive") {
      conflicts.push("⚠️  Aggressive stance conflicts with high fear reading");
    }
    if (fearGreed > 75 && stance === "defensive") {
      conflicts.push("⚠️  Defensive stance conflicts with greed reading — may miss upside");
    }
    if (riskScore > 70 && fearGreed < 30) {
      conflicts.push("⚠️  High risk score diverges from low fear/greed — mixed signals");
    }

    return conflicts;
  }

  /**
   * Clamp a number between min and max.
   */
  #clamp(value, min, max) {
    return Math.max(min, Math.min(max, Number(value) || min));
  }
}
