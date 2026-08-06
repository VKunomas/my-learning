import re

with open('src/App.tsx', 'r', encoding='utf-8') as f:
    content = f.read()

# Fix llmRequestsCount display
content = content.replace("<span>Бесплатных запросов: {llmRequestsCount}/10</span>", "<span>Бесплатных запросов: {Math.min(llmRequestsCount, 10)}/10</span>")

# Fix switch disabled state
switch_html = """                              <input 
                                type="checkbox" 
                                checked={allowExternal} 
                                onChange={(e) => {
                                  
                                  setAllowExternal(e.target.checked);
                                }} 
                                
                                className="sr-only peer" 
                              />"""

new_switch_html = """                              <input 
                                type="checkbox" 
                                checked={allowExternal} 
                                onChange={(e) => {
                                  
                                  setAllowExternal(e.target.checked);
                                }} 
                                disabled={!apiKey && llmRequestsCount >= 10}
                                className="sr-only peer disabled:opacity-50" 
                              />"""

content = content.replace(switch_html, new_switch_html)

with open('src/App.tsx', 'w', encoding='utf-8') as f:
    f.write(content)
