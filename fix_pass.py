import re

with open('src/App.tsx', 'r', encoding='utf-8') as f:
    content = f.read()

old_code = '''                                  <div className="flex flex-col gap-2 pt-3">
                                    {/* Fake hidden fields to defeat password managers */}
                                    <input type="text" name="fakeusernameremembered" style={{display: 'none'}} />
                                    <input type="password" name="fakepasswordremembered" style={{display: 'none'}} />
                                    
                                    <input 
                                      type="password"
                                      name="gemini_api_key_field"
                                      autoComplete="new-password"
                                      data-lpignore="true"
                                      data-1p-ignore="true"
                                      spellCheck="false"
                                      value={apiKey} 
                                      onChange={(e) => setApiKey(e.target.value)}
                                      placeholder="AIzaSy..."
                                      className="w-full bg-[var(--bg-card)] border border-[var(--border-main)] text-[var(--text-main)] rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-[var(--accent)] transition-colors"
                                    />'''

new_code = '''                                  <div className="flex flex-col gap-2 pt-3">
                                    <input 
                                      type="text"
                                      autoComplete="off"
                                      data-lpignore="true"
                                      data-1p-ignore="true"
                                      spellCheck="false"
                                      style={{ WebkitTextSecurity: 'disc' }}
                                      value={apiKey} 
                                      onChange={(e) => setApiKey(e.target.value)}
                                      placeholder="AIzaSy..."
                                      className="w-full bg-[var(--bg-card)] border border-[var(--border-main)] text-[var(--text-main)] rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-[var(--accent)] transition-colors"
                                    />'''

content = content.replace(old_code, new_code)

with open('src/App.tsx', 'w', encoding='utf-8') as f:
    f.write(content)
