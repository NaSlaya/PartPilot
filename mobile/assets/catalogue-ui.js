// Search is permissive. Only an exact catalogue selection can contribute specs.
const directory = window.PartPilotDirectory;
function bindCatalogue(input, category, priceField=false) {
  if (!input) return;
  const wrapper=document.createElement('div');
  wrapper.className='autocomplete';
  input.parentNode.insertBefore(wrapper,input);
  wrapper.appendChild(input);
  const menu=document.createElement('div');
  menu.className='suggestions';
  menu.hidden=true;
  menu.id=input.id+'-suggestions';
  input.setAttribute('autocomplete','off');
  input.setAttribute('aria-controls',menu.id);
  input.setAttribute('aria-expanded','false');
  wrapper.appendChild(menu);
  let request=0, timer, index=-1;
  function close() {
    request++;
    clearTimeout(timer);
    menu.hidden=true;
    menu.replaceChildren();
    input.setAttribute('aria-expanded','false');
    index=-1;
  }
  function open() {
    menu.hidden=false;
    input.setAttribute('aria-expanded','true');
  }
  function message(text) {
    const info=document.createElement('div');
    info.className='suggestion';
    info.textContent=text;
    menu.replaceChildren(info);
    open();
  }
  function choose(row) {
    input.value=row.name;
    close();
    if (!priceField) updateCompatibility();
    else { document.getElementById('searchCategory').value=row.type; invalidatePrices(); }
  }
  function schedule() {
    close();
    const id=request;
    const q=input.value.trim();
    if(!q) return;
    timer=setTimeout(async()=>{
      try {
        const result=await directory.search(q,category(),12);
        if(id!==request || input.value.trim()!==q) return;
        if(!priceField)updateCompatibility();
        if(!result.total) return message('No catalogue match. You can still enter a model manually.');
        for (const row of result.items) {
          const button=document.createElement('button');
          button.type='button';
          button.className='suggestion';
          button.textContent=row.name;
          const small=document.createElement('small');
          small.textContent=[directory.packs[row.type].title,row.info,row.benchmark?'Blender '+row.benchmark.median+' samples/min':''].filter(Boolean).join(' · ');
          button.appendChild(small);
          button.addEventListener('pointerdown',e=>e.preventDefault());
          button.addEventListener('click',()=>choose(row));
          menu.appendChild(button);
        }
        open();
      }catch(e){ if(id===request) message(e.message); }
    },90);
  }
  input.addEventListener('input',()=>{schedule();if(!priceField)updateCompatibility();else invalidatePrices();});
  input.addEventListener('focus',schedule);
  input.addEventListener('blur',()=>setTimeout(()=>{if(!wrapper.contains(document.activeElement))close();},170));
  input.addEventListener('keydown',e=>{
    if(e.key==='Escape') return close();
    const buttons=menu.querySelectorAll('button');
    if(!buttons.length || (priceField && index<0 && e.key==='Enter')) return;
    if(e.key==='Enter'){
      e.preventDefault();
      buttons[Math.max(index,0)].click();
    }else if(e.key==='ArrowDown'||e.key==='ArrowUp'){
      e.preventDefault();
      if(index>=0)buttons[index].classList.remove('chosen');
      index=(index+(e.key==='ArrowDown'?1:-1)+buttons.length)%buttons.length;
      buttons[index].classList.add('chosen');
      buttons[index].scrollIntoView({block:'nearest'});
    }
  });
  if(priceField) document.getElementById('searchCategory').addEventListener('change',()=>{close();invalidatePrices();});
}

function setupAutocomplete() {
  document.getElementById('catalogueCount').textContent=directory.total.toLocaleString('en-AU');
  document.getElementById('categoryCount').textContent=Object.keys(directory.packs).length;
  document.getElementById('datasetLicence').textContent=window.PARTPILOT_DESKTOP.credits;
  const categories=document.getElementById('searchCategory');
  for(const [key,pack] of Object.entries(directory.packs)){
    if(!categories.querySelector('option[value="'+key+'"]')) categories.add(new Option(pack.title,key));
  }
  for(const [id,type] of Object.entries(FIELD_TYPES)) bindCatalogue(document.getElementById(id),()=>type);
  bindCatalogue(document.getElementById('product'),()=>categories.value,true);
  document.getElementById('product').addEventListener('keydown',e=>{
    if(e.key==='Enter'&&!e.defaultPrevented)priceSearch();
  });
  for(const type of Object.keys(FIELD_TYPES)) {
    const input=document.getElementById(type);
    if(input?.value)directory.group(type).then(updateCompatibility).catch(()=>{});
  }
}
async function readCatalogue(build) {
  const records=await Promise.all(Object.entries(build).filter(([,v])=>v).map(([k,v])=>directory.lookup(k,v)));
  return records.filter(Boolean);
}
function measurement(item) {
  const b=item.benchmark;
  const origin=item.spec.source;
  const physics=Object.entries({socket:'Socket',ram:'Memory',slots:'Slots',max:'Max GB',minPsu:'Recommended PSU (W)',length:'Card length (mm)',clearance:'GPU clearance (mm)',watts:'Power (W)'})
    .filter(([k])=>item.spec[k]).map(([k,label])=>label+' '+item.spec[k]).join(' · ');
  return (physics?'<p>'+escapeHTML(physics)+'</p>':'')+
    (origin?'<p><a target="_blank" rel="noopener noreferrer" href="'+escapeHTML(origin)+'">Specification source ↗</a></p>':'')+
    (b?'<p><strong>'+b.median.toLocaleString('en-AU')+' samples/min</strong> · Blender 4.5 rendering median, '+b.n+' runs'+(item.chip?' · '+escapeHTML(item.chip)+' family':'')+'</p>':'');
}
function researchCards(records) {
  if(!records.length)return '<p class="muted">No exact catalogue matches. Choose a suggestion to view its details.</p>';
  return records.map(item=>'<article class="price-card"><div class="eyebrow">'+
    escapeHTML(directory.packs[item.type].title)+'</div><strong>'+escapeHTML(item.name)+'</strong>'+
    (item.info?'<p>'+escapeHTML(item.info)+'</p>':'')+
    measurement(item)+'<small>'+escapeHTML(directory.niceSource(item.mask))+'</small></article>').join('');
}
function plannerBuild(build,records) {
  const gpu=records.find(x=>x.type==='gpu');
  return gpu?.chip?{...build,gpu:gpu.chip}:build;
}
function chipNotice(rows) {
  const gpu=rows.find(x=>x.type==='gpu');
  return gpu?.chip?'<p class="notice">GPU comparison uses the '+escapeHTML(gpu.chip)+
    ' family rating. Check the exact card for power, connectors and clearance.</p>':'';
}
