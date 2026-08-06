import re

with open('src/App.tsx', 'r', encoding='utf-8') as f:
    content = f.read()

# Fix the Git Logo color
target_logo = """            <div className="flex items-center justify-center text-[var(--accent)]">
              <Terminal className="h-5 w-5 md:h-6 md:w-6" strokeWidth={2} />
            </div>
            <span className="text-base md:text-lg font-black tracking-tighter flex items-center whitespace-nowrap">
              <span className="text-[var(--accent)] text-[16px] md:text-[20px] mr-1 md:mr-2">Git</span>"""
replacement_logo = """            <div className="flex items-center justify-center text-[#2962FF]">
              <Terminal className="h-5 w-5 md:h-6 md:w-6" strokeWidth={2} />
            </div>
            <span className="text-base md:text-lg font-black tracking-tighter flex items-center whitespace-nowrap">
              <span className="text-[#2962FF] text-[16px] md:text-[20px] mr-1 md:mr-2">Git</span>"""
content = content.replace(target_logo, replacement_logo)

# Fix the Toggle Switch
target_toggle = """after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[var(--accent)]"""
replacement_toggle = """after:bg-[#2962FF] peer-checked:after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#2962FF]"""
content = content.replace(target_toggle, replacement_toggle)

with open('src/App.tsx', 'w', encoding='utf-8') as f:
    f.write(content)
