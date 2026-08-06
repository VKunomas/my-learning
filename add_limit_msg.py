import re

with open('src/App.tsx', 'r', encoding='utf-8') as f:
    content = f.read()

target = """    // Create user chat bubble
    const userMsg: ChatMessage = {"""

replacement = """    if (!apiKey && llmRequestsCount >= 10 && (opts?.externalLLM || allowExternal)) {
      const errorMsg: ChatMessage = {
        id: Math.random().toString(36).substring(7),
        type: "bot",
        text: "Демо запросы 10/10 израсходованы. Для возобновления запросов к внешнему ИИ необходимо ввести свой API ключ в настройках.",
        timestamp: new Date().toLocaleTimeString("ru-RU", {
          hour12: false,
          hour: "2-digit",
          minute: "2-digit",
        }),
        isTyping: false,
        isExternal: true
      };
      setChatHistory((prev) => [...prev, {
        id: Math.random().toString(36).substring(7),
        type: "user",
        text: opts?.displayLabel || queryText,
        timestamp: new Date().toLocaleTimeString("ru-RU", {
          hour12: false,
          hour: "2-digit",
          minute: "2-digit",
        }),
      }, errorMsg]);
      setIsExternalLoading(false);
      return;
    }

    // Create user chat bubble
    const userMsg: ChatMessage = {"""

content = content.replace(target, replacement)

with open('src/App.tsx', 'w', encoding='utf-8') as f:
    f.write(content)
