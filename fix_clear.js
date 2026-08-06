import fs from 'fs';
let content = fs.readFileSync('src/App.tsx', 'utf-8');

const target = `  useEffect(() => {
    localStorage.setItem("llmRequestsCount", "0");
    setLlmRequestsCount(0);
  }, []);`;

content = content.replace(target, '');

fs.writeFileSync('src/App.tsx', content);
