import re

with open('src/App.tsx', 'r', encoding='utf-8') as f:
    content = f.read()

target = """<div className="w-11 h-6 bg-[var(--bg-card-hover)] rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-[var(--text-muted)] peer-checked:after:bg-[#1948CC] after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#60A5FA] peer-disabled:opacity-50 border border-[var(--border-main)]"></div>"""
replacement = """<div className="w-11 h-6 bg-[var(--bg-card-hover)] rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[var(--toggle-track-checked)] peer-checked:after:bg-[var(--toggle-thumb-checked)] peer-disabled:opacity-50 border border-[var(--border-main)]"></div>"""

content = content.replace(target, replacement)

with open('src/App.tsx', 'w', encoding='utf-8') as f:
    f.write(content)
