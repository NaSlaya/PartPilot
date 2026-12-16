const test=require('node:test');
const assert=require('node:assert/strict');
const {profile,matches,extract,discover,service,productURL,ageLimit}=require('../src/market');
const now=Date.parse('2026-12-16T18:59:00Z');
const url='https://www.umart.com.au/product/rtx-5070-12345';
const p=profile({q:'RTX 5070'});
const title='MSI GeForce RTX 5070 VENTUS 2X OC 12GB GDDR7 Graphics Card';
const item={'@type':'Product',name:title,sku:'11000',mpn:'MSI-5070',offers:{
  '@type':'Offer',price:1499.99,priceCurrency:'AUD',url,
  availability:'https://schema.org/InStock',itemCondition:'https://schema.org/NewCondition'}};
function page(fields={},product={}) {
  return '<script type="application/ld+json">'+JSON.stringify({...item,offers:{...item.offers,...fields},...product})+'</script>';
}
const header='product_id,brand,product,capacity,capacity_gb,condition,price_aud,observed_at,retailer,availability,counted,source_url';
const listing='1,MSI,"MSI RTX 5070, 12GB",,,new,2.50,2026-12-17,Umart,InStock,yes,'+url;
const feed=header+'\n'+listing;
test('model boundaries, capacities and part codes stay distinct',()=>{
  for(const [q,valid,invalid] of [
    ['RTX5070',title,'GeForce RTX 5070 Ti 16GB'],
    ['5070 Ti','Gigabyte GeForce RTX 5070 Ti Gaming OC',title],
    ['RX 9070','Sapphire RX 9070 16GB','Sapphire RX 9070 XT'],
    ['Ryzen 5 5600','AMD Ryzen 5 5600 CPU','Ryzen 5 5600X'],
    ['Intel Core i7-14700K','Intel Core i7 14700K CPU','Intel Core i7-14700KF'],
    ['Corsair Vengeance 32GB DDR5 6000 CL30','Corsair Vengeance 32GB (2x16GB) DDR5 6000MHz CL30','Corsair Vengeance 64GB (2x32GB) DDR5 6000MHz CL30'],
    ['Samsung 990 PRO 2TB','Samsung 990 Pro 2TB NVMe SSD','Samsung 990 PRO 4TB M.2 SSD'],
    ['MSI MAG B650 Tomahawk WiFi','MSI MAG B650 Tomahawk Wi-Fi ATX','MSI B650M Tomahawk WiFi']
  ]){
    const r=profile({q});
    assert.ok(r,q);assert.equal(matches(r,valid),true,q);assert.equal(matches(r,invalid),false,invalid);
  }
  assert.equal(profile({q:'DDR5 32GB'}),null);
  const exact=profile({q:'RTX 5070',mpn:'MSI-5070'});
  assert.equal(matches(exact,title,'MSI5070'),true);
  assert.equal(matches(exact,title,'MSI5070X'),false);
  assert.equal(matches(exact,'RTX 5070 Ti','MSI-5070'),false);
  for(const extra of ['used','pre-order','sold out','open box','box only','water block','laptop','replacement fan','gaming PC','refurbished','bundle','cable','backorder']){
    assert.equal(matches(p,extra+' '+title),false,extra);
  }
});
test('stock, item condition, exact product URL and positive AUD prices are mandatory',()=>{
  assert.equal(extract(page(),p,url,now).price,1499.99);
  for(const stock of ['SoldOut','Discontinued','PreOrder','OutOfStock','BackOrder','LimitedAvailability','InStoreOnly',undefined])
    assert.equal(extract(page({availability:'https://schema.org/'+stock}),p,url,now),null);
  for(const fields of [{priceCurrency:'USD'},{price:0},{price:'Free'},{price:null},{url:url+'0'},{itemCondition:undefined},
    {availability:undefined},{itemCondition:'https://schema.org/UsedCondition'},{priceValidUntil:'2025-12-01'}])
    assert.equal(extract(page(fields),p,url,now),null);
  for(const html of [page()+page(),'<h1>Product not found</h1>'+page(),page()+'<button disabled>Sold out</button>',
    page({}, {name:'RTX 5070 Ti'}),page({}, {name:'Used '+title}),'<p>Removed</p>'])
    assert.equal(extract(html,p,url,now),null);
  for(const link of [url.replace('https','http'),url.replace('.au/','.au.evil/'),url.replace('product','category'),url+'#fragment','https://umart.com.au/'])assert.equal(productURL(link),null);
});
test('archived, old, negative and superseded reports cannot supply a candidate',()=>{
  assert.equal(discover(feed,p,now).length,1);
  for(const bad of [feed.replace('InStock','OutOfStock'),feed.replace('2026-12-17','2020-01-01'),feed.replace('yes','no'),feed.replace('new','used'),
    feed+'\n'+listing.replace('InStock','OutOfStock'),feed.replace('2026-12-17','2026-12-16')+'\n'+listing.replace('yes','no')])
    assert.equal(discover(bad,p,now).length,0);
});
test('each repeat search checks retailer stock and price again and rejects missing or stale links',async()=>{
  let ticks=0, stock=page(),status=200,age=0,redirected=false;
  const lookup=service(async address=>{
    const isFeed=address.endsWith('.csv');
    if(!isFeed)ticks++;
    return {url:address,redirected:!isFeed&&redirected,status:isFeed?200:status,
      headers:new Headers({date:new Date(now-age).toUTCString()}),text:async()=>isFeed?feed:stock};
  },()=>now);
  const query={q:'RTX 5070'};
  const result=await lookup(query);
  assert.equal(result.products[0].price,1499.99);
  assert.equal(result.products[0].checkedAt,now);
  stock=page({price:1200});
  assert.equal((await lookup(query)).products[0].price,1200);
  stock=page({availability:'https://schema.org/SoldOut'});
  assert.deepEqual((await lookup(query)).products,[]);
  stock=page();
  for(status of [404,410,403,429,500])assert.deepEqual((await lookup(query)).products,[]);
  status=200;age=ageLimit+1000;
  assert.deepEqual((await lookup(query)).products,[]);
  age=0;redirected=true;
  assert.deepEqual((await lookup(query)).products,[]);
  assert.equal(ticks,10);
});
test('React Native request construction keeps the exact feed and listing URLs',async()=>{
  const {Request}=require('whatwg-fetch');
  let count=0;
  const lookup=service(async (address,options)=>{
    const request=new Request(address,options);
    count++;
    assert.equal(request.credentials,'omit');
    assert.match(request.headers.get('cache-control'),/no-cache/);
    return {url:request.url,status:200,headers:new Headers(),text:async()=>address.endsWith('.csv')?feed:page()};
  },()=>now);
  const result=await lookup({q:'RTX 5070'});
  assert.equal(result.products.length,1);
  assert.equal(result.products[0].url,url);
  assert.equal(count,2);
});
