/**
 * Gemini CLI Wrapper for Node.js
 * Replaces API-based Gemini calls with CLI (uses subscription)
 */

const { execSync, spawn } = require('child_process');

class GeminiCLI {
  constructor(options = {}) {
    this.timeout = options.timeout || 60000; // 60s default
    this.maxBuffer = options.maxBuffer || 10 * 1024 * 1024; // 10MB
  }

  /**
   * Simple prompt -> response
   */
  prompt(text, options = {}) {
    const escaped = text.replace(/"/g, '\\"').replace(/\n/g, '\\n');
    const args = [`-p "${escaped}"`];
    
    if (options.system) {
      args.push(`--system "${options.system.replace(/"/g, '\\"')}"`);
    }
    args.push('--output-format json');

    try {
      const result = execSync(`gemini ${args.join(' ')}`, {
        encoding: 'utf8',
        timeout: this.timeout,
        maxBuffer: this.maxBuffer,
      });
      const parsed = JSON.parse(result);
      return parsed.response || parsed;
    } catch (error) {
      throw new Error(`Gemini CLI error: ${error.message}`);
    }
  }

  /**
   * Generate content (nano-banana compatibility)
   */
  async generateContent({ prompt, systemPrompt }) {
    return {
      response: this.prompt(prompt, { system: systemPrompt }),
    };
  }

  /**
   * Check if CLI is available and authenticated
   */
  isAvailable() {
    try {
      execSync('which gemini', { encoding: 'utf8' });
      return true;
    } catch {
      return false;
    }
  }
}

module.exports = { GeminiCLI };

// CLI test
if (require.main === module) {
  const gemini = new GeminiCLI();
  if (gemini.isAvailable()) {
    console.log('Gemini CLI available');
    const response = gemini.prompt('Say "hello world" and nothing else');
    console.log('Response:', response);
  } else {
    console.log('Gemini CLI not found. Run: npm install -g @google/gemini-cli');
  }
}
