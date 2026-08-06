import re

with open('src/index.css', 'r', encoding='utf-8') as f:
    content = f.read()

content = content.replace("html {\n  color-scheme: dark;\n}", "html {\n  color-scheme: dark;\n}\nhtml[data-theme=\"light\"] {\n  color-scheme: light;\n}")

with open('src/index.css', 'w', encoding='utf-8') as f:
    f.write(content)
