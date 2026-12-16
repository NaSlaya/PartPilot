(function () {
  "use strict";
  const DB = window.PARTPILOT_HARDWARE_DB;
  if (!DB) { console.error("PartPilot hardware database was not loaded."); return; }
  const normalise = value => String(value || "").toLowerCase().replace(/[^a-z0-9]/g, "");
  function findHardware(model, list) {
    const norm = normalise(String(model || "").trim());
    if (!norm || norm.length < 4) return null;
    return list.find(item => normalise(item.name) === norm) || null;
  }
  function parseCapacityGB(text) {
    const s=String(text||"").toLowerCase();
    const tb=s.match(/(\d+(?:\.\d+)?)\s*tb/); if(tb) return Number(tb[1])*1000;
    const gb=s.match(/(\d+(?:\.\d+)?)\s*gb/); return gb?Number(gb[1]):null;
  }
  function chooseThree(currentScore, candidates, compatibility) {
    const sorted=candidates.filter(x=>Number.isFinite(Number(x.score)) && Number(x.score)>Number(currentScore||0)).sort((a,b)=>a.score-b.score);
    if(!sorted.length) return [];
    const max=sorted[sorted.length-1];
    const worthwhile=sorted.find(x=>x.score>=Number(currentScore||0)*1.12)||sorted[0];
    const balanced=sorted.find(x=>x.score>=Number(currentScore||0)*1.25)||sorted[Math.min(sorted.length-1,Math.floor(sorted.length*.55))];
    const picks=[
      {item:max,role:"maximum_performance",reason:"Highest catalogue performance tier in this compatible shortlist."},
      {item:balanced,role:"best_price_performance",reason:"Balanced performance step; live prices are used separately when available to validate value."},
      {item:worthwhile,role:"cheapest_worthwhile",reason:"Smallest worthwhile catalogue upgrade; compare current retailer prices before buying."}
    ];
    const unique=[]; for(const p of picks){if(!unique.some(x=>x.item.name===p.item.name))unique.push(p);}
    return unique.map(p=>({model:p.item.name,role:p.role,performanceScore:p.item.score,score:p.item.score,powerDraw:p.item.tdp||null,compatibility,reason:p.reason,details:p.item}));
  }
  function analyse(build, requested) {
    build={...build}; requested=(requested||["CPU","GPU"]).map(x=>String(x).toLowerCase());
    build.capturecard=build.capturecard||build.captureCard||"";
    const knownCpu=findHardware(build.cpu,DB.cpus||[]);
    build.cpuSocket=knownCpu?.socket||"";
    const knownBoard=findHardware(build.motherboard,DB.motherboards||[]);
    const board=window.PartPilotDirectory?.get('motherboard',build.motherboard)?.spec||knownBoard;
    build.boardFormFactor=board?.formFactor||"";
    const result={source:"PartPilot expanded local hardware catalogue",databaseVersion:DB.version,componentsAnalysed:0,componentsRequested:requested.length,possibleBottlenecks:[],componentRecommendations:[],recommendedUpgrades:[],compatibilityWarnings:[],unknownComponents:[]};
    const psuWatts=window.PartPilotDirectory?.get('psu',build.psu)?.spec?.watts || findHardware(build.psu,DB.psus||[])?.watts || Number(String(build.psu||'').match(/\b(\d{3,4})\s*w\b/i)?.[1]);
    const defs=[
      {key:"cpu",label:"CPU",list:DB.cpus||[],getCandidates:(cur)=>cur.socket?(DB.cpus||[]).filter(x=>x.productSegment==="desktop"&&x.researchStatus==="researched"&&x.socket===cur.socket):[],compat:"Same listed socket and researched desktop CPUs only. Exact motherboard CPU support and BIOS version still require manufacturer confirmation."},
      {key:"gpu",label:"GPU",list:DB.gpus||[],getCandidates:()=>(DB.gpus||[]).filter(x=>x.productSegment==="desktop"&&x.researchStatus==="researched"&&["desktop_card","desktop_integrated"].includes(x.desktopEligibility)),compat:"Researched desktop GPU shortlist only. Check the exact card's dimensions, PSU wattage, connectors, case clearance and monitor target."},
      {key:"motherboard",label:"Motherboard",list:DB.motherboards||[],getCandidates:(cur)=>cur.socket&&cur.ramType?(DB.motherboards||[]).filter(x=>x.socket===cur.socket&&x.ramType===cur.ramType):[],compat:"Shortlisted only when both CPU socket and RAM generation are known. Verify CPU support, BIOS, case size, slots and I/O."},
      {key:"psu",label:"Power supply",list:DB.psus||[],getCandidates:(cur)=> (DB.psus||[]).filter(x=>x.watts>cur.watts),compat:"Higher rated wattage shortlist only. Check PSU quality, ATX version, GPU connectors and transient headroom."},
      {key:"cooler",label:"CPU cooler",list:DB.coolers||[],getCandidates:(cur,build)=>build.cpuSocket?(DB.coolers||[]).filter(x=>(x.sockets||[]).includes(build.cpuSocket)):[],compat:"Shortlisted only when the CPU socket is known. Verify the included mounting kit, CPU heat output, case height and radiator clearance."},
      {key:"case",label:"Case",list:DB.cases||[],getCandidates:(cur,build)=>build.boardFormFactor?(DB.cases||[]).filter(x=>(x.formFactors||[]).includes(build.boardFormFactor)):[],compat:"Shortlisted only when the motherboard form factor is known. Confirm GPU length, cooler height, motherboard form factor and radiator support."},
      {key:"fans",label:"Case fans",list:DB.fans||[],getCandidates:()=>DB.fans||[],compat:"Check fan diameter, thickness, headers, case mounts, radiator position and noise preference."},
      {key:"monitor",label:"Monitor",list:DB.monitors||[],getCandidates:(cur)=> (DB.monitors||[]).filter(x=>x.refresh>cur.refresh||({"1080p":1,"1440p":2,"4K":3}[x.resolution]||0)>({"1080p":1,"1440p":2,"4K":3}[cur.resolution]||0)),compat:"Choose resolution and refresh rate your GPU can drive in the games and apps you use."},
      {key:"networking",label:"Networking",list:DB.networking||[],getCandidates:()=>DB.networking||[],compat:"Check available PCIe or USB ports, Wi-Fi router standard, antenna placement and operating-system support."},
      {key:"peripherals",label:"Peripherals",list:DB.peripherals||[],getCandidates:(cur)=> (DB.peripherals||[]).filter(x=>x.kind===cur.kind),compat:"Compare connection type, size, layout, software support and personal fit."},
      {key:"audio",label:"Audio",list:DB.audio||[],getCandidates:(cur)=> (DB.audio||[]).filter(x=>x.kind===cur.kind),compat:"Check USB, 3.5mm, optical or Bluetooth connection, motherboard audio support and available ports."},
      {key:"webcam",label:"Webcam",list:DB.webcams||[],getCandidates:(cur)=> (DB.webcams||[]).filter(x=>x.score>cur.score),compat:"Check USB port type, cable length, software support and the resolution/frame rate required by your apps."},
      {key:"ups",label:"UPS / battery backup",list:DB.ups||[],getCandidates:(cur)=> (DB.ups||[]).filter(x=>x.va>cur.va),compat:"Size the UPS using the actual PC and monitor load in watts, not VA alone. Check output waveform and runtime."},
      {key:"capturecard",label:"Capture card",list:DB.captureCards||[],getCandidates:(cur)=> (DB.captureCards||[]).filter(x=>(x.connection===cur.connection||(String(cur.connection).startsWith("USB")&&String(x.connection).startsWith("USB")))&&x.score>cur.score),compat:"Check PCIe slot or USB bandwidth, passthrough resolution, HDR/VRR support and capture software compatibility."}
    ];
    for(const def of defs){
      if(!requested.includes(def.key)) continue;
      const model=String(build[def.key]||"").trim();
      if(!model){result.compatibilityWarnings.push("Add your current "+def.label.toLowerCase()+" model to receive a meaningful upgrade comparison.");continue;}
      let current=findHardware(model,def.list);
      let candidates=[];
      if(current&&(def.key==="cpu"||def.key==="gpu")){
        const researchedDesktop=current.productSegment==="desktop"&&current.researchStatus==="researched";
        const eligibleGpu=def.key!=="gpu"||["desktop_card","desktop_integrated"].includes(current.desktopEligibility);
        if(!researchedDesktop||!eligibleGpu||!Number.isFinite(current.score)){
          result.unknownComponents.push({component:def.label,model,message:"This exact model is not a researched eligible desktop catalogue record; no upgrade recommendation was generated."});
          result.compatibilityWarnings.push("This "+def.label+" needs a researched desktop match and a performance rating before upgrades can be ranked.");
          continue;
        }
      }
      if(def.key==="ram"){
        const ddr=(model.match(/ddr\s*([45])/i)||[])[1]; const cap=parseCapacityGB(model); const speed=Number((model.match(/(?:-|\s)(\d{4,5})\s*(?:mt\/s|mhz|cl\d|$)/i)||[])[1]||0);
        if(ddr&&cap){current={name:model,type:"DDR"+ddr,capacity:cap,speed,score:cap*.45+speed/100+(ddr==="5"?8:0)};candidates=(DB.ram||[]).filter(x=>x.type===current.type&&(x.capacity>cap||(x.capacity===cap&&x.speed>speed)));}
      } else if(def.key==="storage"){
        const cap=parseCapacityGB(model); const kind=/hdd|hard.?drive/i.test(model)?"HDD":/sata/i.test(model)?"SATA":/nvme|m\.2|pcie/i.test(model)?"NVMe":null;
        if(cap&&kind){current={name:model,capacityGB:cap,interface:kind,score:0};candidates=(DB.storage||[]).filter(x=>(kind==="HDD"?x.media==="HDD":kind==="SATA"?x.interface==="SATA":x.interface.includes("NVMe"))&&(x.capacityGB>cap||(x.capacityGB===cap&&x.score>0)));}
      } else if(def.key==="psu"&&!current){const watts=Number((model.match(/(\d{3,4})\s*w/i)||[])[1]||0);if(watts)current={name:model,watts,score:watts/15};}
      else if(def.key==="motherboard"&&!current){const socket=(build.cpu||"").match(/AM4|AM5|LGA\s*\d+/i);const ram=(build.ram||"").match(/DDR\s*[45]/i);if(socket){const sock=socket[0].replace(/\s/g,"").toUpperCase();candidates=(DB.motherboards||[]).filter(x=>x.socket===sock&&(!ram||x.ramType===ram[0].replace(/\s/g,"").toUpperCase()));}}
      if(current){
        result.componentsAnalysed++;
        if(!candidates.length)candidates=def.getCandidates?def.getCandidates(current,build):[];
        if(def.key==="gpu"||def.key==="cpu"){
          // Separate the older catalogue scale from measured rendering performance.
          candidates=candidates.filter(x=>Boolean(x.benchmark)===Boolean(current.benchmark));
          if(current.benchmark)def.compat="Blender 4.5 rendering comparison only. "+def.compat;
        }
        if(def.key==="cpu" && board?.socket && current.socket && normalise(board.socket)!==normalise(current.socket)) {
          candidates=[];
          result.compatibilityWarnings.push("The selected motherboard and CPU have different sockets. Check your model selections before upgrading.");
        }
        if(def.key==="gpu") {
          candidates=candidates.filter(x=>x.desktopEligibility==="desktop_card");
          if(psuWatts) {
            candidates=candidates.filter(x=>Number.isFinite(x.minPsu) && x.minPsu<=psuWatts);
            result.compatibilityWarnings.push("Only GPUs with a listed power supply minimum at or below "+psuWatts+"W are shown. Verify full system demand and connectors.");
          } else {
            result.compatibilityWarnings.push("No PSU wattage supplied. This is a performance comparison only.");
          }
        }
        const options=chooseThree(current.score||0,candidates,def.compat);
        if(current.benchmark) for(const item of options) item.renderGain=Math.round(100*(item.score/current.score-1));
        if(options.length){result.componentRecommendations.push({component:def.label,currentModel:model,options});result.recommendedUpgrades.push(...options.map(x=>({component:def.label,...x})));}
        else result.compatibilityWarnings.push("No higher-scoring "+def.label.toLowerCase()+" option was found in the current catalogue; this does not mean no upgrade exists.");
      } else if(def.key!=="motherboard") {
        result.unknownComponents.push({component:def.label,model,message:"This exact model is not yet identified in the local catalogue; no compatibility assumption was made."});
        result.compatibilityWarnings.push("Could not identify "+def.label.toLowerCase()+" model "+model+". Search prices is still available, but compatibility-aware recommendations are withheld.");
      }
    }
    if(requested.includes("ram")){
      const model=String(build.ram||""); const ddr=(model.match(/ddr\s*([45])/i)||[])[1]; const cap=parseCapacityGB(model); const speed=Number((model.match(/(?:-|\s)(\d{4,5})\s*(?:mt\/s|mhz|cl\d|$)/i)||[])[1]||0);
      if(ddr&&cap){result.componentsAnalysed++;const currentScore=cap*.45+speed/100+(ddr==="5"?8:0);const candidates=(DB.ram||[]).filter(x=>x.type==="DDR"+ddr&&(x.capacity>cap||(x.capacity===cap&&x.speed>speed)));const options=chooseThree(currentScore,candidates,"Same DDR generation. Confirm motherboard maximum capacity, memory QVL, DIMM slots, speed and XMP/EXPO support.");if(options.length)result.componentRecommendations.push({component:"RAM",currentModel:model,options});else result.compatibilityWarnings.push("No higher-capacity or faster RAM kit was identified for the supplied DDR generation.");}
      else result.compatibilityWarnings.push("For RAM recommendations, include the DDR generation and capacity, for example 32GB DDR5.");
    }
    if(requested.includes("storage")){
      const model=String(build.storage||"");const cap=parseCapacityGB(model);const kind=/hdd|hard.?drive/i.test(model)?"HDD":/sata/i.test(model)?"SATA":/nvme|m\.2|pcie/i.test(model)?"NVMe":null;
      if(cap&&kind){result.componentsAnalysed++;const candidates=(DB.storage||[]).filter(x=>(kind==="HDD"?x.media==="HDD":kind==="SATA"?x.interface==="SATA":x.interface.includes("NVMe"))&&x.capacityGB>cap);const options=chooseThree(0,candidates,"Keep the interface family where possible. Verify M.2 key/length, SATA ports, PCIe generation and shared lanes on the exact motherboard.");if(options.length)result.componentRecommendations.push({component:"Storage",currentModel:model,options});else result.compatibilityWarnings.push("No larger storage option was identified. Try entering the drive capacity and interface, e.g. 1TB NVMe.");}
      else result.compatibilityWarnings.push("For storage recommendations, include capacity and type, e.g. 1TB NVMe, 2TB SATA SSD or 4TB HDD.");
    }
    if(requested.includes("gpu")&&build.gpu){const gpu=findHardware(build.gpu,DB.gpus||[]);if(gpu&&build.psu){const w=Number((String(build.psu).match(/(\d{3,4})\s*w/i)||[])[1]||0);if(w&&gpu.tdp&&w<gpu.tdp*1.8)result.compatibilityWarnings.push("Your PSU wattage may be tight for this GPU. Check manufacturer PSU recommendations, connectors and transient power before upgrading.");}}
    if(!result.componentRecommendations.length)result.compatibilityWarnings.push("No compatible upgrade recommendations could be confirmed from the entered models. Add exact model names and search prices separately.");
    return result;
  }
  window.PartPilotEngine={analyse,findHardware,database:DB,parseCapacityGB};
})();
