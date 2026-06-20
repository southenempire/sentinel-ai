import { exec } from 'child_process';
import { promisify } from 'util';

const execAsync = promisify(exec);

/**
 * Executes token swaps autonomously on the BNB Chain using Trust Wallet Agent Kit (TWAK).
 */
export default class TwakExecutor {
  constructor() {
    this.chain = 'bsc'; // BNB Smart Chain
  }

  /**
   * Automatically execute a token swap on BSC based on Risk Engine signals.
   * 
   * @param {string} fromToken - e.g., 'BNB' or 'USDT'
   * @param {string} toToken - e.g., 'CAKE' or specific contract address
   * @param {string} amount - amount of fromToken to swap
   * @param {string} slippage - max slippage tolerance (e.g., '1')
   * @returns {Promise<Object>} transaction receipt
   */
  async executeSwap(fromToken, toToken, amount, slippage = '1') {
    try {
      console.log(`[TWAK] Initiating autonomous execution on ${this.chain}...`);
      console.log(`[TWAK] Route: ${amount} ${fromToken} -> ${toToken} (Max Slippage: ${slippage}%)`);

      // We call the twak CLI to handle the complex wallet-core signing and RPC broadcasting.
      // twak handles the self-custody keychain and signing automatically.
      const cmd = `twak swap --chain ${this.chain} --slippage ${slippage} --json ${amount} ${fromToken} ${toToken}`;
      
      const { stdout, stderr } = await execAsync(cmd);
      
      if (stderr && !stderr.includes('warn')) {
        throw new Error(`TWAK stderr: ${stderr}`);
      }

      const result = JSON.parse(stdout);
      
      console.log(`[TWAK] ✅ Transaction confirmed on ${this.chain}: ${result.txHash}`);
      return result;

    } catch (error) {
      console.error(`[TWAK] ❌ Execution Failed:`, error.message);
      throw error;
    }
  }

  /**
   * Gets the agent's current on-chain portfolio balance to determine available capital.
   */
  async getAgentBalance(tokenSymbol = 'BNB') {
    try {
      const { stdout } = await execAsync(`twak balance --chain ${this.chain} --json ${tokenSymbol}`);
      const result = JSON.parse(stdout);
      return result.balance;
    } catch (error) {
      console.error(`[TWAK] Could not fetch balance for ${tokenSymbol}:`, error.message);
      return 0;
    }
  }
}
