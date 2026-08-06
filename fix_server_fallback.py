import re

with open('server.ts', 'r', encoding='utf-8') as f:
    content = f.read()

target = """             if (matches.length > 0) {
                 const bestArticleInfo = matches[0];"""

replacement = """             if (matches.length > 0 && !externalLLM) {
                 const bestArticleInfo = matches[0];"""

content = content.replace(target, replacement)

with open('server.ts', 'w', encoding='utf-8') as f:
    f.write(content)
