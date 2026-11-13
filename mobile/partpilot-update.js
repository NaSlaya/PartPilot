
'use strict';
const fs = require('fs');
const htmlPath = 'assets/partpilot.html';
const bundlePath = 'partpilotHtml.ts';
let html = fs.readFileSync(htmlPath, 'utf8');

const donatePattern = /<section id="donate" class="panel">[\s\S]*?<\/section>/;
const researchPattern = /async function researchSpecifications\(\)\s*\{[\s\S]*?\n\s*\}\n(?=function savePC\()/;
const copyPattern = /async function copyDonationDetail\(id\)\s*\{[\s\S]*?\n\s*\}\n(?=function applyAdsSetting\()/;

if (!donatePattern.test(html)) throw new Error('Could not find the Donate section; nothing changed.');
if (!researchPattern.test(html)) throw new Error('Could not find the complete research function; nothing changed.');
if (!copyPattern.test(html)) throw new Error('Could not find the old donation-copy function; nothing changed.');

const donateHTML = `<section id="donate" class="panel">
  <div class="card">
    <div class="eyebrow">Support PartPilot</div>
    <h2>Support development</h2>
    <p class="muted">Choose a one-time donation in Australian dollars. Payments are handled securely by Stripe.</p>
    <div class="donation-options" style="display:flex;flex-wrap:wrap;gap:8px;margin:16px 0">
      <button class="btn secondary" type="button" data-donation-amount="1" aria-pressed="false" onclick="selectDonationAmount(1)">$1</button>
      <button class="btn secondary active" type="button" data-donation-amount="5" aria-pressed="true" onclick="selectDonationAmount(5)">$5</button>
      <button class="btn secondary" type="button" data-donation-amount="10" aria-pressed="false" onclick="selectDonationAmount(10)">$10</button>
      <button class="btn secondary" type="button" data-donation-amount="20" aria-pressed="false" onclick="selectDonationAmount(20)">$20</button>
      <button class="btn secondary" type="button" data-donation-amount="50" aria-pressed="false" onclick="selectDonationAmount(50)">$50</button>
      <button class="btn secondary" type="button" data-donation-amount="100" aria-pressed="false" onclick="selectDonationAmount(100)">$100</button>
      <button class="btn secondary" type="button" data-donation-amount="500" aria-pressed="false" onclick="selectDonationAmount(500)">$500</button>
      <button class="btn secondary" type="button" data-donation-amount="1000" aria-pressed="false" onclick="selectDonationAmount(1000)">$1,000</button>
    </div>
    <label for="customDonationAmount" class="small">Or enter a custom amount (AUD)</label>
    <input id="customDonationAmount" type="number" min="1" max="1000" step="0.01" inputmode="decimal" placeholder="Custom amount, $1–$1,000" oninput="setCustomDonationAmount(this.value)">
    <p id="donateAmountStatus" class="small" aria-live="polite">Selected donation: $5.00 AUD</p>
    <button id="donateButton" class="btn" type="button" onclick="processDonation()">Continue to secure checkout</button>
    <p id="donateStatus" class="small" aria-live="polite"></p>
    <div class="notice">Stripe test mode may be enabled until live payment processing is configured. Do not enter real card details unless checkout is confirmed to be in live mode.</div>
  </div>
</section>`;

const researchFunction = `async function researchSpecifications(){
  const fields=['cpu','gpu','motherboard','ram','cooler','storage','psu','case'];
  const build={};
  fields.forEach(id=>{
    const value=(document.getElementById(id)?.value||'').trim();
    if(value)build[id]=value;
  });
  const parts=Object.entries(build);
  const status=document.getElementById('researchStatus');
  const output=document.getElementById('researchResults');
  const button=document.getElementById('researchButton');
  if(!parts.length){status.textContent='Enter at least one component first.';return;}
  button.disabled=true;
  button.textContent='Analysing your PC...';
  status.textContent='Checking potential bottlenecks and upgrade options...';
  output.innerHTML='';
  try{
    const response=await fetch(API_BASE+'/compatibility',{
      method:'POST',
      headers:{'Content-Type':'application/json'},
      body:JSON.stringify({build})
    });
    const data=await response.json();
    if(!response.ok)throw new Error(data.error||'PC analysis failed');
    let raw=typeof data.answer==='string'?data.answer:
      (typeof data.result==='string'?data.result:JSON.stringify(data.answer||data.result||data));
    raw=raw.trim().replace(/^\\x60{3}(?:json)?\\s*/i,'').replace(/\\s*\\x60{3}$/,'');
    const result=JSON.parse(raw);
    const bottlenecks=Array.isArray(result.possibleBottlenecks)?result.possibleBottlenecks:[];
    const upgrades=Array.isArray(result.recommendedUpgrades)?result.recommendedUpgrades:[];
    const warnings=Array.isArray(result.compatibilityWarnings)?result.compatibilityWarnings:[];
    const safe=value=>escapeHTML(typeof value==='string'?value:JSON.stringify(value??''));
    const bottleneckHTML=bottlenecks.length?bottlenecks.map(item=>
      '<article class="price-card"><h3>'+safe(item.component||'Component')+
      (item.severity?' · '+safe(item.severity):'')+'</h3><p>'+safe(item.reason||'No explanation provided.')+
      '</p>'+(item.upgrade?'<p><strong>Possible upgrade:</strong> '+safe(item.upgrade)+'</p>':'')+'</article>'
    ).join(''):'<p class="muted">No clear bottlenecks were identified from the components provided.</p>';
    const upgradeHTML=upgrades.length?upgrades.map(item=>
      '<article class="price-card"><h3>'+(item.priority?'Priority '+safe(item.priority)+' · ':'')+
      safe(item.component||'Upgrade')+'</h3><p>'+safe(item.suggestion||'')+
      '</p>'+(item.reason?'<p>'+safe(item.reason)+'</p>':'')+
      (item.compatibility?'<p><strong>Compatibility:</strong> '+safe(item.compatibility)+'</p>':'')+'</article>'
    ).join(''):'<p class="muted">No specific upgrades were recommended.</p>';
    const warningHTML=warnings.length?'<ul>'+warnings.map(item=>'<li>'+safe(typeof item==='string'?item:(item.warning||item.message||JSON.stringify(item)))+'</li>').join('')+'</ul>':'<p class="muted">No compatibility warnings were returned.</p>';
    output.innerHTML='<section><h3>Possible bottleneck(s)</h3>'+bottleneckHTML+
      '</section><section><h3>Recommended upgrades</h3>'+upgradeHTML+
      '</section><section><h3>Compatibility warnings</h3>'+warningHTML+'</section>';
    status.textContent='PC analysis complete.';
  }catch(error){
    status.textContent='Research failed: '+error.message;
  }finally{
    button.disabled=false;
    button.textContent='Research my PC specifications';
  }
}`;

const donationFunctions = `let selectedDonationAmount=5;
function selectDonationAmount(amount){
  selectedDonationAmount=Number(amount);
  const custom=document.getElementById('customDonationAmount');
  if(custom)custom.value='';
  document.querySelectorAll('[data-donation-amount]').forEach(button=>{
    const selected=Number(button.dataset.donationAmount)===selectedDonationAmount;
    button.setAttribute('aria-pressed',selected?'true':'false');
    button.classList.toggle('active',selected);
  });
  const status=document.getElementById('donateAmountStatus');
  if(status)status.textContent='Selected donation: $'+selectedDonationAmount.toFixed(2)+' AUD';
}
function setCustomDonationAmount(value){
  const amount=Number(value);
  const valid=value!==''&&Number.isFinite(amount)&&amount>=1&&amount<=1000;
  document.querySelectorAll('[data-donation-amount]').forEach(button=>{
    button.setAttribute('aria-pressed','false');
    button.classList.remove('active');
  });
  const status=document.getElementById('donateAmountStatus');
  if(status)status.textContent=valid?'Selected donation: $'+amount.toFixed(2)+' AUD':'Enter an amount between $1 and $1,000 AUD';
}
async function processDonation(){
  const custom=document.getElementById('customDonationAmount');
  const hasCustom=custom&&custom.value.trim()!=='';
  const amount=hasCustom?Number(custom.value):selectedDonationAmount;
  const status=document.getElementById('donateStatus');
  const button=document.getElementById('donateButton');
  if(!Number.isFinite(amount)||amount<1||amount>1000||Math.round(amount*100)!==amount*100){
    status.textContent='Enter a valid amount from $1 to $1,000, with up to two decimal places.';
    return;
  }
  button.disabled=true;
  button.textContent='Preparing secure checkout...';
  status.textContent='Connecting to Stripe...';
  try{
    const response=await fetch(API_BASE+'/donate',{
      method:'POST',
      headers:{'Content-Type':'application/json'},
      body:JSON.stringify({amountCents:Math.round(amount*100)})
    });
    const data=await response.json();
    if(!response.ok)throw new Error(data.error||'Unable to start checkout');
    if(!data.checkoutUrl)throw new Error('Stripe did not return a checkout link');
    const checkout=new URL(data.checkoutUrl);
    if(checkout.protocol!=='https:')throw new Error('The checkout link was not secure');
    status.textContent='Opening secure Stripe Checkout...';
    window.location.href=checkout.href;
  }catch(error){
    status.textContent='Donation failed: '+error.message;
    button.disabled=false;
    button.textContent='Continue to secure checkout';
  }
}
`;

html = html.replace(donatePattern, () => donateHTML);
html = html.replace(researchPattern, () => researchFunction + '\n');
html = html.replace(copyPattern, () => donationFunctions + '\n');

if (/donateBsb|donateAccount|copyDonationDetail/.test(html)) {
  throw new Error('Old bank-transfer markup or copy handler remains; refusing to save.');
}
const scripts=[...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/gi)];
if(!scripts.length)throw new Error('No script found for syntax validation.');
for(const match of scripts)new Function(match[1]);

const bundle=fs.readFileSync(bundlePath,'utf8');
const declaration=bundle.match(/^(\s*export\s+const\s+partPilotHtml\s*=\s*)/m);
if(!declaration)throw new Error('HTML is updated in memory, but the bundle declaration format was not recognised. No files were saved.');
const backupPath=htmlPath+'.before-stripe-research-'+Date.now()+'.bak';
fs.copyFileSync(htmlPath,backupPath);
fs.writeFileSync(htmlPath,html);
fs.writeFileSync(bundlePath,declaration[1]+JSON.stringify(html)+';\n');
console.log('SUCCESS: Donate UI updated and connected to /donate.');
console.log('SUCCESS: Research now shows bottlenecks, upgrades and compatibility warnings.');
console.log('SUCCESS: HTML JavaScript syntax check passed.');
console.log('SUCCESS: partpilotHtml.ts regenerated.');
console.log('Backup:',backupPath);
