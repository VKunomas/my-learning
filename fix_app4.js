import fs from 'fs';

let content = fs.readFileSync('src/App.tsx', 'utf-8');

const target = `    if (isKeyEmpty && llmRequestsCount >= 3 && useExternalLLM) {
      const errorMsg: ChatMessage = {
        id: Math.random().toString(36).substring(7),
        type: "bot",
        text: "Демо запросы 3/3 израсходованы. Для возобновления запросов к внешнему ИИ необходимо ввести свой API ключ в настройках.",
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
    }`;

const replacement = target + `

    if (opts?.externalLLM && !allowExternal) {
      const errorMsg: ChatMessage = {
        id: Math.random().toString(36).substring(7),
        type: "bot",
        text: "Для расширенного поиска требуется разрешить обращение к внешней LLM в настройках.",
        timestamp: new Date().toLocaleTimeString("ru-RU", {
          hour12: false,
          hour: "2-digit",
          minute: "2-digit",
        }),
        isTyping: false,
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
    }`;

if (content.includes(target)) {
    content = content.replace(target, replacement);
    fs.writeFileSync('src/App.tsx', content);
    console.log('Successfully updated App.tsx with second condition.');
} else {
    console.log('Target not found in App.tsx');
}
