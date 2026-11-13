
window.PARTPILOT_HARDWARE_DB = {
  version: 1,
  note: "Curated hardware reference. Performance values are indicative comparison scores, not guaranteed benchmark results.",

  cpus: [
    {name:"AMD Ryzen 5 3600",brand:"AMD",socket:"AM4",generation:"Zen 2",score:55,cores:6,threads:12,tdp:65},
    {name:"AMD Ryzen 5 5500",brand:"AMD",socket:"AM4",generation:"Zen 3",score:62,cores:6,threads:12,tdp:65},
    {name:"AMD Ryzen 5 5600",brand:"AMD",socket:"AM4",generation:"Zen 3",score:70,cores:6,threads:12,tdp:65},
    {name:"AMD Ryzen 7 5700X",brand:"AMD",socket:"AM4",generation:"Zen 3",score:77,cores:8,threads:16,tdp:65},
    {name:"AMD Ryzen 7 5800X3D",brand:"AMD",socket:"AM4",generation:"Zen 3 X3D",score:91,cores:8,threads:16,tdp:105},
    {name:"AMD Ryzen 9 5900X",brand:"AMD",socket:"AM4",generation:"Zen 3",score:88,cores:12,threads:24,tdp:105},
    {name:"AMD Ryzen 5 7500F",brand:"AMD",socket:"AM5",generation:"Zen 4",score:83,cores:6,threads:12,tdp:65},
    {name:"AMD Ryzen 5 7600",brand:"AMD",socket:"AM5",generation:"Zen 4",score:85,cores:6,threads:12,tdp:65},
    {name:"AMD Ryzen 7 7700",brand:"AMD",socket:"AM5",generation:"Zen 4",score:94,cores:8,threads:16,tdp:65},
    {name:"AMD Ryzen 7 7800X3D",brand:"AMD",socket:"AM5",generation:"Zen 4 X3D",score:108,cores:8,threads:16,tdp:120},
    {name:"AMD Ryzen 7 9700X",brand:"AMD",socket:"AM5",generation:"Zen 5",score:105,cores:8,threads:16,tdp:65},
    {name:"AMD Ryzen 7 9800X3D",brand:"AMD",socket:"AM5",generation:"Zen 5 X3D",score:125,cores:8,threads:16,tdp:120},
    {name:"AMD Ryzen 9 9900X",brand:"AMD",socket:"AM5",generation:"Zen 5",score:119,cores:12,threads:24,tdp:120},

    {name:"Intel Core i5-10400F",brand:"Intel",socket:"LGA1200",generation:"10th Gen",score:48,cores:6,threads:12,tdp:65},
    {name:"Intel Core i7-10700K",brand:"Intel",socket:"LGA1200",generation:"10th Gen",score:65,cores:8,threads:16,tdp:125},
    {name:"Intel Core i5-11400F",brand:"Intel",socket:"LGA1200",generation:"11th Gen",score:55,cores:6,threads:12,tdp:65},
    {name:"Intel Core i5-12400F",brand:"Intel",socket:"LGA1700",generation:"12th Gen",score:72,cores:6,threads:12,tdp:65},
    {name:"Intel Core i5-12600K",brand:"Intel",socket:"LGA1700",generation:"12th Gen",score:84,cores:10,threads:16,tdp:125},
    {name:"Intel Core i7-12700K",brand:"Intel",socket:"LGA1700",generation:"12th Gen",score:96,cores:12,threads:20,tdp:190},
    {name:"Intel Core i5-13400F",brand:"Intel",socket:"LGA1700",generation:"13th Gen",score:80,cores:10,threads:16,tdp:65},
    {name:"Intel Core i5-13600K",brand:"Intel",socket:"LGA1700",generation:"13th Gen",score:101,cores:14,threads:20,tdp:181},
    {name:"Intel Core i7-13700K",brand:"Intel",socket:"LGA1700",generation:"13th Gen",score:115,cores:16,threads:24,tdp:253},
    {name:"Intel Core i5-14400F",brand:"Intel",socket:"LGA1700",generation:"14th Gen",score:83,cores:10,threads:16,tdp:65},
    {name:"Intel Core i7-14700K",brand:"Intel",socket:"LGA1700",generation:"14th Gen",score:120,cores:20,threads:28,tdp:253},
    {name:"Intel Core Ultra 5 245K",brand:"Intel",socket:"LGA1851",generation:"Core Ultra 200",score:99,cores:14,threads:14,tdp:125},
    {name:"Intel Core Ultra 7 265K",brand:"Intel",socket:"LGA1851",generation:"Core Ultra 200",score:119,cores:20,threads:20,tdp:125}
  ],

  gpus: [
    {name:"NVIDIA GeForce GTX 1660",brand:"NVIDIA",score:35,tdp:120},
    {name:"NVIDIA GeForce GTX 1660 SUPER",brand:"NVIDIA",score:39,tdp:125},
    {name:"NVIDIA GeForce RTX 2060",brand:"NVIDIA",score:43,tdp:160},
    {name:"NVIDIA GeForce RTX 2060 SUPER",brand:"NVIDIA",score:48,tdp:175},
    {name:"NVIDIA GeForce RTX 3060",brand:"NVIDIA",score:57,tdp:170},
    {name:"NVIDIA GeForce RTX 3060 Ti",brand:"NVIDIA",score:67,tdp:200},
    {name:"NVIDIA GeForce RTX 3070",brand:"NVIDIA",score:73,tdp:220},
    {name:"NVIDIA GeForce RTX 3080",brand:"NVIDIA",score:88,tdp:320},
    {name:"NVIDIA GeForce RTX 3090",brand:"NVIDIA",score:94,tdp:350},
    {name:"NVIDIA GeForce RTX 4060",brand:"NVIDIA",score:65,tdp:115},
    {name:"NVIDIA GeForce RTX 4060 Ti",brand:"NVIDIA",score:74,tdp:160},
    {name:"NVIDIA GeForce RTX 4070",brand:"NVIDIA",score:87,tdp:200},
    {name:"NVIDIA GeForce RTX 4070 SUPER",brand:"NVIDIA",score:96,tdp:220},
    {name:"NVIDIA GeForce RTX 4070 Ti SUPER",brand:"NVIDIA",score:108,tdp:285},
    {name:"NVIDIA GeForce RTX 4080 SUPER",brand:"NVIDIA",score:125,tdp:320},
    {name:"NVIDIA GeForce RTX 4090",brand:"NVIDIA",score:150,tdp:450},
    {name:"NVIDIA GeForce RTX 5060",brand:"NVIDIA",score:78,tdp:145},
    {name:"NVIDIA GeForce RTX 5070",brand:"NVIDIA",score:105,tdp:250},
    {name:"NVIDIA GeForce RTX 5070 Ti",brand:"NVIDIA",score:122,tdp:300},
    {name:"NVIDIA GeForce RTX 5080",brand:"NVIDIA",score:145,tdp:360},
    {name:"NVIDIA GeForce RTX 5090",brand:"NVIDIA",score:185,tdp:575},

    {name:"AMD Radeon RX 6600",brand:"AMD",score:48,tdp:132},
    {name:"AMD Radeon RX 6650 XT",brand:"AMD",score:56,tdp:176},
    {name:"AMD Radeon RX 6700 XT",brand:"AMD",score:68,tdp:230},
    {name:"AMD Radeon RX 6750 XT",brand:"AMD",score:72,tdp:250},
    {name:"AMD Radeon RX 6800",brand:"AMD",score:82,tdp:250},
    {name:"AMD Radeon RX 6800 XT",brand:"AMD",score:91,tdp:300},
    {name:"AMD Radeon RX 7600",brand:"AMD",score:58,tdp:165},
    {name:"AMD Radeon RX 7700 XT",brand:"AMD",score:80,tdp:245},
    {name:"AMD Radeon RX 7800 XT",brand:"AMD",score:91,tdp:263},
    {name:"AMD Radeon RX 7900 GRE",brand:"AMD",score:101,tdp:260},
    {name:"AMD Radeon RX 7900 XT",brand:"AMD",score:116,tdp:315},
    {name:"AMD Radeon RX 7900 XTX",brand:"AMD",score:130,tdp:355},
    {name:"AMD Radeon RX 9070",brand:"AMD",score:112,tdp:220},
    {name:"AMD Radeon RX 9070 XT",brand:"AMD",score:128,tdp:304}
  ],

  ram: [
    {name:"DDR4 memory",type:"DDR4"},
    {name:"DDR5 memory",type:"DDR5"}
  ],

  storage: [
    {name:"SATA SSD",type:"SATA"},
    {name:"NVMe PCIe SSD",type:"NVMe"}
  ]
};



