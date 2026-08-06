import re

with open('src/index.css', 'r', encoding='utf-8') as f:
    content = f.read()

# Add to dark theme
dark_target = """  --accent: #2B3B66;"""
dark_replacement = """  --accent: #2B3B66;
  --toggle-track-checked: var(--accent);
  --toggle-thumb-checked: #ffffff;"""
content = content.replace(dark_target, dark_replacement)

# Add to light theme
light_target = """  --accent: #3b82f6;"""
light_replacement = """  --accent: #3b82f6;
  --toggle-track-checked: #93c5fd;
  --toggle-thumb-checked: #2563eb;"""
content = content.replace(light_target, light_replacement)

with open('src/index.css', 'w', encoding='utf-8') as f:
    f.write(content)
