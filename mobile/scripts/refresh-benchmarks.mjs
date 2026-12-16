// Save only relevant single-device medians from one Blender version. No user submissions are copied.
import fs from 'node:fs';
import crypto from 'node:crypto';
const endpoint='https://opendata.blender.org/benchmarks/query/?blender_version=4.5.0&group_by=device_name&response_type=datatables';
const data=process.argv[2]?fs.readFileSync(process.argv[2]):await (async()=>{
  const r=await fetch(endpoint);
  if(!r.ok) throw Error('Open Data HTTP '+r.status);
  return Buffer.from(await r.arrayBuffer());
})();
const {rows,columns}=JSON.parse(data);
if(columns[1].display_name!=='Median Score'||columns[2].display_name!=='Number of Benchmarks') throw Error('Unexpected Blender export');
const bench={version:'4.5.0',endpoint,sha256:crypto.createHash('sha256').update(data).digest('hex'),
 retrieved:process.argv[3]||new Date().toISOString().slice(0,10),cpu:{},gpu:{}};
for(const [device,median,n] of rows) {
  if(!Number.isSafeInteger(n)||n<5||!Number.isFinite(median)||median<=0||/laptop|mobile|engineering|virtual|notebook|^(\d+\s*x|dual)\s/i.test(device))continue;
  const type=/^(?:AMD Radeon RX|NVIDIA GeForce (?:RTX|GTX)|Intel Arc )/i.test(device)?'gpu':'cpu';
  const name=device.replace(/^\d+th Gen /,'').replace(/\(R\)|\(TM\)|[™®]/gi,'')
    .replace(/\s+(?:CPU )?@ .*$/,'').replace(/ \d+-Core Processor.*$/,'').replace(/ with Radeon .*$/i,'')
    .replace(/^(Intel Arc [AB]\d+) Graphics$/i,'$1').replace(/\s+/g,' ').trim();
  if(type==='cpu' && !/^(?:AMD Ryzen|Intel Core)/.test(name))continue;
  const key=name.toLowerCase().replace(/[^a-z0-9]/g,'');
  const record={device,median:Math.round(median*10)/10,n};
  if(!bench[type][key] || bench[type][key].n<n) bench[type][key]=record;
}
if(Object.keys(bench.cpu).length<65 || Object.keys(bench.gpu).length<35)throw Error('Incomplete benchmark feed');
fs.writeFileSync('catalogue/measurements.json',JSON.stringify(bench,null,2)+'\n');
