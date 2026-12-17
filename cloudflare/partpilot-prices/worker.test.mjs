import test from "node:test";
import assert from "node:assert/strict";
import {search,shopifyOffers} from "./worker.mjs";
const time="2026-12-17T00:00:00Z";
test("storefront adapter rejects ambiguous variant prices and foreign hosts",()=>{
 const data={resources:{results:{products:[{title:"RTX 5070",price:"999.00",price_max:"999.00",url:"/products/card",available:true},{title:"RTX 5070",price:"99.00",price_max:"999.00",url:"/products/variant"},{title:"RTX 5070",price:"99.00",url:"https://example.com/card"}]}}};
 const a=shopifyOffers(data,["Mwave","mwave.com.au"],time);
 assert.equal(a.length,1);assert.equal(a[0].price,999);assert.equal(a[0].liveCheckoutVerified,false);
});
test("partial source failure still returns precise valid offers",async()=>{
 const fetcher=async url=>{
  const u=new URL(url);
  if(u.hostname==="partpilot-api.wrightmax119.workers.dev")return new Response(JSON.stringify({products:[{title:"RTX 5070",price:1099,currency:"AUD",url:"https://scorptec.com.au/a"},{title:"RTX 5070 Ti",price:1,currency:"AUD",url:"https://scorptec.com.au/b"}]}));
  if(u.hostname==="www.mwave.com.au")return new Response(JSON.stringify({resources:{results:{products:[{title:"ASUS RTX 5070",price:"999.00",url:"/products/a",available:true}]}}}));
  return new Response("unavailable",{status:503});
 };
 const result=await search(new URLSearchParams({q:"RTX 5070",sort:"price"}),fetcher);
 assert.equal(result.products.length,2);assert.equal(result.products[0].price,999);assert.equal(result.shippingIsPostcodeSpecific,false);assert.ok(result.sources.some(s=>s.status==="unavailable"));
});