(function () {
  "use strict";

  const DB = window.PARTPILOT_HARDWARE_DB;

  if (!DB) {
    console.error("PartPilot hardware database was not loaded.");
    return;
  }

  const normalise = value =>
    String(value || "")
      .toLowerCase()
      .replace(/[^a-z0-9]/g, "");

  function findHardware(model, list) {
    const input = normalise(model);
    if (!input) return null;

    return list.find(item => {
      const name = normalise(item.name);
      return input.includes(name) || name.includes(input);
    }) || null;
  }

  function priorityScore(current, best) {
    if (!current || !best || best.score <= current.score) return 1;

    const improvement = (best.score - current.score) / best.score;
    return Math.max(1, Math.min(10, Math.round(improvement * 12)));
  }

  function recommendationOptions(current, candidates, score, compatibility) {
    if (!current || !candidates.length) return [];

    const upgrades = candidates.filter(item => item.score > current.score);
    if (!upgrades.length) return [];

    const fastest = [...upgrades].sort((a, b) => b.score - a.score);
    const value = [...upgrades].sort((a, b) =>
      (b.score * (b.value || 1)) - (a.score * (a.value || 1))
    );

    const selected = [];
    const add = (item, role, reason) => {
      if (!item || selected.some(x => x.model === item.name)) return;
      selected.push({
        model: item.name,
        role,
        score,
        reason,
        compatibility
      });
    };

    add(fastest[0], "maximum_performance",
      "Highest estimated performance upgrade in the compatible local catalogue.");

    add(value[0], "best_value",
      "Estimated performance-to-value choice. Actual Australian prices have not been checked.");

    add(fastest.find(x => !selected.some(s => s.model === x.name)),
      "alternative",
      "Another compatible performance upgrade.");

    return selected;
  }

  function analyse(build, requested) {
    build = build || {};
    requested = requested || ["CPU", "GPU"];

    const result = {
      source: "PartPilot offline hardware database",
      databaseVersion: DB.version,
      possibleBottlenecks: [],
      componentRecommendations: [],
      recommendedUpgrades: [],
      compatibilityWarnings: [],
      unknownComponents: []
    };

    const cpuName = build.cpu || "";
    const gpuName = build.gpu || "";
    const cpu = findHardware(cpuName, DB.cpus);
    const gpu = findHardware(gpuName, DB.gpus);

    if (cpuName && !cpu) {
      result.unknownComponents.push({
        component: "CPU",
        model: cpuName,
        message: "This processor is not yet in the local hardware database."
      });
    }

    if (gpuName && !gpu) {
      result.unknownComponents.push({
        component: "GPU",
        model: gpuName,
        message: "This graphics card is not yet in the local hardware database."
      });
    }

    const requestedNames = requested.map(x => String(x).toLowerCase());

    if (requestedNames.includes("cpu") && cpu) {
      const candidates = DB.cpus.filter(item => item.socket === cpu.socket);
      const best = candidates.reduce((a, b) => a.score > b.score ? a : b);
      const score = priorityScore(cpu, best);

      if (score >= 3) {
        result.possibleBottlenecks.push({
          component: "CPU",
          severity: score >= 7 ? "High" : "Moderate",
          reason: cpu.name + " is below the highest performance tier in the " +
            cpu.socket + " processor catalogue.",
          upgrade: "Consider a compatible " + cpu.socket + " processor."
        });
      }

      const options = recommendationOptions(
        cpu,
        candidates.filter(item => item.socket === cpu.socket),
        score,
        "Same CPU socket: " + cpu.socket +
          ". Check motherboard BIOS support before purchasing."
      );

      if (options.length) {
        result.componentRecommendations.push({
          component: "CPU",
          options
        });
      }

      if (cpu.socket === "AM4") {
        result.compatibilityWarnings.push(
          "AM4 upgrades are limited to compatible AM4 motherboards. Check the exact motherboard CPU support list and BIOS version."
        );
      } else if (cpu.socket === "LGA1700") {
        result.compatibilityWarnings.push(
          "LGA1700 processor support depends on motherboard chipset and BIOS. Check the board manufacturer's CPU support list."
        );
      }
    }

    if (requestedNames.includes("gpu") && gpu) {
      const candidates = DB.gpus;
      const best = candidates.reduce((a, b) => a.score > b.score ? a : b);
      const score = priorityScore(gpu, best);

      if (score >= 3) {
        result.possibleBottlenecks.push({
          component: "GPU",
          severity: score >= 7 ? "High" : "Moderate",
          reason: gpu.name + " is below the highest performance tier in the local graphics card catalogue.",
          upgrade: "Consider a newer graphics card, after checking PSU and case compatibility."
        });
      }

      const options = recommendationOptions(
        gpu,
        candidates,
        score,
        "PCIe graphics cards are generally compatible with PCIe x16 slots. Check power supply capacity, connectors and case clearance."
      );

      if (options.length) {
        result.componentRecommendations.push({
          component: "GPU",
          options
        });
      }

      const psuText = String(build.psu || "");
      const psuMatch = psuText.match(/(\d{3,4})\s*w/i);
      if (psuMatch) {
        const watts = Number(psuMatch[1]);
        if (watts < gpu.tdp * 1.8) {
          result.compatibilityWarnings.push(
            "Your listed PSU is approximately " + watts +
            "W. Check the recommended PSU wattage and connectors for any GPU upgrade."
          );
        }
      }
    }

    if (cpuName && !cpu && requestedNames.includes("cpu")) {
      result.compatibilityWarnings.push(
        "CPU upgrade recommendations were withheld because the current processor and socket could not be identified."
      );
    }

    if (gpuName && !gpu && requestedNames.includes("gpu")) {
      result.compatibilityWarnings.push(
        "GPU upgrade recommendations were withheld because the current graphics card could not be identified."
      );
    }

    if (!cpuName && requestedNames.includes("cpu")) {
      result.compatibilityWarnings.push(
        "Enter your current CPU model to receive socket-compatible processor upgrades."
      );
    }

    if (!gpuName && requestedNames.includes("gpu")) {
      result.compatibilityWarnings.push(
        "Enter your current GPU model to receive graphics card upgrades."
      );
    }

    if (!result.componentRecommendations.length) {
      result.compatibilityWarnings.push(
        "No verified upgrade options were found for the selected components in the current local database."
      );
    }

    return result;
  }

  window.PartPilotEngine = {
    analyse,
    findHardware,
    database: DB
  };
})();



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

