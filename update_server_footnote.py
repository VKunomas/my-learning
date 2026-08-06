import re

with open('server.ts', 'r', encoding='utf-8') as f:
    content = f.read()

# Fix non-ascii key check footnote
old_nonascii = '''                    answer: `*(Ключ API содержит недопустимые символы, внешний ИИ недоступен. Показываю статью из локальной базы знаний)*\\n\\n${bestArticle.content}`,'''
new_nonascii = '''                    answer: `${bestArticle.content}\\n\\n---\\n*Примечание: Внешний ИИ недоступен из-за недействительного ключа API. Показан ответ из локальной базы знаний.*`,'''
content = content.replace(old_nonascii, new_nonascii)

# Fix catch block footnote
old_catch = '''                     fullText = `*(Текущий ключ API недействителен, внешний ИИ недоступен. Показываю статью из локальной базы знаний)*\\n\\n${bestArticle.content}`;'''
new_catch = '''                     fullText = `${bestArticle.content}\\n\\n---\\n*Примечание: Внешний ИИ недоступен из-за недействительного ключа API. Показан ответ из локальной базы знаний.*`;'''
content = content.replace(old_catch, new_catch)

with open('server.ts', 'w', encoding='utf-8') as f:
    f.write(content)
