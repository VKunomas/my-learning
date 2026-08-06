import re

with open('src/index.css', 'r', encoding='utf-8') as f:
    content = f.read()

# Revert to original
content = content.replace('--accent: #2962FF;', '--accent: #2B3B66;', 1)
content = content.replace('--text-accent: #2962FF;', '--text-accent: #2B3B66;', 1)
content = content.replace('--accent-hover: rgba(41, 98, 255, 0.15);', '--accent-hover: rgba(43, 59, 102, 0.3);', 1)

content = content.replace('--accent: #2962FF;', '--accent: #3b82f6;', 1)
content = content.replace('--text-accent: #2962FF;', '--text-accent: #3b82f6;', 1)
content = content.replace('--accent-hover: rgba(41, 98, 255, 0.1);', '--accent-hover: rgba(59, 130, 246, 0.1);', 1)

with open('src/index.css', 'w', encoding='utf-8') as f:
    f.write(content)
