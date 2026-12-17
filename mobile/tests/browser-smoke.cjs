const assert=require("node:assert/strict"),http=require("node:http"),fs=require("node:fs"),path=require("node:path");
const {chromium}=require(process.env.PARTPILOT_PLAYWRIGHT||"playwright");
const html=fs.readFileSync(path.join(__dirname,"../assets/partpilot.html"));
(async()=>{
 const server=http.createServer((req,res)=>{res.setHeader("Content-Type","text/html; charset=utf-8");res.end(html);});
 await new Promise(resolve=>server.listen(0,"127.0.0.1",resolve));
 let browser;
 try{
  browser=await chromium.launch({headless:true});
  const page=await browser.newPage({viewport:{width:390,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true});
  const errors=[];page.on("pageerror",e=>errors.push(e.message));
  await page.route(url=>url.hostname==="partpilot-prices.wrightmax119.workers.dev"&&url.pathname==="/prices",route=>route.fulfill({headers:{"Access-Control-Allow-Origin":"*"},json:{products:[
   {title:"ASUS GeForce RTX 5070",price:899,currency:"AUD",url:"https://scorptec.com.au/a",condition:"new",availability:"in_stock",marketplace:"Scorptec",updated_at:new Date().toISOString()},
   {title:"ASUS GeForce RTX 5070 Ti",price:99,currency:"AUD",url:"https://scorptec.com.au/b",condition:"new",availability:"in_stock"}
  ],sources:[{name:"Scorptec fixture",status:"ok",count:2}],shippingIsPostcodeSpecific:false}}));
  await page.goto("http://127.0.0.1:"+server.address().port);
  assert.match(await page.title(),/PartFinder/);
  assert.equal(await page.locator("#quickSearch").isVisible(),true);
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),"home must not overflow");
  await page.screenshot({path:"partfinder-home.png",fullPage:true});
  await page.locator("#quickSearch").fill("RTX 5070");
  await page.locator("#quickSearchForm button[type=submit]").click();
  assert.equal(await page.locator(".hero").isVisible(),false);
  assert.equal(await page.locator("#product").inputValue(),"RTX 5070");
  try{await page.locator("#priceResults .price-card").first().waitFor({timeout:12000});}catch(e){console.error("Search status:",await page.locator("#priceResult").innerText(),"Errors:",errors);throw e;}
  assert.equal(await page.locator("#priceResults .price-card").count(),1);
  assert.match(await page.locator("#priceResult").innerText(),/899/);
  assert.equal(await page.locator("#retailerSearchLinks a").count(),await page.evaluate(()=>window.PartPilotPriceSearch.stores.length+window.PartPilotPriceSearch.trackers.length));
  assert.equal(await page.locator("#priceResults a").getAttribute("href"),"https://scorptec.com.au/a");
  assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1),"mobile layout must not overflow");
  await page.screenshot({path:"partpilot-price-mobile.png",fullPage:true});
  await page.getByRole("button",{name:"My PC",exact:true}).click();
  await page.locator("#cpu").fill("Ryzen 7 7800X3D");
  await page.getByRole("button",{name:"Save my PC"}).click();
  assert.match(await page.locator("#saveStatus").innerText(),/Saved/);
  await page.reload();
  await page.getByRole("button",{name:"My PC",exact:true}).click();
  assert.equal(await page.locator("#cpu").inputValue(),"Ryzen 7 7800X3D");
  assert.deepEqual(errors,[]);
  // Exercise the APK's bundled HTML with an Android-style bridge and prohibit direct fetch.
  const native=await browser.newPage({viewport:{width:390,height:844},isMobile:true,hasTouch:true});
  const embedded=JSON.parse(fs.readFileSync(path.join(__dirname,"../partpilotHtml.ts"),"utf8").replace(/^export const partPilotHtml = /,"").replace(/;\s*$/,""));
  const nativeErrors=[];native.on("pageerror",e=>nativeErrors.push(e.message));
  let requests=[];
  await native.route("https://partpilot.invalid/",r=>r.fulfill({contentType:"text/html",body:embedded}));
  await native.exposeFunction("testNativePriceMessage",async raw=>{
    const m=JSON.parse(raw);if(m.type!=="priceRequest")return;requests.push(m.source);
    const url=new URL(m.source==="live"?"https://partpilot-prices.wrightmax119.workers.dev/prices":"https://partpilot-api.wrightmax119.workers.dev/prices");url.search=m.query;
    let data,error;
    try{const response=await fetch(url,{signal:AbortSignal.timeout(25000)});if(!response.ok)throw Error("HTTP "+response.status);data=await response.json();}catch(e){error=e.message;}
    await native.evaluate(reply=>window.partPilotPriceReply(reply),{id:m.id,data,error});
  });
  await native.addInitScript(()=>{window.ReactNativeWebView={postMessage:msg=>window.testNativePriceMessage(msg)};window.fetch=()=>Promise.reject(Error("Direct WebView network disabled for Android bridge test"));});
  await native.goto("https://partpilot.invalid/");
  await native.getByRole("button",{name:"Prices",exact:true}).click();
  await native.locator("#product").fill("RTX 5070");
  await native.locator("#priceSearchButton").click();
  try{await native.locator("#priceResults .price-card").first().waitFor({timeout:45000});}catch(e){console.error("Native bridge live test:",await native.locator("#priceResult").innerText(),nativeErrors,requests);throw e;}
  assert.ok(requests.includes("live"));
  assert.ok(await native.locator("#priceResults .price-card").count()>0);
  assert.deepEqual(nativeErrors,[]);
  console.log("Android-style native bridge + real deployed API: "+await native.locator("#priceResult").innerText());
  await native.screenshot({path:"partpilot-price-mobile.png",fullPage:true});
  await native.close();
  console.log("Browser checks passed: mobile navigation, search, wrong-model exclusion, links, layout, PC persistence.");
 }finally{await browser?.close();await new Promise(resolve=>server.close(resolve));}
})().catch(e=>{console.error(e);process.exitCode=1;});
