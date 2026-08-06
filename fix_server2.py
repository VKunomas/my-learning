import re

with open('server.ts', 'r', encoding='utf-8') as f:
    content = f.read()

target = r"""      // Bypass LLM if we have a strong match and not explicitly asking for external LLM
      if \(matches\.length > 0 && matches\[0\]\.score >= 35 && !externalLLM\) \{
        const bestArticleInfo = matches\[0\];
        const bestArticle = git_kb\.find\(\(a: any\) => a\.id === bestArticleInfo\.id\);
        
        if \(bestArticle\) \{
          return res\.json\(\{
            answer: bestArticle\.content,
            summary: "Найдено прямое совпадение в локальном справочнике.",
            sources: \[bestArticleInfo\],
            cost: 0,
            demoApiUsed: false
          \}\);
        \}
      \}

      const cleanApiKey = apiKey \? apiKey\.trim\(\) : "";

      if \(false\) \{
        if \(matches\.length > 0\) \{
            const bestArticleInfo = matches\[0\];
            const bestArticle = git_kb\.find\(\(a: any\) => a\.id === bestArticleInfo\.id\);
            if \(bestArticle\) \{
                return res\.json\(\{
                    answer: bestArticle\.content,
                    note: "Примечание: Внешний ИИ недоступен из-за недействительного ключа API. Показан ответ из локальной базы знаний.",
                    summary: "Найдено совпадение в локальном справочнике.",
                    sources: \[bestArticleInfo\],
                    cost: 0,
                    demoApiUsed: false
                \}\);
            \}
        \}
        
        return res\.json\(\{
          answer: "Введите в настройках Ваш ключ API \(внешний ИИ недоступен из-за проблем с ключом\)\.",
          summary: "",
          sources: \[\],
          cost: 0,
          demoApiUsed: false
        \}\);
      \}"""

replacement = """      const cleanApiKey = apiKey ? apiKey.trim() : "";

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

content = re.sub(target, replacement, content, flags=re.MULTILINE)

with open('server.ts', 'w', encoding='utf-8') as f:
    f.write(content)
