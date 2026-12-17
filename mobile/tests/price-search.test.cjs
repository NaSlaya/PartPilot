const test=require("node:test"),assert=require("node:assert/strict"),fs=require("node:fs"),path=require("node:path");
require("../assets/price-search.js");const c=globalThis.PartPilotPriceSearch;
test("exact hardware variant matching",()=>{
  assert.equal(c.matches("RTX 5070","ASUS GeForce RTX 5070 12GB"),true);
  assert.equal(c.matches("RTX5070Ti","ASUS GeForce RTX 5070 Ti 16GB"),true);
  assert.equal(c.matches("RTX 5070","ASUS GeForce RTX5070Ti 16GB"),false);
  assert.equal(c.matches("RTX 5070","ASUS GeForce RTX 5070 Ti 16GB"),false);
  assert.equal(c.matches("RX 9070 XT","Sapphire RX 9070 16GB"),false);
  assert.equal(c.matches("Ryzen 7 7800X3D","AMD Ryzen 7 7800X3D Gaming PC"),false);
  assert.equal(c.matches("Samsung 990 PRO 2 TB","Samsung 990 PRO 1TB"),false);
  assert.equal(c.matches("Samsung 990 PRO 2 TB","Samsung 990 PRO 2TB SSD"),true);
  assert.equal(c.matches("Samsung 990 PRO 2TB","Samsung 990 PRO 1TB 2TB 4TB SSD"),false);
  assert.equal(c.matches("RTX 5070","RTX 5070 water block"),false);
});
test("safe AUD prices, URLs, condition and stock filters",()=>{
  const a={title:"RTX 5070",price:"A$1,099.00",currency:"AUD",url:"https://scorptec.com.au/a",condition:"new",in_stock:true};
  const b={...a,url:"https://centrecom.com.au/b",price:899,condition:"used"};
  assert.equal(c.rank([a,b],"RTX 5070",{condition:"new",inStock:true})[0].price,1099);
  assert.equal(c.rank([{...a,currency:"USD"},{...a,url:"https://scorptec.com.au.evil.test/a"}],"RTX 5070").length,0);
  assert.equal(c.rank([a,{...a,url:a.url+"?utm_source=x"}],"RTX 5070").length,1);
  assert.equal(c.rank([{...a,in_stock:false}],"RTX 5070").length,0);
});
test("generated Android HTML is identical to source",()=>{
  const html=fs.readFileSync(path.join(__dirname,"../assets/partpilot.html"),"utf8");
  const generated=fs.readFileSync(path.join(__dirname,"../partpilotHtml.ts"),"utf8").trim();
  assert.equal(generated,"export const partPilotHtml = "+JSON.stringify(html)+";");
  for(const match of html.matchAll(/<script>([\s\S]*?)<\/script>/g))assert.doesNotThrow(()=>new Function(match[1]));
  for(const id of ["priceSearchButton","priceSourceStatus","priceCondition","priceInStock","priceStoreDirectory"])assert.equal([...html.matchAll(new RegExp('id="'+id+'"','g'))].length,1);
});
