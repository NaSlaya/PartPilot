// Run from mobile/. The app ships with the generated packs, no runtime network access.
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { createHash } from 'node:crypto';
import { gzipSync } from 'node:zlib';
import {enrich} from './enrich.mjs';
const read = file => fs.readFileSync(file,'utf8');
const sources = JSON.parse(read('scripts/catalogue-sources.json'));
const cache = process.env.PARTPILOT_SOURCES || '.catalogue-cache';
const entries = {};
for (const [group, source] of Object.entries(sources)) {
  entries[group] = {};
  for (const [name, digest] of Object.entries(source.files)) {
    const short = path.basename(name), file = path.join(cache,group,short);
    let data;
    if (fs.existsSync(file)) data = fs.readFileSync(file);
    else {
      const url = ['https://raw.githubusercontent.com',source.repository,source.commit,name].join('/');
      const response = await fetch(url);
      if (!response.ok) throw Error(response.status+' downloading '+url);
      data = Buffer.from(await response.arrayBuffer());
    }
    if (createHash('sha256').update(data).digest('hex') !== digest) throw Error('Unexpected data in '+file);
    fs.mkdirSync(path.dirname(file),{recursive:true});
    if (!fs.existsSync(file)) fs.writeFileSync(file,data);
    if (short.endsWith('.json')) entries[group][short.slice(0,-5)] = JSON.parse(data);
    else fs.writeFileSync('catalogue/'+group+'-LICENSE.txt',data);
  }
}
const {parts,pricify,research,tech} = entries;
const reference = tech['pc-builder-parts'];
const context = {window:{}};
vm.runInNewContext(read('assets/hardware-database.js'), context, {timeout:3000});
const seed = context.window.PARTPILOT_HARDWARE_DB;
const categories = {
  cpu:'Processors', gpu:'Graphics cards', motherboard:'Motherboards', ram:'Memory',
  storage:'Internal storage', psu:'Power supplies', cooler:'CPU coolers', case:'Cases',
  fans:'Case fans', monitor:'Monitors', networking:'Network adapters', peripherals:'Keyboards, mice & controllers',
  audio:'Audio', webcam:'Webcams', ups:'Battery backups', captureCard:'Capture cards',
  external:'External drives', optical:'Optical drives', controller:'Fan controllers',
  accessories:'Case accessories', thermal:'Thermal compounds'
};
const buckets = Object.fromEntries(Object.keys(categories).map(k=>[k,new Map()]));
const clean = s => String(s ?? '').normalize('NFKC').replace(/\s+/g,' ').trim();
const key = s => clean(s).toLowerCase().replace(/(\d)\.(?=\d)/g,'$1point').replace(/[^\p{L}\p{N}+]/gu,'');
const words = (...v) => v.filter(x=>x!==null&&x!==undefined&&x!=='').join(' ');
const details = (...v) => v.filter(x=>x!==null&&x!==undefined&&x!=='').join(' · ');
const unit = (v,u) => v==null ? '' : v+u;
const cap = gb => gb>=1000 && gb%1000===0 ? gb/1000+'TB' : unit(gb,'GB');
const range = (v,u) => unit(Array.isArray(v)?v.join('–'):v,u);
const optional = (n,s) => !s || key(n).includes(key(s)) ? n : words(n,s);
const blocked = /\b(laptop|notebook|mobile|so[- ]?dimm|macbook|chromebook|engineering sample|prototype|ES sample|server only|mxm|soldered|barebone|mini pc)\b/i;
const stats = {input:0,excluded:0,merged:0};
const exportIndex=process.argv.indexOf('--export');
const exportRows=new Map();
function add(group, raw, desc, source, record={}, family='', pn='') {
  stats.input++;
  const name=clean(raw);
  if (!name || !key(name) || blocked.test(name) || /^(?:unknown|generic|n\/a|null|none)$/i.test(name) ||
      (group==='ram' && /\b(server|registered|rdimm|lrdimm)\b/i.test(name)) ||
      (group==='case' && /\b(server edition|rackmount)\b/i.test(name)) ||
      (group==='cpu' && /\b(Xeon (?:Gold|Silver|Platinum|Bronze)|EPYC|Opteron|Xeon [ED]?[57]-|Xeon D-|Itanium)\b/i.test(name))) {
    stats.excluded++; return;
  }
  // The key is scoped to the component type. Capacity, kit, speed, colour and GPU chip
  // are assembled into the selection name before merging variants.
  const id=key(name), rows=buckets[group];
  {
    const ref=group+'/'+id;
    if(!exportRows.has(ref)) exportRows.set(ref,new Map());
    // Preserve the original field names and conflicting variant records, without quotes or offers.
    const fields=Object.fromEntries(Object.entries(record).filter(([k,v])=>
      v!=null && !/price|notes|use_cases|sourcerefs|clocksource|confidence|retailer|currency/i.test(k)));
    const item={source:sourceNames[Math.log2(source)],fields};
    exportRows.get(ref).set(JSON.stringify(item),item);
  }
  const before=rows.get(id);
  if (before) {
    stats.merged++;
    before[2] |= source;
    if (!before[1]) before[1]=clean(desc);
    else if (group==='cpu' && source===2) {
      before[1]=details(...new Set([...before[1].split(' · '),...desc.split(' · ')]));
    }
    if (family && !before[3]) before[3]=family;
    if (pn && !before[4]) before[4]=pn;
    return;
  }
  const row=[name,clean(desc),source];
  if (family||pn) row.push(family);
  if (pn) row.push(pn);
  rows.set(id,row);
}
const sourceNames = ['PartPilot','PC Part Dataset','PartPilot research','TechFuelHQ','Pricify'];
const links={cpu:{},gpu:{}};
const models=Object.fromEntries(['cpu','gpu'].map(k=>[k,new Map(seed[k+'s'].map(r=>[key(r.name),r]))]));
const products = {
  cpu:'cpus',gpu:'gpus',motherboard:'motherboards',ram:'ram',storage:'storage',psu:'psus',
  cooler:'coolers',case:'cases',fans:'fans',monitor:'monitors',networking:'networking',
  peripherals:'peripherals',audio:'audio',webcam:'webcams',ups:'ups',captureCard:'captureCards'
};
for (const [type,list] of Object.entries(products)) {
  for (const x of seed[list]||[]) {
    // The legacy Android job can have already applied the research import.
    if (x.researchStatus && !Number.isFinite(x.score)) continue;
    add(type,x.name,details(x.socket,x.ramType,x.formFactor,unit(x.watts,'W'),unit(x.tdp,'W TDP'),
        x.resolution,unit(x.refresh,'Hz'),x.interface,x.kind,x.connection,unit(x.va,'VA')),1,x);
  }
}
const cpuInfo = (cores,boost,tdp,arch)=>details(unit(cores,' cores'),unit(boost,'GHz boost'),unit(tdp,'W TDP'),arch);
for (const cpu of parts.cpu) {
  const ref=models.cpu.get(key(cpu.name));
  if (ref && cpu.core_count===ref.cores && cpu.tdp===ref.tdp) links.cpu[ref.name]=cpu.name;
  add('cpu',cpu.name,cpuInfo(cpu.core_count,cpu.boost_clock,cpu.tdp,cpu.microarchitecture),2,cpu);
}
// Cross-reference exact retail chipsets, never infer compatibility from a partial query.
const chipKey = s => key(s.replace(/^(NVIDIA|AMD|Intel)\s+/i,'').replace(/\s+\d+\s*GB$/i,''));
const chips = new Map(seed.gpus.filter(x=>Number.isFinite(x.score)).map(x=>[chipKey(x.name),x]));
for (const chipset of new Set(parts['video-card'].map(r=>r.chipset))) {
  const vendor = /^GeForce /.test(chipset)?'NVIDIA':/^Radeon RX /.test(chipset)?'AMD':/^Arc /.test(chipset)?'Intel':'';
  if (vendor) add('gpu',words(vendor,chipset),'Graphics processor family',2,{chipset},chips.get(chipKey(chipset))?.name);
}
for (const r of JSON.parse(read('assets/parts-presets.json'))) {
  add(r.type,r.name,details(r.socket,r.ram,unit(r.watts,'W')),1,r);
}
for (const r of parts['video-card']) {
  const family=chips.get(chipKey(r.chipset||''))?.name;
  if (family) links.gpu[family]=r.chipset;
  const name=optional(optional(r.name,r.chipset),unit(r.memory,'GB'));
  add('gpu',optional(name,r.color),details(r.chipset,unit(r.memory,'GB'),unit(r.length,'mm'),unit(r.boost_clock,'MHz boost')),2,r,family);
}
for (const r of parts.memory) {
  const [gen,speed]=Array.isArray(r.speed)?r.speed:[null,r.speed];
  const kit=Array.isArray(r.modules)?r.modules.join('x')+'GB':'';
  const rated=gen?'DDR'+gen+'-'+speed:unit(speed,'MT/s');
  add('ram',words(r.name,kit,rated,r.cas_latency?'CL'+r.cas_latency:'',r.color),details(kit,rated,unit(r.first_word_latency,'ns first word')),2,r);
}
for (const r of parts.motherboard) {
  if (/^2 x /.test(r.socket)) { stats.input++;stats.excluded++;continue; }
  add('motherboard',r.name,details(r.socket,r.form_factor,unit(r.memory_slots,' slots'),unit(r.max_memory,'GB maximum')),2,r);
}
for (const external of [false,true]) for(const r of parts[external?'external-hard-drive':'internal-hard-drive']) {
  const media=typeof r.type==='number'?r.type+' RPM HDD':r.type;
  const label=optional(optional(r.name,cap(r.capacity)),media);
  add(external?'external':'storage',optional(label,r.interface),details(cap(r.capacity),media,r.form_factor,r.interface,unit(r.cache,'MB cache')),2,r);
}
for (const r of parts['power-supply']) add('psu',optional(optional(r.name,unit(r.wattage,'W')),r.color),details(r.type,unit(r.wattage,'W'),r.efficiency,r.modular?'Modular: '+r.modular:''),2,r);
for (const r of parts.case) add('case',words(optional(r.name,r.color),unit(r.psu,'W PSU')),details(r.type,r.side_panel,unit(r.external_volume,'L')),2,r);
for (const r of parts['cpu-cooler']) add('cooler',optional(optional(r.name,unit(r.size,'mm')),r.color),details(range(r.rpm,' RPM'),range(r.noise_level,' dB'),unit(r.size,'mm')),2,r);
for (const r of parts['case-fan']) add('fans',optional(optional(r.name,unit(r.size,'mm')),r.color),details(range(r.rpm,' RPM'),range(r.airflow,' CFM'),r.pwm?'PWM':''),2,r);
for (const r of parts.monitor) add('monitor',r.name,details(unit(r.screen_size,'″'),r.resolution?.join('x'),unit(r.refresh_rate,'Hz'),r.panel_type),2,r);
for (const r of parts.keyboard) add('peripherals',words(r.name,r.switches,r.color),details('Keyboard',r.style,r.connection_type,r.backlit),2,r);
for (const r of parts.mouse) add('peripherals',optional(r.name,r.color),details('Mouse',r.connection_type,unit(r.max_dpi,' DPI'),r.hand_orientation),2,r);
for (const r of parts.headphones) add('audio',r.name,details('Headphones',r.type,r.wireless?'Wireless':'',r.microphone?'Microphone':''),2,r);
for (const r of parts.speakers) add('audio',optional(r.name,r.color),details('Speakers',r.configuration,unit(r.wattage,'W')),2,r);
for (const r of parts['sound-card']) add('audio',r.name,details('Sound card',r.interface,r.chipset,unit(r.channels,' channels')),2,r);
for (const type of ['wired','wireless']) for(const r of parts[type+'-network-card']) add('networking',r.name,details(type==='wired'?'Ethernet':'Wi-Fi',r.protocol,r.interface),2,r);
for (const r of parts.webcam) add('webcam',r.name,details(r.resolutions?.join('/'),r.connection,r.focus_type),2,r);
for (const r of parts.ups) add('ups',r.name,details(unit(r.capacity_va,'VA'),unit(r.capacity_w,'W')),2,r);
for (const r of parts['optical-drive']) add('optical',r.name,details('Optical drive',unit(r.bd,'x BD'),unit(r.dvd,'x DVD'),unit(r.cd,'x CD')),2,r);
for (const r of parts['fan-controller']) add('controller',optional(r.name,r.color),details(unit(r.channels,' channels'),unit(r.channel_wattage,'W/channel'),r.pwm?'PWM':''),2,r);
for (const r of parts['case-accessory']) add('accessories',r.name,details(r.type,r.form_factor),2,r);
for (const r of parts['thermal-paste']) add('thermal',optional(r.name,unit(r.amount,'g')),'Thermal compound',2,r);
for(const [file,data] of Object.entries(research)) for(const r of data.records) {
  const gpu=file.startsWith('desktop-gpu');
  if (r.researchStatus!=='researched' || (gpu?!['desktop_card','desktop_integrated'].includes(r.desktopEligibility):r.productSegment!=='desktop')) continue;
  const ref=models.cpu.get(key(r.name));
  if (!gpu && ref && r.socket && key(r.socket)===key(ref.socket)) links.cpu[ref.name]=r.name;
  add(gpu?'gpu':'cpu',r.name,gpu?details(r.desktopEligibility==='desktop_integrated'?'Integrated graphics':'Desktop card',r.architecture,r.memoryType,unit(r.memory,'MB')):
    details(r.socket, cpuInfo(r.coreCount,r.boostClockGHz,r.tdpWatts,r.architecture)),4,r);
}
for(const k of ['cpu','gpu','motherboard','storage','ram','case','psu']) for(const r of reference[k]) {
  const n=words(r.vendor?.replace(/ AIB$/,''),r.model);
  const ref=models.cpu.get(key(n));
  if(k==='cpu' && ref && r.socket===ref.socket) links.cpu[ref.name]=n;
  add(k,n,details(r.socket,r.chipset,r.form_factor,r.ram_type,unit(r.cores,' cores'),unit(r.vram_gb,'GB VRAM'),r.interface,unit(r.wattage_w,'W'),unit(r.gpu_length_mm,'mm')),8,r);
}
const series={cpu:'cpu',vga:'gpu',rtx:'gpu',pccase:'case',motherboards:'motherboard',ssd:'storage',hdd:'storage',rams:'ram',psu:'psu'};
for(const [file,data] of Object.entries(pricify)) for(const p of data.products) {
  const group=series[file.split('.')[0]];
  const external=group==='storage' && /\b(external|portable|desktop drive|usb)\b/i.test(p.name);
  const code=clean(p.part_number);
  add(external?'external':group,p.name,code?'Part number '+code:p.model,16,{name:p.name,model:p.model,maker:p.maker,part_number:code,upc:p.upc},'',code);
}
// Supplement the worklist only where its exact model is absent. No synthetic ratings.
const extraCpus = reference.cpu.filter(r=>r.id && r.vendor && r.model && r.socket &&
  Number.isInteger(r.cores) && Number.isInteger(r.threads) && r.last_verified).map(r=>({
    id:'techfuelhq-'+r.id,name:words(r.vendor,r.model),manufacturer:r.vendor,
    productSegment:'desktop',researchStatus:'researched',socket:r.socket,
    coreCount:r.cores,threadCount:r.threads,tdpWatts:r.tdp_w,boostClockGHz:r.boost_ghz,
    maxMemoryType:r.ram_type,specificationSources:[
      'https://github.com/'+sources.tech.repository+'/blob/'+sources.tech.commit+'/pc-builder-parts.json#'+r.id
    ]
  }));
