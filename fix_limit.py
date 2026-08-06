import re

with open('src/App.tsx', 'r', encoding='utf-8') as f:
    content = f.read()

# Replace llmRequestsCount >= 10 with llmRequestsCount >= 3
content = content.replace('llmRequestsCount >= 10', 'llmRequestsCount >= 3')

# Replace Math.min(prev + 1, 10) with Math.min(prev + 1, 3) 
content = content.replace('Math.min(prev + 1, 10)', 'Math.min(prev + 1, 3)')

# Replace Math.min(llmRequestsCount, 10) with Math.min(llmRequestsCount, 3)
content = content.replace('Math.min(llmRequestsCount, 10)', 'Math.min(llmRequestsCount, 3)')

# Replace "Демо запросы 10/10 израсходованы." with "Демо запросы 3/3 израсходованы."
content = content.replace('Демо запросы 10/10 израсходованы.', 'Демо запросы 3/3 израсходованы.')

# Replace /10 with /3
content = content.replace('10/10', '3/3')
content = content.replace('}/10', '}/3')

# Add a reset logic right after the initial useState hook for llmRequestsCount.
# Wait, it's easier to just reset localStorage on mount in the first useEffect.

# In the second useEffect:
target = """  useEffect(() => {
    localStorage.setItem("llmRequestsCount", llmRequestsCount.toString());
    if (llmRequestsCount >= 3 && !apiKey) {"""
replacement = """  useEffect(() => {
    localStorage.setItem("llmRequestsCount", "0");
    setLlmRequestsCount(0);
  }, []);

  useEffect(() => {
    localStorage.setItem("llmRequestsCount", llmRequestsCount.toString());
    if (llmRequestsCount >= 3 && !apiKey) {"""

content = content.replace(target, replacement)


with open('src/App.tsx', 'w', encoding='utf-8') as f:
    f.write(content)
