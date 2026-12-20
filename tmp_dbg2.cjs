const fs=require('fs');
let s=fs.readFileSync('src/data/legacyMarkup.ts','utf8');
const i = s.indexOf('id=\\\"evalResult\\\"');
console.log(s.slice(i-60, i+180));