async function researchSpecifications(){
const fields=["cpu","gpu","motherboard","ram","cooler","storage","psu","case"];
const parts=fields.map(type=>({type,model:document.getElementById(type).value.trim()})).filter(x=>x.model);
const status=document.getElementById("researchStatus");
const output=document.getElementById("researchResults");
const button=document.getElementById("researchButton");
if(!parts.length){status.textContent="Enter at least one component first.";return;}
button.disabled=true;
button.textContent="Researching your PC...";
status.textContent="Searching online and analysing compatibility...";
output.innerHTML="";
const errors=[];
try{
let research=null;
let compatibility=null;
try{
const r=await fetch(API_BASE+"/research?q="+encodeURIComponent(parts.map(x=>x.type+": "+x.model).join(", ")));
const data=await r.json();
if(!r.ok)throw Error(data.error||data.message||"Online research failed");
research=data;
}catch(e){errors.push("Online research: "+e.message);}
try{
const r=await fetch(API_BASE+"/compatibility",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({build:Object.fromEntries(parts.map(({type,model})=>[type,model]))})});
const data=await r.json();
if(!r.ok)throw Error(data.error||data.message||"Compatibility analysis failed");
let d=data.result||data.answer||data.analysis||data;
if(typeof d==="string")d=JSON.parse(d.replace(/```(?:json)?/i,"").replace(/```$/,"").trim());
compatibility=d;
}catch(e){errors.push("Compatibility analysis: "+e.message);}
let html="";
    if(compatibility){
      const d=compatibility;
      const bottlenecks=Array.isArray(d.possibleBottlenecks)?d.possibleBottlenecks:[];
      const upgrades=Array.isArray(d.recommendedUpgrades)?d.recommendedUpgrades:[];
      const recommendations=Array.isArray(d.componentRecommendations)?d.componentRecommendations:[];
      const warnings=Array.isArray(d.compatibilityWarnings)?d.compatibilityWarnings:[];

      html+='<h3>PC upgrade analysis</h3>';
      html+='<p class="muted">Recommendations are based on your entered hardware specifications.</p>';

      html+='<h3>Possible bottlenecks</h3>';
      if(bottlenecks.length){
        bottlenecks.forEach(item=>{
          html+='<article class="price-card"><h3>'+escapeHTML(item.component||'Component')+'</h3>';
          if(item.severity)html+='<p><b>Severity:</b> '+escapeHTML(item.severity)+'</p>';
          if(item.reason)html+='<p>'+escapeHTML(item.reason)+'</p>';
          if(item.upgrade)html+='<p><b>Possible upgrade:</b> '+escapeHTML(item.upgrade)+'</p>';
          html+='</article>';
        });
      }else{
        html+='<p>No specific bottlenecks identified.</p>';
      }

      html+='<h3>Recommended component upgrades</h3>';
      if(recommendations.length){
        recommendations.forEach(group=>{
          html+='<article class="price-card"><h3>'+escapeHTML(group.component||'Component')+'</h3>';
          const options=Array.isArray(group.options)?group.options:[];
          options.forEach(option=>{
            const model=String(option.model||'Recommended model');
            const score=Math.max(1,Math.min(10,Math.round(Number(option.score)||1)));
            const hue=120-((score-1)*13.333);
            const roles={
              maximum_performance:'Maximum performance',
              best_value:'Best price/performance',
              alternative:'Alternative option'
            };
            html+='<div class="check-row" style="margin-top:10px">';
            html+='<strong>'+escapeHTML(roles[option.role]||'Recommended option')+'</strong>';
            html+='<h3>'+escapeHTML(model)+'</h3>';
            html+='<div style="display:flex;align-items:center;gap:9px;margin:8px 0">';
            html+='<span style="font-size:12px">Upgrade priority</span>';
            html+='<b style="color:hsl('+hue+',75%,65%)">'+score+'/10</b>';
            html+='<div style="height:8px;flex:1;background:#263650;border-radius:8px;overflow:hidden">';
            html+='<div style="height:100%;width:'+(score*10)+'%;background:hsl('+hue+',75%,45%)"></div>';
            html+='</div></div>';
            if(option.reason)html+='<p>'+escapeHTML(option.reason)+'</p>';
            if(option.compatibility)html+='<p><b>Compatibility:</b> '+escapeHTML(option.compatibility)+'</p>';
            html+='<a href="https://www.google.com/search?q='+encodeURIComponent(model)+'" target="_blank" rel="noopener noreferrer">Search for this upgrade ↗</a>';
            html+='</div>';
          });
          html+='</article>';
        });
      }else if(upgrades.length){
        upgrades.forEach(item=>{
          html+='<article class="price-card"><h3>'+escapeHTML(item.component||'Component')+'</h3>';
          if(item.suggestion)html+='<p><b>Suggestion:</b> '+escapeHTML(item.suggestion)+'</p>';
          if(item.reason)html+='<p>'+escapeHTML(item.reason)+'</p>';
          if(item.compatibility)html+='<p><b>Compatibility:</b> '+escapeHTML(item.compatibility)+'</p>';
          html+='</article>';
        });
      }else{
        html+='<p>No specific upgrade recommendations returned.</p>';
      }

      html+='<h3>Compatibility warnings</h3>';
      html+=warnings.length
        ?warnings.map(item=>'<p>'+escapeHTML(typeof item==='string'?item:item.message||item.warning||'Review this warning')+'</p>').join('')
        :'<p>No additional warnings.</p>';
    }else{
      html+='<p>PC analysis could not be completed. Please try again.</p>';
    }
    output.innerHTML=html;
status.textContent=errors.length?errors.join(" | "):"Online research and PC analysis complete.";
}catch(e){
status.textContent="Research failed: "+e.message;
}finally{
button.disabled=false;
button.textContent="Research my PC specifications";
}
}
function savePC(){const data={};Object.keys(FIELD_TYPES).forEach(k=>data[k]=document.getElementById(k).value);const status=document.getElementById('saveStatus');try{const serialised=JSON.stringify(data);localStorage.setItem('partpilot-pc',serialised);if(localStorage.getItem('partpilot-pc')!==serialised)throw new Error('Storage verification failed');status.textContent='Saved on this device';}catch(e){status.textContent='Save failed: '+(e&&e.message?e.message:'browser storage is unavailable');}updateCompatibility();}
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

