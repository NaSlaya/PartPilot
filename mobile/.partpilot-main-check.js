
'use strict';

window.partPilotSetAccount = function(account) {
  const signedOut = document.getElementById("partPilotSignedOut");
  const signedIn = document.getElementById("partPilotSignedIn");
  const username = document.getElementById("partPilotUsername");
  const accountNumber = document.getElementById("partPilotAccountNumber");

  if (!signedOut || !signedIn) return;

  if (account && account.username && account.accountNumber) {
    signedOut.hidden = true;
    signedIn.hidden = false;
    username.textContent = account.username;
    accountNumber.textContent = account.accountNumber;
  } else {
    signedOut.hidden = false;
    signedIn.hidden = true;
    username.textContent = "—";
    accountNumber.textContent = "—";
  }
};

const PARTS = [
 {type:'cpu',name:'AMD Ryzen 5 5600',socket:'AM4',ram:'DDR4',tdp:65},{type:'cpu',name:'AMD Ryzen 5 5600X',socket:'AM4',ram:'DDR4',tdp:65},{type:'cpu',name:'AMD Ryzen 7 5700X',socket:'AM4',ram:'DDR4',tdp:65},{type:'cpu',name:'AMD Ryzen 7 5800X3D',socket:'AM4',ram:'DDR4',tdp:105},{type:'cpu',name:'AMD Ryzen 9 5900X',socket:'AM4',ram:'DDR4',tdp:105},{type:'cpu',name:'AMD Ryzen 9 5950X',socket:'AM4',ram:'DDR4',tdp:105},
 {type:'cpu',name:'AMD Ryzen 5 7500F',socket:'AM5',ram:'DDR5',tdp:65},{type:'cpu',name:'AMD Ryzen 5 7600',socket:'AM5',ram:'DDR5',tdp:65},{type:'cpu',name:'AMD Ryzen 5 7600X',socket:'AM5',ram:'DDR5',tdp:105},{type:'cpu',name:'AMD Ryzen 7 7700',socket:'AM5',ram:'DDR5',tdp:65},{type:'cpu',name:'AMD Ryzen 7 7700X',socket:'AM5',ram:'DDR5',tdp:105},{type:'cpu',name:'AMD Ryzen 7 7800X3D',socket:'AM5',ram:'DDR5',tdp:120},{type:'cpu',name:'AMD Ryzen 7 9800X3D',socket:'AM5',ram:'DDR5',tdp:120},{type:'cpu',name:'AMD Ryzen 9 7900X',socket:'AM5',ram:'DDR5',tdp:170},{type:'cpu',name:'AMD Ryzen 9 7950X',socket:'AM5',ram:'DDR5',tdp:170},{type:'cpu',name:'AMD Ryzen 9 9950X',socket:'AM5',ram:'DDR5',tdp:170},
 {type:'cpu',name:'Intel Core i5-12400F',socket:'LGA1700',ram:'DDR4/DDR5',tdp:65},{type:'cpu',name:'Intel Core i5-12600K',socket:'LGA1700',ram:'DDR4/DDR5',tdp:125},{type:'cpu',name:'Intel Core i7-12700K',socket:'LGA1700',ram:'DDR4/DDR5',tdp:125},{type:'cpu',name:'Intel Core i5-13400F',socket:'LGA1700',ram:'DDR4/DDR5',tdp:65},{type:'cpu',name:'Intel Core i5-13600K',socket:'LGA1700',ram:'DDR4/DDR5',tdp:125},{type:'cpu',name:'Intel Core i7-13700K',socket:'LGA1700',ram:'DDR4/DDR5',tdp:125},{type:'cpu',name:'Intel Core i5-14400F',socket:'LGA1700',ram:'DDR4/DDR5',tdp:65},{type:'cpu',name:'Intel Core i5-14600K',socket:'LGA1700',ram:'DDR4/DDR5',tdp:125},{type:'cpu',name:'Intel Core i7-14700K',socket:'LGA1700',ram:'DDR4/DDR5',tdp:125},{type:'cpu',name:'Intel Core Ultra 5 245K',socket:'LGA1851',ram:'DDR5',tdp:125},{type:'cpu',name:'Intel Core Ultra 7 265K',socket:'LGA1851',ram:'DDR5',tdp:125},
 {type:'gpu',name:'NVIDIA GeForce RTX 3060 12GB',minPsu:550},{type:'gpu',name:'NVIDIA GeForce RTX 3060 Ti',minPsu:600},{type:'gpu',name:'NVIDIA GeForce RTX 3070',minPsu:650},{type:'gpu',name:'NVIDIA GeForce RTX 3080',minPsu:750},{type:'gpu',name:'NVIDIA GeForce RTX 4060',minPsu:550},{type:'gpu',name:'NVIDIA GeForce RTX 4060 Ti',minPsu:550},{type:'gpu',name:'NVIDIA GeForce RTX 4070',minPsu:650},{type:'gpu',name:'NVIDIA GeForce RTX 4070 SUPER',minPsu:650},{type:'gpu',name:'NVIDIA GeForce RTX 4070 Ti SUPER',minPsu:700},{type:'gpu',name:'NVIDIA GeForce RTX 4080 SUPER',minPsu:750},{type:'gpu',name:'NVIDIA GeForce RTX 4090',minPsu:850},{type:'gpu',name:'NVIDIA GeForce RTX 5060',minPsu:550},{type:'gpu',name:'NVIDIA GeForce RTX 5070',minPsu:650},{type:'gpu',name:'NVIDIA GeForce RTX 5070 Ti',minPsu:750},{type:'gpu',name:'NVIDIA GeForce RTX 5080',minPsu:850},{type:'gpu',name:'NVIDIA GeForce RTX 5090',minPsu:1000},
 {type:'gpu',name:'AMD Radeon RX 6600',minPsu:500},{type:'gpu',name:'AMD Radeon RX 6650 XT',minPsu:550},{type:'gpu',name:'AMD Radeon RX 6700 XT',minPsu:650},{type:'gpu',name:'AMD Radeon RX 6800 XT',minPsu:750},{type:'gpu',name:'AMD Radeon RX 7600',minPsu:550},{type:'gpu',name:'AMD Radeon RX 7700 XT',minPsu:700},{type:'gpu',name:'AMD Radeon RX 7800 XT',minPsu:700},{type:'gpu',name:'AMD Radeon RX 7900 GRE',minPsu:750},{type:'gpu',name:'AMD Radeon RX 7900 XT',minPsu:750},{type:'gpu',name:'AMD Radeon RX 7900 XTX',minPsu:800},{type:'gpu',name:'AMD Radeon RX 9060 XT',minPsu:650},{type:'gpu',name:'AMD Radeon RX 9070',minPsu:700},{type:'gpu',name:'AMD Radeon RX 9070 XT',minPsu:750},
 {type:'motherboard',name:'MSI B550 Tomahawk',socket:'AM4',ram:'DDR4'},{type:'motherboard',name:'MSI MAG B550M Mortar',socket:'AM4',ram:'DDR4'},{type:'motherboard',name:'ASUS TUF Gaming B550-Plus',socket:'AM4',ram:'DDR4'},{type:'motherboard',name:'Gigabyte B550 AORUS Elite V2',socket:'AM4',ram:'DDR4'},{type:'motherboard',name:'MSI X570 Tomahawk WiFi',socket:'AM4',ram:'DDR4'},{type:'motherboard',name:'MSI B650 Tomahawk WiFi',socket:'AM5',ram:'DDR5'},{type:'motherboard',name:'ASUS TUF Gaming B650-Plus',socket:'AM5',ram:'DDR5'},{type:'motherboard',name:'Gigabyte B650 AORUS Elite AX',socket:'AM5',ram:'DDR5'},{type:'motherboard',name:'ASRock B650M Pro RS',socket:'AM5',ram:'DDR5'},{type:'motherboard',name:'MSI B850 Gaming Plus WiFi',socket:'AM5',ram:'DDR5'},{type:'motherboard',name:'ASUS ROG Strix X670E-E',socket:'AM5',ram:'DDR5'},{type:'motherboard',name:'MSI X870 Tomahawk WiFi',socket:'AM5',ram:'DDR5'},
 {type:'motherboard',name:'MSI PRO B660M-A DDR4',socket:'LGA1700',ram:'DDR4'},{type:'motherboard',name:'MSI PRO B760M-A DDR4',socket:'LGA1700',ram:'DDR4'},{type:'motherboard',name:'MSI PRO B760-P WiFi DDR5',socket:'LGA1700',ram:'DDR5'},{type:'motherboard',name:'ASUS TUF Gaming Z790-Plus WiFi',socket:'LGA1700',ram:'DDR5'},{type:'motherboard',name:'Gigabyte Z790 AORUS Elite AX',socket:'LGA1700',ram:'DDR5'},{type:'motherboard',name:'ASUS Prime B860-Plus WiFi',socket:'LGA1851',ram:'DDR5'},{type:'motherboard',name:'MSI MAG Z890 Tomahawk WiFi',socket:'LGA1851',ram:'DDR5'},
 {type:'ram',name:'Corsair Vengeance LPX 16GB DDR4'},{type:'ram',name:'Corsair Vengeance LPX 32GB DDR4'},{type:'ram',name:'Corsair Vengeance 32GB DDR5'},{type:'ram',name:'Corsair Vengeance 64GB DDR5'},{type:'ram',name:'G.Skill Trident Z Neo 32GB DDR4'},{type:'ram',name:'G.Skill Trident Z5 32GB DDR5'},{type:'ram',name:'Kingston Fury Beast 16GB DDR4'},{type:'ram',name:'Kingston Fury Beast 32GB DDR5'},{type:'ram',name:'Crucial Pro 32GB DDR5'},
 {type:'cooler',name:'Thermalright Peerless Assassin 120 SE'},{type:'cooler',name:'Thermalright Phantom Spirit 120 SE'},{type:'cooler',name:'DeepCool AK400'},{type:'cooler',name:'DeepCool AK620'},{type:'cooler',name:'Noctua NH-D15'},{type:'cooler',name:'Corsair H100i 240mm AIO'},{type:'cooler',name:'Arctic Liquid Freezer III 360'},
 {type:'storage',name:'Samsung 990 PRO 1TB NVMe SSD'},{type:'storage',name:'Samsung 990 PRO 2TB NVMe SSD'},{type:'storage',name:'WD Black SN850X 1TB NVMe SSD'},{type:'storage',name:'WD Black SN850X 2TB NVMe SSD'},{type:'storage',name:'Crucial P3 Plus 1TB NVMe SSD'},{type:'storage',name:'Crucial P3 Plus 2TB NVMe SSD'},{type:'storage',name:'Kingston NV2 1TB NVMe SSD'},{type:'storage',name:'Seagate Barracuda 2TB HDD'},
 {type:'psu',name:'Corsair RM650e 650W',watts:650},{type:'psu',name:'Corsair RM750e 750W',watts:750},{type:'psu',name:'Corsair RM850e 850W',watts:850},{type:'psu',name:'Corsair RM1000e 1000W',watts:1000},{type:'psu',name:'MSI MAG A650BN 650W',watts:650},{type:'psu',name:'MSI MAG A750GL 750W',watts:750},{type:'psu',name:'be quiet! Pure Power 12 M 850W',watts:850},{type:'psu',name:'Seasonic Focus GX-750 750W',watts:750},{type:'psu',name:'Thermaltake Toughpower GF A3 850W',watts:850},
 {type:'case',name:'Corsair 4000D Airflow'},{type:'case',name:'Corsair 5000D Airflow'},{type:'case',name:'NZXT H5 Flow'},{type:'case',name:'NZXT H7 Flow'},{type:'case',name:'Lian Li Lancool 216'},{type:'case',name:'Lian Li Lancool III'},{type:'case',name:'Fractal Design Pop Air'},{type:'case',name:'Fractal Design North'},{type:'case',name:'Montech Air 903 Max'}
];
const FIELD_TYPES={cpu:'cpu',gpu:'gpu',motherboard:'motherboard',ram:'ram',cooler:'cooler',storage:'storage',psu:'psu',case:'case'};
const API_BASE='https://partpilot-api.wrightmax119.workers.dev';
function showTab(id){document.querySelectorAll('.panel').forEach(p=>p.classList.toggle('active',p.id===id));document.querySelectorAll('nav button').forEach(b=>b.classList.toggle('active',b.dataset.tab===id));if(window.ReactNativeWebView){window.ReactNativeWebView.postMessage(JSON.stringify({type:"tab",tab:id}));}}
document.querySelectorAll('nav button').forEach(b=>b.addEventListener('click',()=>showTab(b.dataset.tab)));
function escapeHTML(s){return String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));}
function setupAutocomplete(){Object.entries(FIELD_TYPES).forEach(([id,type])=>{const input=document.getElementById(id);if(!input)return;const wrap=document.createElement('div');wrap.className='autocomplete';input.parentNode.insertBefore(wrap,input);wrap.appendChild(input);const menu=document.createElement('div');menu.className='suggestions';menu.hidden=true;wrap.appendChild(menu);function close(){menu.hidden=true;menu.innerHTML='';}function render(){const q=input.value.trim().toLowerCase();if(q.length<1){close();return;}const matches=PARTS.filter(p=>p.type===type&&p.name.toLowerCase().includes(q)).slice(0,8);if(!matches.length){close();return;}menu.innerHTML=matches.map((p,i)=>`<button type="button" class="suggestion" data-index="${i}">${escapeHTML(p.name)}<small>${[p.socket,p.ram,p.watts?p.watts+'W':null].filter(Boolean).join(' · ')||'Component suggestion'}</small></button>`).join('');menu.hidden=false;menu.querySelectorAll('button').forEach((b,i)=>b.addEventListener('pointerdown',e=>{e.preventDefault();input.value=matches[i].name;close();updateCompatibility();}));}input.addEventListener('input',()=>{render();updateCompatibility();});input.addEventListener('focus',render);input.addEventListener('blur',()=>setTimeout(close,150));input.addEventListener('keydown',e=>{if(e.key==='Escape')close();if(e.key==='Enter'&&!menu.hidden){const first=menu.querySelector('button');if(first){e.preventDefault();first.dispatchEvent(new Event('pointerdown'));}}});});}
function findPart(id){const value=(document.getElementById(id)?.value||'').trim().toLowerCase();if(!value)return null;return PARTS.find(p=>p.type===id&&p.name.toLowerCase()===value)||PARTS.find(p=>p.type===id&&p.name.toLowerCase().includes(value))||null;}
function parseSocket(text){const s=(text||'').toLowerCase();if(/am5|ryzen\s*[579]\s*(7|8|9)|ryzen\s*9\s*9/.test(s))return 'AM5';if(/am4|ryzen\s*[3579]\s*(1|2|3|4|5)\d{3}/.test(s))return 'AM4';if(/lga\s*1851|ultra\s*[579]/.test(s))return 'LGA1851';if(/lga\s*1700|i[3579]-?1[234]\d{3}/.test(s))return 'LGA1700';return null;}
function parseRam(text){const s=(text||'').toLowerCase();if(/ddr5/.test(s))return 'DDR5';if(/ddr4/.test(s))return 'DDR4';return null;}
function updateCompatibility(){const box=document.getElementById('compatibility');if(!box)return;const cpuText=document.getElementById('cpu').value,mbText=document.getElementById('motherboard').value,ramText=document.getElementById('ram').value,gpuText=document.getElementById('gpu').value,psuText=document.getElementById('psu').value;const cpu=findPart('cpu'),mb=findPart('motherboard'),ram=findPart('ram'),gpu=findPart('gpu'),psu=findPart('psu');const rows=[];function add(title,msg,status){rows.push(`<div class="check-row"><strong class="${status}">${title}</strong>${escapeHTML(msg)}</div>`);}if(cpuText||mbText){const cs=cpu?.socket||parseSocket(cpuText),ms=mb?.socket||parseSocket(mbText);if(cs&&ms)add('CPU and motherboard',cs===ms?`Socket match: ${cs}`:`Socket mismatch: CPU ${cs}, motherboard ${ms}`,cs===ms?'check-ok':'check-bad');else add('CPU and motherboard','Could not verify both sockets from the entered model names.','check-warn');}if(ramText||mbText){const rt=ram?.ram||parseRam(ramText),mt=mb?.ram||parseRam(mbText);if(rt&&mt){const compatible=mt==='DDR4/DDR5'||rt===mt;add('RAM and motherboard',compatible?`Memory generation matches: ${rt}`:`Memory mismatch: RAM ${rt}, motherboard requires ${mt}`,compatible?'check-ok':'check-bad');}else if(ramText||mbText)add('RAM and motherboard','Enter a model that identifies DDR4 or DDR5 to check the memory generation.','check-warn');}if(gpuText||psuText){const watts=psu?.watts||Number((psuText.match(/(\d{3,4})\s*w/i)||[])[1]||0),minimum=gpu?.minPsu;if(watts&&minimum)add('GPU and power supply',watts>=minimum?`${watts}W PSU, suggested minimum for this GPU is ${minimum}W`:`${watts}W PSU is below the ${minimum}W suggested minimum for this GPU`,watts>=minimum?'check-ok':'check-bad');else if(gpuText||psuText)add('GPU and power supply','Could not verify the GPU recommendation and PSU wattage from these entries.','check-warn');}if(!rows.length){box.innerHTML='<div class="empty-state">Add your CPU, motherboard and RAM to see compatibility checks here.</div>';return;}box.innerHTML='<div class="eyebrow">Compatibility overview</div>'+rows.join('');}

