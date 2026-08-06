import fs from 'fs';
let content = fs.readFileSync('src/index.css', 'utf-8');

// Dark theme
content = content.replace('--accent: #2B3B66;', '--accent: #2962FF;');
content = content.replace('--text-accent: #2B3B66;', '--text-accent: #2962FF;');
content = content.replace('--accent-hover: rgba(43, 59, 102, 0.3);', '--accent-hover: rgba(41, 98, 255, 0.15);');

// Light theme
content = content.replace('--accent: #3b82f6;', '--accent: #2962FF;');
content = content.replace('--text-accent: #3b82f6;', '--text-accent: #2962FF;');
content = content.replace('--accent-hover: rgba(59, 130, 246, 0.1);', '--accent-hover: rgba(41, 98, 255, 0.1);');

fs.writeFileSync('src/index.css', content);
