import re

with open('src/App.tsx', 'r', encoding='utf-8') as f:
    content = f.read()

old_b1 = """                               handleAskQuestion(`Мне нужно больше практических примеров по теме: "${baseContext}"`, { 
                                 displayLabel: `Больше практических примеров (${baseContext})${pluses}+`,
                                 externalLLM: true,
                                 queryContext: baseContext,
                                 iteration: pluses.length + 1
                               });"""
new_b1 = """                               handleAskQuestion(`Мне нужно больше практических примеров по теме: "${baseContext}"`, { 
                                 displayLabel: `Больше практических примеров (${baseContext})${pluses}+`,
                                 externalLLM: true,
                                 queryContext: baseContext,
                                 iteration: pluses.length + 1,
                                 previousAnswer: msg.text
                               });"""
content = content.replace(old_b1, new_b1)

old_b2 = """                               handleAskQuestion(`Расскажи подробнее, используя внешние знания LLM. Тема: "${baseContext}"`, { 
                                 displayLabel: `Дополнительная информация (${baseContext})${pluses}+`,
                                 externalLLM: true, 
                                 queryContext: baseContext,
                                 iteration: pluses.length + 1
                               });"""
new_b2 = """                               handleAskQuestion(`Расскажи подробнее, используя внешние знания LLM. Тема: "${baseContext}"`, { 
                                 displayLabel: `Дополнительная информация (${baseContext})${pluses}+`,
                                 externalLLM: true, 
                                 queryContext: baseContext,
                                 iteration: pluses.length + 1,
                                 previousAnswer: msg.text
                               });"""
content = content.replace(old_b2, new_b2)

with open('src/App.tsx', 'w', encoding='utf-8') as f:
    f.write(content)
