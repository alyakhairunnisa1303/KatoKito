const fs=require('fs');
let s=fs.readFileSync('src/data/legacyMarkup.ts','utf8');
const bedahIdx = s.indexOf('id=\\\"bedahInput\\\"');
console.log(s.slice(bedahIdx-120, bedahIdx+260));