async 
function renderLocalRecommendations(result, selected, budget, mode, missing) {
  const esc = value => escapeHTML(String(value ?? ""));
  let html = '<h3>Local hardware analysis</h3>';
  html += '<p class="muted">Generated on your device using PartPilot hardware database v' +
    esc(result.databaseVersion) + '. No AI request was used.</p>';

  if (selected && selected.length) {
    html += '<p><b>Components analysed:</b> ' + selected.map(esc).join(', ') + '</p>';
  }
  if (budget) {
    html += '<p><b>Upgrade budget:</b> {const data={};Object.keys(FIELD_TYPES).forEach(k=>data[k]=document.getElementById(k).value);const status=document.getElementById('saveStatus');try{const serialised=JSON.stringify(data);localStorage.setItem('partpilot-pc',serialised);if(localStorage.getItem('partpilot-pc')!==serialised)throw new Error('Storage verification failed');status.textContent='Saved on this device';}catch(e){status.textContent='Save failed: '+(e&&e.message?e.message:'browser storage is unavailable');}updateCompatibility();}
(function(){try{const d=JSON.parse(localStorage.getItem('partpilot-pc')||'{}');Object.keys(d).forEach(k=>{if(document.getElementById(k))document.getElementById(k).value=d[k]||'';});}catch(e){}setupAutocomplete();updateCompatibility();setupPriceAutocomplete();initAds();})();

function setupPriceAutocomplete(){
  const input=document.getElementById('product');
  if(!input)return;

  const wrap=document.createElement('div');
  wrap.className='autocomplete';
  input.parentNode.insertBefore(wrap,input);
  wrap.appendChild(input);

  const menu=document.createElement('div');
  menu.className='suggestions';
  menu.hidden=true;
  wrap.appendChild(menu);

  function close(){
    menu.hidden=true;
    menu.innerHTML='';
  }

  function render(){
    const q=input.value.trim().toLowerCase();
    if(!q){close();return;}

    const matches=PARTS.filter(p=>p.name.toLowerCase().includes(q)).slice(0,10);
    if(!matches.length){close();return;}

    menu.innerHTML=matches.map((p,i)=>
      '<button type="button" class="suggestion" data-index="'+i+'">'+
      escapeHTML(p.name)+
      '<small>'+escapeHTML(p.type.toUpperCase())+'</small></button>'
    ).join('');

    menu.hidden=false;

    menu.querySelectorAll('button').forEach((button,i)=>{
      button.addEventListener('pointerdown',event=>{
        event.preventDefault();
        input.value=matches[i].name;
        close();
      });
    });
  }

  input.addEventListener('input',render);
  input.addEventListener('focus',render);
  input.addEventListener('blur',()=>setTimeout(close,150));

  input.addEventListener('keydown',event=>{
    if(event.key==='Escape')close();
    if(event.key==='Enter'&&!menu.hidden){
      const first=menu.querySelector('button');
      if(first){
        event.preventDefault();
        first.dispatchEvent(new Event('pointerdown'));
      }
    }
  });
}

let selectedDonationAmount=0;
function selectDonation(amount){selectedDonationAmount=Number(amount);document.getElementById("customDonation").value="";document.getElementById("donateStatus").textContent="Selected donation: $"+selectedDonationAmount+" AUD";}
function selectCustomDonation(){selectedDonationAmount=Number(document.getElementById("customDonation").value);document.getElementById("donateStatus").textContent=Number.isInteger(selectedDonationAmount)&&selectedDonationAmount>=1&&selectedDonationAmount<=1000?"Selected donation: $"+selectedDonationAmount+" AUD":"Enter an amount between $1 and $1000.";}
async function processDonation(){const amount=Number(selectedDonationAmount);const status=document.getElementById("donateStatus");const button=document.getElementById("donateButton");if(!Number.isInteger(amount)||amount<1||amount>1000){status.textContent="Please select or enter an amount between $1 and $1000.";return;}button.disabled=true;button.textContent="Connecting to Stripe...";status.textContent="Preparing secure checkout...";try{const response=await fetch(API_BASE+"/donate",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({amountCents:amount*100})});const data=await response.json();if(!response.ok)throw new Error(data.error||data.message||"Could not create payment session");if(!data.checkoutUrl||!data.checkoutUrl.startsWith("https://"))throw new Error("Stripe did not return a valid checkout link");status.textContent="Opening secure Stripe checkout...";window.location.href=data.checkoutUrl;}catch(error){status.textContent=error.message||"Payment could not be started. Please try again.";button.disabled=false;button.textContent="Continue to secure payment";}}

async 
async function makePlan() {
  const chosen = [...document.querySelectorAll('.checks input:checked')].map(item => item.value);
  const budget = document.getElementById('budget').value;
  const mode = document.getElementById('mode').value;
  const output = document.getElementById('planResult');

  if (!chosen.length) {
    output.textContent = "Choose at least one component to upgrade.";
    return;
  }

  if (!window.PartPilotEngine) {
    output.textContent = "The local hardware engine could not be loaded.";
    return;
  }

  const fieldMap = {
    CPU: "cpu",
    GPU: "gpu",
    Motherboard: "motherboard",
    RAM: "ram",
    Storage: "storage",
    PSU: "psu",
    Cooler: "cooler",
    Case: "case"
  };

  const build = {};
  const missing = [];

  chosen.forEach(name => {
    const field = fieldMap[name];
    const value = field ? document.getElementById(field)?.value.trim() : "";
    if (value) build[field] = value;
    else missing.push(name);
  });

  if (!Object.keys(build).length) {
    output.textContent = "Enter your current component models in My PC before requesting upgrades.";
    return;
  }

  output.innerHTML = "<p>Building your upgrade recommendations locally...</p>";

  try {
    const result = window.PartPilotEngine.analyse(build, chosen);
    output.innerHTML = renderLocalRecommendations(result, chosen, budget, mode, missing);
  } catch (error) {
    output.textContent = "Upgrade analysis failed: " + error.message;
  }
}

function priceSearch(){const q=document.getElementById('product').value.trim(),retailer=document.getElementById('retailer').value;const status=document.getElementById('priceResult'),out=document.getElementById('priceResults'),btn=document.getElementById('priceSearchButton');if(!q){status.textContent='Enter a component or product first.';return;}btn.disabled=true;btn.textContent='Searching…';status.textContent='Searching the free Australian product catalogue…';out.innerHTML='';const url=API_BASE+'/prices?q='+encodeURIComponent(q);fetch(url,{headers:{'Accept':'application/json'}}).then(r=>{if(!r.ok)throw new Error('Price source returned HTTP '+r.status);return r.json();}).then(data=>{const products=Array.isArray(data.products)?data.products:[];const filtered=retailer==='All target retailers'?products:products.filter(p=>String(p.merchant||p.retailer||p.store||'').toLowerCase().includes(retailer.toLowerCase()));if(!filtered.length){status.textContent=products.length?'No results matched that retailer filter. Try All target retailers.':'No cached Australian listings matched this search. Try a shorter model name.';out.innerHTML='<div class="empty-state">You can also search the free PC price trackers directly: <a href="https://www.drophawk.net/" target="_blank" rel="noopener">DropHawk</a> · <a href="https://pricedrift.com.au/" target="_blank" rel="noopener">PriceDrift</a></div>';return;}out.innerHTML=filtered.slice(0,15).map(p=>{const title=p.title||p.name||p.product_title||'Product listing';const merchant=p.merchant||p.retailer||p.store||p.provider||'Retailer not supplied';const price=p.price??p.displayed_price??p.amount??p.current_price;const currency=p.currency||'AUD';const priceText=price==null?'Price unavailable':(typeof price==='number'?new Intl.NumberFormat('en-AU',{style:'currency',currency}).format(price):(Number(String(price).replace(/[^0-9.]/g,''))?new Intl.NumberFormat('en-AU',{style:'currency',currency}).format(Number(String(price).replace(/[^0-9.]/g,''))):String(price)));const link=p.url||p.product_url||p.link||(p.permalink?(p.permalink.startsWith('http')?p.permalink:'https://lianex.ai'+p.permalink):null)||(p.id?'https://lianex.ai/p/'+encodeURIComponent(p.id):'https://lianex.ai/');const shipping=p.shipping?.price!=null?' · Shipping '+escapeHTML(p.shipping.price):'';return `<article class="price-card"><h3>${escapeHTML(title)}</h3><div class="price-value">${escapeHTML(priceText)}</div><div class="price-meta">${escapeHTML(merchant)}${shipping}</div><a href="${escapeHTML(link)}" target="_blank" rel="noopener">View listing / retailer details ↗</a></article>`;}).join('');status.textContent=`${filtered.length} cached result(s) · retrieved ${new Date().toLocaleString('en-AU')}. Check the retailer page for current price and stock.`;}).catch(err=>{status.textContent='The free price service could not be reached from this connection. You can still use these free trackers:';out.innerHTML='<div class="empty-state"><a href="https://www.drophawk.net/" target="_blank" rel="noopener">Search DropHawk</a> · <a href="https://pricedrift.com.au/" target="_blank" rel="noopener">Search PriceDrift</a> · <a href="https://snipeit.com.au/" target="_blank" rel="noopener">Search Snipe</a><br><small>'+escapeHTML(err.message)+'</small></div>';}).finally(()=>{btn.disabled=false;btn.textContent='Search Australian prices';});}
