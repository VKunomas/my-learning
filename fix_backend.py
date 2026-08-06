import re

with open('server.ts', 'r', encoding='utf-8') as f:
    content = f.read()

# Fix the invalid API key fallback
target1 = """      const cleanApiKey = apiKey ? apiKey.trim() : "";
      if (cleanApiKey && /[^ - ]/.test(cleanApiKey)) {
        if (matches.length > 0) {"""

replacement1 = """      const cleanApiKey = apiKey ? apiKey.trim() : "";
      if (cleanApiKey && /[^ - ]/.test(cleanApiKey)) {
        if (matches.length > 0 && !externalLLM) {"""

content = content.replace(target1, replacement1)

# Fix the fallback in catch block
target2 = """          // For any other error, fallback to knowledge base if available
          if (matches.length > 0 && !externalLLM) {"""

replacement2 = """          // For any other error, fallback to knowledge base if available
          if (matches.length > 0 && !externalLLM) {"""

content = content.replace(target2, replacement2) # Already correct

with open('server.ts', 'w', encoding='utf-8') as f:
    f.write(content)
