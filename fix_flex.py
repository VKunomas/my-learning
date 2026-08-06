import re

with open('src/App.tsx', 'r', encoding='utf-8') as f:
    content = f.read()

old_p = '''<p className="text-[12px] text-[var(--text-muted)] leading-tight flex items-center justify-between">'''
new_p = '''<p className="text-[12px] text-[var(--text-muted)] leading-tight flex flex-wrap items-center justify-between gap-2">'''

content = content.replace(old_p, new_p)

with open('src/App.tsx', 'w', encoding='utf-8') as f:
    f.write(content)
