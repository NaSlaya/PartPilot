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
