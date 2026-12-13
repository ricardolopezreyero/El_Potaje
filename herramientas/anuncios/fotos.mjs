// RLR · El Potaje · toma la foto de los 6 anuncios en 9:16 (Stories y Reels) y 4:5 (Feed)
// Uso: python3 -m http.server 8850 --directory herramientas/anuncios  y luego  node herramientas/anuncios/fotos.mjs <carpeta-salida>
import { chromium } from 'playwright';
const out=process.argv[2];
const b=await chromium.launch({channel:'chrome',headless:true});
const d=JSON.parse(await (await fetch('http://localhost:8850/anuncios.json')).text());
for(const a of d.anuncios)for(const [f,w,h,suf] of [['story',1080,1920,'historia-9x16'],['feed',1080,1350,'feed-4x5']]){
  const p=await b.newPage({viewport:{width:w,height:h},deviceScaleFactor:1});
  await p.goto(`http://localhost:8850/plantilla.html?n=${a.n}&f=${f}`);await p.waitForSelector('body[data-listo]');await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(200);
  const nom=`ep-${String(a.n).padStart(2,'0')}-${a.slug}-${suf}.png`;await p.screenshot({path:`${out}/${nom}`,clip:{x:0,y:0,width:w,height:h}});console.log(nom);await p.close();}
await b.close();
