const fs=require('fs');
let s=fs.readFileSync('src/components/legacyExperience.ts','utf8');
s = s.replace('const alt = result.saran_kalimat_minang || result.kalimat_alternatif || "";','const alt = result.saran_kalimat_minang || "";');
s = s.replace('const alt = result.saran_kalimat_minang || result.kalimat_alternatif;','const alt = result.saran_kalimat_minang || "";');
s = s.replace(`      btn.textContent = "Tersimpan �o"";
      btn.classList.add("is-done");
      btn.setAttribute("disabled", "true");`,
`      if (btn) { btn.textContent = "Tersimpan ✓"; btn.classList.add("is-done"); btn.setAttribute("disabled", "true"); }`);
fs.writeFileSync('src/components/legacyExperience.ts', s);
console.log('ok');
