/**
 * SentinelAgent — Core MCP agent for CMC Agent Hub integration.
 *
 * Connects to the CoinMarketCap Agent Hub MCP endpoint via StreamableHTTP
 * and exposes helper methods for skill discovery, execution, and the
 * daily market overview pipeline.
 *
 * GENERATE_CONTENT_PROMPT:
 * - A deep-dive analytical post for CoinMarketCap (Platform: cmc)
 *   CRITICAL CMC FORMATTING: You MUST extensively use native cashtag formatting (e.g., $BTC, $ETH, $SOL) whenever mentioning a token, and use 3-4 relevant hashtags (e.g., #Crypto #DeFi) at the end to match platform conventions.
 * - A short, urgent alert for a Telegram signals channel (Platform: telegram)
 * - A 3-part threaded format for X/Twitter (Platform: twitter)
 */

import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";

/** CMC Agent Hub MCP endpoint */
const MCP_ENDPOINT = "https://mcp.coinmarketcap.com/skill-hub/stream";

export default class SentinelAgent {
  constructor() {
    /** @type {Client|null} */
    this.client = null;
    /** @type {StreamableHTTPClientTransport|null} */
    this.transport = null;
    /** Whether the agent has an active MCP connection */
    this.connected = false;
  }

  // ── Connection lifecycle ──────────────────────────────────────────────

  /**
   * Initialise the MCP client and open a connection to the CMC Agent Hub.
   * Reads the API key from the CMC_API_KEY environment variable.
   */
  async connect() {
    const apiKey = process.env.CMC_API_KEY;
    if (!apiKey) {
      throw new Error(
        "CMC_API_KEY is not set. Add it to your .env file or environment."
      );
    }

    try {
      // Build the transport with the required auth header
      this.transport = new StreamableHTTPClientTransport(
        new URL(MCP_ENDPOINT),
        {
          requestInit: {
            headers: {
              "X-CMC-MCP-API-KEY": apiKey,
            },
          },
        }
      );

      // Create and connect the MCP client
      this.client = new Client({
        name: "sentinel-ai",
        version: "1.0.0",
      });

      await this.client.connect(this.transport);
      this.connected = true;
      console.log("✅  MCP connection established with CMC Agent Hub");
    } catch (err) {
      this.connected = false;
      console.error("❌  Failed to connect to CMC Agent Hub:", err.message);
      throw err;
    }
  }

  // ── Skill helpers ─────────────────────────────────────────────────────

  /**
   * Search for available skills by keyword.
   * @param {string} query — natural-language search term
   * @returns {Promise<object>} raw MCP tool result
   */
  async findSkill(query) {
    this.#ensureConnected();
    try {
      const result = await this.client.callTool(
        {
          name: "find_skill",
          arguments: { query },
        },
        undefined,
        { timeout: 300000 }
      );
      return result;
    } catch (err) {
      console.error(`❌  findSkill("${query}") failed:`, err.message);
      throw err;
    }
  }

  /**
   * Execute a specific skill by its unique name.
   * @param {string} uniqueName — the skill's unique identifier
   * @param {object}  params    — key/value parameters for the skill
   * @returns {Promise<object>} raw MCP tool result
   */
  async executeSkill(uniqueName, params = {}) {
    this.#ensureConnected();
    try {
      const result = await this.client.callTool(
        {
          name: "execute_skill",
          arguments: {
            unique_name: uniqueName,
            parameters: params,
          },
        },
        undefined,
        { timeout: 300000 }
      );
      return result;
    } catch (err) {
      console.error(
        `❌  executeSkill("${uniqueName}") failed:`,
        err.message
      );
      throw err;
    }
  }

  // ── High-level pipelines ──────────────────────────────────────────────

  /**
   * Run the daily market overview skill and return parsed JSON.
   * @returns {Promise<object>} parsed market overview data
   */
  async runDailyOverview() {
    this.#ensureConnected();
    console.log("📊  Running daily market overview…");

    try {
      const result = await this.executeSkill("daily_market_overview", {
        preview: true,
      });

      // The result content may be an array of content blocks — extract text
      const text = this.#extractText(result);

      // Attempt JSON parse; fall back to raw text wrapper
      try {
        const parsed = JSON.parse(text);
        parsed.rawText = text; // Attach raw text for CMC post
        return parsed;
      } catch {
        // Some skills return markdown / plain text — wrap it so downstream
        // consumers always get a consistent object shape.
        return { rawText: text };
      }
    } catch (err) {
      console.error("❌  Daily overview failed:", err.message);
      throw err;
    }
  }

  // ── Teardown ──────────────────────────────────────────────────────────

  /**
   * Gracefully close the MCP connection.
   */
  async disconnect() {
    try {
      if (this.client) {
        await this.client.close();
      }
    } catch (err) {
      console.warn("⚠️  Error during disconnect:", err.message);
    } finally {
      this.client = null;
      this.transport = null;
      this.connected = false;
      console.log("🔌  MCP connection closed");
    }
  }

  // ── Internal helpers ──────────────────────────────────────────────────

  /**
   * Guard that throws if the agent is not connected.
   */
  #ensureConnected() {
    if (!this.connected || !this.client) {
      throw new Error("SentinelAgent is not connected. Call connect() first.");
    }
  }

  /**
   * Extract the text payload from an MCP tool result.
   * MCP results typically arrive as `{ content: [{ type: "text", text }] }`.
   * @param {object} result — raw MCP callTool response
   * @returns {string} concatenated text content
   */
  #extractText(result) {
    if (!result?.content) return JSON.stringify(result);

    return result.content
      .filter((block) => block.type === "text")
      .map((block) => block.text)
      .join("\n");
  }
}
