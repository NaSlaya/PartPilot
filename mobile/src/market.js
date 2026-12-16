// Native-only HTTP. WebView messages supply a search string, never a host or a URL.
// Discovery data is not a quote. Each offer needs a fresh product page and an exact model.
'use strict';
const stores={
  'umart.com.au':['Umart',/^\/product\/[^/]+/], 'pcbyte.com.au':['PC Byte',/^\/product\/[^/]+/],
  'msy.com.au':['MSY',/^\/product\/[^/]+/], 'shoppingexpress.com.au':['Shopping Express',/^\/buy\/.+/],
  'ple.com.au':['PLE',/^\/products\/\d+\//], 'mwave.com.au':['Mwave',/^\/products?\/.+/],
  'scorptec.com.au':['Scorptec',/^\/product\/.+/], 'cplonline.com.au':['CPL',/^\/[^/]+\.html$/],
  'centrecom.com.au':['Centre Com',/^\/[a-z0-9-]{12,}$/i],
  'ebay.com.au':['eBay Australia',/^\/itm\/(?:[^/]+\/)?\d+$/]
};
const ageLimit=300000;
const compact=s=>String(s||'').toLowerCase().replace(/[^a-z0-9]/g,'');
const tokens=s=>String(s||'').toLowerCase().replace(/(\d)\s+(gb|tb|mhz|mt|w)\b/g,'$1$2')
  .replace(/\bwi-fi\b/g,'wifi').replace(/\bpcie\s*([345])\.0\b/g,'gen$1')
  .replace(/\bm\.2\b/g,'m2').replace(/\b([1248])\s*[x×]\s*(\d+)\s*gb\b/g,'$1x$2gb')
  .replace(/\bc(\d\d)\b/g,'cl$1').replace(/[^a-z0-9]+/g,' ').trim().split(/\s+/).filter(Boolean);
const reject=/\b(?:pre[- ]?owned|used|refurb(?:ished)?|renewed|second[- ]?hand|ex[- ]?demo|demo unit|open[- ]?box|damaged|defective|for parts|parts only|spares?|broken|sold out|out of stock|unavailable|back[- ]?order(?:ed)?|pre[- ]?order|coming soon|discontinued|laptop|notebook|mobile gpu|gaming pc|desktop pc|workstation pc|complete system|prebuilt|pre-built|bundle|replacement fan|water ?block|heatsink only|cooler only|box only|delidded|for repair|repair kit|riser cable|bracket only|accessory|empty box)\b/i;
function productURL(value) {
  if(typeof value!=='string'||value.length>600||/[\s\\#@]|%2f|%5c|%2e|\.\./i.test(value))return null;
  const match=/^https:\/\/(?:www\.)?([a-z0-9.-]+)(\/[^?]*)(?:\?.*)?$/i.exec(value);
  if(!match)return null;
  const host=match[1].toLowerCase(), path=match[2].replace(/\/$/,'');
  if(!Object.prototype.hasOwnProperty.call(stores,host) || !stores[host][1].test(path))return null;
  return {url:value.split('?')[0],key:host+path,host,shop:stores[host][0]};
}
function model(text) {
  const s=String(text).toLowerCase().replace(/[-_]/g,' ');
  const gpu=s.match(/\b(rtx|gtx|rx|arc)\s*([ab]?\d{3,4})\s*(ti\s*super|super|ti|xtx|xt|gre|vega|d\s*v2|d)?\b/i);
  if(gpu)return compact(gpu[0]);
  const cpu=s.match(/\b(?:core\s+)?(?:i[3579]|ultra\s*[3579])\s*(\d{3,5}[a-z]{0,3})\b/i)||
    s.match(/\b(?:ryzen(?:\s+[3579])?\s+)?(\d{4}(?:x3d2?|xt|x|g[et]?|f|ge|pro)|\d{4,5}(?:ks|kf|k))\b/i)||
    s.match(/\bryzen\s+(?:[3579]\s+)?(\d{4})\b/);
  return cpu?cpu[1]:'';
}
function profile({q,category,mpn}) {
  const query=String(q||'').trim().slice(0,180);
  if(query.length<3||!/\d/.test(query)||reject.test(query))return null;
  const part=typeof mpn==='string'&&compact(mpn).length>=5?compact(mpn):'';
  const raw=query.toLowerCase().replace(/\s+/g,' ');
  let id=model(raw);
  if(!id && (!category||['all','gpu'].includes(category))) {
    if(/^(?:[2-5]0[3-9]0|1[06][3-9]0)(?:\s*(?:ti|super|ti super))?$/.test(raw)) id=(/^1[06]/.test(raw)?'gtx':'rtx')+compact(raw);
    if(/^(?:[5679]\d{2}0)\s*(?:xt|xtx|gre)$/.test(raw))id='rx'+compact(raw);
  }
  let group=category && category!=='all'?category:'';
  if(!group)group=/^(?:gtx|rtx|rx|arc)/.test(id)?'gpu':id||/\b(ryzen|intel core|i[3579]-|core ultra)/i.test(raw)?'cpu':
    /\b([bxhz]\d{3}|a620)/.test(raw)?'motherboard':/\b(?:ssd|nvme|hdd|[1-9]\d?\s*tb|990\s*pro|sn850)/.test(raw)?'storage':
    /\b(?:ram|ddr[2345]|memory|vengeance|trident)/.test(raw)?'ram':/\b\d{3,4}\s*w\b/.test(raw)?'psu':/\b(?:monitor|\d+hz)\b/.test(raw)?'monitor':'';
  if(!id&&group==='cpu'&&/^\d{4,5}[a-z0-9]{0,4}$/.test(raw))id=raw;
  if(group!=='cpu'&&group!=='gpu')id='';
  if(id&&group==='gpu'&&!/^(gtx|rtx|rx|arc)/.test(id))id='';
  if(!part&&!id&&!tokens(raw).some(x=>/[a-z]/.test(x)&&/\d/.test(x)&&!/^(\d+gb|\d+tb|ddr\d|\d+w|\d+hz|\d+mhz)$/.test(x)) &&
     !(/\b(990|980|970|870|860)\s+(pro|evo)\b/.test(raw)||(/\b(veng[e]?ance|fury|trident|flare|dominator)\b/.test(raw)&&/ddr[45]/.test(raw))))return null;
  const feeds={gpu:/^rx/.test(id)?['gpu_amd']:/^(gtx|rtx)/.test(id)?['gpu_nvidia']:['gpu_nvidia','gpu_amd'],
    cpu:/intel|core ultra|\bi[3579]\b/.test(raw)?['cpu_intel']:/ryzen|amd|x3d/.test(raw)?['cpu_amd']:['cpu_amd','cpu_intel'],
    storage:/hdd|hard drive|7200 rpm|ironwolf|barracuda/.test(raw)?['storage_hdd']:['storage_ssd'],
    motherboard:['motherboard'],ram:[('ram_ddr'+(raw.match(/ddr\s*([2-5])/)?.[1]||'5'))],psu:['psu'],monitor:['monitor']};
  const fields=Object.prototype.hasOwnProperty.call(feeds,group)?feeds[group]:[];
  return {query,group,id,part,feeds:fields};
}
function matches(p,title,mpn='',sku='') {
  if(!p||!title||reject.test(title))return false;
  const t=String(title).toLowerCase();
  if(/\b(?:not in stock|no longer available|sold[- ]out|awaiting stock|end of life|eol|clearance used|missing parts|faulty|as is|box damaged)\b/i.test(t))return false;
  if(['gpu','cpu'].includes(p.group) && /\b(?:replacement|compatible with|cooler for|bracket|adapter|backplate|cable|waterblock|mounting|keychain|thermal pad|shroud)\b/i.test(t))return false;
  // Require an explicit product code match whenever the catalogue has one.
  if(p.part){
    if(![mpn,sku].map(compact).includes(p.part)&&!t.split(/[\s(),[\]]+/).some(w=>compact(w)===p.part))return false;
    if(p.id && model(t) && model(t)!==p.id)return false;
    return true;
  }
  if(compact(p.query).length>=5&&[mpn,sku].map(compact).includes(compact(p.query)))return true;
  if(p.group==='gpu'||p.group==='cpu'){
    if(/\b(?:cooling|cooler|fans?|build kit|mounting|compatible with|thermal pad|adapter|for (?:amd|intel|nvidia|geforce|rtx|gtx|radeon)|radiator|bracket|backplate|shroud|cable|sticker|shims?|keychain|fan kit)\b/i.test(t.replace(/(?:no|without|with|stock|wraith \w+) cooler/gi,'')))return false;
    if(p.group==='gpu'&&/\b(?:ryzen|core i[3579]|i[3579]-\d|desktop computer)\b/i.test(t))return false;
    if(p.group==='cpu'&&/\b(?:rtx|gtx|motherboard|mainboard|lga\d+ board)\b/i.test(t))return false;
    if(p.id && model(t)!==p.id)return false;
  }
  const got=tokens(t), combined=got.join('');
  const words=tokens(p.query);
  const drop=new Set(['desktop','processor','cpu','graphics','card','gpu','video','processor','memory','supply','power','internal','drive','ssd','nvidia','geforce','radeon','intel','amd','core','ryzen','arc','rtx','gtx','rx','ti','super','xt','xtx','gre']);
  if(p.group==='motherboard' && /\b(wifi|wi-fi)\b/i.test(p.query)!==/\b(wifi|wi-fi)\b/i.test(t))return false;
  if(p.group==='storage'){
    const m=p.query.match(/\b(\d+(?:\.\d+)?)\s*(tb|gb)\b/i);
    const drive=t.match(/\b(\d+(?:\.\d+)?)\s*(tb|gb)\b/i);
    if(m&&(!drive||compact(m[0])!==compact(drive[0])))return false;
    if(/\b(?:enclosure|caddy|heatsink only|adapter|cover)\b/.test(t))return false;
    for(const variant of ['plus','max','pro','evo','heatsink']){
      if(got.includes(variant)!==words.includes(variant))return false;
    }
  }
  if(p.group==='ram') {
    const total=p.query.match(/\b(\d+)\s*gb/i)?.[1];
    if(total&&t.match(/\b(\d+)\s*gb/i)?.[1]!==total)return false;
  }
  const required=words.filter(x=>!drop.has(x)&&!(p.id&&p.id.includes(x))&&!(p.group==='cpu'&&/^[3579]$/.test(x)));
  if(!required.length&&!p.id)return false;
  return required.every(x=>{
    if(got.includes(x))return true;
    if(/^\d+gb$/.test(x)&&got.includes(x.slice(0,-1)))return true;
    if(/^ddr[2345]$/.test(x)&&got.includes('ddr')&&got.includes(x.slice(-1)))return true;
    if(/^\d{4,5}$/.test(x)&&got.some(v=>v===x+'mhz'||v===x+'mt'))return true;
    if(x.length>=4&&/\d/.test(x)&&/[a-z]/.test(x))return combined.includes(x) && !got.some(z=>z.startsWith(x)&&/^(?:ti|x|xt|xtx|plus|pro|k|f|kf|b|m|s)$/.test(z.slice(x.length)));
    return false;
  });
}
function csv(row) {
  const fields=[];let current='',quoted=false;
  for(let i=0;i<row.length;i++){
    const ch=row[i];
    if(ch==='"'){
      if(quoted&&row[i+1]==='"'){current+='"';i++;}else quoted=!quoted;
    } else if(!quoted&&ch===','){fields.push(current);current='';}else current+=ch;
  }
  fields.push(current);return quoted?[]:fields;
}
function discover(text,p,now) {
  // PriceDrift dates use Australian local calendar days. Dates only shortlist URLs.
  const today=new Date(now+11*3600000).toISOString().slice(0,10);
  const oldest=new Date(now-6*86400000).toISOString().slice(0,10);
  const latest=new Map();
  const lines=text.split(/\r?\n/);
  if(!lines[0]?.startsWith('product_id,brand,product,capacity,capacity_gb,condition,price_aud,observed_at,retailer,availability,counted,source_url'))return [];
  for(const line of lines) {
    if(!line.includes('https://')||line.includes('web.archive.org'))continue;
    const row=csv(line); if(row.length!==12)continue;
    const [,,title,,,condition,,date,,stock,counted,url]=row;
    const link=productURL(url);
    if(!link||date<oldest||date>today||!/^\d{4}-\d\d-\d\d$/.test(date))continue;
    const past=latest.get(link.key);
    if(past&&past.date>date)continue;
    const candidate=title+' '+url.replace(/[-_]/g,' ');
    const full=matches(p,title);
    const isRelevant=full || (p.part&&compact(candidate).includes(p.part)) ||
      (!p.part&&p.id&&model(candidate)===p.id) || (!p.id&&compact(candidate).includes(compact(p.query)));
    if(!isRelevant&&!past)continue;
    const ok=condition==='new'&&stock==='InStock'&&counted==='yes';
    latest.set(link.key,{...link,date,ok:ok&&!(past?.date===date&&!past.ok),relevant:isRelevant,
      priority:(full?50:0)+(p.part&&compact(candidate).includes(p.part)?100:0)+tokens(p.query).filter(w=>w.length>=2 && compact(candidate).includes(w)).length});
  }
  return [...latest.values()].filter(x=>x.ok&&x.relevant);
}
function extract(html,p,url,now) {
  const link=productURL(url); if(!link)return null;
  const scripts=html.matchAll(/<script\b[^>]*\btype\s*=\s*["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script\s*>/gi);
  const products=[];
  for(const m of scripts){
    let block;try{block=JSON.parse(m[1]);}catch{continue;}
    for(const obj of [].concat(block?.['@graph']||block||[])){
      const item=obj?.mainEntity||obj;
      if(item?.['@type']==='Product')products.push(item);
    }
  }
  if(products.length!==1)return null;
  const item=products[0];
  const title=String(item.name||'').replace(/&amp;/g,'&').replace(/&quot;/g,'"').trim();
  if(!title||title.length>350||!matches(p,title,item.mpn,item.sku))return null;
  const offers=[].concat(item.offers||[]);
  if(offers.length!==1)return null;
  const offer=offers[0];
  if(offer?.['@type']!=='Offer'||offer.priceCurrency!=='AUD'||productURL(offer.url||item.url)?.key!==link.key)return null;
  if(!/^https?:\/\/schema\.org\/InStock$/.test(offer.availability)||!/^https?:\/\/schema\.org\/NewCondition$/.test(offer.itemCondition))return null;
  if(offer.priceValidUntil && !(Date.parse(offer.priceValidUntil)>=now))return null;
  if(!/^\d{1,6}(?:\.\d{1,2})?$/.test(String(offer.price))||Number(offer.price)<=0)return null;
  const conflict=/<(?:meta|link)\b[^>]*(?:itemprop=["']availability["']|property=["'](?:og|product):availability["'])[^>]*(?:outofstock|out of stock|sold out|preorder|backorder|discontinued)/i;
  if(conflict.test(html)||/<(?:h1|title)\b[^>]*>[^<]*(?:404|page not found|product not found|product unavailable|no longer available|sold out|out of stock|discontinued|access denied)\b/i.test(html)||
    /<button\b[^>]*\bdisabled\b[^>]*>\s*(?:sold out|out of stock|unavailable|pre[- ]?order|back[- ]?order)\s*<\/button>/i.test(html))return null;
  return {title,mpn:String(item.mpn||'').slice(0,80),price:Number(offer.price),currency:'AUD',condition:'new',
    marketplace:link.shop,url:link.url,availability:'InStock',checkedAt:now};
}
function service(fetcher,clock=Date.now) {
  const cache=new Map(), progress=new Map();
  async function get(url,feed=false) {
    const abort=new AbortController();
    const timer=setTimeout(()=>abort.abort(),feed?12000:8000);
    try{
      // React Native's whatwg-fetch appends a timestamp to the URL for the cache option.
      // Keep the original address intact for redirect checks and require revalidation via HTTP.
      const resp=await fetcher(url,{signal:abort.signal,credentials:'omit',redirect:'error',headers:{'Cache-Control':'no-cache, no-store','Pragma':'no-cache','Accept':feed?'text/csv, application/json':'text/html'}});
      if(resp.status!==200 || resp.redirected || resp.url!==url)throw Error('Link unavailable');
      const date=Date.parse(resp.headers.get('date')||'');
      if(!feed&&((Number.isFinite(date)&&Math.abs(clock()-date)>ageLimit)||Number(resp.headers.get('age')||0)*1000>ageLimit))throw Error('Stale page');
      const max=feed?5000000:2400000;
      if(Number(resp.headers.get('content-length'))>max)throw Error('Oversized response');
      const body=await resp.text(); if(body.length>max)throw Error('Oversized response');
      return body;
    }finally{clearTimeout(timer);}
  }
  async function load(name){
    const cached=cache.get(name);
    if(cached&&cached.until>clock())return cached.promise;
    const promise=get('https://pricedrift.com.au/data/prices/'+name+'.csv',true);
    cache.set(name,{until:clock()+15*60000,promise});
    while(cache.size>3)cache.delete(cache.keys().next().value);
    try{return await promise;}catch(e){cache.delete(name);throw e;}
  }
  async function search(request) {
    const p=profile(request);
    if(!p)return {products:[],message:'Choose a specific model or part number. Include the capacity or variant you need.'};
    const productSet=new Map();
    let failed=0;
    await Promise.all(p.feeds.map(async name=>{
      try{for(const row of discover(await load(name),p,clock()))productSet.set(row.key,row);}catch{failed++;}
    }));
    if(!productSet.size) {
      try{
        const url='https://partpilot-api.wrightmax119.workers.dev/prices?condition=new&fresher_than=24h&limit=20&q='+encodeURIComponent(p.query);
        const result=JSON.parse(await get(url,true));
        for(const x of result.products||[]){
          const link=productURL(x.url);
          if(!link||x.currency!=='AUD'||x.availability!=='InStock'||!matches(p,x.title,x.mpn))continue;
          productSet.set(link.key,{...link,priority:1});
        }
      }catch{failed++;}
    }
    const candidates=[...productSet.values()].sort((a,b)=>b.priority-a.priority||String(b.date).localeCompare(String(a.date)));
    const seen=new Set(),ordered=[],extra=[];
    for(const x of candidates){
      if(seen.has(x.host))extra.push(x);else {seen.add(x.host);ordered.push(x);}
    }
    const chosen=[...ordered,...extra].slice(0,request.quick?3:8);
    const results=[];
    let pos=0;
    async function visit(){
      while(pos<chosen.length){
        const {url}=chosen[pos++];
        try{
          const page=await get(url);
          const offer=extract(page,p,url,clock());
          if(offer)results.push(offer);
        }catch{failed++;}
      }
    }
    await Promise.all(Array.from({length:3},visit));
    results.sort((a,b)=>a.price-b.price);
    return {products:results,checked:chosen.length,failed,message:results.length?'':failed?'Some shops could not be checked. No exact in-stock offer was confirmed.':'No new, in-stock listing could be confirmed for this model.'};
  }
  return request=>{
    const tag=JSON.stringify([request.q,request.category,request.mpn,!!request.quick]);
    if(!progress.has(tag))progress.set(tag,search(request).finally(()=>progress.delete(tag)));
    return progress.get(tag);
  };
}
module.exports={service,extract,productURL,profile,matches,discover,ageLimit};
