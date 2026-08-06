import fs from 'fs';
let content = fs.readFileSync('src/App.tsx', 'utf-8');

// fix limit 3 to 10
content = content.replace('llmRequestsCount >= 3 && !apiKey', 'llmRequestsCount >= 10 && !apiKey');
content = content.replace('llmRequestsCount >= 3 && opts?.externalLLM', 'llmRequestsCount >= 10 && opts?.externalLLM');
content = content.replace('llmRequestsCount >= 3 && (useExternalLLM || opts?.externalLLM)', 'llmRequestsCount >= 10 && opts?.externalLLM');
content = content.replace('Демо запросы 3/3 израсходованы', 'Достигнут лимит в 10 бесплатных запросов');
content = content.replace('disabled={!apiKey && llmRequestsCount >= 3}', 'disabled={!apiKey && llmRequestsCount >= 10}');

// fix toggle back to default tailwind
const toggleTarget = `<div className="w-11 h-6 bg-[var(--bg-card-hover)] rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[var(--toggle-track-checked)] peer-checked:after:bg-[var(--toggle-thumb-checked)] peer-disabled:opacity-50 border border-[var(--border-main)]"></div>`;
const toggleReplacement = `<div className="w-11 h-6 bg-[var(--bg-card-hover)] rounded-full peer peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-[#2962FF] peer-checked:after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#2962FF] peer-disabled:opacity-50 border border-[var(--border-main)]"></div>`;
content = content.replace(toggleTarget, toggleReplacement);

fs.writeFileSync('src/App.tsx', content);
