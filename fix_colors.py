import re

with open('src/App.tsx', 'r', encoding='utf-8') as f:
    content = f.read()

content = content.replace('text-[#B2B5BE]', 'text-[var(--text-main)]')
content = content.replace('text-[#1E53E5]', 'text-[var(--accent)]')
content = content.replace('border-[#2B3B66]', 'border-[var(--accent)]')
content = content.replace('text-[#A0A5B5]', 'text-[var(--text-main)]')
content = content.replace('bg-[#858893]', 'bg-[var(--text-muted)]')

with open('src/App.tsx', 'w', encoding='utf-8') as f:
    f.write(content)
