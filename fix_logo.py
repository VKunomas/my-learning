with open('src/App.tsx', 'r', encoding='utf-8') as f:
    content = f.read()

target = """            <div className="flex items-center justify-center text-[var(--accent)]">
              <Terminal className="h-5 w-5 md:h-6 md:w-6" strokeWidth={2} />
            </div>
            <span className="text-base md:text-lg font-black tracking-tighter flex items-center whitespace-nowrap">
              <span className="text-[var(--accent)] text-[16px] md:text-[20px] mr-1 md:mr-2">Git</span>
              <span className="text-[var(--text-muted)] text-[14px] md:text-[16px] ml-0.5 md:ml-1">для джунов</span>
            </span>"""

replacement = """            <div className="flex items-center justify-center text-[#2962FF]">
              <Terminal className="h-5 w-5 md:h-6 md:w-6" strokeWidth={2} />
            </div>
            <span className="text-base md:text-lg font-black tracking-tighter flex items-center whitespace-nowrap">
              <span className="text-[#2962FF] text-[16px] md:text-[20px] mr-1 md:mr-2">Git</span>
              <span className="text-[var(--text-muted)] text-[14px] md:text-[16px] ml-0.5 md:ml-1">для джунов</span>
            </span>"""

if target in content:
    content = content.replace(target, replacement)
    with open('src/App.tsx', 'w', encoding='utf-8') as f:
        f.write(content)
    print("Success")
else:
    print("Target not found")
