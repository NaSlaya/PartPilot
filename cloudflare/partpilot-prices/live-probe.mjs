import {search} from "./worker.mjs";
let total=0;
for(const q of ["RTX 5070","Ryzen 7 7800X3D","Samsung 990 PRO 2TB"]){
 const result=await search(new URLSearchParams({q,sort:"price"}));
 console.log(JSON.stringify({query:q,sources:result.sources,exactOffers:result.products.length,lowest:result.products.slice(0,3).map(p=>({title:p.title,retailer:p.marketplace,price:p.price,currency:p.currency})),shippingIsPostcodeSpecific:result.shippingIsPostcodeSpecific},null,2));
 total+=result.products.length;
}
if(!total){console.error("No exact offers across the three representative queries.");process.exitCode=1;}

const base="https://partpilot-prices.wrightmax119.workers.dev";
const health=await fetch(base+"/health",{signal:AbortSignal.timeout(15000)});
if(!health.ok||!(await health.json()).ok)throw Error("Deployed price Worker health check failed");
const live=await fetch(base+"/prices?"+new URLSearchParams({q:"RTX 5070",sort:"price"}),{signal:AbortSignal.timeout(25000)});
const result=await live.json();
console.log("DEPLOYED_WORKER "+JSON.stringify({status:live.status,exactOffers:result.products?.length,sources:result.sources,shippingIsPostcodeSpecific:result.shippingIsPostcodeSpecific}));
if(!live.ok||!result.products?.length||!result.sources?.some(s=>s.name==="Cached marketplace catalogue"&&s.status==="ok"))throw Error("Deployed price Worker returned no matching offers or could not reach the existing catalogue");
