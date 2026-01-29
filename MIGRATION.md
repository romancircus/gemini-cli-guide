# Migrating from Gemini API to Gemini CLI

## Overview

This guide helps you migrate from pay-per-token Gemini API to subscription-based Gemini CLI.

## Step 1: Install CLI (Target Machine)

```bash
npm install -g @google/gemini-cli
```

## Step 2: Authenticate

```bash
gemini
# Opens browser for Google OAuth
# Use account with AI Studio subscription
```

## Step 3: Find API Calls to Replace

Search your codebase for Gemini API usage:

```bash
grep -r "gemini" --include="*.js" --include="*.ts" --include="*.py" .
grep -r "generateContent" --include="*.js" --include="*.ts" .
grep -r "GOOGLE_API_KEY\|GEMINI_API" .
```

## Step 4: Replace Calls

### Before (API)
```javascript
const { GoogleGenerativeAI } = require('@google/generative-ai');
const genAI = new GoogleGenerativeAI(process.env.GOOGLE_API_KEY);
const model = genAI.getGenerativeModel({ model: 'gemini-pro' });

async function generate(prompt) {
  const result = await model.generateContent(prompt);
  return result.response.text();
}
```

### After (CLI)
```javascript
const { execSync } = require('child_process');

function generate(prompt) {
  const escaped = prompt.replace(/"/g, '\\"').replace(/\n/g, '\\n');
  const result = execSync(`gemini -p "${escaped}" --output-format json`, {
    encoding: 'utf8',
  });
  return JSON.parse(result).response;
}
```

## Step 5: Test

```bash
# Quick test
gemini -p "Hello, respond with just 'OK'"

# Test your migrated code
node your-script.js
```

## Step 6: Remove API Keys

Once migration is verified, remove API key dependencies:

```bash
# Remove from .env
grep -v "GOOGLE_API_KEY\|GEMINI_API" .env > .env.new && mv .env.new .env

# Uninstall API SDK (optional)
npm uninstall @google/generative-ai
```

## Gotchas

### 1. Sync vs Async

CLI is synchronous (`execSync`). If you need async:

```javascript
const { exec } = require('child_process');
const util = require('util');
const execAsync = util.promisify(exec);

async function generateAsync(prompt) {
  const { stdout } = await execAsync(`gemini -p "${prompt}" --output-format json`);
  return JSON.parse(stdout).response;
}
```

### 2. Special Characters

Escape quotes and newlines in prompts:

```javascript
const escaped = prompt
  .replace(/\\/g, '\\\\')
  .replace(/"/g, '\\"')
  .replace(/\n/g, '\\n')
  .replace(/\r/g, '\\r');
```

### 3. Long Prompts

For very long prompts, use stdin:

```javascript
const { execSync } = require('child_process');

function generateLong(prompt) {
  return execSync('gemini --output-format json', {
    input: prompt,
    encoding: 'utf8',
  });
}
```

### 4. Error Handling

```javascript
try {
  const result = generate(prompt);
} catch (error) {
  if (error.message.includes('not authenticated')) {
    console.log('Run `gemini` to authenticate');
  } else if (error.message.includes('quota')) {
    console.log('Subscription quota exceeded');
  } else {
    throw error;
  }
}
```

## What NOT to Migrate

Keep using API for:
- **Function calling** (tool use)
- **Streaming responses** (real-time output)
- **Embeddings** (text-embedding-004)
- **Fine-tuned models** (custom models)

## Verification

After migration, check:
- [ ] No API charges in Google Cloud Console
- [ ] Responses match expected quality
- [ ] Error handling works
- [ ] Performance acceptable (CLI has ~1s startup overhead)
