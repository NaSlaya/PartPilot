import fs from 'node:fs';
const norm = s=>String(s||'').toLowerCase().replace(/[^a-z0-9]/g,'');
const read=name=>JSON.parse(fs.readFileSync('catalogue/'+name+'.json','utf8'));
const spec=read('manufacturer'), scores=read('measurements');
const boards=new Map(Object.entries(spec.boards).map(([name,r])=>[norm(name),r]));
const power=new Map(Object.entries(spec.gpu).map(([name,r])=>[norm(name),r]));
const positive=x=>Number.isFinite(x)&&x>0?x:undefined;
export function enrich(buckets,records) {
  const families=new Map(), facts={cpu:{},gpu:{}}, counts={};
  for(const [type,rows] of Object.entries(buckets)) {
    counts[type]={specs:0,rated:0,manufacturer:0};
    for(const [id,row] of rows) {
      const fields=[...records.get(type+'/'+id).values()];
      const name=row[0], slug=norm(name);
      const refs=fields.filter(x=>x.source==='PC Part Dataset').map(x=>x.fields);
      const fuel=fields.find(x=>x.source==='TechFuelHQ')?.fields;
      const curated=fields.find(x=>x.source==='PartPilot research')?.fields;
      // Conflicting variants are unknown. Never read a measurement from an adjacent variant.
      function single(field) {
        const values=new Set(refs.map(x=>x[field]).filter(x=>x!=null).map(x=>JSON.stringify(x)));
        if(values.size===1)return JSON.parse([...values][0]);
      }
      let properties={};
      if(type==='cpu'){
        const sources=curated?.specificationSources || [];
        const socket=curated?.socket || fuel?.socket;
        if(socket && (!curated?.socket||!fuel?.socket||norm(curated.socket)===norm(fuel.socket))) {
          properties.socket=socket;
          properties.source=sources.find(x=>typeof x==='string'&&/^https:\/\/(?:www\.)?(?:intel|amd)\.com\//.test(x)) ||
            (fuel?'https://github.com/iBlessi/pc-builder-parts/blob/bf3a2c62b9fd1354c6e4425d35ad0d327d9f6304/pc-builder-parts.json':undefined);
        }
      }
      if(type==='motherboard') {
        const m=boards.get(slug);
        properties={socket:single('socket')||fuel?.socket,formFactor:single('form_factor')||fuel?.form_factor,
          slots:single('memory_slots')||fuel?.ram_slots,max:single('max_memory')||fuel?.ram_max_gb,ram:fuel?.ram_type,...m};
        if(m) {
          counts[type].manufacturer++;
          row[1]=[m.socket,m.ram,properties.formFactor,m.slots+' slots',m.max+'GB maximum'].filter(Boolean).join(' · ');
        }
      }
      if(type==='gpu') {
        properties.length=positive(single('length')) || (!/ AIB/.test(fuel?.vendor||'') && positive(fuel?.length_mm));
        if(properties.length===false)delete properties.length;
        const chipset=single('chipset');
        if(chipset) {
          const chip=norm(chipset.replace(/(?:\s+LHR)?$/i,'').replace(/\s+\d+\s*GB$/i,''));
          if(row[1]==='Graphics processor family'||/^(NVIDIA GeForce|AMD Radeon|Intel Arc)/i.test(name)){
            if(!/\b(?:LHR|\d+GB)\b/i.test(name) && scores.gpu[slug]) families.set(chip,name);
          }
        }
        if(power.has(slug)) {
          Object.assign(properties,power.get(slug));
          counts[type].manufacturer++;
        }
      }
      if(type==='case'&&fuel)properties={clearance:fuel.max_gpu_length_mm,coolerHeight:fuel.max_cpu_cooler_mm,formFactors:fuel.supports_form_factors};
      if(type==='psu')properties.watts=positive(single('wattage'))||positive(fuel?.wattage_w);
      if(type==='ram'){
        const speed=single('speed'), modules=single('modules');
        if(Array.isArray(speed)) properties.ram='DDR'+speed[0];
        if(Array.isArray(modules)&&modules.every(positive)) {
          properties.sticks=modules[0];
          properties.capacity=modules[0]*modules[1];
        }
      }
      if(type==='storage')properties={interface:single('interface'),formFactor:single('form_factor')};
      if(type==='cpu'||type==='gpu') {
        const bench=scores[type][slug];
        if(bench){
          facts[type][name]={...properties,benchmark:bench};
          counts[type].rated++;
        }
        if(type==='cpu'&&properties.socket&&!bench) facts.cpu[name]=properties;
      }
      if(Object.values(properties).some(x=>x!=null)){
        counts[type].specs++;
        row[5]=properties;
      }
    }
  }
  for(const [id,row] of buckets.gpu){
    const chipsets=new Set([...records.get('gpu/'+id).values()].map(x=>x.fields.chipset).filter(Boolean));
    if(chipsets.size!==1)continue;
    const chip=norm([...chipsets][0].replace(/\s+LHR$/i,'').replace(/\s+\d+\s*GB$/i,''));
    const family=families.get(chip);
    if(family && family!==row[0]&&!facts.gpu[row[0]]){
      row[3]=family;
      counts.gpu.rated++;
    }
  }
  const values=Object.values(facts.gpu);
  if(values.length<40 || !facts.gpu['NVIDIA GeForce GTX 1660 Ti']?.benchmark)throw Error('Missing GPU measurements.');
  console.log({benchmarkedCPU:Object.values(facts.cpu).filter(x=>x.benchmark).length,benchmarkedGPU:values.length,counts});
  return {facts,counts,version:scores.version,date:scores.retrieved};
}
