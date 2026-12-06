import fs from "node:fs";
const names=["fr.json","en.json","fr-pool.json","en-pool.json","fr-guesses.json","en-guesses.json","daily-calendar.json","fr-inflected.json","en-inflected.json"];
const data=names.map(name=>JSON.parse(fs.readFileSync("web/data/"+name,"utf8").replace(/^\uFEFF/,"")));
const modules=["engine","selection","quickfire","i18n","dialogs","app"].map(name=>fs.readFileSync("web/js/"+name+".mjs","utf8").replace(/^import .*;\r?\n/gm,"").replace(/^export /gm,"")).join("\n");
const js='window.MOTMIX_DATA='+JSON.stringify(data).replaceAll("<","\\u003c")+";\n"+modules.replaceAll('href="./data/licenses/','href="./web/data/licenses/');
const css=fs.readFileSync("web/style.css","utf8");
let html=fs.readFileSync("web/index.html","utf8").replace('<link rel="stylesheet" href="./style.css">',()=>"<style>"+css+"</style>").replace('<script type="module" src="./js/app.mjs"></script>',()=>"<script type=\"module\">\n"+js.replace(/<\/script/gi,"<\\/script")+"\n</script>").replace('<link rel="manifest" href="./manifest.webmanifest">',"").replace('href="./icon.svg"','href="data:image/svg+xml;base64,'+fs.readFileSync("web/icon.svg").toString("base64")+'"').replace('href="./icons/icon-192.png"','href="./web/icons/icon-192.png"').replace('href="./" class="brand"','href="./Play-MotMix.html" class="brand"');
fs.writeFileSync("Play-MotMix.html",html);
console.log("Standalone playable file:",(Buffer.byteLength(html)/1024/1024).toFixed(2),"MiB");
