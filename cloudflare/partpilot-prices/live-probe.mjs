import {search} from "./worker.mjs";
let total=0;
for(const q of ["RTX 5070","Ryzen 7 7800X3D","Samsung 990 PRO 2TB"]){
 const result=await search(new URLSearchParams({q,sort:"price"}));
 console.log(JSON.stringify({query:q,sources:result.sources,exactOffers:result.products.length,lowest:result.products.slice(0,3).map(p=>({title:p.title,retailer:p.marketplace,price:p.price,currency:p.currency})),shippingIsPostcodeSpecific:result.shippingIsPostcodeSpecific},null,2));
 total+=result.products.length;
}
if(!total){console.error("No exact offers across the three representative queries.");process.exitCode=1;}
