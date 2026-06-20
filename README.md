<p align="center">
  <h1 align="center">🛡️ Sentinel-AI</h1>
  <p align="center">
    <strong>Autonomous Risk-Adjusting Trading Agent powered by CMC Agent Hub</strong>
  </p>
  <p align="center">
    <img src="https://img.shields.io/badge/🏆_Built_for-BNB_Hack_2026-F0B90B?style=for-the-badge" alt="BNB Hack 2026" />
    <img src="https://img.shields.io/badge/⚡_Powered_by-CMC_Agent_Hub-17181B?style=for-the-badge" alt="CMC Agent Hub" />
    <img src="https://img.shields.io/badge/Node.js-18+-339933?style=for-the-badge&logo=nodedotjs&logoColor=white" alt="Node.js" />
    <img src="https://img.shields.io/badge/License-MIT-blue?style=for-the-badge" alt="MIT License" />
  </p>
</p>

---

> **TL;DR** — Sentinel-AI doesn't just trade. It *reads the market weather* first. By tapping into the CoinMarketCap Agent Hub MCP for pre-computed macro intelligence, it dynamically adjusts risk budgets, sector allocations, and leverage — so it knows when to be aggressive **and** when to step aside.

---

## 🚨 The Problem

Most trading bots are **dangerously blind**.

| What they do | What they miss |
|---|---|
| Execute on technical indicators (RSI, MACD, Bollinger) | Macroeconomic regime shifts |
| Fixed position sizing | ETF flow dynamics & institutional sentiment |
| Single-asset focus | Cross-asset correlations & sector rotation |
| No concept of "market weather" | Fear & Greed cycles, derivatives leverage |

**The result?** Catastrophic losses during regime changes. The bot keeps buying the dip while the entire market structure is collapsing. No risk adjustment. No self-preservation. No awareness.

> *"The market can stay irrational longer than your bot can stay solvent."*

---

## 💡 The Solution

Sentinel-AI introduces a **macro-aware intelligence layer** between market data and trade execution.

Instead of trading blindly, Sentinel-AI:

1. **Reads the market weather** — consumes pre-computed, multi-source intelligence from the CMC Agent Hub MCP.
2. **Confluence Filter Checks** — runs candidate assets through Smart Money Concepts (MNSR, Turtle Soup, CRT) to compute target confirmation before any trade routing.
3. **Computes a composite risk score** — synthesizing Fear & Greed, ETF flows, derivatives data, and macro regime indicators.
4. **Dynamically adjusts its strategy** — modifying risk budget, sector allocation, leverage limits, and trading stance in real-time.
5. **Simulates Compound Growth & Auto-Withdraws** — protects starting capital ($100) using a multi-tiered auto-withdrawal system that sweeps milestones to a secure custody wallet.
6. **Generates daily content** — producing formatted market reports for the CMC platform, Telegram, and Twitter.

The agent doesn't just react to price — it **understands context**.

---

## 🏗️ Architecture

```mermaid
graph TB
    subgraph Client["🖥️ Client Layer (Premium Web Console)"]
        UI["Dashboard UI<br/>(HTML/CSS/JS)"]
    end

    subgraph Server["⚙️ Server Layer"]
        API["Express API<br/>:3000"]
        Core["Agent Core<br/>(Orchestrator)"]
    end

    subgraph Intelligence["🧠 Intelligence Layer"]
        MCP["CMC Agent Hub MCP<br/>(Streamable HTTP)"]
    end

    subgraph Processing["📊 Processing Layer"]
        Risk["Risk Engine"]
        SMC["SMC Filter<br/>(MNSR / Turtle Soup / CRT)"]
        Portfolio["Portfolio Manager<br/>(Tiered Withdrawal)"]
        Logger["Audit Logger<br/>(Proof of Work)"]
        Content["Content Generator"]
    end

    subgraph Output["📤 Output"]
        Stance["Trading Stance<br/>& Leverage"]
        Weights["Sector Weights<br/>(Meme / RWA / Eco)"]
        Withdraw["Auto-Withdrawal<br/>(USDC/Polygon)"]
        Logs["proof_of_work.json"]
        Posts["Daily Reports<br/>(CMC / TG / X)"]
    end

    UI <-->|REST API| API
    API --> Core
    Core -->|MCP Protocol| MCP
    MCP -->|Market Intelligence| Core
    Core --> Risk
    Core --> Content
    Risk --> SMC
    SMC --> Portfolio
    Portfolio --> Withdraw
    Portfolio --> Logger
    Logger --> Logs
    Risk --> Stance
    Risk --> Weights
    Content --> Posts

    style Client fill:#1a1a2e,stroke:#16213e,color:#e0e0e0
    style Server fill:#16213e,stroke:#0f3460,color:#e0e0e0
    style Intelligence fill:#0f3460,stroke:#533483,color:#e0e0e0
    style Processing fill:#533483,stroke:#e94560,color:#e0e0e0
    style Output fill:#1a1a2e,stroke:#e94560,color:#e0e0e0
```

---

## ✨ Key Features

