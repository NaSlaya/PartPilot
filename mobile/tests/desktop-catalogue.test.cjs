const test=require('node:test');
const assert=require('node:assert/strict');
const vm=require('node:vm');
const fs=require('node:fs');
const path=require('node:path');
const ts=require('typescript');
const root=path.resolve(__dirname,'..');
const read=f=>fs.readFileSync(path.join(root,f),'utf8');
const data=JSON.parse(read('catalogue/desktop.json'));
const source=ts.transpileModule(read('partpilotHtml.ts'),{compilerOptions:{
  target:ts.ScriptTarget.ES2022,module:ts.ModuleKind.CommonJS
}}).outputText;
const app={exports:{},require:name=>{assert.equal(name,'./catalogue/desktop.json');return data;}};
vm.runInNewContext(source,app,{timeout:3000});
const html=app.exports.partPilotHtml;
const scripts=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>new vm.Script(m[1]));
const context=vm.createContext({window:{},console,atob,Blob,Response,DecompressionStream,URL});
for(const script of scripts.slice(0,-1)) script.runInContext(context,{timeout:3000});
const {PartPilotDirectory:catalogue,PartPilotEngine:engine}=context.window;

test('the actual mobile bundle loads the desktop database, pricing, account and planner integrations',()=>{
  assert.ok(context.window.PartPilotPriceRanking);
  assert.match(html,/donationCheckout/);
  assert.match(html,/donations\/leaderboard/);
  assert.match(html,/prepareUpgradeCheck/);
  assert.match(html,/bindCatalogue\(document.getElementById\('product'\)/);
  assert.equal((html.match(/function setupAutocomplete\(/g)||[]).length,1);
  assert.ok(!html.includes('<!-- PARTPILOT_MODULES -->'));
  assert.ok(!html.includes('__PARTPILOT_DIRECTORY_PACKS__'));
});
test('every pack decodes, has matching totals, source labels and distinct selectable names',async()=>{
  let total=0;
  assert.equal(Object.keys(data.packs).length,21);
  for(const [type,pack] of Object.entries(data.packs)){
    assert.ok(html.includes('id="'+type+'"'),type);
    const rows=await catalogue.group(type);
    assert.equal(rows.length,pack.count);
    const names=new Set();
    for(const r of rows) {
      assert.ok(r.name.trim() && catalogue.niceSource(r.mask));
      assert.doesNotMatch(r.name,/\b(laptop|notebook|so[- ]?dimm|engineering sample)\b/i);
      names.add(r.name.toLowerCase());
    }
    assert.equal(names.size,rows.length,type);
    total+=rows.length;
  }
  assert.equal(total,data.total);
  assert.equal(total+data.stats.excluded+data.stats.merged,data.stats.input);
  assert.ok(total>60000);
});
test('1660 variants are searchable in both selectors without merging distinct chips',async()=>{
  for(const type of ['gpu','all']){
    const result=await catalogue.search('1660',type);
    assert.equal(result.items[0].name,'NVIDIA GeForce GTX 1660');
    for(const suffix of [' Ti',' SUPER'])assert.ok(result.items.some(x=>x.name==='NVIDIA GeForce GTX 1660'+suffix));
  }
  const base=await catalogue.search('gtx1660','gpu');
  assert.equal(base.items[0].name,'NVIDIA GeForce GTX 1660');
  assert.ok(base.items.every(x=>!/1660\s*(Ti|SUPER)/i.test(x.name)));
  const card=(await catalogue.search('MSI 1660 super','gpu')).items[0];
  assert.equal(card.chip,'NVIDIA GeForce GTX 1660 SUPER');
  assert.equal(await catalogue.lookup('gpu','1660'),null);
  const ti=await catalogue.lookup('gpu','NVIDIA GeForce GTX 1660 Ti');
  assert.equal(ti.chip,'');
  assert.equal(ti.benchmark.device,'NVIDIA GeForce GTX 1660 Ti');
});
test('RAM kit size, storage capacity and exact MPN searches retain variants',async()=>{
  const memory=await catalogue.search('DDR5 6000 Corsair 32GB','ram');
  assert.ok(memory.total>1);
  assert.ok(memory.items.every(x=>!/\b64\s*GB\b/i.test(x.name)));
  for(const capacity of ['1TB','2TB','4TB']){
    const drive=await catalogue.search('990 pro '+capacity,'storage');
    assert.ok(drive.items[0].name.includes(capacity));
  }
  assert.equal((await catalogue.search('KF556C36BBEK2-128','all')).items[0].mpn,'KF556C36BBEK2-128');
  assert.equal((await catalogue.search('GTX 1660','thermal')).total,0);
});
test('scores require catalogue evidence and unknown baselines cannot seed a ranking',()=>{
  for(const type of ['cpu','gpu']) {
    const matched=engine.database[type+'s'].filter(x=>x.catalogueMatch);
    assert.ok(matched.length>=20);
    assert.ok(matched.every(x=>x.catalogueMatch===data.links[type][x.name]&&Number.isFinite(x.score)));
  }
  const rows=engine.database.gpus;
  rows.push({name:'Unrated test card',productSegment:'desktop',researchStatus:'researched',desktopEligibility:'desktop_card'});
  try {
    for (const name of ['1660','Unrated test card','Unlisted card']) {
      assert.equal(engine.analyse({gpu:name},['GPU']).recommendedUpgrades.length,0);
    }
  } finally {rows.pop();}
});
test('a known power supply excludes higher or unknown minimums and a missing PSU is explicit',()=>{
  const gpu='NVIDIA GeForce GTX 1660';
  const choices=engine.analyse({gpu,psu:'650W'},['GPU']).recommendedUpgrades;
  assert.ok(choices.length>0 && choices.length<=3);
  assert.ok(choices.every(x=>x.details.minPsu<=650&&x.score>35));
  assert.equal(engine.analyse({gpu,psu:'300W'},['GPU']).recommendedUpgrades.length,0);
  assert.match(engine.analyse({gpu},['GPU']).compatibilityWarnings.join(' '),/No PSU wattage/);
});

test('exact models keep board evidence, rendering measurements and family limits separate',async()=>{
  const board=await catalogue.lookup('motherboard','MSI MAG B650 TOMAHAWK WIFI');
  assert.equal(board.spec.max,256);
  assert.equal(board.spec.slots,4);
  assert.equal(board.spec.ram,'DDR5');
  assert.equal(board.spec.socket,'AM5');
  assert.match(board.spec.source,/msi\.com/);
  assert.equal((await catalogue.lookup('motherboard','MSI B650 Tomahawk WiFi')).spec.source,undefined);
  assert.equal((await catalogue.lookup('gpu','NVIDIA GeForce RTX 5070')).spec.minPsu,650);
  assert.equal((await catalogue.lookup('gpu','NVIDIA GeForce RTX 5070 Ti')).spec.minPsu,750);
  for(const [type,n] of [['cpu',185],['gpu',81]]){
    const measured=Object.values(data.evidence.facts[type]).filter(x=>x.benchmark);
    assert.ok(measured.length>=n);
    assert.ok(measured.every(x=>x.benchmark.n>=5 && x.benchmark.median>0));
  }
  const r=engine.analyse({gpu:'NVIDIA GeForce GTX 1660 Ti'},['GPU']);
  assert.ok(r.recommendedUpgrades.length>0);
  assert.ok(r.recommendedUpgrades.every(x=>x.details.benchmark && x.renderGain>0));
  const linked=(await catalogue.group('gpu')).find(x=>x.chip==='NVIDIA GeForce RTX 5070 Ti' && x.spec.length);
  assert.ok(linked.benchmark);
  assert.equal(linked.spec.minPsu,undefined);
});
test('typed model and capacity separate close variants across the catalogue',async()=>{
  for(const [type,q,unwanted] of [['gpu','MSI RTX 5070',/5070\s*Ti/i],['gpu','RX 9070',/9070\s*XT/i],
    ['cpu','Ryzen 5 5600',/5600[XG]/i],['storage','990 PRO 2TB',/\b[14]TB\b/i]]){
    const result=await catalogue.search(q,type,100);
    assert.ok(result.total,q);
    assert.ok(result.items.every(x=>!unwanted.test(x.name)),q);
  }
});
