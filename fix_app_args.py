import re

with open('src/App.tsx', 'r', encoding='utf-8') as f:
    content = f.read()

# Fix handleAskQuestion signature
old_sig = "const handleAskQuestion = async (queryText: string, opts?: { externalLLM?: boolean, queryContext?: string, displayLabel?: string }) => {"
new_sig = "const handleAskQuestion = async (queryText: string, opts?: { externalLLM?: boolean, queryContext?: string, displayLabel?: string, iteration?: number, previousAnswer?: string }) => {"
content = content.replace(old_sig, new_sig)

# Fix payload
old_payload = """      const payload = {
        question: opts?.queryContext ? `${opts.queryContext}\\n\\n(Дополнительный запрос: ${queryText})` : queryText,
        externalLLM: opts?.externalLLM
      };"""
new_payload = """      const payload = {
        question: opts?.queryContext ? `${opts.queryContext}\\n\\n(Дополнительный запрос: ${queryText})` : queryText,
        externalLLM: opts?.externalLLM,
        iteration: opts?.iteration,
        previousAnswer: opts?.previousAnswer
      };"""
content = content.replace(old_payload, new_payload)

with open('src/App.tsx', 'w', encoding='utf-8') as f:
    f.write(content)