### 🧠 Dynamic Risk Budgeting
Adjusts maximum position size and leverage limits based on a composite score derived from **Fear & Greed Index**, **ETF flow momentum**, and **macro regime classification**. When the market turns hostile, Sentinel-AI automatically de-risks — before the drawdown hits.

### 📈 Smart Money Concepts (SMC) Pre-Execution Filter
Rather than routing trades based solely on broad market sentiment, Sentinel-AI executes candidate assets through a strict SMC confluence test using specialized CMC Agent Hub skills:
- **MNSR (Market Structure Shift / Accumulation):** Validated via `detect_accumulation_breakout_transition`.
- **Turtle Soup (Liquidity Sweeps / Manipulation):** Corroborated using `perp_contract_analysis`.
- **CRT (Candle Range Theory / Expansion):** Cross-checked using `build_altcoin_market_context_profile`.
These confluence checks output a `position_size_multiplier` that dynamically adjusts order sizing.

### 💰 Tiered Auto-Withdrawal System
To demonstrate capital preservation under autonomous execution, Sentinel-AI integrates a tiered withdrawal manager:
- Starts with a simulated **$100.00 capital pool**.
- Monitors balance compound growth. Once balance breaches designated thresholds ($100, $500, $2000, $5000, $10000), it automatically triggers a smart-contract sweep, withdrawing profits (e.g. $400 out of $500) to a secure cold wallet while keeping the base layer trading.

### 🛡️ Proof of Work & Audit Logging
Every action the bot performs—including market analysis calls, risk recalculations, execution routing details, P&L fluctuations, and auto-withdrawal milestones—is persistently appended to `data/proof_of_work.json`. This provides an immutable audit trail of the agent's live logic.

### 📰 Auto Content Generation
Generates formatted daily market intelligence reports ready for publication on:
- **CoinMarketCap** community posts (using proper native cashtags like `$BTC` and `$SOL`)
- **Telegram** signals channel updates
- **Twitter/X** threads

### 🖥️ Premium Real-Time Dashboard
A stunning dark-mode hacker dashboard that visualizes everything:
- **Dashboard View:** Shows risk indicators, sector weights, Fear & Greed gauge, live asset watchlists, and a scrolling terminal-style **Live Alert Feed** detailing trade routes and fills.
- **Intel Feed View:** Styled text sections displaying generated CoinMarketCap, Telegram, and Twitter drafts with 1-click clipboard copying.
- **Audit / POW View:** Connects directly to the backend logs to render the JSON audit database in real-time.
- **System Arch View:** An interactive, rich technical architecture guide.

---

## 🛠️ Tech Stack

| Layer | Technology | Purpose |
|---|---|---|
| **Runtime** | Node.js 18+ | Server runtime |
| **API** | Express.js | REST API & static serving |
| **Protocol** | MCP SDK (Streamable HTTP) | Agent Hub communication |
| **Intelligence** | CMC Agent Hub | `daily_market_overview` & SMC skills |
| **Frontend** | Vanilla HTML & CSS | Zero-dependency, ultra-premium UI console |

---

## 🚀 Quick Start

### 1. Application Setup

```bash
# Clone the repository
git clone https://github.com/your-username/sentinel-ai.git
cd sentinel-ai

# Install dependencies
npm install

# Configure your CMC API key
echo 'CMC_API_KEY=your_key_here' > .env
```

### 2. Autonomous Agent Wallet Setup (TWAK)

To allow your agent to execute trades autonomously, initialize its self-custody wallet using the Trust Wallet Agent Kit (TWAK).

```bash
# Install TWAK CLI
curl -fsSL https://agent-kit.trustwallet.com/install.sh | bash

# Initialize with your developer credentials
# (Get these from the Trust Wallet Developer Portal)
twak init

# Create the agent's wallet keychain
twak wallet create

# (Hackathon Only) Register your agent for the competition
twak compete register --password "YourStrongPassword!"
```

### 3. Launch

```bash
# Launch Sentinel-AI in development mode (auto-reload enabled)
npm run dev

# Open the dashboard in your browser
# → http://localhost:3000
```

> [!NOTE]
> You'll need a CoinMarketCap API key with Agent Hub access. Get one at [coinmarketcap.com/api](https://coinmarketcap.com/api).

---

## ⚙️ How It Works

```mermaid
sequenceDiagram
    participant D as Dashboard
    participant A as Agent Core
    participant M as CMC Agent Hub MCP
    participant R as Risk Engine
    participant S as SMC Confluence Filter
    participant P as Portfolio Manager
    participant C as Content Generator

    D->>A: Trigger Analysis (POST /api/run)
    A->>M: Connect via MCP (Streamable HTTP)
    A->>M: Execute daily_market_overview skill
    M-->>A: Return macro intelligence payload
    A->>R: Parse into composite risk score
    R->>R: Classify regime (Risk-On / Neutral / Risk-Off)
    R->>S: Evaluate watchlists against SMC structures
    S-->>R: Return confirmation + position multipliers
    R->>P: Calculate final allocations & trigger trades
    P->>P: Apply simulated P&L & process tiered withdrawals
    A->>C: Pass intelligence + allocations
    C-->>A: Return formatted daily posts
    A-->>D: Return complete payload to UI
```

