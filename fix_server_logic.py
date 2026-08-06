import re

with open('server.ts', 'r', encoding='utf-8') as f:
    content = f.read()

target = """    try {
      const { matches, context } = searchKB(question);
      let summaryText = "";
      let note = "";

      const cleanApiKey = apiKey ? apiKey.trim() : "";

      if (!externalLLM) {
        if (matches.length > 0) {
            const bestArticleInfo = matches[0];
            const bestArticle = git_kb.find((a: any) => a.id === bestArticleInfo.id);
            if (bestArticle) {
                return res.json({
                    answer: bestArticle.content,
                    summary: matches[0].score >= 35 ? "Найдено прямое совпадение в локальном справочнике." : "Найдено совпадение в локальном справочнике.",
                    sources: [bestArticleInfo],
                    cost: 0,
                    demoApiUsed: false
                });
            }
        }
        
        return res.json({
          answer: "Ответ не найден в локальном справочнике, а обращение к внешнему ИИ отключено в настройках.",
          summary: "Ничего не найдено.",
          sources: [],
          cost: 0,
          demoApiUsed: false
        });
      }"""

replacement = """    try {
      const { matches, context } = searchKB(question);
      let summaryText = "";
      let note = "";

      const cleanApiKey = apiKey ? apiKey.trim() : "";
      const allowExternal = req.body.allowExternal;

      // Bypass LLM if we have a strong match and not explicitly asking for external LLM
      if (matches.length > 0 && matches[0].score >= 35 && !externalLLM) {
        const bestArticleInfo = matches[0];
        const bestArticle = git_kb.find((a: any) => a.id === bestArticleInfo.id);
        
        if (bestArticle) {
          return res.json({
            answer: bestArticle.content,
            summary: "Найдено прямое совпадение в локальном справочнике.",
            sources: [bestArticleInfo],
            cost: 0,
            demoApiUsed: false
          });
        }
      }

      // If we reach here, we need external LLM (either no strong match, or explicitly requested)
      if (!allowExternal && !externalLLM) {
        // If it was a normal search (externalLLM false) and allowExternal is false
        // we can still return a weak match if we want, or just return the error.
        if (matches.length > 0) {
            const bestArticleInfo = matches[0];
            const bestArticle = git_kb.find((a: any) => a.id === bestArticleInfo.id);
            if (bestArticle) {
                return res.json({
                    answer: bestArticle.content,
                    summary: "Найдено совпадение в локальном справочнике.",
                    note: "Для расширенного поиска требуется включить разрешение на обращение к внешней LLM в настройках.",
                    sources: [bestArticleInfo],
                    cost: 0,
                    demoApiUsed: false
                });
            }
        }

        return res.json({
          answer: "Для расширенного поиска требуется включить разрешение на обращение к внешней LLM в настройках.",
          summary: "Ответ не найден локально.",
          sources: [],
          cost: 0,
          demoApiUsed: false
        });
      }"""

content = content.replace(target, replacement)

with open('server.ts', 'w', encoding='utf-8') as f:
    f.write(content)
