import re

with open('server.ts', 'r', encoding='utf-8') as f:
    content = f.read()

target = """      if (cleanApiKey && /[^ - ]/.test(cleanApiKey)) {"""
replacement = """      if (false) {"""

content = content.replace(target, replacement)

with open('server.ts', 'w', encoding='utf-8') as f:
    f.write(content)
