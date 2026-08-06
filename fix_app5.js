import fs from 'fs';
let content = fs.readFileSync('src/App.tsx', 'utf-8');
content = content.replace(
  '    if (isKeyEmpty && llmRequestsCount >= 3 && useExternalLLM) {',
  '    if (isKeyEmpty && llmRequestsCount >= 3 && (useExternalLLM || opts?.externalLLM)) {'
);
fs.writeFileSync('src/App.tsx', content);
console.log('Fixed useExternalLLM check for demo exhausted.');
