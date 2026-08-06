with open('server.ts', 'r', encoding='utf-8') as f:
    lines = f.readlines()

new_content = """      const cleanApiKey = apiKey ? apiKey.trim() : "";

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
      }
"""

lines.insert(46, new_content)

with open('server.ts', 'w', encoding='utf-8') as f:
    f.writelines(lines)
