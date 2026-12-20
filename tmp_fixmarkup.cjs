const fs=require('fs');
let s=fs.readFileSync('src/data/legacyMarkup.ts','utf8');
function r(label,a,b){ if(s.includes(b)){console.log('skip',label); return;} const i=s.indexOf(a); if(i<0){ console.error('MISS:'+label); return; } s=s.slice(0,i)+b+s.slice(i+a.length); console.log('ok',label); }
const E=(x)=>x.replaceAll('"','\\\"');

// bedah (the actual in file uses \" in source but also we need to handle the current form)
r('bedah-form',
  E('<label class="fld full"><span>Ungkapan / pituah</span><textarea id="bedahInput" rows="3" placeholder="Contoh: Anak dipangku, kamanakan dibimbiang" required></textarea></label>\n                        <div class="fld" style="grid-column:1/-1"><button class="btn" type="submit" id="bedahSubmit">Bedah maknanya</button></div>'),
  E('<label class="fld full"><span>Ungkapan / pituah</span><textarea id="bedahInput" rows="3" placeholder="Contoh: Anak dipangku, kamanakan dibimbiang" required aria-describedby="bedahHelp"></textarea></label>\n                        <p class="helper-text full" id="bedahHelp" style="grid-column:1/-1;margin-top:-6px">Bisa petatah, sindiran halus, atau pesan WA. KatoKito menjaga makna tetap pada kurasi.</p>\n                        <div class="fld full form-actions" style="grid-column:1/-1"><button class="btn" type="submit" id="bedahSubmit">Bedah maknanya</button><span class="helper-text" id="bedahStatus" aria-live="polite">Cocok untuk cek makna sebelum membalas.</span></div>'));
// saku
r('saku',
  E('<p class="app-note">Kalimat dan kosakata tersimpan di browser ini (localStorage).</p>\n            <div class="mastery" id="mastery"></div>\n            <div id="sakuList"></div>'),
  E('<p class="app-note">Kalimat dan kosakata tersimpan di browser ini (localStorage). Tidak dikirim ke server.</p>\n            <div class="saku-tools">\n              <input id="sakuSearch" type="search" placeholder="Cari kalimat/kosakata..." aria-label="Cari Saku Adat">\n              <select id="sakuFilter" aria-label="Filter Saku Adat">\n                <option value="all">Semua</option>\n                <option value="kalimat">Kalimat</option>\n                <option value="kosakata">Kosakata</option>\n                <option value="Kato Mandaki">Kato Mandaki</option>\n                <option value="Kato Manurun">Kato Manurun</option>\n                <option value="Kato Mandata">Kato Mandata</option>\n                <option value="Kato Malereang">Kato Malereang</option>\n              </select>\n            </div>\n            <div class="mastery" id="mastery"></div>\n            <div id="sakuList"></div>'));
fs.writeFileSync('src/data/legacyMarkup.ts', s);
console.log('done');
