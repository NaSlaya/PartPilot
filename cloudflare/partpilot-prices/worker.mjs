import "../../mobile/assets/price-search.js";

const core=globalThis.PartPilotPriceSearch;
const LEGACY="https://partpilot-api.wrightmax119.workers.dev/prices";
const cors={"Access-Control-Allow-Origin":"*","Access-Control-Allow-Methods":"GET,OPTIONS","Access-Control-Allow-Headers":"Content-Type,Accept"};
const json=(body,status=200,extra={})=>new Response(JSON.stringify(body),{status,headers:{...cors,"Content-Type":"application/json; charset=utf-8",...extra}});
async function readJson(url,fetcher){
  const controller=new AbortController();const timer=setTimeout(()=>controller.abort(),6500);
  try{
    const response=await fetcher(String(url),{headers:{Accept:"application/json","Accept-Language":"en-AU,en;q=0.9"},signal:controller.signal,redirect:"manual"});
    if(!response.ok){await response.body?.cancel().catch(()=>{});throw new Error("HTTP "+response.status);}
    return await response.json();
  }finally{clearTimeout(timer);}
}
export function shopifyOffers(data,store,checkedAt){
  const products=data?.resources?.results?.products;
  if(!Array.isArray(products))throw new Error("Unexpected storefront response");
  return products.flatMap(p=>{
    const price=core.price(p.price);
    const max=core.price(p.price_max);
    if(price===null||(max!==null&&max!==price)||typeof p.url!=="string")return [];
    let url;try{url=new URL(p.url,"https://"+(["mwave.com.au","pclan.com.au","jlicomputers.com.au"].includes(store[1])?"www.":"")+store[1]).href;}catch{return [];}
    const hostname=new URL(url).hostname;
    if(!(hostname===store[1]||hostname.endsWith("."+store[1]))||!core.safeUrl(url))return [];
    // Predictive search only supplies an indicative storefront price, not a checkout quote.
    return [{title:p.title,price,currency:"AUD",url,marketplace:store[0],condition:"unknown",in_stock:typeof p.available==="boolean"?p.available:undefined,updated_at:checkedAt,source:"Retailer storefront",shippingIsPostcodeSpecific:false,liveCheckoutVerified:false}];
  });
}
async function storefront(store,q,fetcher,checkedAt){
  const host=["mwave.com.au","pclan.com.au","jlicomputers.com.au"].includes(store[1])?"www."+store[1]:store[1];
  const u=new URL("https://"+host+"/search/suggest.json");
  u.searchParams.set("q",q);u.searchParams.set("resources[type]","product");u.searchParams.set("resources[limit]","10");
  u.searchParams.set("resources[options][unavailable_products]","last");
  return shopifyOffers(await readJson(u,fetcher),store,checkedAt);
}
export async function search(params,fetcher=(url,options)=>globalThis.fetch(url,options)){
  const q=(params.get("q")||"").trim().slice(0,160);
  if(!q)return {error:"Enter a component model."};
  const category=params.get("category")||"all",marketplace=params.get("marketplace")||"",sort=params.get("sort")||"best_match";
  const condition=params.get("condition")||"",inStock=params.get("in_stock")==="1",checkedAt=new Date().toISOString();
  const jobs=[];
  const legacy=new URL(LEGACY);legacy.searchParams.set("q",q);legacy.searchParams.set("limit","50");legacy.searchParams.set("sort","best_match");
  for(const k of ["marketplace","fresher_than","condition"])if(params.get(k))legacy.searchParams.set(k,params.get(k));
  jobs.push(["Cached marketplace catalogue",async()=>{
    const result=await readJson(legacy,fetcher);
    if(!Array.isArray(result.products))throw new Error("Unexpected catalogue response");
    return result.products.map(p=>({...p,source:"Cached marketplace",liveCheckoutVerified:false,shippingIsPostcodeSpecific:false}));
  }]);
  if(!marketplace)for(const store of core.stores.filter(s=>s[2]==="shopify"))jobs.push([store[0],()=>storefront(store,q,fetcher,checkedAt)]);
  // Run in batches of five to stay below Workers' simultaneous outbound connection cap.
  const sources=[],raw=[];
  for(let i=0;i<jobs.length;i+=5){
    await Promise.all(jobs.slice(i,i+5).map(async ([name,run])=>{
      try{const products=await run();raw.push(...products);sources.push({name,status:"ok",count:products.length});}
      catch(e){const reason=/^HTTP \d{3}$/.test(e?.message)?e.message:e?.name==="AbortError"?"timeout":"source_error";sources.push({name,status:"unavailable",count:0,reason});}
    }));
  }
  const products=core.rank(raw,q,{category,sort,condition,inStock,includeUnavailable:false});
  const freshness={"24h":86400000,"7d":604800000,"30d":2592000000}[params.get("fresher_than")];
  const filtered=freshness?products.filter(p=>{const n=Date.parse(p.updated_at);return Number.isFinite(n)&&n<=Date.parse(checkedAt)&&Date.parse(checkedAt)-n<=freshness;}):products;
  return {products:filtered,count:filtered.length,match:filtered.length?"all_terms":"miss",checkedAt,sources:sources.sort((a,b)=>a.name.localeCompare(b.name)),shippingIsPostcodeSpecific:false,liveCheckoutVerified:false,hasMore:false,sourceLimit:"Up to 50 cached listings and 10 suggestions per storefront; not an exhaustive market scan."};
}
export default {async fetch(request,env,ctx){
  const u=new URL(request.url);
  if(request.method==="OPTIONS")return new Response(null,{status:204,headers:cors});
  if(request.method!=="GET")return json({error:"Method not allowed"},405);
  if(u.pathname==="/health")return json({ok:true,service:"PartPilot price comparison"});
  if(u.pathname!=="/prices")return json({error:"Not found"},404);
  const q=(u.searchParams.get("q")||"").trim();
  if(!q||q.length>160)return json({error:"Enter a product name of 1–160 characters."},400);
  const cacheUrl=new URL(u.origin+"/prices");
  for(const k of ["q","category","marketplace","sort","condition","in_stock","fresher_than"])if(u.searchParams.has(k))cacheUrl.searchParams.set(k,u.searchParams.get(k));
  cacheUrl.searchParams.sort();
  const key=new Request(cacheUrl.href);
  const cache=typeof caches!=="undefined"?caches.default:null;
  try{const hit=await cache?.match(key);if(hit)return hit;}catch{}
  const result=await search(cacheUrl.searchParams);
  if(result.error)return json(result,400);
  if(result.sources.every(s=>s.status!=="ok"))return json(result,502);
  const complete=result.sources.every(s=>s.status==="ok");
  const response=json(result,200,{"Cache-Control":complete?"public, max-age=300":"public, max-age=60"});
  if(cache&&ctx)ctx.waitUntil(cache.put(key,response.clone()).catch(()=>{}));
  return response;
}};
