const fs=require('fs');
let s=fs.readFileSync('src/data/legacyMarkup.ts','utf8');
const i = s.indexOf('Saku Adat</h3>');
console.log(s.slice(i, i+360));
