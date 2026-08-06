const fs = require('fs');
let code = fs.readFileSync('src/App.tsx', 'utf8');
const lines = code.split('\n');
const start = lines.findIndex(l => l.includes('const handleAskQuestion = async'));
const end = start + 50;
console.log(lines.slice(start, end).join('\n'));
