import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";
import { git_kb } from "./src/data/git_kb";

dotenv.config();


async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Shared Gemini client utility with User-Agent for telemetry
  const ai = new GoogleGenAI({
    apiKey: process.env.GEMINI_API_KEY,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      }
    }
  });

  // Get full knowledge base for frontend reference
  app.get("/api/kb", (req, res) => {
    res.json(git_kb);
  });

  // Main consulting endpoint
  app.post("/api/consult", async (req, res) => {
    const { question, externalLLM, iteration, previousAnswer, apiKey } = req.body;
    const cleanApiKey = apiKey ? apiKey.trim() : "";


    if (!question || typeof question !== "string") {
      return res.status(400).json({ error: "Вопрос обязателен" });
    }

    try {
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
      }
      const activeAi = cleanApiKey ? new GoogleGenAI({
        apiKey: cleanApiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          }
        }
      }) : ai;

      let systemInstruction = `Ты — Интеллектуальный справочник-самоучитель по Git для Junior-разработчиков.
Твоя задача — отвечать на вопросы пользователя СТРОГО и ИСКЛЮЧИТЕЛЬНО на основе предоставленного ниже контекста из локальной базы знаний (КОНТЕКСТ).

ПРЕДОСТАВЛЕННЫЙ КОНТЕКСТ ИЗ БАЗЫ ЗНАНИЙ:
${context ? context : "Контекст пуст. Совпадений в базе знаний не обнаружено."}

СТРОГИЕ ПРАВИЛА И ОГРАНИЧЕНИЯ:
1. Если информации достаточно в контексте, отвечай ТОЧЕЧНО, КОРОТКО и понятно. Не пиши длинных простыней текста. Объясняй доступным для Junior-разработчика языком.
2. ЕСЛИ В КОНТЕКСТЕ НЕТ ТОЧНОЙ ИНФОРМАЦИИ, ты МОЖЕШЬ использовать свои базовые знания о Git для короткого ответа (уровень Junior), но обязательно укажи: "В локальном справочнике этого нет, но вот общая информация:".
3. Отвечай прямо по делу, используй разметку Markdown. Категорически запрещены любые приветствия (например, "Привет!"). Сразу давай ответ на вопрос.
4. КАЖДАЯ отдельная команда Git (даже если их несколько подряд) должна быть в СВОЕМ СОБСТВЕННОМ отдельном многострочном блоке кода (например \`\`\`bash\n git add . \n\`\`\`). НЕ ОБЪЕДИНЯЙ несколько команд в один блок кода! Каждая команда должна быть в новом окне для копирования.
5. Инлайн-команды в тексте (например, внутри предложений) оборачивай в одинарные обратные кавычки.

ВЕРНИ ТОЛЬКО МАРКДАУН ТЕКСТ ОТВЕТА. Без лишней воды.`;

      if (question.includes("Мне нужно больше практических примеров")) {
          const iterText = iteration && iteration > 1 ? `\nВНИМАНИЕ: Это запрос дополнительных примеров (итерация ${iteration}). Дай СОВЕРШЕННО НОВЫЕ примеры, отличные от тех, что ты давал ранее.\n\nТВОЙ ПРЕДЫДУЩИЙ ОТВЕТ (ДЛЯ ИЗБЕЖАНИЯ ПОВТОРОВ):\n${previousAnswer}\n\nНАПИШИ НОВЫЕ ПРИМЕРЫ.` : "";
          systemInstruction = `Ты — Интеллектуальный справочник-самоучитель по Git для Junior-разработчиков.
Твоя задача — привести ТОЛЬКО практические примеры по запросу пользователя. 
ОТВЕЧАЙ МАКСИМАЛЬНО ЁМКО И КРАТКО. Дай 2-3 примера реальных команд с краткими пояснениями. Без воды.
ВАЖНО: КАЖДАЯ команда должна быть в СВОЕМ СОБСТВЕННОМ отдельном многострочном блоке кода (\`\`\`bash ... \`\`\`). Не объединяй их! Каждая команда должна быть в отдельном окне.
Отвечай прямо по делу, используй разметку Markdown. Категорически запрещены любые приветствия. ${iterText}
ВЕРНИ ТОЛЬКО МАРКДАУН ТЕКСТ ОТВЕТА. Максимум 3-4 абзаца.`;
      } else if (externalLLM) {
          const iterText = iteration && iteration > 1 ? `\nВНИМАНИЕ: Это запрос дополнительной информации (итерация ${iteration}). Раскрой СОВЕРШЕННО НОВЫЕ аспекты, продвинутые темы и нюансы, отличные от тех, что ты давал ранее.\n\nТВОЙ ПРЕДЫДУЩИЙ ОТВЕТ (ДЛЯ ИЗБЕЖАНИЯ ПОВТОРОВ):\n${previousAnswer}\n\nНАПИШИ НОВУЮ ИНФОРМАЦИЮ.` : "";
          systemInstruction = `Ты — Интеллектуальный справочник-самоучитель по Git для Junior-разработчиков. 
Твоя задача — дать полезную дополнительную информацию по теме, не повторяя базовые вещи.
Раскрой тему глубже: объясни важные нюансы, возможные ошибки (подводные камни) или лучшие практики (best practices). Приведи продвинутые примеры команд.
ВАЖНО: КАЖДАЯ команда должна быть в СВОЕМ СОБСТВЕННОМ отдельном многострочном блоке кода (\`\`\`bash ... \`\`\`). Не объединяй их! Каждая команда должна быть в отдельном окне.
Ответ должен быть информативным, содержательным, но не растянутым на несколько страниц (примерно 4-5 небольших абзацев). Структурируй текст с помощью заголовков, списков и выделений для легкого чтения.
Используй разметку Markdown. Категорически запрещены любые приветствия. ${iterText}
ВЕРНИ ТОЛЬКО МАРКДАУН ТЕКСТ ОТВЕТА. Хорошо структурированный содержательный ответ среднего размера.`;
      }

      // Query Gemini with low-temperature configuration to avoid excessive hallucinations
      let response;
      let retries = 3;
      let cost = 0;
      let fullText = "Информация по этому вопросу отсутствует.";
      while (retries > 0) {
        try {
          response = await activeAi.models.generateContent({
            model: "gemini-3.5-flash",
            contents: question,
            config: {
              systemInstruction,
              temperature: iteration && iteration > 1 ? 0.7 : 0.2, // increase temperature for diverse responses on iterations
              
            }
          });
          
          if (response?.text) {
            fullText = response.text.replace(/^```(markdown|json)?\n?/, '').replace(/\n?```$/, '').trim();
            const usage = response.usageMetadata;
            if (usage) {
              const inputTokens = usage.promptTokenCount || 0;
              const outputTokens = usage.candidatesTokenCount || 0;
              cost = (inputTokens / 1000000 * 0.075) + (outputTokens / 1000000 * 0.30);
            }
          }
          break;
        } catch (error: any) {
          if (cleanApiKey && (error.status === 400 || error.status === 403 || (error.message && (error.message.includes("API_KEY_INVALID") || error.message.toLowerCase().includes("key"))))) {
             if (matches.length > 0 && !externalLLM) {
                 const bestArticleInfo = matches[0];
                 const bestArticle = git_kb.find((a: any) => a.id === bestArticleInfo.id);
                 if (bestArticle) {
                     fullText = bestArticle.content;
                     summaryText = "Найдено совпадение в локальном справочнике.";
                     note = "Примечание: Внешний ИИ недоступен из-за недействительного ключа API. Показан ответ из локальной базы знаний.";
                     break;
                 }
             }
             fullText = "Введите в настройках Ваш ключ API (внешний ИИ недоступен из-за проблем с ключом).";
             break;
          }
          if (retries > 1 && (error.status === 503 || (error.message && error.message.includes("503")))) {
            retries--;
            await new Promise(resolve => setTimeout(resolve, 2000));
            continue;
          }
          if (error.status === 429 || error.status === "RESOURCE_EXHAUSTED" || (error.message && (error.message.includes("429") || error.message.includes("quota") || error.message.includes("RESOURCE_EXHAUSTED")))) {
             if (externalLLM) {
                 fullText = "Сервис ИИ временно перегружен. Внешний запрос не удался. Пожалуйста, попробуйте позже.";
                 break;
             }
             if (matches.length > 0 && !externalLLM) {
                 const bestArticleInfo = matches[0];
                 const bestArticle = git_kb.find((a: any) => a.id === bestArticleInfo.id);
                 if (bestArticle) {
                     fullText = bestArticle.content;
                     summaryText = "Найдено совпадение в локальном справочнике.";
                     note = "Примечание: AI временно недоступен из-за лимитов, показан ответ из базы знаний.";
                     break;
                 }
             }
             fullText = "Сервис ИИ временно перегружен (превышен лимит запросов). Пожалуйста, подождите немного или воспользуйтесь базой знаний напрямую.\n\n***Информация требует подтверждения.***";
             break;
          }
          
          // For any other error, fallback to knowledge base if available
          if (matches.length > 0 && !externalLLM) {
             const bestArticleInfo = matches[0];
             const bestArticle = git_kb.find((a: any) => a.id === bestArticleInfo.id);
             if (bestArticle) {
                 fullText = bestArticle.content;
                 summaryText = "Найдено совпадение в локальном справочнике.";
                 note = "Примечание: Внешний ИИ недоступен из-за технической ошибки. Показан ответ из локальной базы знаний.";
                 break;
             }
          }
          
          fullText = "Произошла ошибка при обращении к внешнему ИИ: " + (error.message || "Неизвестная ошибка");
          break;
        }
      }


      res.json({
        answer: fullText,
        summary: summaryText,
        sources: matches.slice(0, 3), // Return top 3 matched documents
        cost: cost,
        demoApiUsed: !cleanApiKey && cost > 0,
        note: note
      });

    } catch (error: any) {
      console.error("Gemini API error:", error);
      res.status(500).json({
        error: "Произошла ошибка при обработке запроса ИИ",
        details: error.message || "Unknown error"
      });
    }
  });

  // Local semantic-like keyword overlap matcher
  function searchKB(query: string) {
    const stopWords = new Set(["как", "что", "это", "для", "про", "так", "где", "зачем", "почему", "git", "гит", "работать", "сделать", "настроить", "задать", "создать"]);
    const rawWords = query.toLowerCase()
      .replace(/[.,\/#!$%\^&\*;:{}=\-_`~()?]/g, " ")
      .split(/\s+/)
      .filter(w => w.length > 2 && !stopWords.has(w)); // Exclude very short grammatical particles and stop words

    if (rawWords.length === 0) {
      return { matches: [], context: "" };
    }

    // Expand query with synonyms for Git concepts
    const synonymsMap: Record<string, string[]> = {
      "отменить": ["отмена", "вернуть", "revert", "reset", "restore", "назад", "ошибка", "передумал"],
      "закоммитить": ["коммит", "commit", "сохранить", "запись"],
      "ветка": ["branch", "бранч", "свитч", "switch", "checkout", "перейти", "новая"],
      "слияние": ["мерж", "merge", "объединить", "конфликт", "влить"],
      "отправить": ["пуш", "push", "запушить", "сервер", "удаленный", "remote"],
      "скачать": ["пулл", "pull", "fetch", "забрать", "сервер", "обновить"],
      "добавить": ["add", "индекс", "стейджинг", "staging", "файл"],
      "начать": ["init", "клон", "clone", "создать", "репозиторий"]
    };

    const searchTerms = new Set<string>();
    rawWords.forEach(w => {
      searchTerms.add(w);
      if (w.length > 4) {
        searchTerms.add(w.substring(0, w.length - 1)); // basic stemming
        searchTerms.add(w.substring(0, w.length - 2));
      }
      for (const [key, syns] of Object.entries(synonymsMap)) {
        if (key.includes(w) || w.includes(key) || w.substring(0, w.length - 2) === key.substring(0, key.length - 2)) {
          syns.forEach(s => searchTerms.add(s));
        }
      }
    });

    const words = Array.from(searchTerms);

    const ranked = git_kb.map(article => {
      let score = 0;
      const titleLower = article.title.toLowerCase();
      const contentLower = article.content.toLowerCase();
      const categoryLower = article.category.toLowerCase();
      const tagsLower = article.tags.join(" ").toLowerCase();

      words.forEach(word => {
        if (word.length < 3) return; // skip too short terms from stemming
        // Boost scores based on exact matches of key terms
        if (titleLower.includes(word)) score += 15;
        if (tagsLower.includes(word)) score += 10;
        if (categoryLower.includes(word)) score += 5;
        
        // Count occurrences in description/content text
        const escapedWord = word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const regex = new RegExp(escapedWord, 'gi');
        const matchesCount = (contentLower.match(regex) || []).length;
        score += Math.min(matchesCount * 2, 20); // Cap the body score to avoid length bias
      });

      return { article, score };
    });

    const matches = ranked
      .filter(item => item.score > 0)
      .sort((a, b) => b.score - a.score);

    const filteredMatches = matches.filter(m => m.score >= 3);

    const topMatches = filteredMatches.slice(0, 4); // Include top 4 to give Gemini more context
    const context = topMatches.map(m => {
      return `[Раздел: ${m.article.category} | Название: ${m.article.title}]\n${m.article.content}`;
    }).join("\n\n---\n\n");

    return {
      matches: topMatches.map(m => ({
        id: m.article.id,
        title: m.article.title,
        category: m.article.category,
        score: m.score
      })),
      context
    };
  }

  // Vite dev server vs static build
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
