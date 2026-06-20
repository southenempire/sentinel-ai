/**
 * Express API server for Sentinel-AI.
 *
 * Provides REST endpoints to check agent status, trigger a full pipeline
 * run (agent → risk engine → content), and retrieve the latest cached
 * result.  Also serves static assets from `public/`.
 */

import express from "express";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import RiskEngine from "./risk-engine.js";
import ContentGenerator from "./content-generator.js";

const __dirname = dirname(fileURLToPath(import.meta.url));

/**
 * Create and configure the Express application.
 *
 * @param {import('./agent.js').default} agent — connected SentinelAgent instance
 * @returns {{ app: express.Application, start: (port: number) => void }}
 */
export default function createServer(agent) {
  const app = express();

  // ── Shared instances ────────────────────────────────────────────────
  const riskEngine = new RiskEngine(agent);
  const contentGenerator = new ContentGenerator();

  /** In-memory cache of the most recent pipeline result */
  let latestResult = null;

  /**
   * GET /api/state
   * Returns the current portfolio balance and the latest audit logs.
   */
  app.get("/api/state", (_req, res) => {
    res.json({
      portfolio: riskEngine.portfolio.getState(),
      logs: riskEngine.logger.getRecentLogs(20)
    });
  });

  // ── Middleware ───────────────────────────────────────────────────────
  app.use(express.json());
  app.use(express.static(join(__dirname, "..", "public")));

  // ── Routes ──────────────────────────────────────────────────────────

  /**
   * GET /api/status
   * Returns the agent's connection status and the timestamp of the last
   * successful pipeline run.
   */
  app.get("/api/status", (_req, res) => {
    res.json({
      connected: agent.connected,
      lastRun: latestResult?.risk?.timestamp ?? null,
      uptime: process.uptime(),
    });
  });

  /**
   * POST /api/run
   * Execute the full pipeline:
   *   1. Fetch daily overview from CMC Agent Hub
   *   2. Run it through the Risk Engine
   *   3. Generate all content formats
   *
   * Returns the complete result and caches it for /api/latest.
   */
  app.post("/api/run", async (_req, res) => {
    try {
      console.log("🚀  Pipeline triggered via API");

      // Step 1 — fetch market data
      const marketData = await agent.runDailyOverview();

      // Step 2 — evaluate risk (now async for TWAK execution)
      const riskResult = await riskEngine.evaluate(marketData);

      // Step 3 — generate content
      const content = {
        telegram: contentGenerator.generateTelegramPost(riskResult),
        twitter: contentGenerator.generateTwitterThread(riskResult),
        cmc: contentGenerator.generateCMCPost(riskResult),
      };

      // Cache
      latestResult = { risk: riskResult, content, raw: marketData };

      console.log("✅  Pipeline complete — risk score:", riskResult.riskScore);

      res.json({
        success: true,
        risk: riskResult,
        content,
      });
    } catch (err) {
      console.error("❌  Pipeline error:", err.message);
      res.status(500).json({
        success: false,
        error: err.message,
      });
    }
  });

  /**
   * GET /api/latest
   * Return the most recent cached pipeline result, or 404 if no run
   * has completed yet.
   */
  app.get("/api/latest", (_req, res) => {
    if (!latestResult) {
      return res.status(404).json({
        success: false,
        error: "No pipeline results available yet. POST /api/run first.",
      });
    }

    res.json({
      success: true,
      ...latestResult,
    });
  });

  // ── Server start helper ─────────────────────────────────────────────

  /**
   * Bind the Express app to the given port and log a ready message.
   * @param {number} port
   * @returns {import('node:http').Server}
   */
  function start(port) {
    return app.listen(port, () => {
      console.log(`\n🌐  Sentinel-AI API listening on http://localhost:${port}`);
      console.log("    GET  /api/status  — connection health");
      console.log("    POST /api/run     — execute pipeline");
      console.log("    GET  /api/latest  — last cached result\n");
    });
  }

  /**
   * Expose `setLatestResult` so the startup pipeline in index.js can
   * seed the cache without going through the HTTP layer.
   */
  function setLatestResult(result) {
    latestResult = result;
  }

  return { app, start, setLatestResult };
}
