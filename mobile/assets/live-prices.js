// A response belongs to one search only. Editing or leaving an expired result clears the quote.
let priceSequence=Date.now(), pendingPrice=null, expiryTimer, shownPrices=[];
const priceElement=id=>document.getElementById(id);
function invalidatePrices(){
  priceSequence++;
  clearTimeout(expiryTimer);
  clearTimeout(pendingPrice?.timeout);
  pendingPrice=null;
  shownPrices=[];
  priceElement('priceSearchButton').disabled=false;
  for(const id of ['priceResults','priceResult','retailerSearchLinks'])priceElement(id).replaceChildren();
}
function currentOffer(p,now){
  return p && typeof p.url==='string' && window.PartPilotPriceRanking?.safeProductUrl(p) &&
    typeof p.title==='string' && p.title.trim() && p.currency==='AUD' && p.condition==='new' &&
    p.availability==='InStock' && Number.isFinite(p.price) && p.price>0 &&
    Number.isFinite(p.checkedAt) && p.checkedAt<=now && now-p.checkedAt<300000;
}
function renderPriceProduct(p){
  const cost=new Intl.NumberFormat('en-AU',{style:'currency',currency:'AUD'}).format(p.price);
  const checked=new Date(p.checkedAt).toLocaleTimeString('en-AU',{hour:'2-digit',minute:'2-digit',second:'2-digit'});
  const url=window.PartPilotPriceRanking?.safeProductUrl(p);
  if(!url)return '';
  return '<article class="price-card"><div class="eyebrow">'+escapeHTML(p.marketplace)+' · IN STOCK</div>'+
    '<h3>'+escapeHTML(p.title)+'</h3><div class="price-value">'+escapeHTML(cost)+' AUD</div>'+
    '<p class="price-meta">New · Checked '+escapeHTML(checked)+(p.mpn?' · '+escapeHTML(p.mpn):'')+'</p>'+
    '<a class="btn" href="'+escapeHTML(url)+'" target="_blank" rel="noopener noreferrer" '+
    'onclick="return checkOfferTime('+p.checkedAt+')">View at '+escapeHTML(p.marketplace)+' ↗</a></article>';
}
function checkOfferTime(t){
  if(Date.now()>=t && Date.now()-t<300000)return true;
  sortPrices();
  return false;
}
function sortPrices(){
  if(!shownPrices.length)return;
  clearTimeout(expiryTimer);
  const now=Date.now();
  shownPrices=shownPrices.filter(p=>currentOffer(p,now));
  const direction=priceElement('sortOrder').value==='price_desc'?-1:1;
  shownPrices.sort((a,b)=>direction*(a.price-b.price));
  priceElement('priceResults').innerHTML=shownPrices.map(renderPriceProduct).join('');
  priceElement('priceResult').textContent=shownPrices.length?
    shownPrices.length+' confirmed offer'+(shownPrices.length===1?'':'s')+' · AUD before shipping':
    'These checks expired. Search again for current stock and prices.';
  if(shownPrices.length)expiryTimer=setTimeout(sortPrices,Math.min(...shownPrices.map(p=>p.checkedAt))+300000-now+1);
}
window.partPilotPrices=function({id,data}){
  if(!pendingPrice||id!==pendingPrice.id||id!==priceSequence)return;
  clearTimeout(pendingPrice.timeout);
  pendingPrice=null;
  priceElement('priceSearchButton').disabled=false;
  const now=Date.now();
  shownPrices=Array.isArray(data?.products)?data.products.filter(p=>currentOffer(p,now)):[];
  if(shownPrices.length)sortPrices();
  else priceElement('priceResult').textContent=data?.message||'No current offer could be verified for this model.';
};
async function priceSearch(){
  invalidatePrices();
  const id=priceSequence;
  const q=priceElement('product').value.trim();
  const category=priceElement('searchCategory').value||'all';
  const postcode=priceElement('postcode').value.trim();
  const status=priceElement('priceResult');
  if(q.length<3||q.length>180){status.textContent='Enter a component model or part number.';return;}
  if(postcode&&!/^\d{4}$/.test(postcode)){status.textContent='Enter a four-digit Australian postcode or leave it blank.';return;}
  try{localStorage.setItem('partpilot-postcode',postcode);}catch{}
  renderRetailerSearchLinks(q,priceElement('retailer').value);
  priceElement('priceSearchButton').disabled=true;
  status.textContent='Checking product pages for the exact model, price and stock…';
  pendingPrice={id,timeout:setTimeout(()=>window.partPilotPrices({id,data:{message:'The store checks timed out. Try again.'}}),52000)};
  try{
    let row=category==='all'?null:await directory.lookup(category,q).catch(()=>null);
    if(!row && /[a-z]/i.test(q) && /\d/.test(q)){
      const best=(await directory.search(q,category,1).catch(()=>null))?.items[0];
      const key=s=>String(s||'').toLowerCase().replace(/[^a-z0-9]/g,'');
      if(best && (key(best.mpn)===key(q)||best.name.toLowerCase()===q.toLowerCase()))row=best;
    }
    if(id!==priceSequence || !pendingPrice)return;
    if(!window.ReactNativeWebView?.postMessage)throw Error('missing native service');
    window.ReactNativeWebView.postMessage(JSON.stringify({type:'priceSearch',id,q:row?.name||q,category:row?.type||category,mpn:row?.mpn||''}));
  }catch{
    window.partPilotPrices({id,data:{message:'Store checking is unavailable in this preview. Try the app or use the manual links.'}});
  }
}
if(typeof document!=='undefined')document.addEventListener('visibilitychange',()=>{if(!document.hidden)sortPrices();});
