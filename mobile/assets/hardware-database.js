window.PARTPILOT_HARDWARE_DB = {
  version: 2,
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

  ram: (() => {
    const rows = [];
    const brands = [
      ['Corsair','Vengeance'],['G.Skill','Ripjaws / Trident'],['Kingston','FURY Beast'],
      ['Crucial','Pro'],['TeamGroup','T-Force Vulcan / Delta'],['ADATA','XPG Lancer'],
      ['Patriot','Viper'],['Silicon Power','XPOWER / Zenith']
    ];
    const kits = [
      {type:'DDR4',capacity:16,modules:2,speed:3200,latency:16},
      {type:'DDR4',capacity:32,modules:2,speed:3200,latency:16},
      {type:'DDR4',capacity:32,modules:2,speed:3600,latency:18},
      {type:'DDR4',capacity:64,modules:2,speed:3200,latency:16},
      {type:'DDR4',capacity:64,modules:4,speed:3600,latency:18},
      {type:'DDR5',capacity:16,modules:2,speed:5200,latency:40},
      {type:'DDR5',capacity:32,modules:2,speed:5600,latency:36},
      {type:'DDR5',capacity:32,modules:2,speed:6000,latency:30},
      {type:'DDR5',capacity:32,modules:2,speed:6400,latency:32},
      {type:'DDR5',capacity:48,modules:2,speed:6000,latency:30},
      {type:'DDR5',capacity:64,modules:2,speed:5600,latency:36},
      {type:'DDR5',capacity:64,modules:2,speed:6000,latency:30},
      {type:'DDR5',capacity:64,modules:2,speed:6400,latency:32},
      {type:'DDR5',capacity:96,modules:2,speed:6000,latency:30},
      {type:'DDR5',capacity:96,modules:2,speed:6400,latency:32},
      {type:'DDR5',capacity:128,modules:4,speed:5600,latency:40}
    ];
    brands.forEach(([brand,series], index) => kits.forEach((kit, n) => {
      if (index > 3 && kit.type === 'DDR4' && kit.capacity === 64 && kit.modules === 4) return;
      const family = series.split(' / ')[kit.type === 'DDR4' ? 0 : 1] || series.split(' / ')[0];
      const score = Math.round(kit.capacity * 0.45 + kit.speed / 100 + (kit.type === 'DDR5' ? 8 : 0) - kit.latency / 10);
      rows.push({
        name: `${brand} ${family} ${kit.capacity}GB (${kit.modules}x${kit.capacity/kit.modules}GB) ${kit.type}-${kit.speed} CL${kit.latency}`,
        brand, type:kit.type, capacity:kit.capacity, modules:kit.modules,
        speed:kit.speed, latency:kit.latency, score, category:'desktop DIMM kit',
        note:'Confirm the exact motherboard memory QVL, supported speed and slot configuration.'
      });
    }));
    return rows;
  })(),

  storage: (() => {
    const rows = [];
    const nvme = [
      ['Samsung','990 PRO','NVMe Gen4',7450,6900,100],['Samsung','990 EVO Plus','NVMe Gen4',7250,6300,88],
      ['WD','Black SN850X','NVMe Gen4',7300,6600,98],['WD','Blue SN580','NVMe Gen4',4150,4150,70],
      ['Crucial','T500','NVMe Gen4',7400,7000,97],['Crucial','P3 Plus','NVMe Gen4',5000,4200,72],
      ['Kingston','KC3000','NVMe Gen4',7000,7000,94],['Kingston','NV2','NVMe Gen4',3500,2800,60],
      ['Seagate','FireCuda 530','NVMe Gen4',7300,6900,96],['Lexar','NM790','NVMe Gen4',7400,6500,93],
      ['Solidigm','P44 Pro','NVMe Gen4',7000,6500,94],['TeamGroup','MP44','NVMe Gen4',7400,6500,90],
      ['Samsung','9100 PRO','NVMe Gen5',14800,13400,120],['Crucial','T705','NVMe Gen5',14500,12700,118],
      ['Corsair','MP700 PRO','NVMe Gen5',12400,11800,112]
    ];
    nvme.forEach(([brand,model,interfaceName,read,write,base]) => [500,1000,2000,4000,8000].forEach(capacity => {
      if (capacity === 500 && [ 'Samsung 990 PRO','Samsung 9100 PRO','Crucial T705','Corsair MP700 PRO' ].includes(brand+' '+model)) return;
      if (capacity === 8000 && !['Samsung 990 PRO','WD Black SN850X','Kingston KC3000','Seagate FireCuda 530'].includes(brand+' '+model)) return;
      rows.push({name:`${brand} ${model} ${capacity >= 1000 ? capacity/1000+'TB' : capacity+'GB'} ${interfaceName} SSD`,brand,capacityGB:capacity,interface:interfaceName,readMBps:read,writeMBps:write,score:base+Math.round(Math.log2(capacity/500+1)*5),media:'SSD'});
    }));
    const sata = [['Samsung','870 EVO'],['Crucial','MX500'],['Kingston','KC600'],['WD','Blue SA510']];
    sata.forEach(([brand,model],i)=>[500,1000,2000,4000].forEach(capacity=>rows.push({name:`${brand} ${model} ${capacity>=1000?capacity/1000+'TB':capacity+'GB'} SATA SSD`,brand,capacityGB:capacity,interface:'SATA',readMBps:560,writeMBps:530,score:45+i*2+Math.round(capacity/1000),media:'SSD'})));
    [['Seagate','BarraCuda'],['WD','Blue'],['Toshiba','P300']].forEach(([brand,model],i)=>[2000,4000,6000,8000,10000,12000].forEach(capacity=>rows.push({name:`${brand} ${model} ${capacity/1000}TB 3.5-inch HDD`,brand,capacityGB:capacity,interface:'SATA HDD',readMBps:220,writeMBps:210,score:25+i*2+Math.round(capacity/4000),media:'HDD'})));
    return rows;
  })(),

  motherboards: [
    {name:'MSI B550 Tomahawk',socket:'AM4',ramType:'DDR4',formFactor:'ATX',score:65},
    {name:'ASUS TUF Gaming B550-Plus',socket:'AM4',ramType:'DDR4',formFactor:'ATX',score:62},
    {name:'Gigabyte B550 AORUS Elite V2',socket:'AM4',ramType:'DDR4',formFactor:'ATX',score:64},
    {name:'MSI MAG B550M Mortar',socket:'AM4',ramType:'DDR4',formFactor:'mATX',score:63},
    {name:'ASUS ROG Crosshair VIII Hero',socket:'AM4',ramType:'DDR4',formFactor:'ATX',score:85},
    {name:'MSI B650 Tomahawk WiFi',socket:'AM5',ramType:'DDR5',formFactor:'ATX',score:78},
    {name:'ASUS TUF Gaming B650-Plus WiFi',socket:'AM5',ramType:'DDR5',formFactor:'ATX',score:75},
    {name:'Gigabyte B650 AORUS Elite AX',socket:'AM5',ramType:'DDR5',formFactor:'ATX',score:77},
    {name:'ASRock B650M Pro RS',socket:'AM5',ramType:'DDR5',formFactor:'mATX',score:68},
    {name:'MSI B850 Gaming Plus WiFi',socket:'AM5',ramType:'DDR5',formFactor:'ATX',score:82},
    {name:'ASUS ROG Strix X870E-E Gaming WiFi',socket:'AM5',ramType:'DDR5',formFactor:'ATX',score:96},
    {name:'MSI MAG X870 Tomahawk WiFi',socket:'AM5',ramType:'DDR5',formFactor:'ATX',score:91},
    {name:'MSI PRO B760M-A DDR4',socket:'LGA1700',ramType:'DDR4',formFactor:'mATX',score:62},
    {name:'MSI PRO B760-P WiFi DDR5',socket:'LGA1700',ramType:'DDR5',formFactor:'ATX',score:70},
    {name:'ASUS TUF Gaming Z790-Plus WiFi',socket:'LGA1700',ramType:'DDR5',formFactor:'ATX',score:85},
    {name:'Gigabyte Z790 AORUS Elite AX',socket:'LGA1700',ramType:'DDR5',formFactor:'ATX',score:84},
    {name:'ASUS Prime B860-Plus WiFi',socket:'LGA1851',ramType:'DDR5',formFactor:'ATX',score:72},
    {name:'MSI MAG Z890 Tomahawk WiFi',socket:'LGA1851',ramType:'DDR5',formFactor:'ATX',score:90}
  ],
  psus: [
    {name:'MSI MAG A550BN 550W Bronze',watts:550,score:45},{name:'MSI MAG A650BN 650W Bronze',watts:650,score:52},
    {name:'Corsair RM650e 650W Gold',watts:650,score:66},{name:'Corsair RM750e 750W Gold',watts:750,score:74},
    {name:'Corsair RM850e 850W Gold',watts:850,score:82},{name:'Corsair RM1000e 1000W Gold',watts:1000,score:88},
    {name:'Seasonic Focus GX-750 750W Gold',watts:750,score:80},{name:'Seasonic Focus GX-850 850W Gold',watts:850,score:86},
    {name:'be quiet! Pure Power 12 M 850W Gold',watts:850,score:84},{name:'be quiet! Straight Power 12 1000W Platinum',watts:1000,score:94},
    {name:'MSI MAG A750GL PCIE5 750W Gold',watts:750,score:78},{name:'MSI MAG A850GL PCIE5 850W Gold',watts:850,score:85},
    {name:'Thermaltake Toughpower GF A3 850W Gold',watts:850,score:80},{name:'FSP Hydro G Pro 1000W Gold',watts:1000,score:90}
  ],
  coolers: [
    {name:'AMD Wraith Stealth',type:'air',height:54,score:25,sockets:['AM4','AM5']},
    {name:'DeepCool AK400',type:'air',height:155,score:55,sockets:['AM4','AM5','LGA1700','LGA1851']},
    {name:'Thermalright Peerless Assassin 120 SE',type:'air',height:155,score:78,sockets:['AM4','AM5','LGA1700','LGA1851']},
    {name:'Thermalright Phantom Spirit 120 SE',type:'air',height:154,score:84,sockets:['AM4','AM5','LGA1700','LGA1851']},
    {name:'DeepCool AK620',type:'air',height:160,score:82,sockets:['AM4','AM5','LGA1700','LGA1851']},
    {name:'Noctua NH-D15 G2',type:'air',height:168,score:92,sockets:['AM4','AM5','LGA1700','LGA1851']},
    {name:'Arctic Liquid Freezer III 240',type:'AIO 240mm',score:82,sockets:['AM4','AM5','LGA1700','LGA1851']},
    {name:'Arctic Liquid Freezer III 360',type:'AIO 360mm',score:96,sockets:['AM4','AM5','LGA1700','LGA1851']},
    {name:'Corsair iCUE H100i 240mm',type:'AIO 240mm',score:85,sockets:['AM4','AM5','LGA1700','LGA1851']},
    {name:'Corsair iCUE H150i 360mm',type:'AIO 360mm',score:94,sockets:['AM4','AM5','LGA1700','LGA1851']}
  ],
  cases: [
    {name:'Corsair 4000D Airflow',formFactors:['ATX','mATX','Mini-ITX'],gpuClearance:360,coolerClearance:170,score:68},
    {name:'Corsair 5000D Airflow',formFactors:['ATX','mATX','Mini-ITX'],gpuClearance:400,coolerClearance:170,score:82},
    {name:'NZXT H5 Flow',formFactors:['ATX','mATX','Mini-ITX'],gpuClearance:365,coolerClearance:165,score:70},
    {name:'NZXT H7 Flow',formFactors:['ATX','mATX','Mini-ITX'],gpuClearance:410,coolerClearance:185,score:86},
    {name:'Lian Li Lancool 216',formFactors:['ATX','mATX','Mini-ITX'],gpuClearance:392,coolerClearance:180,score:88},
    {name:'Lian Li Lancool III',formFactors:['E-ATX','ATX','mATX','Mini-ITX'],gpuClearance:435,coolerClearance:187,score:92},
    {name:'Fractal Design Pop Air',formFactors:['ATX','mATX','Mini-ITX'],gpuClearance:405,coolerClearance:170,score:72},
    {name:'Fractal Design North',formFactors:['ATX','mATX','Mini-ITX'],gpuClearance:355,coolerClearance:170,score:82},
    {name:'Montech Air 903 Max',formFactors:['E-ATX','ATX','mATX','Mini-ITX'],gpuClearance:400,coolerClearance:180,score:84}
  ],
  fans: [
    {name:'Arctic P12 PWM PST 120mm',size:120,score:70},{name:'Arctic P14 PWM PST 140mm',size:140,score:75},
    {name:'Noctua NF-A12x25 PWM 120mm',size:120,score:92},{name:'Noctua NF-A14 PWM 140mm',size:140,score:90},
    {name:'be quiet! Silent Wings 4 120mm',size:120,score:88},{name:'be quiet! Silent Wings 4 140mm',size:140,score:91},
    {name:'Corsair AF120 RGB Elite 120mm',size:120,score:76},{name:'Lian Li UNI FAN SL-INF 120mm',size:120,score:84}
  ],
  monitors: [
    {name:'AOC 24G2SP 24-inch 1080p 165Hz IPS',resolution:'1080p',refresh:165,score:58},
    {name:'LG UltraGear 27GP850 27-inch 1440p 180Hz IPS',resolution:'1440p',refresh:180,score:78},
    {name:'Dell G2724D 27-inch 1440p 165Hz IPS',resolution:'1440p',refresh:165,score:74},
    {name:'Gigabyte M27Q 27-inch 1440p 170Hz IPS',resolution:'1440p',refresh:170,score:76},
    {name:'Samsung Odyssey G7 27-inch 1440p 240Hz',resolution:'1440p',refresh:240,score:88},
    {name:'LG UltraGear 32GS95UE 32-inch 4K OLED 240Hz',resolution:'4K',refresh:240,score:98},
    {name:'MSI MAG 274QRF QD E2 27-inch 1440p 180Hz',resolution:'1440p',refresh:180,score:80},
    {name:'ASUS ROG Swift PG32UCDM 32-inch 4K OLED 240Hz',resolution:'4K',refresh:240,score:100}
  ],
  networking: [
    {name:'TP-Link Archer TX3000E WiFi 6 PCIe',wifi:'WiFi 6',score:60},
    {name:'TP-Link Archer TXE75E WiFi 6E PCIe',wifi:'WiFi 6E',score:72},
    {name:'ASUS PCE-AXE59BT WiFi 6E PCIe',wifi:'WiFi 6E',score:75},
    {name:'TP-Link Archer TBE550E WiFi 7 PCIe',wifi:'WiFi 7',score:90},
    {name:'ASUS USB-AX56 WiFi 6 USB',wifi:'WiFi 6',score:55},
    {name:'Intel X550-T2 10GbE PCIe Network Adapter',ethernet:'10GbE',score:95}
  ],
  peripherals: [
    {name:'Logitech G Pro X Superlight 2 Mouse',kind:'mouse',score:90},
    {name:'Razer DeathAdder V3 Pro Mouse',kind:'mouse',score:88},
    {name:'Logitech G502 X Lightspeed Mouse',kind:'mouse',score:82},
    {name:'Keychron V1 Mechanical Keyboard',kind:'keyboard',score:78},
    {name:'Keychron Q1 Max Mechanical Keyboard',kind:'keyboard',score:92},
    {name:'SteelSeries Apex Pro TKL Keyboard',kind:'keyboard',score:90},
    {name:'HyperX Cloud III Wireless Headset',kind:'headset',score:80},
    {name:'SteelSeries Arctis Nova Pro Wireless Headset',kind:'headset',score:94}
  ],
  audio: [
    {name:'Creative Pebble V3 USB Desktop Speakers',kind:'speaker',score:48},
    {name:'Edifier MR4 Powered Studio Monitors',kind:'speaker',score:72},
    {name:'Logitech Z407 2.1 Bluetooth Speakers',kind:'speaker',score:64},
    {name:'SteelSeries Arena 7 RGB Gaming Speakers',kind:'speaker',score:78},
    {name:'Creative Sound Blaster Audigy FX V2 Sound Card',kind:'sound-card',score:55},
    {name:'Creative Sound Blaster AE-5 Plus Sound Card',kind:'sound-card',score:78},
    {name:'Creative Sound Blaster AE-7 Sound Card',kind:'sound-card',score:88},
    {name:'Schiit Fulla USB DAC and Headphone Amp',kind:'dac',score:76},
    {name:'FiiO K7 Desktop DAC and Headphone Amp',kind:'dac',score:90},
    {name:'HyperX Cloud III Wireless Headset',kind:'headset',score:80},
    {name:'SteelSeries Arctis Nova Pro Wireless Headset',kind:'headset',score:94},
    {name:'Audeze Maxwell Wireless Gaming Headset',kind:'headset',score:98}
  ],
  webcams: [
    {name:'Logitech C920 HD Pro Webcam',resolution:'1080p',fps:30,score:45},
    {name:'Logitech C922 Pro Stream Webcam',resolution:'1080p',fps:60,score:58},
    {name:'Logitech Brio 500 Webcam',resolution:'1080p',fps:60,score:68},
    {name:'Logitech Brio 4K Webcam',resolution:'4K',fps:30,score:78},
    {name:'Elgato Facecam MK.2 Webcam',resolution:'1080p',fps:60,score:82},
    {name:'Elgato Facecam Pro 4K Webcam',resolution:'4K',fps:60,score:96},
    {name:'Razer Kiyo Pro Ultra 4K Webcam',resolution:'4K',fps:30,score:92},
    {name:'Insta360 Link 2 4K AI Webcam',resolution:'4K',fps:30,score:94}
  ],
  ups: [
    {name:'APC Back-UPS 850VA',va:850,score:48},
    {name:'APC Back-UPS Pro 1200VA',va:1200,score:65},
    {name:'APC Back-UPS Pro 1500VA',va:1500,score:78},
    {name:'CyberPower VP1200ELCD 1200VA UPS',va:1200,score:66},
    {name:'CyberPower CP1500EPFCLCD 1500VA UPS',va:1500,score:84},
    {name:'Eaton 5E 1600VA UPS',va:1600,score:80},
    {name:'Eaton 5SC 2200VA UPS',va:2200,score:96}
  ],
  captureCards: [
    {name:'Elgato HD60 X External Capture Card',connection:'USB 3.0',passthrough:'4K60',score:72},
    {name:'Elgato 4K X External Capture Card',connection:'USB 3.2',passthrough:'4K144',score:92},
    {name:'Elgato 4K Pro PCIe Capture Card',connection:'PCIe',passthrough:'4K144',score:96},
    {name:'AVerMedia Live Gamer Ultra 2.1 GC553G2',connection:'USB 3.2',passthrough:'4K144',score:90},
    {name:'AVerMedia Live Gamer 4K 2.1 GC575',connection:'PCIe',passthrough:'4K144',score:94},
    {name:'AVerMedia Live Gamer 4K GClex',connection:'PCIe',passthrough:'4K60',score:80}
  ]
};
