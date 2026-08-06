import re

with open('src/data/git_kb.ts', 'r', encoding='utf-8') as f:
    content = f.read()

new_content = re.sub(r'```bash\n(git [^`]+?)\n```', lambda m: f"\\`{m.group(1)}\\`", content)

with open('src/data/git_kb.ts', 'w', encoding='utf-8') as f:
    f.write(new_content)
