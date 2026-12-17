/* PartPilot exact-term search and source directory. Shared by WebView and price Worker. */
(function(root){
function createPriceSearch(stores,trackers){
  const normalise=s=>String(s??"").toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g,"").replace(/(\d)\s*(tb|gb|mb|mhz|w|hz)\b/g,"$1$2").replace(/\b(rtx|gtx|rx|arc)\s*[-]?\s*(\d{3,4})(?:\s*(ti\s*super|ti|super|xtx|xt|gre|m))?\b/g,(_,brand,num,suffix)=>brand+" "+num+(suffix?" "+suffix.replace(/\s+/g,"").replace("tisuper","ti super"):"")).replace(/[^a-z0-9]+/g," ").trim();
  const gpu=s=>[...normalise(s).matchAll(/\b(rtx|gtx|rx|arc)\s+(\d{3,4})(?:\s+(ti super|ti|super|xtx|xt|gre|m))?\b/g)].map(m=>m[1]+m[2]+(m[3]||"").replace(/ /g,""));
  const cpu=s=>[...normalise(s).matchAll(/\b(\d{4,5}(?:x3d|xt|x|g|ge|f|kf|k|ks|t|hx|hs|h|u|p))\b/g)].map(m=>m[1]);
  const stop=new Set(["the","and","for","with","processor","cpu","gpu","graphics","card","cards","desktop","memory","ram","ssd","drive"]);
  const accessory=/\b(?:water\s*block|backplate|replacement fan|bracket|riser|thermal pad|empty box|box only|for parts|repair service|sticker|keychain|manual only|cooler only)\b/;
  const system=/\b(?:gaming (?:pc|computer|desktop|laptop)|prebuilt|pre built|notebook|laptop|complete pc|desktop pc|workstation pc|mini pc|pc build|bundle|upgrade kit)\b/;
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
root.PartPilotPriceSearch=createPriceSearch([["Scorptec","scorptec.com.au"],["Centre Com","centrecom.com.au"],["PC Case Gear","pccasegear.com"],["Mwave","mwave.com.au","shopify"],["Umart","umart.com.au"],["JW Computers","jw.com.au"],["Computer Alliance","computeralliance.com.au"],["PLE Computers","ple.com.au"],["MSY","msy.com.au"],["PCByte","pcbyte.com.au"],["Amazon Australia","amazon.com.au"],["eBay Australia","ebay.com.au"],["JB Hi-Fi","jbhifi.com.au"],["AliExpress","aliexpress.com"],["CPL","cplonline.com.au"],["BPC Technology","bpctech.com.au"],["TechFast","techfast.com.au"],["Skycomp","skycomp.com.au"],["IJK","ijk.com.au"],["Techbuy","techbuy.com.au"],["MegaBuy","megabuy.com.au"],["AusPCMarket","auspcmarket.com.au"],["Device Deal","devicedeal.com.au"],["Budget PC","budgetpc.com.au"],["PC LAN","pclan.com.au","shopify"],["Dcomp","dcomponline.com.au"],["Auscomp","auscompcomputers.com"],["Photech","photechcomputers.com.au"],["Online Computer","onlinecomputer.com.au"],["i-Tech","i-tech.com.au"],["Thermaltake Australia","thermaltake.com.au","shopify"],["Mike PC AU","mikepc.com.au","shopify"],["HTECH Computers","htech.com.au","shopify"],["MEOW Computer","meowcomputer.com.au","shopify"],["JLI Computers","jlicomputers.com.au","shopify"],["Kogan","kogan.com"],["Officeworks","officeworks.com.au"],["Harvey Norman","harveynorman.com.au"],["The Good Guys","thegoodguys.com.au"],["PC Parts Australia","pcpartsaustralia.com"]],[["StaticICE","staticice.com.au"],["PCPartPicker AU","au.pcpartpicker.com"],["DropHawk","drophawk.net"],["PriceDrift","pricedrift.com.au"],["PCPartScout","pcpartscout.net"],["PriceRoo","priceroo.com.au"],["Rigsmith","rigsmith.com.au"],["RatPrice","ratprice.com"],["New Lows","newlows.com.au"],["AIPriceHistory","pricehistoryai.com/au"],["CamelCamelCamel AU","au.camelcamelcamel.com"],["OzPerks","ozperks.com.au/amazon"],["PriceRadar AU","priceradar.watch/en/stores/au/amazon"]]);
})(typeof window!=='undefined'?window:globalThis);
