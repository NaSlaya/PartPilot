import fs from 'node:fs';
import vm from 'node:vm';
const read = file => fs.readFileSync(file, 'utf8').replace(/\r\n/g,'\n');
const template=read('assets/partpilot.html');
const marker='<!-- PARTPILOT_MODULES -->';
const desktop='__PARTPILOT_DIRECTORY_PACKS__';
if (template.split(marker).length!==2) throw Error('Missing or duplicated module marker.');
const js = value => JSON.stringify(value).replace(/</g,'\\u003c');
const script = body => '<script>\n'+body+'\n</script>';
const context={window:{}};
vm.runInNewContext(read('assets/hardware-database.js'),context,{timeout:3000});
const db=context.window.PARTPILOT_HARDWARE_DB;
// Omit long research notes and sources from the WebView. The upstream files remain unchanged.
for(const item of [...db.cpus,...db.gpus]) {
  for(const prop of ['specificationSources','specificationNotes','clockSourceRefs','clockNotes']) delete item[prop];
}
const preset=JSON.parse(read('assets/parts-presets.json'));
for(const gpu of db.gpus) {
  const min=preset.find(x=>x.type==='gpu' && x.name===gpu.name)?.minPsu;
  if(min) gpu.minPsu=min;
}
const ranking=read('assets/price-ranking.js');
if(!ranking.includes('PartPilot price ranking:')||!ranking.includes('PartPilotPriceRanking')) throw Error('Missing price ranking module.');
const modules=[
  'window.PARTPILOT_DESKTOP='+desktop+';\nwindow.PARTPILOT_PRESETS='+js(preset)+';\nwindow.PARTPILOT_HARDWARE_DB='+js(db)+';',
  read('assets/desktop-search.js'),
  'window.PartPilotDirectory.attachRatings(window.PARTPILOT_HARDWARE_DB);',
  read('assets/hardware-engine.js'),ranking,read('assets/retailer-offer.js'),read('assets/catalogue-ui.js'),read('assets/live-prices.js')
].map(script).join('\n');
const html=template.replace(marker,()=>modules);
const [start,end]=html.split(desktop);
const output='// Generated from assets/ by scripts/generate-html.mjs. Do not edit directly.\n'+
  'const pack = JSON.stringify(require("./catalogue/desktop.json")).replace(/</g, "\\\\u003c");\n'+
  'export const partPilotHtml = '+JSON.stringify(start)+' + pack + '+JSON.stringify(end)+';\n';
const complete=start+js(JSON.parse(read('catalogue/desktop.json')))+end;
for(const m of complete.matchAll(/<script>([\s\S]*?)<\/script>/g)) new vm.Script(m[1]);
if(process.argv.includes('--check')) {
  if (read('partpilotHtml.ts')!==output) throw Error('Regenerate partpilotHtml.ts');
} else fs.writeFileSync('partpilotHtml.ts',output);
const preview=process.argv.indexOf('--preview');
if(preview>0) fs.writeFileSync(process.argv[preview+1],complete);
console.log('PartPilot HTML with catalogue:',Buffer.byteLength(complete),'bytes');
