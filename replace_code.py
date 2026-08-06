import re

with open('src/data/git_kb.ts', 'r', encoding='utf-8') as f:
    content = f.read()

def repl(m):
    return f"```bash\n{m.group(1)}\n```"

# Any `git <something>` that does not end with punctuation like a period or comma
# Wait, let's just replace all occurrences of \n`git ...`\n
new_content = re.sub(r'\n`\s*(git\s+[^`\n]+)\s*`\n', lambda m: f"\n```bash\n{m.group(1)}\n```\n", content)

with open('src/data/git_kb.ts', 'w', encoding='utf-8') as f:
    f.write(new_content)
