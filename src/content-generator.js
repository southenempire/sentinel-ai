/**
 * ContentGenerator — Formats RiskEngine output into polished daily content
 * for Telegram, Twitter (X), and the CoinMarketCap platform.
 *
 * Each method receives the structured `riskResult` object produced by
 * RiskEngine.evaluate() and returns a ready-to-publish string (or array
 * of strings for tweet threads).
 */

export default class ContentGenerator {
  // ── Telegram ──────────────────────────────────────────────────────────

  /**
   * Generate a Telegram-style markdown post (≤ 2 500 chars).
   * @param {object} riskResult — output of RiskEngine.evaluate()
   * @returns {string}
   */
  generateTelegramPost(riskResult) {
    const {
      riskScore,
      regime,
      stance,
      fearGreed,
      sentiment,
      maxPositionPct,
      leverage,
      etfFlow,
      sectorAllocation,
      candidates,
      watchlist,
      riskFlags,
      macroNews,
      timestamp,
    } = riskResult;

    const lines = [];

    // ── TL;DR ──
    lines.push("**TL;DR**");
    lines.push("");
    lines.push(
      `Market regime is *${regime}* with a composite risk score of *${riskScore}/100*.`
    );
    lines.push(
      `Fear & Greed sits at *${fearGreed}* (${sentiment}) — stance is *${stance}*.`
    );
    lines.push(
      `Max position size: ${maxPositionPct}% · Leverage: ${leverage}.`
    );

    // ── Anomalies / risk flags ──
    if (riskFlags.length) {
      lines.push("");
      lines.push("🚨 **Notable anomalies:**");
      riskFlags.forEach((f) => lines.push(`- ${f}`));
    }

    // ── Macro news ──
    if (macroNews.takeaway || macroNews.watchItems.length) {
      lines.push("");
      lines.push("📰 **Macro News:**");
      if (macroNews.takeaway) lines.push(macroNews.takeaway);
      macroNews.watchItems.forEach((item) => {
        const label = typeof item === "string" ? item : item.headline ?? JSON.stringify(item);
        lines.push(`- ${label}`);
      });
    }

    lines.push("");
    lines.push("———");
    lines.push("");
    lines.push("**Details**");

    // ── Macro detail ──
    lines.push("");
    lines.push("**🏛 Macro**");
    lines.push(`- Regime: ${regime}`);
    lines.push(`- Fear & Greed: ${fearGreed} (${sentiment})`);
    lines.push(`- Verdict: ${macroNews.verdict}`);
    lines.push(`💡 **Takeaway:** ${macroNews.takeaway || "No macro takeaway available."}`);

    // ── ETF demand ──
    lines.push("");
    lines.push("**💰 ETF Demand**");
    lines.push(`- Latest flow: ${this.#fmt(etfFlow.latest)}`);
    lines.push(`- 3-session: ${this.#fmt(etfFlow.threeSession)}`);
    lines.push(`- 5-session: ${this.#fmt(etfFlow.fiveSession)}`);
    lines.push(`- AUM: ${this.#fmt(etfFlow.aum)}`);

    // ── Cross-asset / sectors ──
    lines.push("");
    lines.push("**🔗 Cross-Asset Allocation**");
    for (const [sector, data] of Object.entries(sectorAllocation)) {
      lines.push(`- ${this.#titleCase(sector)}: ${data.weight}% — ${data.rationale}`);
    }

    // ── Candidates ──
    if (candidates.length) {
      lines.push("");
      lines.push("**👁️ Candidates**");
      candidates.forEach((c) => {
        lines.push(`- **${c.symbol}** (${c.setupType}, score ${c.score ?? "—"}): ${c.takeaway}`);
      });
    }

    // ── Watchlist ──
    if (watchlist.length) {
      lines.push("");
      lines.push("**📋 Watchlist**");
      watchlist.forEach((w) => {
        lines.push(`- **${w.symbol}**: ${w.thesis}${w.invalidation ? ` | ❌ ${w.invalidation}` : ""}`);
      });
    }

    // ── Footer ──
    lines.push("");
    const ts = new Date(timestamp).toLocaleString("en-GB", {
      timeZone: "UTC",
      dateStyle: "medium",
      timeStyle: "short",
    });
    lines.push(`🕐 ${ts} UTC · ${stance} · confidence ${riskScore}/100`);

    // Truncate to 2500 chars
    return lines.join("\n").slice(0, 2500);
  }

