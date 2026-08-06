with open('server.ts', 'r', encoding='utf-8') as f:
    lines = f.readlines()

for i in range(len(lines)):
    if 'if (false) {' in lines[i] and 'cleanApiKey' not in lines[i]:
        if i == 61:
            lines[i] = ""
    if 'const cleanApiKey = apiKey ? apiKey.trim() : "";' in lines[i]:
        pass
    if 'if (cleanApiKey && /[^ - ]/.test(cleanApiKey)) {' in lines[i]:
        lines[i] = '      if (false) {\n'

with open('server.ts', 'w', encoding='utf-8') as f:
    f.writelines(lines)
