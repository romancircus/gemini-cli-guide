"""
Gemini CLI Wrapper for Python
Replaces API-based Gemini calls with CLI (uses subscription)
"""

import subprocess
import json
import shutil
from typing import Optional, Dict, Any


class GeminiCLI:
    def __init__(self, timeout: int = 60):
        self.timeout = timeout
    
    def prompt(self, text: str, system: Optional[str] = None) -> str:
        """Simple prompt -> response"""
        cmd = ['gemini', '-p', text, '--output-format', 'json']
        if system:
            cmd.extend(['--system', system])
        
        result = subprocess.run(
            cmd,
            capture_output=True,
            text=True,
            timeout=self.timeout
        )
        
        if result.returncode != 0:
            raise RuntimeError(f"Gemini CLI error: {result.stderr}")
        
        parsed = json.loads(result.stdout)
        return parsed.get('response', parsed)
    
    def generate_content(self, prompt: str, system_prompt: Optional[str] = None) -> Dict[str, Any]:
        """nano-banana compatibility"""
        return {
            'response': self.prompt(prompt, system=system_prompt)
        }
    
    @staticmethod
    def is_available() -> bool:
        """Check if CLI is installed"""
        return shutil.which('gemini') is not None


if __name__ == '__main__':
    gemini = GeminiCLI()
    if gemini.is_available():
        print('Gemini CLI available')
        response = gemini.prompt('Say "hello world" and nothing else')
        print(f'Response: {response}')
    else:
        print('Gemini CLI not found. Run: npm install -g @google/gemini-cli')
