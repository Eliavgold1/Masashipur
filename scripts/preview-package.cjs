const fs=require('node:fs'),path=require('node:path');const target=path.resolve('preview');fs.mkdirSync(target,{recursive:true});
for(const file of ['index.html','battle-scenes.html','game-feel.js','app.js','crew.js','deck.js','deck.css','study-content.js','study.js','v3.js','v3.css','adventure.js','academy.js','arabic-tutor.js','inspiration.js','sw.js','manifest.webmanifest','README.md','THIRD_PARTY_NOTICES.md'])fs.copyFileSync(file,path.join(target,file));
fs.cpSync('assets',path.join(target,'assets'),{recursive:true});
console.log('Static preview prepared in preview/; serve over HTTP, including at /voyage-log/.');
