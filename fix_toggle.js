import fs from 'fs';

let content = fs.readFileSync('src/App.tsx', 'utf-8');

const target = `after:bg-[#2962FF] peer-checked:after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#2962FF]`;
const replacement = `after:bg-[var(--text-main)] peer-checked:after:bg-[#1E222D] after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#3b82f6]`;

// wait, the user said: "чёрный синим". If I make it #1E222D, it will be black.
// Let's use blue! #2962FF for thumb, and lighter #8cb4ff for track.
const replacement2 = `after:bg-[var(--text-muted)] peer-checked:after:bg-[#2962FF] after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#8cb4ff]`;

// actually, maybe they meant the dark theme colors? Let's use #1948CC and #3b82f6
const replacement3 = `after:bg-[var(--text-muted)] peer-checked:after:bg-[#1948CC] after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#60A5FA]`;

content = content.replace(target, replacement3);

fs.writeFileSync('src/App.tsx', content);
