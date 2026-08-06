import re

with open('server.ts', 'r', encoding='utf-8') as f:
    content = f.read()

content = re.sub(r'if \(cleanApiKey && /\[\^ - \]\/\.test\(cleanApiKey\)\) \{', 'if (false) {', content)

with open('server.ts', 'w', encoding='utf-8') as f:
    f.write(content)