  // ── Twitter / X thread ────────────────────────────────────────────────

  /**
   * Generate a 5-tweet thread (each ≤ 280 chars).
   * @param {object} riskResult
   * @returns {string[]}
   */
  generateTwitterThread(riskResult) {
    const {
      riskScore,
      regime,
      stance,
      fearGreed,
      sentiment,
      sectorAllocation,
      candidates,
      macroNews,
      riskFlags,
    } = riskResult;

    const tweets = [];

    // Tweet 1 — headline
    tweets.push(
      this.#trim280(
        `🤖 Sentinel-AI Daily Brief\n\n` +
        `Regime: ${regime}\n` +
        `Risk Score: ${riskScore}/100\n` +
        `Fear & Greed: ${fearGreed} (${sentiment})\n` +
        `Stance: ${stance}\n\n` +
        `🧵 1/5`
      )
    );

    // Tweet 2 — macro
    tweets.push(
      this.#trim280(
        `📰 Macro: ${macroNews.verdict}\n` +
        `${macroNews.takeaway || "No major macro catalyst today."}\n\n` +
        `2/5`
      )
    );

    // Tweet 3 — sector allocation
    const sectors = Object.entries(sectorAllocation)
      .map(([s, d]) => `${this.#titleCase(s)}: ${d.weight}%`)
      .join(" · ");
    tweets.push(
      this.#trim280(
        `🔗 Sector Allocation\n${sectors}\n\n` +
        `Driven by ${sentiment.toLowerCase()} sentiment.\n\n` +
        `3/5`
      )
    );

    // Tweet 4 — top candidates
    const topPicks = candidates
      .slice(0, 3)
      .map((c) => `$${c.symbol}`)
      .join(", ");
    tweets.push(
      this.#trim280(
        `👁️ Top Candidates: ${topPicks || "None flagged today"}\n` +
        `${candidates[0]?.takeaway || "Waiting for clearer setups."}\n\n` +
        `4/5`
      )
    );

    // Tweet 5 — risk flags + CTA
    const flagSummary =
      riskFlags.length > 0
        ? riskFlags.slice(0, 2).join("\n")
        : "No critical flags.";
    tweets.push(
      this.#trim280(
        `🚨 Risk Flags\n${flagSummary}\n\n` +
        `Full report on CoinMarketCap.\n\n` +
        `5/5`
      )
    );

    return tweets;
  }

  // ── CoinMarketCap long-form ───────────────────────────────────────────

  /**
   * Generate a detailed CoinMarketCap platform post.
   * @param {object} riskResult
   * @returns {string}
   */
  generateCMCPost(riskResult) {
    let text = riskResult.rawText || "No raw market data available from daily_market_overview.";
    
    // Strip markdown formatting characters as requested so it renders cleanly as plain text
    text = text.replace(/[*#>]/g, '');
    
    return text;
  }

  // ══════════════════════════════════════════════════════════════════════
  // Private helpers
  // ══════════════════════════════════════════════════════════════════════

  /**
   * Format a value for display — returns "N/A" for nullish values,
   * otherwise stringifies.
   */
  #fmt(value) {
    if (value == null) return "N/A";
    if (typeof value === "number") {
      return value.toLocaleString("en-US");
    }
    return String(value);
  }

  /**
   * Title-case a single word (e.g. "memecoins" → "Memecoins").
   */
  #titleCase(str) {
    return str.charAt(0).toUpperCase() + str.slice(1);
  }

  /**
   * Trim a string to 280 characters (Twitter limit).
   */
  #trim280(str) {
    if (str.length <= 280) return str;
    return str.slice(0, 277) + "…";
  }
}