---

## 🤝 Sponsor Stack Integration

### CoinMarketCap Agent Hub — *Primary Intelligence Layer*
The CMC Agent Hub MCP is the **brain** of Sentinel-AI. It provides:
- ✅ Pre-computed macro analysis (no raw data crunching needed)
- ✅ ETF demand signals & institutional flow tracking
- ✅ Derivatives data (open interest, funding rates, liquidations)
- ✅ Token candidate screening with multi-factor scoring
- ✅ Market regime classification

### BNB Chain — *Target Execution Layer*
Designed for future integration with the BNB Chain AI Agent SDK for:
- On-chain trade execution via smart contracts
- Gas-optimized transaction batching
- Cross-DEX routing on BNB Chain

### Trust Wallet (TWAK) — *Execution Layer*
TWAK handles all of Sentinel-AI's on-chain execution:
- ✅ Autonomous wallet signing for BNB Chain trade execution
- ✅ Local self-custody keychain integration
- ✅ Native bridging of CMC Agent Hub data to BSC on-chain swaps

---

## 📋 Example Output

<details>
<summary><strong>🔍 Click to view sample Risk Engine & SMC Execution output</strong></summary>

```json
{
  "timestamp": "2026-06-20T12:00:00Z",
  "composite_risk_score": 62,
  "regime": "NEUTRAL",
  "indicators": {
    "fear_and_greed": {
      "value": 58,
      "label": "Neutral",
      "signal": "HOLD"
    },
    "etf_flows": {
      "btc_net_flow_7d": "+$420M",
      "trend": "POSITIVE",
      "signal": "RISK_ON"
    },
    "derivatives": {
      "funding_rate_avg": 0.012,
      "open_interest_change_24h": "+3.2%",
      "signal": "MODERATE_RISK"
    }
  },
  "sector_allocation": {
    "memecoins": {
      "weight": 0.15,
      "rationale": "Reduced from 0.25 — elevated derivatives leverage"
    },
    "rwa": {
      "weight": 0.50,
      "rationale": "Increased from 0.35 — neutral regime favors yield"
    },
    "ecosystem": {
      "weight": 0.35,
      "rationale": "Maintained — steady infrastructure demand"
    }
  },
  "trading_stance": {
    "stance": "CAUTIOUSLY_BULLISH",
    "max_leverage": "3x",
    "max_position_pct": 0.10,
    "stop_loss_buffer": "1.5x ATR"
  },
  "smcConfluence": {
    "setupDetected": "MNSR + CRT Buy Confluence",
    "convictionScore": 85,
    "positionSizeMultiplier": 1.25
  },
  "content": {
    "headline": "📊 Market Pulse: Neutral Regime — Yield Over Momentum",
    "platforms": ["cmc", "telegram", "twitter"]
  },
  "executionResult": {
    "status": "success",
    "action": "Swapped 0.01 BNB for $ONDO",
    "txHash": "0x53c9f28d844c...a3b1",
    "pnl": "+4.25",
    "withdrawalTriggered": true
  }
}
```

</details>

---

## 📁 Project Structure

```
sentinel-ai/
├── src/
│   ├── index.js              # Server entry point & orchestrator
│   ├── agent.js              # MCP client for CMC Agent Hub
│   ├── risk-engine.js        # Composite risk scoring
│   ├── smc-filter.js         # SMC technical confluence analysis
│   ├── portfolio-manager.js  # Simulated balance & tiered withdrawals
│   ├── content-generator.js  # Platform copy templates (CMC/TG/X)
│   ├── logger.js             # Audit logger
│   └── server.js             # Express application & REST routes
├── public/
│   └── index.html            # Premium dashboard UI (contains inline CSS/JS)
├── data/
│   ├── balance.json          # Persistent portfolio balance storage
│   └── proof_of_work.json    # Persistent audit logs
├── .env.example              # Environment template
├── package.json
└── README.md
```

---

## 🗺️ Roadmap

- [x] CMC Agent Hub MCP integration (Intelligence)
- [x] Trust Wallet (TWAK) autonomous signing & swap execution (Track 1)
- [x] Risk Engine with composite scoring
- [x] SMC Confluence Pre-Execution Filter
- [x] Tiered Auto-Withdrawal System
- [x] Real-time Audit & Proof of Work logging
- [x] Multi-platform daily alpha generator
- [x] Premium interactive dashboard UI
- [x] Front-end click-handler and theme stability fixes
- [ ] Backtesting framework with historical CMC data

---

## 👥 Team

Built with ☕ and conviction by **[Your Name]** for the **BNB Hack: AI Trading Agent Edition 2026**.

---

## 📄 License

This project is licensed under the [MIT License](LICENSE).

---

<p align="center">
  <sub>Built for the <strong>BNB Hack 2026</strong> · Powered by <strong>CoinMarketCap Agent Hub</strong></sub>
</p>
