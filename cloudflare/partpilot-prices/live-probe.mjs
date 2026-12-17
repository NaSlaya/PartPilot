import {search} from "./worker.mjs";
const result=await search(new URLSearchParams({q:"RTX 5070",sort:"price"}));
console.log(JSON.stringify({query:"RTX 5070",sources:result.sources,exactOffers:result.products.length,lowest:result.products.slice(0,3).map(p=>({title:p.title,retailer:p.marketplace,price:p.price,currency:p.currency})),shippingIsPostcodeSpecific:result.shippingIsPostcodeSpecific},null,2));
if(!result.sources.some(s=>s.status==="ok"))process.exitCode=1;
