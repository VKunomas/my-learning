import fs from 'fs';
let content = fs.readFileSync('src/App.tsx', 'utf-8');

const toggleTarget = `<div className="w-11 h-6 bg-[var(--bg-card-hover)] rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-[#2962FF] peer-checked:after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#2962FF] peer-disabled:opacity-50 border border-[var(--border-main)]"></div>`;

// Use standard minimal toggle
const toggleReplacement = `<div className="w-11 h-6 bg-[var(--border-main)] rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#2962FF] peer-disabled:opacity-50"></div>`;

content = content.replace(toggleTarget, toggleReplacement);

fs.writeFileSync('src/App.tsx', content);