fs.writeFileSync('catalogue/desktop-cpus.json',JSON.stringify(extraCpus,null,2)+'\n');
const evidence=enrich(buckets,exportRows);
if(exportIndex>0){
  const fd=fs.openSync(process.argv[exportIndex+1],'w');
  try {
    for(const [type,rows] of Object.entries(buckets)) for(const [id,row] of rows) {
      const fields=[...exportRows.get(type+'/'+id).values()];
      fs.writeSync(fd,JSON.stringify({type,id,row,fields})+'\n');
    }
  } finally { fs.closeSync(fd); }
}
const packs={};
for(const [type,rows] of Object.entries(buckets)) {
  if(!rows.size) throw Error('Empty '+type);
  const data=JSON.stringify([...rows.values()]);
  packs[type]={title:categories[type],count:rows.size,data:gzipSync(data,{level:9}).toString('base64')};
}
const total=Object.values(packs).reduce((n,x)=>n+x.count,0);
if(total<45000 || !links.gpu['NVIDIA GeForce GTX 1660'] || stats.input!==stats.excluded+stats.merged+total) throw Error('Catalogue checks failed');
const credits=read('catalogue/parts-LICENSE.txt');
fs.writeFileSync('catalogue/desktop.json',JSON.stringify({version:2,sourceNames,total,stats,links,credits,evidence,packs})+'\n');
console.log({total,...stats,linked:Object.fromEntries(Object.entries(links).map(([k,v])=>[k,Object.keys(v).length]))});
console.table(Object.entries(packs).map(([key,x])=>({key,rows:x.count,packed:x.data.length})));
