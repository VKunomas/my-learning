import re

with open('src/data/git_kb.ts', 'r', encoding='utf-8') as f:
    content = f.read()

# Match \n\`git ...\`\n
new_content = re.sub(r'\\`\s*(git\s+[^`\n]+)\s*\\`', lambda m: f"```bash\n{m.group(1)}\n```", content)

with open('src/data/git_kb.ts', 'w', encoding='utf-8') as f:
    f.write(new_content)
