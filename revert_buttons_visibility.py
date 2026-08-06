import re

with open('src/App.tsx', 'r', encoding='utf-8') as f:
    content = f.read()

target = """              const isKeyEmptyForButtons = !apiKey || apiKey.trim() === "";
              const limitReached = isKeyEmptyForButtons && llmRequestsCount >= 10;
              const shouldShowButtons = !limitReached && pluses.length < 3 && !msg.text.includes("Ваш ключ API") && !msg.text.includes("ИИ недоступен") && (!msg.note || !msg.note.includes("ИИ недоступен")) && !msg.text.includes("Демо запросы 10/10 израсходованы") && !msg.text.includes("Достигнут лимит в 10 бесплатных запросов");"""

replacement = """              const shouldShowButtons = pluses.length < 3 && !msg.text.includes("Ваш ключ API") && !msg.text.includes("ИИ недоступен") && (!msg.note || !msg.note.includes("ИИ недоступен")) && !msg.text.includes("Демо запросы 10/10 израсходованы") && !msg.text.includes("Достигнут лимит в 10 бесплатных запросов");"""

content = content.replace(target, replacement)

with open('src/App.tsx', 'w', encoding='utf-8') as f:
    f.write(content)
