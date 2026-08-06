import re

with open('server.ts', 'r', encoding='utf-8') as f:
    content = f.read()

old_req = """  app.post("/api/consult", async (req, res) => {
    const { question, externalLLM, iteration } = req.body;"""
new_req = """  app.post("/api/consult", async (req, res) => {
    const { question, externalLLM, iteration, previousAnswer } = req.body;"""
content = content.replace(old_req, new_req)

old_instr1 = """      if (question.includes("Мне нужно больше практических примеров")) {
          const iterText = iteration && iteration > 1 ? `\\nВНИМАНИЕ: Это запрос дополнительных примеров (итерация ${iteration}). Дай СОВЕРШЕННО НОВЫЕ примеры, которые с высокой вероятностью еще не упоминались.` : "";"""
new_instr1 = """      if (question.includes("Мне нужно больше практических примеров")) {
          const iterText = iteration && iteration > 1 ? `\\nВНИМАНИЕ: Это запрос дополнительных примеров (итерация ${iteration}). Дай СОВЕРШЕННО НОВЫЕ примеры, отличные от тех, что ты давал ранее.\\n\\nТВОЙ ПРЕДЫДУЩИЙ ОТВЕТ (ДЛЯ ИЗБЕЖАНИЯ ПОВТОРОВ):\\n${previousAnswer}\\n\\nНАПИШИ НОВЫЕ ПРИМЕРЫ.` : "";"""
content = content.replace(old_instr1, new_instr1)

old_instr2 = """      } else if (externalLLM) {
          const iterText = iteration && iteration > 1 ? `\\nВНИМАНИЕ: Это запрос дополнительной информации (итерация ${iteration}). Раскрой СОВЕРШЕННО НОВЫЕ аспекты, продвинутые темы и нюансы, которые с высокой вероятностью еще не упоминались.` : "";"""
new_instr2 = """      } else if (externalLLM) {
          const iterText = iteration && iteration > 1 ? `\\nВНИМАНИЕ: Это запрос дополнительной информации (итерация ${iteration}). Раскрой СОВЕРШЕННО НОВЫЕ аспекты, продвинутые темы и нюансы, отличные от тех, что ты давал ранее.\\n\\nТВОЙ ПРЕДЫДУЩИЙ ОТВЕТ (ДЛЯ ИЗБЕЖАНИЯ ПОВТОРОВ):\\n${previousAnswer}\\n\\nНАПИШИ НОВУЮ ИНФОРМАЦИЮ.` : "";"""
content = content.replace(old_instr2, new_instr2)

with open('server.ts', 'w', encoding='utf-8') as f:
    f.write(content)
