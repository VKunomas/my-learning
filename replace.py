import re

with open('src/data/git_kb.ts', 'r', encoding='utf-8') as f:
    content = f.read()

# Pattern to match:
# ### Совет для новичков (Junior)
# <any text until newline or backtick>
# We need to turn this into:
# > **Совет для джуна:**
# > <text>

def repl(m):
    text = m.group(1).strip()
    return f">\n> **Совет для джуна:**\n> {text}\n"

new_content = re.sub(r'### Совет для новичков \(Junior\)\n(.*?)(?=\n\s*(?:###|`))', repl, content, flags=re.DOTALL)

with open('src/data/git_kb.ts', 'w', encoding='utf-8') as f:
    f.write(new_content)
