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
    const result=await catalogue.search('gtx1660',type);
    assert.equal(result.items[0].name,'NVIDIA GeForce GTX 1660');
    for(const suffix of [' Ti',' SUPER'])assert.ok(result.items.some(x=>x.name==='NVIDIA GeForce GTX 1660'+suffix));
  }
  const card=(await catalogue.search('MSI 1660 super','gpu')).items[0];
  assert.equal(card.chip,'NVIDIA GeForce GTX 1660 SUPER');
  assert.equal(await catalogue.lookup('gpu','1660'),null);
  assert.equal((await catalogue.lookup('gpu','NVIDIA GeForce GTX 1660 Ti')).chip,'');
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
    for (const name of ['1660','Unrated test card','Unlisted card','NVIDIA GeForce GTX 1660 Ti']) {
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
