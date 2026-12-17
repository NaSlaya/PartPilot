/* PartPilot exact-term search and source directory. Shared by WebView and price Worker. */
(function(root){
function createPriceSearch(stores,trackers){
  const normalise=s=>String(s??"").toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g,"").replace(/(\d)\s*(tb|gb|mb|mhz|w|hz)\b/g,"$1$2").replace(/\b(rtx|gtx|rx|arc)\s*[-]?\s*(\d{3,4})(?:\s*(ti\s*super|ti|super|xtx|xt|gre|m))?\b/g,(_,brand,num,suffix)=>brand+" "+num+(suffix?" "+suffix.replace(/\s+/g,"").replace("tisuper","ti super"):"")).replace(/[^a-z0-9]+/g," ").trim();
  const gpu=s=>[...normalise(s).matchAll(/\b(rtx|gtx|rx|arc)\s+(\d{3,4})(?:\s+(ti super|ti|super|xtx|xt|gre|m))?\b/g)].map(m=>m[1]+m[2]+(m[3]||"").replace(/ /g,""));
  const cpu=s=>[...normalise(s).matchAll(/\b(\d{4,5}(?:x3d|xt|x|g|ge|f|kf|k|ks|t|hx|hs|h|u|p))\b/g)].map(m=>m[1]);
  const stop=new Set(["the","and","for","with","processor","cpu","gpu","graphics","card","cards","desktop","memory","ram","ssd","drive"]);
  const accessory=/\b(?:water\s*block|backplate|replacement fan|bracket|riser|thermal pad|empty box|box only|for parts|repair service|sticker|keychain|manual only|cooler only|user guide|installation guide|step by step manual|handbook|ebook|paperback|instruction manual)\b/;
  const system=/\b(?:gaming (?:pc|computer|desktop|laptop)|prebuilt|pre built|notebook|laptop|complete pc|desktop pc|workstation pc|mini pc|pc build|bundle|upgrade kit|combo|(?:processor|cpu) with .{0,100}motherboard|motherboard with .{0,100}(?:processor|cpu))\b/;
  function matches(query,title,category="all"){
    const q=normalise(query),t=normalise(title);
    if(!q||!t)return false;
    const qg=gpu(q),tg=gpu(t),qc=cpu(q),tc=cpu(t);
    const hardware=qg.length||qc.length||["gpu","cpu"].includes(category);
    if(hardware&&(accessory.test(t)||system.test(t))&&!accessory.test(q)&&!system.test(q))return false;
    if(qg.some(x=>!tg.includes(x))||qc.some(x=>!tc.includes(x)))return false;
    if(qg.length&&tg.some(x=>!qg.includes(x)))return false;
    if(qc.length&&tc.some(x=>!qc.includes(x)))return false;
    const storage=category==="storage"||/\b(?:ssd|nvme|hdd|990 pro|980 pro|970 evo)\b/.test(q)||/\b\d+tb\b/.test(q);
    if(storage){const caps=s=>new Set([...s.matchAll(/\b(\d+(?:\.\d+)?)(tb|gb)\b/g)].map(m=>Number(m[1])*(m[2]==="tb"?1000:1)));const qc=caps(q),tc=caps(t);if(qc.size===1&&tc.size>1&&[...tc].some(n=>!qc.has(n)))return false;}
    const needed=q.split(" ").filter(x=>!stop.has(x));
    if(!needed.length)return q.split(" ").every(x=>t.split(" ").includes(x));
    const ts=new Set(t.split(" "));
    return needed.every(x=>ts.has(x));
  }
  function price(v){
    if(typeof v==="string"){if(!/^(?:AUD\s*|A\$\s*|\$\s*)?\d+(?:,\d{3})*(?:\.\d{1,2})?(?:\s*AUD)?$/i.test(v.trim()))return null;v=Number(v.replace(/AUD|A\$|\$|,/gi,"").trim());}
    return typeof v==="number"&&Number.isFinite(v)&&v>0?Math.round(v*100)/100:null;
  }
  const trusted=[...stores.map(s=>s[1]),"lianex.ai"];
  function safeUrl(value){
    try{const u=new URL(value);if(u.protocol!=="https:"||u.username||u.password||u.port||!trusted.some(h=>u.hostname===h||u.hostname.endsWith("."+h)))return null;
      u.hash="";for(const k of [...u.searchParams.keys()])if(/^(utm_.*|gclid|fbclid|ref|tag|_pos|_sid|_ss)$/i.test(k))u.searchParams.delete(k);return u.href;
    }catch{return null;}
  }
  function condition(p){const c=normalise(p.condition),t=normalise(p.title||p.name);
    if(/\b(refurbished|renewed|reconditioned|refurb|open box|ex demo|ex display)\b/.test(c+" "+t))return "refurbished";
    if(/\b(used|pre owned|second hand|secondhand)\b/.test(c+" "+t))return "used";
    if(/\b(new|brand new)\b/.test(c)||/\bbrand new\b/.test(t))return "new";
    return "unknown";
  }
  function stock(p){const s=normalise(p.availability||p.stockStatus||"");if(/pre\s?order|back\s?order/.test(s))return "preorder";if(p.in_stock===false||/out of stock|sold out|unavailable/.test(s))return "out_of_stock";if(p.in_stock===true||/^(in stock|available|instock)$/.test(s))return "in_stock";return "unknown";}
  function clean(raw,query,category="all"){
    if(!raw||typeof raw!=="object")return null;
    const title=String(raw.title||raw.name||"").trim();
    if(!matches(query,title,category)||String(raw.currency||"").toUpperCase()!=="AUD")return null;
    const n=price(raw.price??raw.displayed_price??raw.amount??raw.current_price);
    const url=safeUrl(raw.url||(/^\/(?!\/)/.test(raw.permalink||"")?"https://lianex.ai"+raw.permalink:""));
    if(n===null||!url)return null;
    const conditionValue=condition(raw),stockValue=stock(raw);
    return {...raw,title,price:n,currency:"AUD",url,condition:conditionValue,availability:stockValue,marketplace:String(raw.marketplace||raw.provider||new URL(url).hostname),matchQuality:"all_terms",shippingIsPostcodeSpecific:false};
  }
  function rank(products,query,options={}){
    const unique=new Map();
    for(const raw of Array.isArray(products)?products:[]){
      const p=clean(raw,query,options.category);if(!p)continue;
      if(options.condition&&p.condition!==options.condition)continue;
      if(options.inStock&&p.availability!=="in_stock")continue;
      if(!options.includeUnavailable&&p.availability==="out_of_stock")continue;
      const prev=unique.get(p.url);
      const time=x=>Date.parse(x.updated_at||"")||0;
      if(!prev||time(p)>time(prev)||(time(p)===time(prev)&&p.price>prev.price))unique.set(p.url,p);
    }
    const a=[...unique.values()];
    const stockOrder={in_stock:0,unknown:1,preorder:2,out_of_stock:3};
    return a.sort((x,y)=>options.sort==="price_desc"?y.price-x.price:options.sort==="price"?x.price-y.price:(stockOrder[x.availability]-stockOrder[y.availability])||((x.condition==="new"?0:1)-(y.condition==="new"?0:1))||x.price-y.price);
  }
  return Object.freeze({stores,trackers,normalise,matches,price,safeUrl,rank});
}
root.PartPilotPriceSearch=createPriceSearch([["Scorptec","scorptec.com.au"],["Centre Com","centrecom.com.au"],["PC Case Gear","pccasegear.com"],["Mwave","mwave.com.au","shopify"],["Umart","umart.com.au"],["JW Computers","jw.com.au"],["Computer Alliance","computeralliance.com.au"],["PLE Computers","ple.com.au"],["MSY","msy.com.au"],["PCByte","pcbyte.com.au"],["Amazon Australia","amazon.com.au"],["eBay Australia","ebay.com.au"],["JB Hi-Fi","jbhifi.com.au"],["AliExpress","aliexpress.com"],["CPL","cplonline.com.au"],["BPC Technology","bpctech.com.au"],["TechFast","techfast.com.au"],["Skycomp","skycomp.com.au"],["IJK","ijk.com.au"],["Techbuy","techbuy.com.au"],["MegaBuy","megabuy.com.au"],["AusPCMarket","auspcmarket.com.au"],["Device Deal","devicedeal.com.au"],["Budget PC","budgetpc.com.au"],["PC LAN","pclan.com.au","shopify"],["Dcomp","dcomponline.com.au"],["Auscomp","auscompcomputers.com"],["Photech","photechcomputers.com.au"],["Online Computer","onlinecomputer.com.au"],["i-Tech","i-tech.com.au"],["Thermaltake Australia","thermaltake.com.au","shopify"],["Mike PC AU","mikepc.com.au","shopify"],["HTECH Computers","htech.com.au","shopify"],["MEOW Computer","meowcomputer.com.au","shopify"],["JLI Computers","jlicomputers.com.au","shopify"],["Kogan","kogan.com"],["Officeworks","officeworks.com.au"],["Harvey Norman","harveynorman.com.au"],["The Good Guys","thegoodguys.com.au"],["PC Parts Australia","pcpartsaustralia.com"],["Austin Computers","austin.net.au"],["Shopping Express","shoppingexpress.com.au"],["Newegg Australia","newegg.com"],["Allneeds Computers","allneeds.com.au"],["ITSpot","itspot.com.au"],["The Computer Shop Australia","thecomputershopaustralia.com.au"],["AZ Techcom","aztechcomonline.com.au"],["Lexro","lexro.com.au"]],[["StaticICE","staticice.com.au"],["PCPartPicker AU","au.pcpartpicker.com"],["DropHawk","drophawk.net"],["PriceDrift","pricedrift.com.au"],["PCPartScout","pcpartscout.net"],["PriceRoo","priceroo.com.au"],["Rigsmith","rigsmith.com.au"],["RatPrice","ratprice.com"]]);
})(typeof window!=='undefined'?window:globalThis);

