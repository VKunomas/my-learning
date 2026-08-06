import re

with open('src/App.tsx', 'r', encoding='utf-8') as f:
    content = f.read()

# The original block:
#                  })()}
#                </div>
#              </div>
#
#              <div className="mt-auto h-16 md:h-20 px-4 py-2 flex flex-col justify-center bg-[#2A2E39] rounded-2xl text-[#D1D4DC] shrink-0">
#                <p className="text-[10px] font-black text-[#1E53E5] tracking-widest uppercase mb-1">
#                  Мониторинг
#                </p>
#                <p className="text-xs leading-snug font-medium italic line-clamp-2">
#                  "В случае ошибки можно все откатить. Главное — не паниковать."
#                </p>
#              </div>

# Move it inside the overflow-y-auto:
search = """                  })()}
                </div>
              </div>

              <div className="mt-auto h-16 md:h-20 px-4 py-2 flex flex-col justify-center bg-[#2A2E39] rounded-2xl text-[#D1D4DC] shrink-0">"""

replacement = """                  })()}

                  <div className="mt-10 h-16 md:h-20 px-4 py-2 flex flex-col justify-center bg-[#2A2E39] rounded-2xl text-[#D1D4DC] shrink-0">"""

# And we need to remove the closing div of the parent from above and add it below
content = content.replace(search, replacement)

# Now find where to close the div.
search2 = """                <p className="text-xs leading-snug font-medium italic line-clamp-2">
                  "В случае ошибки можно все откатить. Главное — не паниковать."
                </p>
              </div>
              </div>"""

replacement2 = """                <p className="text-xs leading-snug font-medium italic line-clamp-2 text-[#1E53E5]">
                  "В случае ошибки можно все откатить. Главное — не паниковать."
                </p>
              </div>
                </div>
              </div>"""

content = content.replace(search2, replacement2)

with open('src/App.tsx', 'w', encoding='utf-8') as f:
    f.write(content)
