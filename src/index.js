/**
 * Sentinel-AI — Entry point.
 *
 * Boots the MCP agent, starts the Express server, runs an initial daily
 * overview, and registers graceful shutdown handlers.
 */

import "dotenv/config";
import SentinelAgent from "./agent.js";
import RiskEngine from "./risk-engine.js";
import ContentGenerator from "./content-generator.js";
import createServer from "./server.js";

// ── ASCII banner ────────────────────────────────────────────────────────
const BANNER = `
╔═══════════════════════════════════════════════════════════╗
║                                                           ║
║   ███████╗███████╗███╗   ██╗████████╗██╗███╗   ██╗       ║
║   ██╔════╝██╔════╝████╗  ██║╚══██╔══╝██║████╗  ██║       ║
║   ███████╗█████╗  ██╔██╗ ██║   ██║   ██║██╔██╗ ██║       ║
║   ╚════██║██╔══╝  ██║╚██╗██║   ██║   ██║██║╚██╗██║       ║
║   ███████║███████╗██║ ╚████║   ██║   ██║██║ ╚████║       ║
║   ╚══════╝╚══════╝╚═╝  ╚═══╝   ╚═╝   ╚═╝╚═╝  ╚═══╝       ║
║                                                           ║
║   ███████╗██╗                                             ║
║   ██╔════╝██║        Autonomous Risk-Adjusting            ║
║   █████╗  ██║        Crypto Trading Agent                 ║
║   ██╔══╝  ██║        Powered by CMC Agent Hub             ║
║   ██║     ██║                                             ║
║   ╚═╝     ╚═╝        v1.0.0                               ║
║                                                           ║
╚═══════════════════════════════════════════════════════════╝
`;

// ── Bootstrap ───────────────────────────────────────────────────────────
const PORT = Number(process.env.PORT) || 3000;

const agent = new SentinelAgent();
const riskEngine = new RiskEngine(agent);
const contentGenerator = new ContentGenerator();

/**
 * Main startup sequence.
 */
async function main() {
  console.log(BANNER);

  // 1. Connect to CMC Agent Hub
  console.log("🔗  Connecting to CMC Agent Hub…");
  await agent.connect();

  // 2. Start Express server
  const { start, setLatestResult } = createServer(agent);
  const server = start(PORT);

  // 3. Run initial daily overview (best-effort — don't crash on failure)
  try {
    console.log("\n⏳  Running initial daily overview…");
    const marketData = await agent.runDailyOverview();
    const riskResult = await riskEngine.evaluate(marketData);
    const content = {
      telegram: contentGenerator.generateTelegramPost(riskResult),
      twitter: contentGenerator.generateTwitterThread(riskResult),
      cmc: contentGenerator.generateCMCPost(riskResult),
    };

    setLatestResult({ risk: riskResult, content, raw: marketData });
    console.log("✅  Initial overview complete — risk score:", riskResult.riskScore);
    console.log("📈  Regime:", riskResult.regime, "| Stance:", riskResult.stance);
    console.log("💡  Sentiment:", riskResult.sentiment, `(F&G: ${riskResult.fearGreed})\n`);
  } catch (err) {
    console.warn("⚠️   Initial overview failed (non-fatal):", err.message);
    console.warn("    The server is running — trigger a run via POST /api/run\n");
  }

  // 4. Register shutdown handlers
  registerShutdown(server);
}

// ── Graceful shutdown ───────────────────────────────────────────────────

/**
 * Register SIGINT / SIGTERM handlers for clean teardown.
 * @param {import('node:http').Server} server
 */
function registerShutdown(server) {
  const shutdown = async (signal) => {
    console.log(`\n🛑  Received ${signal} — shutting down…`);

    // Close HTTP server first (stop accepting new requests)
    server.close(() => {
      console.log("   HTTP server closed");
    });

    // Disconnect MCP agent
    await agent.disconnect();

    console.log("👋  Sentinel-AI stopped. See you next cycle.\n");
    process.exit(0);
  };

  process.on("SIGINT", () => shutdown("SIGINT"));
  process.on("SIGTERM", () => shutdown("SIGTERM"));
}

// ── Run ─────────────────────────────────────────────────────────────────
main().catch((err) => {
  console.error("💥  Fatal startup error:", err);
  process.exit(1);
});

export { agent, riskEngine, contentGenerator };
