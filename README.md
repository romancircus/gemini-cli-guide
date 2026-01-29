# Gemini CLI Guide

A guide for using Google's Gemini CLI to replace API-based Gemini calls with subscription-based access.

## Why Gemini CLI?

| Method | Cost | Auth |
|--------|------|------|
| Gemini API | $100-300/mo | API keys |
| **Gemini CLI** | **$0** (uses subscription) | Google account |

If you have a Google AI Studio subscription ($300/mo), Gemini CLI uses that instead of charging per-token API costs.

## Installation

```bash
npm install -g @google/gemini-cli
```

## Authentication

```bash
gemini
# Follow OAuth flow - opens browser
# Login with Google account that has AI Studio subscription
```

⚠️ **Privacy Note:** This associates your machine with your Google identity. Use on trusted machines only.

## Basic Usage

### Interactive Mode
```bash
gemini
# Opens REPL, type prompts directly
```

### One-shot Prompt
```bash
gemini -p "Explain quantum computing in 3 sentences"
```

### JSON Output (for scripting)
```bash
gemini -p "List 5 programming languages" --output-format json
```

### With System Prompt
```bash
gemini -p "Write a poem" --system "You are a haiku master"
```

## Scripting Examples

### Bash Script
```bash
#!/bin/bash
RESPONSE=$(gemini -p "$1" --output-format json 2>/dev/null)
echo "$RESPONSE" | jq -r '.response'
```

### Node.js Wrapper
```javascript
const { execSync } = require('child_process');

function geminiPrompt(prompt, options = {}) {
  const args = [`-p "${prompt.replace(/"/g, '\\"')}"`];
  if (options.system) args.push(`--system "${options.system}"`);
  if (options.json) args.push('--output-format json');
  
  const result = execSync(`gemini ${args.join(' ')}`, { encoding: 'utf8' });
  return options.json ? JSON.parse(result) : result;
}

// Usage
const response = geminiPrompt("What is 2+2?", { json: true });
console.log(response);
```

### Python Wrapper
```python
import subprocess
import json

def gemini_prompt(prompt, system=None, json_output=False):
    cmd = ['gemini', '-p', prompt]
    if system:
        cmd.extend(['--system', system])
    if json_output:
        cmd.extend(['--output-format', 'json'])
    
    result = subprocess.run(cmd, capture_output=True, text=True)
    if json_output:
        return json.loads(result.stdout)
    return result.stdout

# Usage
response = gemini_prompt("Explain recursion", json_output=True)
print(response)
```

## Replacing nano-banana-pro-cli Functions

### Current nano-banana Pattern
```javascript
// OLD: Uses API with per-token costs
const response = await geminiClient.generateContent({
  model: 'gemini-pro',
  prompt: userPrompt,
});
```

### New Gemini CLI Pattern
```javascript
// NEW: Uses subscription, $0 marginal cost
const { execSync } = require('child_process');

function geminiGenerate(prompt) {
  const escaped = prompt.replace(/"/g, '\\"').replace(/\n/g, '\\n');
  const result = execSync(`gemini -p "${escaped}" --output-format json`, {
    encoding: 'utf8',
    maxBuffer: 10 * 1024 * 1024, // 10MB for long responses
  });
  return JSON.parse(result).response;
}
```

### Migration Checklist
- [ ] Install Gemini CLI on target machine
- [ ] Authenticate with Google account (subscription holder)
- [ ] Replace `geminiClient.generateContent()` calls with CLI wrapper
- [ ] Test with small prompts first
- [ ] Verify subscription is being used (no API charges)

## Limitations

1. **No streaming** - CLI returns full response, no token-by-token streaming
2. **No function calling** - Use API if you need tool/function calls
3. **No vision** - Image analysis may not work (test this)
4. **Rate limits** - Subscription has different limits than API

## Deep Research Alternative

Gemini CLI doesn't have built-in deep research. Options:

1. **Manual multi-turn**: Script multiple prompts with context
2. **Keep nano-banana**: For complex research workflows
3. **Agentic loop**: Use Claude/Clawdbot to orchestrate Gemini calls

## MCP Server (Advanced)

Gemini CLI can act as an MCP server for Claude:

```json
{
  "mcpServers": {
    "gemini": {
      "command": "gemini",
      "args": ["--mcp"]
    }
  }
}
```

This lets Claude call Gemini as a tool.

## Troubleshooting

### "Not authenticated"
```bash
gemini  # Re-run interactive mode to re-auth
```

### "Quota exceeded"
Check your subscription status at https://aistudio.google.com/

### Slow responses
CLI has startup overhead. For many small calls, consider batching.

## Cost Comparison

| Scenario | API Cost | CLI Cost |
|----------|----------|----------|
| 1M input tokens | ~$0.50 | $0 |
| 1M output tokens | ~$1.50 | $0 |
| 100 video scripts/day | ~$50/day | $0 |
| Monthly (heavy use) | $300-1000 | $0* |

*Assuming you already have AI Studio subscription for other features

## License

MIT
