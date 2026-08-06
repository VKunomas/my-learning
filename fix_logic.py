import re

with open('src/App.tsx', 'r', encoding='utf-8') as f:
    content = f.read()

# Revert useExternalLLM -> allowExternal/externalLLM
target1 = """    const useExternalLLM = opts?.externalLLM !== undefined ? (opts.externalLLM && allowExternal) : allowExternal;

    // Reset local inputs
    setCurrentQuery(queryText);
    setQuestion("");

    setIsExternalLoading(useExternalLLM);

    const isKeyEmpty = !apiKey || apiKey.trim() === "";
    if (isKeyEmpty && llmRequestsCount >= 3 && (useExternalLLM || opts?.externalLLM)) {"""

replacement1 = """    // Reset local inputs
    setCurrentQuery(queryText);
    setQuestion("");

    setIsExternalLoading(!!opts?.externalLLM);

    const isKeyEmpty = !apiKey || apiKey.trim() === "";
    if (isKeyEmpty && llmRequestsCount >= 3 && opts?.externalLLM) {"""

content = content.replace(target1, replacement1)

target2 = """    try {
      const payload = {
        question: opts?.queryContext ? `${opts.queryContext}\\n\\n(Дополнительный запрос: ${queryText})` : queryText,
        externalLLM: useExternalLLM,
        iteration: opts?.iteration,"""

replacement2 = """    try {
      const payload = {
        question: opts?.queryContext ? `${opts.queryContext}\\n\\n(Дополнительный запрос: ${queryText})` : queryText,
        externalLLM: opts?.externalLLM,
        allowExternal: allowExternal,
        iteration: opts?.iteration,"""

content = content.replace(target2, replacement2)

with open('src/App.tsx', 'w', encoding='utf-8') as f:
    f.write(content)
