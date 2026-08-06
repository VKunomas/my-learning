import re

with open('src/App.tsx', 'r', encoding='utf-8') as f:
    content = f.read()

effect = """  useEffect(() => {
    localStorage.setItem("llmRequestsCount", llmRequestsCount.toString());
  }, [llmRequestsCount]);"""

new_effect = """  useEffect(() => {
    localStorage.setItem("llmRequestsCount", llmRequestsCount.toString());
    if (llmRequestsCount >= 10 && !apiKey) {
      setAllowExternal(false);
    }
  }, [llmRequestsCount, apiKey]);"""

content = content.replace(effect, new_effect)

with open('src/App.tsx', 'w', encoding='utf-8') as f:
    f.write(content)
