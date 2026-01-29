#!/bin/bash
# Gemini CLI helper functions

gemini_prompt() {
    local prompt="$1"
    local system="${2:-}"
    
    if [ -n "$system" ]; then
        gemini -p "$prompt" --system "$system" --output-format json 2>/dev/null | jq -r '.response // .'
    else
        gemini -p "$prompt" --output-format json 2>/dev/null | jq -r '.response // .'
    fi
}

gemini_script() {
    # Generate a video script
    local topic="$1"
    gemini_prompt "Write a 60-second video script about: $topic. Include hook, content, and CTA." \
        "You are a viral video scriptwriter. Keep it punchy and engaging."
}

gemini_summarize() {
    local text="$1"
    gemini_prompt "Summarize this in 3 bullet points: $text"
}

# Export functions for use in other scripts
export -f gemini_prompt gemini_script gemini_summarize
