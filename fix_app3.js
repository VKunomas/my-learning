import fs from 'fs';

let content = fs.readFileSync('src/App.tsx', 'utf-8');

content = content.replace(
  '    setIsExternalLoading(!!opts?.externalLLM);',
  '    const useExternalLLM = opts?.externalLLM !== undefined ? (opts.externalLLM && allowExternal) : allowExternal;\n    setIsExternalLoading(useExternalLLM);'
);

content = content.replace(
  '    if (isKeyEmpty && llmRequestsCount >= 3 && opts?.externalLLM) {',
  '    if (isKeyEmpty && llmRequestsCount >= 3 && useExternalLLM) {'
);

fs.writeFileSync('src/App.tsx', content);
console.log('Successfully updated App.tsx');
