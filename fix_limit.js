import fs from 'fs';
let content = fs.readFileSync('src/App.tsx', 'utf-8');

content = content.replace('setLlmRequestsCount(prev => Math.min(prev + 1, 3));', 'setLlmRequestsCount(prev => Math.min(prev + 1, 10));');
content = content.replace('{Math.min(llmRequestsCount, 3)}/3', '{Math.min(llmRequestsCount, 10)}/10');

fs.writeFileSync('src/App.tsx', content);
