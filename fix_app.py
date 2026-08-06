import re

with open('src/App.tsx', 'r', encoding='utf-8') as f:
    content = f.read()

target = """  const handleAskQuestion = async (queryText: string, opts?: { externalLLM?: boolean, queryContext?: string, displayLabel?: string, iteration?: number, previousAnswer?: string }) => {
    if (!queryText.trim()) return;

    // Reset local inputs
    setCurrentQuery(queryText);
    setQuestion("");

    setIsExternalLoading(!!opts?.externalLLM);

    const isKeyEmpty = !apiKey || apiKey.trim() === "";
    if (isKeyEmpty && llmRequestsCount >= 3 && opts?.externalLLM) {"""

replacement = """  const handleAskQuestion = async (queryText: string, opts?: { externalLLM?: boolean, queryContext?: string, displayLabel?: string, iteration?: number, previousAnswer?: string }) => {
    if (!queryText.trim()) return;

    // Determine if we should use external LLM based on explicit options OR the user setting
    const useExternalLLM = opts?.externalLLM !== undefined ? opts.externalLLM : allowExternal;

    // Reset local inputs
    setCurrentQuery(queryText);
    setQuestion("");

    setIsExternalLoading(useExternalLLM);

    const isKeyEmpty = !apiKey || apiKey.trim() === "";
    if (isKeyEmpty && llmRequestsCount >= 3 && useExternalLLM) {"""

content = content.replace(target, replacement)

target2 = """    try {
      const payload = {
        question: opts?.queryContext ? `${opts.queryContext}\n\n(Дополнительный запрос: ${queryText})` : queryText,
        externalLLM: opts?.externalLLM,
        iteration: opts?.iteration,"""

replacement2 = """    try {
      const payload = {
        question: opts?.queryContext ? `${opts.queryContext}\n\n(Дополнительный запрос: ${queryText})` : queryText,
        externalLLM: useExternalLLM,
        iteration: opts?.iteration,"""

content = content.replace(target2, replacement2)

with open('src/App.tsx', 'w', encoding='utf-8') as f:
    f.write(content)
