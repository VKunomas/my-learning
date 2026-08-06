import re

with open('server.ts', 'r', encoding='utf-8') as f:
    content = f.read()

content = content.replace("const ipRequests = new Map<string, number>();\n\n", "")

ip_check = """    const ip = (req.headers['x-forwarded-for'] as string || req.socket.remoteAddress || 'unknown').split(',')[0].trim();
    const cleanApiKey = apiKey ? apiKey.trim() : "";
    
    if (!cleanApiKey) {
      const currentCount = ipRequests.get(ip) || 0;
      if (currentCount >= 10) {
        return res.json({
          answer: "Достигнут лимит в 10 бесплатных запросов к ИИ с вашего IP-адреса. Пожалуйста, укажите ваш собственный API ключ в настройках для продолжения работы.",
          summary: "",
          sources: [],
          cost: 0,
          demoApiUsed: false,
          note: "Лимит запросов исчерпан."
        });
      }
    }"""
content = content.replace(ip_check, '    const cleanApiKey = apiKey ? apiKey.trim() : "";')

ip_update = """      if (!cleanApiKey && cost > 0) {
        ipRequests.set(ip, (ipRequests.get(ip) || 0) + 1);
      }

      res.json({"""
content = content.replace(ip_update, '      res.json({')

with open('server.ts', 'w', encoding='utf-8') as f:
    f.write(content)
