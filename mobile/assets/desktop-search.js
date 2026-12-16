// Category packs stay compressed until requested. A shared promise handles concurrent lookups.
(function(root) {
  'use strict';
  const data = root.PARTPILOT_DESKTOP;
  const cache = new Map();
  const exact = new Map();
  const index = (type,name) => type+'|'+name.trim().toLowerCase();
  const get = (type,name) => exact.get(index(type,name||'')) || null;
  const facts=data.evidence.facts;
  const fold = s => String(s ?? '').toLowerCase().normalize('NFKD').replace(/×/g,'x')
    .replace(/\+/g,'plus').replace(/[^a-z0-9]/g,'');
  const niceSource = mask => data.sourceNames.filter((_, i)=>mask & (1<<i)).join(', ');

  async function readPack(type) {
    const pack=data.packs[type];
    const binary=atob(pack.data);
    const bytes=new Uint8Array(binary.length);
    for(let i=0;i<binary.length;i++) bytes[i]=binary.charCodeAt(i);
    if (typeof DecompressionStream!=='function') throw Error('Please update Android System WebView to use the offline catalogue.');
    const stream=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'));
    const rows=await new Response(stream).json();
    if(rows.length!==pack.count) throw Error('Incomplete '+pack.title+' catalogue.');
    return rows.map(([name,info,mask,family,mpn,props])=>{
      const model=fold(name);
      const chip=family && family!==name ? family : '';
      const matched=facts[type]?.[chip||name];
      const benchmark=matched?.benchmark;
      const spec={...(props||{})};
      if(!chip&&matched?.minPsu)spec.minPsu=matched.minPsu;
      const terms=fold([info,mpn,chip,type,pack.title,spec.socket,spec.ram].filter(Boolean).join(' '));
      const item={name,info,mask,chip,mpn,type,model,terms,benchmark,spec};
      exact.set(index(type,name),item);
      return item;
    });
  }

  function group(type) {
    if (!Object.prototype.hasOwnProperty.call(data.packs,type)) return Promise.resolve([]);
    if(!cache.has(type)) cache.set(type,readPack(type).catch(e=>{cache.delete(type);throw e;}));
    return cache.get(type);
  }
  async function lookup(type, name) {
    if(!name) return null;
    await group(type);
    return get(type,name);
  }
  function rank(row, query, words, kitSize, gpuModel, cpuModel, capacity) {
    if (!query) return 0;
    const {model,terms}=row;
    // "32GB" refers to the kit size. Do not also return 64GB kits with two 32GB sticks.
    if (kitSize && row.type==='ram') {
      const total = row.name.match(/(?:^|\s)(\d+)\s*GB\b/i);
      if (total && total[1]!==kitSize) return -1;
    }
    if (model===query || (row.mpn && fold(row.mpn)===query)) return 0;
    if (row.type==='gpu' && gpuModel) {
      const match=fold(row.chip||row.name).match(/(?:rtx|gtx|rx|arc)[ab]?\d{3,4}(?:tisuper|ti|super|xtx|xt|gre)?/);
      if(match && match[0]!==gpuModel) return -1;
    }
    if(row.type==='cpu' && cpuModel && !model.includes(cpuModel))return -1;
    if(row.type==='cpu' && cpuModel && /[a-z]/.test(model.split(cpuModel)[1]?.charAt(0)||''))return -1;
    if(row.type==='storage' && capacity) {
      const found=row.name.match(/\b(\d+(?:\.\d+)?)\s*(tb|gb)\b/i);
      if(found && fold(found[0])!==capacity)return -1;
    }
    if (model.endsWith(query)) return 1;
    if (model.startsWith(query)) return 2;
    if (model.includes(query)) return 3;
    if (words.every(w=>model.includes(w))) return 4;
    if (words.every(w=>model.includes(w)||terms.includes(w))) return 5;
    return -1;
  }
  async function search(text, type='all', limit=12, offset=0) {
    const query=fold(text);
    const words=String(text).trim().split(/\s+/).map(fold).filter(Boolean);
    const kitSize=String(text).match(/(?:^|\s)(\d+)\s*GB\b/i)?.[1];
    const gpuModel=fold(String(text).match(/\b(?:rtx|gtx|rx|arc)[ -]*[ab]?\d{3,4}(?:\s*(?:ti\s*super|ti|super|xtx|xt|gre))?\b/i)?.[0]);
    const cpuModel=query.match(/(?:ryzen[3579]|i[3579]|ultra[579])\d{3,5}(?:x3d|xt|ge|gt|ks|kf|[xfgkt])?$/)?.[0];
    const capacity=fold(String(text).match(/\b\d+(?:\.\d+)?\s*(?:tb|gb)\b/i)?.[0]);
    const keys=type==='all'?Object.keys(data.packs):[type];
    const groups=await Promise.all(keys.map(group));
    const hits=[];
    for(const group of groups) for(const item of group) {
      const score=rank(item,query,words,kitSize,gpuModel,cpuModel,capacity);
      if(score>=0) hits.push({item,score});
    }
    if(query) hits.sort((a,b)=>a.score-b.score||a.item.name.length-b.item.name.length);
    return {total:hits.length,items:hits.slice(offset,offset+limit).map(x=>x.item)};
  }

  // A listed retail SKU can link to an exact chip for a relative performance comparison.
  // The chip never supplies the board's physical size, connectors or power requirements.
  function attachRatings(db) {
    for (const type of ['cpu','gpu']) {
      for (const row of db[type+'s']||[]) {
        if(!Object.prototype.hasOwnProperty.call(data.links[type],row.name)||!Number.isFinite(row.score)) continue;
        if(row.productSegment && row.productSegment!=='desktop') continue;
        if(row.researchStatus && row.researchStatus!=='researched') continue;
        row.productSegment='desktop';
        row.researchStatus='researched';
        row.catalogueMatch=data.links[type][row.name];
        if(type==='gpu') row.desktopEligibility='desktop_card';
      }
      const list=db[type+'s'];
      for(const [name,fact] of Object.entries(facts[type])) {
        if(!fact.benchmark)continue;
        let record=list.find(x=>fold(x.name)===fold(name));
        if(!record){record={name};list.push(record);}
        if(record.productSegment && record.productSegment!=='desktop') continue;
        if(record.researchStatus && record.researchStatus!=='researched')continue;
        if(type==='gpu' && record.desktopEligibility && record.desktopEligibility!=='desktop_card')continue;
        if(type==='cpu' && record.socket && fact.socket && fold(record.socket)!==fold(fact.socket)) continue;
        Object.assign(record,fact,{productSegment:'desktop',researchStatus:'researched',score:fact.benchmark.median});
        if(type==='gpu')record.desktopEligibility='desktop_card';
      }
    }
  }
  root.PartPilotDirectory={search,lookup,get,group,niceSource,attachRatings,total:data.total,packs:data.packs};
})(window);
