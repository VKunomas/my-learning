import re

with open('src/App.tsx', 'r', encoding='utf-8') as f:
    content = f.read()

target = """    if (!apiKey && llmRequestsCount >= 10 && (opts?.externalLLM || allowExternal)) {"""
replacement = """    const isKeyEmpty = !apiKey || apiKey.trim() === "";
    if (isKeyEmpty && llmRequestsCount >= 10 && opts?.externalLLM) {"""

content = content.replace(target, replacement)

with open('src/App.tsx', 'w', encoding='utf-8') as f:
    f.write(content)