async function makePlan(){
  const chosen=[...document.querySelectorAll('.checks input:checked')].map(x=>x.value);
  const budget=document.getElementById('budget').value;
  const mode=document.getElementById('mode').value;
  const el=document.getElementById('planResult');

  if(!chosen.length){
    el.textContent='Choose at least one component to upgrade.';
    return;
  }

  const fieldMap={
    CPU:'cpu',
    GPU:'gpu',
    Motherboard:'motherboard',
    RAM:'ram',
    Storage:'storage',
    PSU:'psu',
    Cooler:'cooler',
    Case:'case'
  };

  const build={};
  const missing=[];

  chosen.forEach(name=>{
    const field=fieldMap[name];
    const value=field?document.getElementById(field)?.value.trim():'';
    if(value)build[field]=value;
    else missing.push(name);
  });

  if(!Object.keys(build).length){
    el.textContent='Enter your current component models in My PC before requesting upgrades.';
    return;
  }

  build.upgradeBudgetAUD=budget?Number(budget):null;
  build.recommendationPriority=mode;
  build.requestedUpgradeComponents=chosen;

  el.innerHTML='<p>Analysing your selected components and checking compatibility...</p>';

  try{
    const response=await fetch(API_BASE+'/compatibility',{
      method:'POST',
      headers:{'Content-Type':'application/json'},
      body:JSON.stringify({build})
    });

    const data=await response.json();

    if(!response.ok){
      throw new Error(data.error||data.message||'AI analysis failed');
    }

    let result=data.result||data.answer||data.analysis||data;

    if(typeof result==='string'){
      result=JSON.parse(result.replace(/```(?:json)?/i,'').replace(/```$/,'').trim());
    }

    const esc=value=>escapeHTML(String(value??''));
    let html='<h3>AI upgrade recommendations</h3>';

    html+='<p><b>Selected components:</b> '+chosen.map(esc).join(', ')+'</p>';
    html+='<p><b>Budget:</b> '+(budget?'$'+Number(budget).toLocaleString('en-AU')+' AUD':'Not specified')+'</p>';
    html+='<p><b>Priority:</b> '+esc(mode)+'</p>';

    if(missing.length){
      html+='<div class="notice">Current models not entered for: '+missing.map(esc).join(', ')+'. Add these in My PC for more accurate recommendations.</div>';
    }

    const bottlenecks=Array.isArray(result.possibleBottlenecks)?result.possibleBottlenecks:[];
    const upgrades=Array.isArray(result.recommendedUpgrades)?result.recommendedUpgrades:[];
    const recommendations=Array.isArray(result.componentRecommendations)?result.componentRecommendations:[];
    const warnings=Array.isArray(result.compatibilityWarnings)?result.compatibilityWarnings:[];
    html+='<h3>Possible bottlenecks</h3>';
    if(bottlenecks.length){
      bottlenecks.forEach(item=>{
        html+='<article class="price-card"><h3>'+esc(item.component||'Component')+'</h3>';
        if(item.severity)html+='<p><b>Severity:</b> '+esc(item.severity)+'</p>';
        if(item.reason)html+='<p>'+esc(item.reason)+'</p>';
        if(item.upgrade)html+='<p><b>Possible upgrade:</b> '+esc(item.upgrade)+'</p>';
        html+='</article>';
      });
    }else{
      html+='<p>No specific bottlenecks identified.</p>';
    }

    html+='<h3>Upgrade recommendations</h3>';
    if(recommendations.length){
      recommendations.forEach(group=>{
        html+='<article class="price-card"><h3>'+esc(group.component||'Component')+'</h3>';
        const options=Array.isArray(group.options)?group.options:[];
        if(!options.length){
          html+='<p>No suitable options returned for this component.</p>';
        }
        options.forEach(option=>{
          const model=String(option.model||'Recommended model');
          const score=Math.max(1,Math.min(10,Math.round(Number(option.score)||1)));
          const hue=120-((score-1)*13.333);
          const roleLabels={
            maximum_performance:'Maximum performance',
            best_value:'Best price/performance',
            alternative:'Alternative option'
          };
          const role=roleLabels[option.role]||'Recommended option';
          html+='<div class="check-row" style="margin-top:10px">';
          html+='<strong>'+esc(role)+'</strong>';
          html+='<h3>'+esc(model)+'</h3>';
          html+='<div style="display:flex;align-items:center;gap:9px;margin:8px 0">';
          html+='<span style="font-size:12px">Upgrade priority</span>';
          html+='<span style="font-weight:800;color:hsl('+hue+',75%,65%)">'+score+'/10</span>';
          html+='<div style="height:8px;flex:1;background:#263650;border-radius:8px;overflow:hidden">';
          html+='<div style="height:100%;width:'+(score*10)+'%;background:hsl('+hue+',75%,45%);border-radius:8px"></div>';
          html+='</div></div>';
          if(option.reason)html+='<p>'+esc(option.reason)+'</p>';
          if(option.compatibility)html+='<p><b>Compatibility:</b> '+esc(option.compatibility)+'</p>';
          html+='<a href="https://www.google.com/search?q='+encodeURIComponent(model)+'" target="_blank" rel="noopener">Search for this upgrade ↗</a>';
          html+='</div>';
        });
        html+='</article>';
      });
    }else if(upgrades.length){
      upgrades.forEach(item=>{
        html+='<article class="price-card"><h3>'+esc(item.component||'Component')+'</h3>';
        if(item.suggestion)html+='<p><b>Suggestion:</b> '+esc(item.suggestion)+'</p>';
        if(item.reason)html+='<p>'+esc(item.reason)+'</p>';
        if(item.compatibility)html+='<p><b>Compatibility:</b> '+esc(item.compatibility)+'</p>';
        html+='</article>';
      });
    }else{
      html+='<p>No specific upgrade recommendations returned.</p>';
    }

    html+='<h3>Compatibility warnings</h3>';
    html+=warnings.length
      ?warnings.map(item=>'<p>'+esc(typeof item==='string'?item:item.message||item.warning||'Review this warning')+'</p>').join('')
      :'<p>No additional warnings.</p>';
    el.innerHTML=html;

  }catch(error){
    el.textContent='Upgrade analysis failed: '+error.message;
  }
}function priceSearch(){const q=document.getElementById('product').value.trim(),retailer=document.getElementById('retailer').value;const status=document.getElementById('priceResult'),out=document.getElementById('priceResults'),btn=document.getElementById('priceSearchButton');if(!q){status.textContent='Enter a component or product first.';return;}btn.disabled=true;btn.textContent='Searching…';status.textContent='Searching the free Australian product catalogue…';out.innerHTML='';const url=API_BASE+'/prices?q='+encodeURIComponent(q);fetch(url,{headers:{'Accept':'application/json'}}).then(r=>{if(!r.ok)throw new Error('Price source returned HTTP '+r.status);return r.json();}).then(data=>{const products=Array.isArray(data.products)?data.products:[];const filtered=retailer==='All target retailers'?products:products.filter(p=>String(p.merchant||p.retailer||p.store||'').toLowerCase().includes(retailer.toLowerCase()));if(!filtered.length){status.textContent=products.length?'No results matched that retailer filter. Try All target retailers.':'No cached Australian listings matched this search. Try a shorter model name.';out.innerHTML='<div class="empty-state">You can also search the free PC price trackers directly: <a href="https://www.drophawk.net/" target="_blank" rel="noopener">DropHawk</a> · <a href="https://pricedrift.com.au/" target="_blank" rel="noopener">PriceDrift</a></div>';return;}out.innerHTML=filtered.slice(0,15).map(p=>{const title=p.title||p.name||p.product_title||'Product listing';const merchant=p.merchant||p.retailer||p.store||p.provider||'Retailer not supplied';const price=p.price??p.displayed_price??p.amount??p.current_price;const currency=p.currency||'AUD';const priceText=price==null?'Price unavailable':(typeof price==='number'?new Intl.NumberFormat('en-AU',{style:'currency',currency}).format(price):(Number(String(price).replace(/[^0-9.]/g,''))?new Intl.NumberFormat('en-AU',{style:'currency',currency}).format(Number(String(price).replace(/[^0-9.]/g,''))):String(price)));const link=p.url||p.product_url||p.link||(p.permalink?(p.permalink.startsWith('http')?p.permalink:'https://lianex.ai'+p.permalink):null)||(p.id?'https://lianex.ai/p/'+encodeURIComponent(p.id):'https://lianex.ai/');const shipping=p.shipping?.price!=null?' · Shipping '+escapeHTML(p.shipping.price):'';return `<article class="price-card"><h3>${escapeHTML(title)}</h3><div class="price-value">${escapeHTML(priceText)}</div><div class="price-meta">${escapeHTML(merchant)}${shipping}</div><a href="${escapeHTML(link)}" target="_blank" rel="noopener">View listing / retailer details ↗</a></article>`;}).join('');status.textContent=`${filtered.length} cached result(s) · retrieved ${new Date().toLocaleString('en-AU')}. Check the retailer page for current price and stock.`;}).catch(err=>{status.textContent='The free price service could not be reached from this connection. You can still use these free trackers:';out.innerHTML='<div class="empty-state"><a href="https://www.drophawk.net/" target="_blank" rel="noopener">Search DropHawk</a> · <a href="https://pricedrift.com.au/" target="_blank" rel="noopener">Search PriceDrift</a> · <a href="https://snipeit.com.au/" target="_blank" rel="noopener">Search Snipe</a><br><small>'+escapeHTML(err.message)+'</small></div>';}).finally(()=>{btn.disabled=false;btn.textContent='Search Australian prices';});}
