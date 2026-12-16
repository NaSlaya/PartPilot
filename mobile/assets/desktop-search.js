// Category packs stay compressed until requested. A shared promise handles concurrent lookups.
(function(root) {
  'use strict';
  const data = root.PARTPILOT_DESKTOP;
  const cache = new Map();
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
    return rows.map(([name,info,mask,family,mpn])=>{
      const model=fold(name);
      const chip=family && family!==name ? family : '';
      const terms=fold([info,mpn,chip,type,pack.title].filter(Boolean).join(' '));
      return {name,info,mask,chip,mpn,type,model,terms};
    });
  }

  function group(type) {
    if (!Object.prototype.hasOwnProperty.call(data.packs,type)) return Promise.resolve([]);
    if(!cache.has(type)) cache.set(type,readPack(type).catch(e=>{cache.delete(type);throw e;}));
    return cache.get(type);
  }
  async function lookup(type, name) {
    if(!name) return null;
    const target=name.trim().toLowerCase();
    return (await group(type)).find(x=>x.name.toLowerCase()===target) || null;
  }
  function rank(row, query, words, kitSize) {
    if (!query) return 0;
    const {model,terms}=row;
    // "32GB" refers to the kit size. Do not also return 64GB kits with two 32GB sticks.
    if (kitSize && row.type==='ram') {
      const total = row.name.match(/(?:^|\s)(\d+)\s*GB\b/i);
      if (total && total[1]!==kitSize) return -1;
    }
    if (model===query || (row.mpn && fold(row.mpn)===query)) return 0;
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
    const keys=type==='all'?Object.keys(data.packs):[type];
    const groups=await Promise.all(keys.map(group));
    const hits=[];
    for(const group of groups) for(const item of group) {
      const score=rank(item,query,words,kitSize);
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
    }
  }
  root.PartPilotDirectory={search,lookup,group,niceSource,attachRatings,total:data.total,packs:data.packs};
})(window);
