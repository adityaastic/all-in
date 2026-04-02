const fs = require('fs');

const toolPage = fs.readFileSync('src/pages/ToolPage.tsx', 'utf-8');

const regex = /"([a-z0-9\-]+)"/g;
const toolPageTools = new Set();
let match;
while ((match = regex.exec(toolPage)) !== null) {
  toolPageTools.add(match[1]);
}

const toolsData = fs.readFileSync('src/data/toolsData.ts', 'utf-8');
const regex2 = /id:\s*"([a-z0-9\-]+)"/g;
const allTools = new Set();
while ((match = regex2.exec(toolsData)) !== null) {
  allTools.add(match[1]);
}

const comingSoon = [];
for (let id of allTools) {
  if (!toolPageTools.has(id)) {
    // some IDs might be category ids, so let's ignore known category ids
    const categories = ['text-writing', 'ai-writing', 'design-studio', 'image-tools', 'pdf-tools', 'seo-tools', 'backlink-tools', 'tracking-tools', 'calculators', 'financial-calculators', 'health-calculators', 'math-calculators', 'other-calculators', 'converter', 'code-minifiers-beautifiers', 'online-formatters', 'code-viewers-editors', 'encoders-decoders', 'online-validators'];
    if (!categories.includes(id)) {
      comingSoon.push(id);
    }
  }
}

console.log(JSON.stringify(comingSoon, null, 2));