const core=globalThis.PartPilotPriceSearch;
function retailerDiscoveryModule(){
 const host=(h,d)=>h===d||h.endsWith("."+d), marketDomains={amazon:"amazon.com.au",ebay:"ebay.com.au",jbhifi:"jbhifi.com.au",aliexpress:"aliexpress.com"};
 function parse(html,url,store,q,category,checkedAt,core){
  const out=[];
  function walk(x,depth=0){
   if(!x||typeof x!=="object"||depth>10)return;
   if(Array.isArray(x)){for(const a of x)walk(a,depth+1);return;}
   if([x["@type"]].flat().includes("Product")&&typeof x.name==="string"&&core.matches(q,x.name,category)){
    for(const o of [x.offers].flat().filter(Boolean)){
     if(![o["@type"]].flat().includes("Offer"))continue;
     const p=core.price(o.price??o.priceSpecification?.price);
     if(p===null||String(o.priceCurrency??o.priceSpecification?.priceCurrency??"").toUpperCase()!=="AUD")continue;
     if(o.url){try{if(!host(new URL(o.url,url).hostname,store[1]))continue;}catch{continue;}}
     const a=String(o.availability||"").split("/").pop().toLowerCase(),c=String(o.itemCondition||x.itemCondition||"").split("/").pop().toLowerCase();
     out.push({title:x.name,price:p,currency:"AUD",url,marketplace:store[0],condition:({newcondition:"new",usedcondition:"used",refurbishedcondition:"refurbished"})[c]||"unknown",availability:({instock:"in_stock",outofstock:"out_of_stock",soldout:"out_of_stock",preorder:"preorder",backorder:"preorder"})[a]||"unknown",updated_at:checkedAt,source:"Retailer product page",liveCheckoutVerified:false,shippingIsPostcodeSpecific:false});
    }
   }
   if(x["@graph"])walk(x["@graph"],depth+1);if(x.mainEntity)walk(x.mainEntity,depth+1);
  }
  const re=/<script\b[^>]*\btype\s*=\s*["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script\s*>/gi;let m;while((m=re.exec(html))){try{walk(JSON.parse(m[1].trim()));}catch{}}
  return out;
 }
 async function timed(fetcher,url,accept,handler){
  const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),6500);
  try{const r=await fetcher(String(url),{headers:{Accept:accept,"Accept-Language":"en-AU,en;q=0.9"},signal:controller.signal,redirect:"manual"});if(!r.ok){await r.body?.cancel().catch(()=>{});throw Error("HTTP "+r.status);}return await handler(r);}finally{clearTimeout(timer);}
 }
 async function html(r){
  if(!/text\/html|application\/xhtml/i.test(r.headers.get("content-type")||"")||!r.body)throw Error("not_html");
  const reader=r.body.getReader(),decoder=new TextDecoder();let size=0,s="";
  try{while(size<800000){const {done,value}=await reader.read();if(done)break;s+=decoder.decode(value.subarray(0,800000-size),{stream:true});size+=value.length;}return s+decoder.decode();}finally{await reader.cancel().catch(()=>{});}
 }
 async function batch(items,fn){const out=[];for(let i=0;i<items.length;i+=5)out.push(...await Promise.all(items.slice(i,i+5).map(fn)));return out;}
 async function discover(q,category,marketplace,checkedAt,fetcher,core){
  const stores=core.stores.filter(s=>marketplace?marketDomains[marketplace]===s[1]:s[1]!=="aliexpress.com");
  const groups=[];let group=[];const query=a=>q+" buy price Australia ("+a.map(s=>"site:"+s[1]).join(" OR ")+")";
  for(const s of stores){if(group.length&&(query([...group,s]).length>285||group.length>=7)){groups.push(group);group=[];}group.push(s);}if(group.length)groups.push(group);
  const sources=[],links=[],seen=new Set();
  const candidates=(await batch(groups,async group=>{
   const name="Web discovery: "+group.map(s=>s[0]).join(", "),u=new URL("https://partpilot-api.wrightmax119.workers.dev/research");u.searchParams.set("q",query(group));
   try{const data=await timed(fetcher,u,"application/json",r=>r.json());if(!Array.isArray(data.results))throw Error("invalid_response");const matches=[];
    for(const r of data.results){const safe=core.safeUrl(r.url);if(!safe||!core.matches(q,r.title,category))continue;const u=new URL(safe),store=group.find(s=>host(u.hostname,s[1]));if(!store||u.pathname==="/"||seen.has(safe))continue;if(store[1]==="newegg.com"&&!u.pathname.startsWith("/global/au-en/"))continue;seen.add(safe);matches.push({title:String(r.title).slice(0,250),url:safe,retailer:store[0],store});}
    sources.push({name,status:"ok",count:matches.length,kind:"discovery"});return matches;
   }catch(e){sources.push({name,status:"unavailable",count:0,reason:e?.name==="AbortError"?"timeout":String(e?.message||"source_error").slice(0,80),kind:"discovery"});return [];}
  })).flat();
  for(const {store,...x} of candidates)links.push({...x,price:null,availability:"unknown"});
  if(!marketplace||marketplace==="amazon")links.push({title:"Search Amazon Australia",url:"https://www.amazon.com.au/s?k="+encodeURIComponent(q),retailer:"Amazon Australia",price:null,availability:"unknown"});
  const perStore=new Map();for(const x of candidates){if(!perStore.has(x.retailer))perStore.set(x.retailer,[]);perStore.get(x.retailer).push(x);}
  const pages=[];for(let i=0;i<2;i++)for(const a of perStore.values()){const x=a[i];if(x&&!["amazon.com.au","ebay.com.au","aliexpress.com"].includes(x.store[1]))pages.push(x);}
  const products=(await batch(pages.slice(0,15),async x=>{const name=x.retailer+" product page";try{const offers=parse(await timed(fetcher,x.url,"text/html",html),x.url,x.store,q,category,checkedAt,core);sources.push({name,status:"ok",count:offers.length,kind:"product_page"});return offers;}catch(e){sources.push({name,status:"unavailable",count:0,reason:e?.name==="AbortError"?"timeout":String(e?.message||"source_error").slice(0,80),kind:"product_page"});return [];}})).flat();
  return {products,sources,links};
 }
 return {parse,discover};
}
const retailerDiscovery=retailerDiscoveryModule();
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
function parseAmazonSearch(html,q,core,checkedAt){
  const decode=s=>String(s).replace(/&(#x[0-9a-f]+|#\d+|amp|quot|apos|lt|gt|nbsp);/gi,(m,k)=>{if(k[0]==="#"){const n=k[1].toLowerCase()==="x"?parseInt(k.slice(2),16):Number(k.slice(1));return n>0&&n<=0x10ffff?String.fromCodePoint(n):m;}return ({amp:"&",quot:'"',apos:"'",lt:"<",gt:">",nbsp:" "})[k.toLowerCase()]||m;});
  const plain=s=>decode(s.replace(/<[^>]*>/g," ")).replace(/\s+/g," ").trim();
  const attr=(tag,name)=>{const m=tag.match(new RegExp("\\b"+name+"\\s*=\\s*([\"'])(.*?)\\1","i"));return m?.[2]||"";};
  if(/<title[^>]*>\s*(?:Amazon CAPTCHA|Robot Check|Sorry!)/i.test(html)||/id=["']captchacharacters["']/i.test(html))throw Error("Amazon access restricted");
  const starts=[...html.matchAll(/<div\b[^>]*\bdata-component-type\s*=\s*["']s-search-result["'][^>]*>/gi)];
  const results=[];
  for(let i=0;i<starts.length;i++){
    const asin=attr(starts[i][0],"data-asin");if(!/^[A-Z0-9]{10}$/.test(asin))continue;
    const card=html.slice(starts[i].index+starts[i][0].length,starts[i+1]?.index??Math.min(html.length,starts[i].index+100000));
    const head=card.match(/<h2\b[^>]*>([\s\S]*?)<\/h2>/i);
    const title=head?plain(head[1]):"";
    if(!title||!core.matches(q,title))continue;
    const prices=[];
    for(const m of card.matchAll(/<span\b([^>]*\bclass\s*=\s*["'][^"']*\ba-price\b[^"']*["'][^>]*)>\s*<span\b([^>]*\bclass\s*=\s*["'][^"']*\ba-offscreen\b[^"']*["'][^>]*)>([\s\S]*?)<\/span>/gi)){
      const cls=attr(m[1],"class").split(/\s+/);
      if(!cls.includes("a-price")||cls.includes("a-text-price")||cls.includes("a-price-range")||attr(m[1],"data-a-strike")==="true")continue;
      const value=plain(m[3]);if(!/^(?:A\$|AU\$|AUD\s*|\$)\s*\d+(?:,\d{3})*(?:\.\d{2})$/.test(value))continue;
      const price=core.price(value.replace(/^AU\$/,"A$"));if(price!==null)prices.push(price);
    }
    const distinct=[...new Set(prices)];if(distinct.length!==1)continue;

    results.push({title,price:distinct[0],currency:"AUD",url:"https://www.amazon.com.au/dp/"+asin,marketplace:"Amazon Australia",condition:"unknown",availability:"unknown",updated_at:checkedAt,source:"Retailer storefront",sourceDetail:"Amazon AU search listing",liveCheckoutVerified:false,shippingIsPostcodeSpecific:false,priceObservation:"live_listing"});
  }
  if(!starts.length&&!/no results for|did not match any products|no products found/i.test(html))throw Error("Amazon listing format unavailable");
  return results;
}
function amazonSearchCandidates(html,q,core){
 const out=[];
 const starts=[...html.matchAll(/<div\b[^>]*\bdata-component-type\s*=\s*["']s-search-result["'][^>]*>/gi)];
 for(let i=0;i<starts.length;i++){
  const asin=starts[i][0].match(/\bdata-asin\s*=\s*["']([A-Z0-9]{10})["']/i)?.[1];if(!asin)continue;
  const card=html.slice(starts[i].index+starts[i][0].length,starts[i+1]?.index??Math.min(html.length,starts[i].index+100000));
  const h=card.match(/<h2\b[^>]*>([\s\S]*?)<\/h2>/i);
  const title=h?.[1].replace(/<[^>]*>/g," ").replace(/&amp;/gi,"&").replace(/\s+/g," ").trim();
  if(title&&core.matches(q,title))out.push(asin.toUpperCase());
 }
 return [...new Set(out)].slice(0,2);
}
async function amazonLiveSearch(q,fetcher,checkedAt){
  const u=new URL("https://www.amazon.com.au/s");u.searchParams.set("k",q);
  const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),6500);
  try{
    const r=await fetcher(u.href,{headers:{Accept:"text/html","Accept-Language":"en-AU,en;q=0.9"},signal:controller.signal,redirect:"manual"});
    if(!r.ok){await r.body?.cancel().catch(()=>{});throw Error("HTTP "+r.status);}
    if(!/text\/html/i.test(r.headers.get("content-type")||"")||!r.body)throw Error("Amazon listing unavailable");
    const reader=r.body.getReader(),decoder=new TextDecoder();let size=0,html="";
    try{for(;;){const {done,value}=await reader.read();if(done)break;size+=value.length;if(size>3500000)throw Error("Amazon response too large");html+=decoder.decode(value,{stream:true});}html+=decoder.decode();}finally{await reader.cancel().catch(()=>{});}
    const offers=parseAmazonSearch(html,q,core,checkedAt);
    if(offers.length)return offers;
    const result=[];for(const asin of amazonSearchCandidates(html,q,core)){try{result.push(...await amazonProductPage(asin,q,"all",checkedAt,fetcher));}catch(e){if(/HTTP (?:403|429|503)|restricted/i.test(String(e?.message)))break;}}
    return result;
  }finally{clearTimeout(timer);}
}
function parseAmazonProduct(html,url,q,category,checkedAt,core,retailerDiscovery){
 if(/<title[^>]*>\s*(?:Amazon CAPTCHA|Robot Check|Sorry!)/i.test(html)||/id=["']captchacharacters["']/i.test(html))throw Error("Amazon access restricted");
 const structured=retailerDiscovery.parse(html,url,["Amazon Australia","amazon.com.au"],q,category,checkedAt,core).filter(x=>x.availability!=="out_of_stock");
 if(structured.length)return structured.map(x=>({...x,source:"Retailer storefront",sourceDetail:"Amazon AU product page",priceObservation:"live_listing"}));
 const m=html.match(/<span\b[^>]*\bid\s*=\s*["']productTitle["'][^>]*>([\s\S]*?)<\/span>/i),title=m?.[1].replace(/<[^>]*>/g," ").replace(/&amp;/gi,"&").replace(/&#39;|&apos;/gi,"'").replace(/&quot;/gi,'"').replace(/\s+/g," ").trim();
 if(!title||!core.matches(q,title,category))return [];
 const prices=[...new Set([...html.matchAll(/<span\b[^>]*\bclass\s*=\s*["'][^"']*\bpriceToPay\b[^"']*["'][^>]*>\s*<span\b[^>]*\bclass\s*=\s*["'][^"']*\ba-offscreen\b[^"']*["'][^>]*>([^<]+)<\/span>/gi)].map(m=>m[1].trim()).filter(v=>/^(?:A\$|AU\$|AUD\s*|\$)\s*\d+(?:,\d{3})*\.\d{2}$/.test(v)).map(v=>core.price(v.replace(/^AU\$/,"A$"))).filter(v=>v!==null))];
 if(prices.length!==1)return [];
 return [{title,price:prices[0],currency:"AUD",url,marketplace:"Amazon Australia",condition:"unknown",availability:"unknown",updated_at:checkedAt,source:"Retailer storefront",sourceDetail:"Amazon AU product page",priceObservation:"live_listing",liveCheckoutVerified:false,shippingIsPostcodeSpecific:false}];
}
function amazonAsin(value){
 const m=String(value??"").match(/^https:\/\/(?:www\.)?amazon\.com\.au\/(?:[^/?#]+\/)*(?:dp|gp\/product)\/([A-Z0-9]{10})(?=[/?#]|$)/i);return m?m[1].toUpperCase():null;
}
async function amazonProductPage(asin,q,category,checkedAt,fetcher){
 const url="https://www.amazon.com.au/dp/"+asin,controller=new AbortController(),timer=setTimeout(()=>controller.abort(),6500);
 try{
 const r=await fetcher(url,{headers:{Accept:"text/html","Accept-Language":"en-AU,en;q=0.9"},signal:controller.signal,redirect:"manual"});
 if(!r.ok){await r.body?.cancel().catch(()=>{});throw Error("HTTP "+r.status);}
 if(!/text\/html/i.test(r.headers.get("content-type")||"")||!r.body)throw Error("Amazon listing unavailable");
 const reader=r.body.getReader(),decoder=new TextDecoder();let size=0,html="";
 try{for(;;){const {done,value}=await reader.read();if(done)break;size+=value.length;if(size>4000000)throw Error("Amazon response too large");html+=decoder.decode(value,{stream:true});}html+=decoder.decode();}finally{await reader.cancel().catch(()=>{});}
 return parseAmazonProduct(html,url,q,category,checkedAt,core,retailerDiscovery);
 }finally{clearTimeout(timer);}
}
function amazonCatalogueQuery(q){
 const clean=String(q).trim();
 const cpu=clean.match(/\b\d{4,5}(?:x3d|xt|x|g|ge|kf|ks|k|f)\b/i);
 const gpu=clean.match(/\b(?:RTX|GTX|RX|ARC)\s*-?\s*\d{3,4}(?:\s+(?:Ti\s+Super|Ti|Super|XTX|XT|GRE))?\b/i);
 const model=cpu?.[0]||gpu?.[0];
 return model&&model.toLowerCase()!==clean.toLowerCase()?model:null;
}
function canonicalAmazonOffers(raw,asinFor){
 return raw.map(p=>{const id=asinFor(p.url);return id?{...p,url:"https://www.amazon.com.au/dp/"+id,marketplace:"Amazon Australia",asin:id}:p;});
}
function apiguruOffers(data,q,category,checkedAt,core,asinFor){
 if(data?.success!==true||!Array.isArray(data.products))throw Error("Invalid Apiguru response");
 return data.products.flatMap(p=>{
  const title=String(p.product_title||"").trim(),id=asinFor(p.product_url);
  if(!id||id!==String(p.asin||"").toUpperCase()||!core.matches(q,title,category)||String(p.currency||"").toUpperCase()!=="AUD")return [];
  const price=core.price(p.product_price);if(price===null)return [];
  const stock=String(p.product_stock_message||"").toLowerCase();
  if(/out of stock|currently unavailable|not available/.test(stock))return [];
  return [{title,price,currency:"AUD",url:"https://www.amazon.com.au/dp/"+id,marketplace:"Amazon Australia",asin:id,condition:"unknown",availability:/in stock/.test(stock)?"in_stock":"unknown",updated_at:checkedAt,source:"Retailer storefront",sourceDetail:"Apiguru Amazon AU search",priceObservation:"live_listing",liveCheckoutVerified:false,shippingIsPostcodeSpecific:false}];
 });
}
async function apiguruSearch(q,category,checkedAt,fetcher){
 const url="https://agent.apiguru.app/agent/v1/search/"+encodeURIComponent(q)+"/AU";
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),8500);
 try{
  const response=await fetcher(url,{headers:{Accept:"application/json"},signal:controller.signal,redirect:"manual"});
  if(!response.ok){await response.body?.cancel().catch(()=>{});throw Error([402,429].includes(response.status)?"Free provider quota exhausted":"HTTP "+response.status);}
  const data=await response.json();
  return apiguruOffers(data,q,category,checkedAt,core,amazonAsin);
 }finally{clearTimeout(timer);}
}
function canopyOffers(data,q,category,checkedAt,core,asinFor){
 const payload=data?.data??data;
 const results=payload?.amazonProductSearchResults?.productResults?.results??payload?.searchResults;
 if(!Array.isArray(results)||data?.errors?.length)throw Error("Invalid Canopy response");
 return results.flatMap(p=>{
  const title=String(p?.title||"").trim(),id=String(p?.asin||"").toUpperCase();
  const suppliedUrl=p?.url??p?.link;
  if(!/^[A-Z0-9]{10}$/.test(id)||(suppliedUrl&&asinFor(suppliedUrl)!==id))return [];
  if(!id||id!==String(p?.asin||"").toUpperCase()||!core.matches(q,title,category)||String(p?.price?.currency||"").toUpperCase()!=="AUD")return [];
  const price=core.price(p.price.value);if(price===null)return [];
  return [{title,price,currency:"AUD",url:"https://www.amazon.com.au/dp/"+id,marketplace:"Amazon Australia",asin:id,condition:"unknown",availability:"unknown",updated_at:checkedAt,source:"Retailer storefront",sourceDetail:"Canopy Amazon AU search",priceObservation:"live_listing",liveCheckoutVerified:false,shippingIsPostcodeSpecific:false}];
 });
}
async function canopySearch(q,checkedAt,fetcher,key){
 const u=new URL("https://rest.canopyapi.co/api/amazon/search");
 u.search=new URLSearchParams({searchTerm:q,domain:"AU",page:"1"}).toString();
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),13000);
 try{
  const r=await fetcher(u.href,{headers:{Accept:"application/json","API-KEY":key},signal:controller.signal,redirect:"manual"});
  if(!r.ok){await r.body?.cancel().catch(()=>{});throw Error([402,429].includes(r.status)?"Free provider quota exhausted":r.status===401?"Canopy API key rejected":"HTTP "+r.status);}
  return canopyOffers(await r.json(),q,"all",checkedAt,core,amazonAsin);
 }finally{clearTimeout(timer);}
}
function providerCacheKey(provider,q){
 return "https://partpilot-prices.wrightmax119.workers.dev/__internal_provider_cache/v1/"+provider+"?q="+encodeURIComponent(q.trim().replace(/\s+/g," ").toLowerCase());
}
async function cachedProviderLookup(provider,q,cache,allowNetwork,load){
 const key=providerCacheKey(provider,q);
 const cooldown=providerCacheKey(provider,"__quota_cooldown__");
 try{
  const hit=await cache?.match(key);
  if(hit){const body=await hit.json();if(Array.isArray(body.products))return {products:body.products.map(p=>({...p,source:"Cached marketplace",priceObservation:"cached_listing"})),cached:true};}
 }catch{}
 if(!allowNetwork)return {products:[],skipped:true};
 try{if(await cache?.match(cooldown))throw Error("Free provider quota exhausted");}
 catch(e){if(e?.message==="Free provider quota exhausted")throw e;}
 try{
  const products=await load();
  try{await cache?.put(key,new Response(JSON.stringify({products}),{headers:{"Content-Type":"application/json","Cache-Control":"public, max-age="+(products.length?1800:120)}}));}catch{}
  return {products,cached:false};
 }catch(e){
  if(e?.message==="Free provider quota exhausted"){try{await cache?.put(cooldown,new Response("quota",{headers:{"Cache-Control":"public, max-age=900"}}));}catch{}}
  throw e;
 }
}
export async function search(params,fetcher=(url,options)=>globalThis.fetch(url,options),env={},providerCache=null){
  const q=(params.get("q")||"").trim().slice(0,160);
  if(!q)return {error:"Enter a component model."};
  const category=params.get("category")||"all",marketplace=params.get("marketplace")||"",sort=params.get("sort")||"best_match";
  const condition=params.get("condition")||"",inStock=params.get("in_stock")==="1",checkedAt=new Date().toISOString();
  const jobs=[];
  if(!marketplace||marketplace==="amazon")jobs.push(["Amazon AU live listing",()=>amazonLiveSearch(q,fetcher,checkedAt)]);
  const legacy=new URL(LEGACY);legacy.searchParams.set("q",q);legacy.searchParams.set("limit","50");legacy.searchParams.set("sort","best_match");
  for(const k of ["marketplace","fresher_than","condition"])if(params.get(k))legacy.searchParams.set(k,params.get(k));
  jobs.push(["Cached marketplace catalogue",async()=>{
    const result=await readJson(legacy,fetcher);
    if(!Array.isArray(result.products))throw new Error("Unexpected catalogue response");
    return result.products.map(p=>({...p,source:"Cached marketplace",liveCheckoutVerified:false,shippingIsPostcodeSpecific:false}));
  }]);
  if(!marketplace)for(const market of ["amazon","ebay","jbhifi"]){const u=new URL(legacy);u.searchParams.set("marketplace",market);jobs.push(["Dedicated "+market+" cached catalogue",async()=>{const result=await readJson(u,fetcher);if(!Array.isArray(result.products))throw new Error("Unexpected catalogue response");return result.products.map(p=>({...p,source:"Cached marketplace",liveCheckoutVerified:false,shippingIsPostcodeSpecific:false}));}]);}
  if(!marketplace)for(const store of core.stores.filter(s=>s[2]==="shopify"))jobs.push([store[0],()=>storefront(store,q,fetcher,checkedAt)]);
  // Run in batches of five to stay below Workers' simultaneous outbound connection cap.
  const sources=[],raw=[];
  for(let i=0;i<jobs.length;i+=5){
    await Promise.all(jobs.slice(i,i+5).map(async ([name,run])=>{
      try{const products=await run();raw.push(...products);sources.push({name,status:"ok",count:products.length});}
      catch(e){const reason=/^HTTP \d{3}$/.test(e?.message)?e.message:e?.name==="AbortError"?"timeout":"source_error";sources.push({name,status:"unavailable",count:0,reason});}
    }));
  }
  // Share provider responses across sort/condition/category filters, not across different queries.
  // Only explicit Amazon searches consume the providers' limited free allowances.
  if(!marketplace||marketplace==="amazon"){
    const usable=()=>raw.some(p=>amazonAsin(p.url)&&["live_listing","cached_listing"].includes(p.priceObservation)&&core.matches(q,p.title,category)&&core.price(p.price)!==null);
    for(const [id,name,enabled,load] of [
      ["canopy","Canopy Amazon AU",Boolean(env.CANOPY_API_KEY),()=>canopySearch(q,checkedAt,fetcher,env.CANOPY_API_KEY)],
      ["apiguru","Apiguru Amazon AU",true,()=>apiguruSearch(q,"all",checkedAt,fetcher)]
    ]){
      if(usable())break;
      if(!enabled){if(marketplace==="amazon")sources.push({name,status:"not_configured",count:0,reason:"API key required",kind:"live_provider"});continue;}
      try{
        const result=await cachedProviderLookup(id,q,providerCache,marketplace==="amazon",load);
        if(result.skipped)continue;
        const offers=result.products.filter(p=>core.matches(q,p.title,category));
        raw.push(...offers);sources.push({name:name+(result.cached?" (cached)":" (limited free lookup)"),status:"ok",count:offers.length,kind:result.cached?"cached":"live_provider"});
      }catch(e){sources.push({name,status:"unavailable",count:0,reason:String(e?.message||"source_error").slice(0,80),kind:"live_provider"});}
    }
  }
  const modelQuery=amazonCatalogueQuery(q);
  if((!marketplace||marketplace==="amazon")&&modelQuery&&!raw.some(p=>amazonAsin(p.url)&&core.matches(q,p.title,category)&&core.price(p.price)!==null)){
    const name="Lianex Amazon exact model fallback";
    try{
      const u=new URL("https://api.lianex.ai/api/public/search");
      u.search=new URLSearchParams({q:modelQuery,marketplace:"amazon",currency:"AUD",limit:"50",sort:"best_match",fields:"title,price,currency,condition,image,url,marketplace,provider,availability,updated_at,id,permalink"}).toString();
      for(const k of ["fresher_than","condition"])if(params.get(k))u.searchParams.set(k,params.get(k));
      const data=await readJson(u,fetcher);
      if(!Array.isArray(data.products))throw Error("Invalid Lianex response");
      const offers=data.products.filter(x=>amazonAsin(x.url)&&core.matches(q,x.title,category)&&core.price(x.price)!==null&&String(x.currency).toUpperCase()==="AUD").map(x=>({...x,source:"Cached marketplace",sourceDetail:"Lianex",liveCheckoutVerified:false,shippingIsPostcodeSpecific:false}));
      raw.push(...offers);sources.push({name,status:"ok",count:offers.length,kind:"cached"});
    }catch(e){sources.push({name,status:"unavailable",count:0,kind:"cached",reason:String(e?.message||"source_error").slice(0,80)});}
  }
  const discovery=await retailerDiscovery.discover(q,category,marketplace,checkedAt,fetcher,core);
  raw.push(...discovery.products);sources.push(...discovery.sources);
  if((!marketplace||marketplace==="amazon")&&!raw.some(x=>x.priceObservation==="live_listing")&&sources.some(x=>x.name==="Amazon AU live listing"&&x.status==="ok")){
    const ids=[...new Set([...raw,...discovery.links].filter(x=>core.matches(q,x.title,category)).map(x=>amazonAsin(x.url)).filter(Boolean))].slice(0,3);
    const offers=[];let failures=0;
    for(const id of ids){try{offers.push(...await amazonProductPage(id,q,category,checkedAt,fetcher));}catch(e){failures++;if(/HTTP (?:403|429|503)|restricted/i.test(String(e?.message)))break;}}
    raw.push(...offers);if(ids.length)sources.push({name:"Amazon AU product page verification",status:failures&&!offers.length?"unavailable":"ok",count:offers.length,kind:"product_page"});
  }

  const products=core.rank(canonicalAmazonOffers(raw,amazonAsin),q,{category,sort,condition,inStock,includeUnavailable:false});
  const freshness={"24h":86400000,"7d":604800000,"30d":2592000000}[params.get("fresher_than")];
  const filtered=freshness?products.filter(p=>{const n=Date.parse(p.updated_at);return Number.isFinite(n)&&n<=Date.parse(checkedAt)&&Date.parse(checkedAt)-n<=freshness;}):products;
  if(!marketplace||marketplace==="amazon"){
    for(const [name,domain] of [["New Lows","newlows.com.au"],["AIPriceHistory","pricehistoryai.com/au"],["CamelCamelCamel","au.camelcamelcamel.com"],["OzPerks","ozperks.com.au/amazon"],["PriceRadar","priceradar.watch/en/stores/au/amazon"]]){
      discovery.links.push({title:"Check "+name+" for "+q,url:"https://www.google.com/search?q="+encodeURIComponent("site:"+domain+" "+q),retailer:name,price:null,availability:"unknown",kind:"external_price_history"});
    }
  }
  return {products:filtered,count:filtered.length,match:filtered.length?"all_terms":"miss",checkedAt,sources:sources.sort((a,b)=>a.name.localeCompare(b.name)),shippingIsPostcodeSpecific:false,liveCheckoutVerified:false,hasMore:false,searchLinks:discovery.links,sourceLimit:"Amazon AU listing prices where accessible (including quota-limited Apiguru and optional Canopy lookups), Lianex cached marketplace listings (including exact-model fallback), storefront suggestions and up to 15 discovered product pages. Search links do not imply verified price or stock."};
}
export default {async fetch(request,env,ctx){
  const u=new URL(request.url);
  if(request.method==="OPTIONS")return new Response(null,{status:204,headers:cors});
  if(request.method!=="GET")return json({error:"Method not allowed"},405);
  if(u.pathname==="/health")return json({ok:true,service:"PartPilot price comparison",canopyConfigured:Boolean(env.CANOPY_API_KEY)});
  if(u.pathname!=="/prices")return json({error:"Not found"},404);
  const q=(u.searchParams.get("q")||"").trim();
  if(!q||q.length>160)return json({error:"Enter a product name of 1–160 characters."},400);
  const cacheUrl=new URL(u.origin+"/prices");cacheUrl.searchParams.set("_v","retailers10-canopy");
  for(const k of ["q","category","marketplace","sort","condition","in_stock","fresher_than"])if(u.searchParams.has(k))cacheUrl.searchParams.set(k,u.searchParams.get(k));
  cacheUrl.searchParams.sort();
  const key=new Request(cacheUrl.href);
  const cache=typeof caches!=="undefined"?caches.default:null;
  try{const hit=await cache?.match(key);if(hit)return hit;}catch{}
  const result=await search(cacheUrl.searchParams,undefined,env,cache);
  if(result.error)return json(result,400);
  if(result.sources.every(s=>s.status!=="ok"))return json(result,502);
  const complete=result.sources.every(s=>s.status==="ok")&&result.products.length>0;
  const response=json(result,200,{"Cache-Control":complete?"public, max-age=300":"public, max-age=60"});
  if(cache&&ctx)ctx.waitUntil(cache.put(key,response.clone()).catch(()=>{}));
  return response;
}};