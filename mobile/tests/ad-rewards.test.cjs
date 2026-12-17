const {test} = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const ts = require("typescript");
const vm = require("node:vm");
const read = file=>fs.readFileSync(path.resolve(__dirname,"..",file),"utf8");
const src = read("src/ui/PartFinderAds.tsx");
const js = ts.transpileModule(src,{fileName:"ads.tsx",compilerOptions:{
  module:ts.ModuleKind.CommonJS,target:ts.ScriptTarget.ES2020,jsx:ts.JsxEmit.React
}}).outputText;

// Mock only the boundaries of the native ad hook. No network or ad impressions.
async function setup(allowed=true, release=false) {
  const refs=[],effects=[],listeners=new Map(),store=new Map();
  let state, cursor=0, active=true, shows=0, loads=0;
  const React={
    useState:init=>[state??=init,v=>state=typeof v==="function"?v(state):v],
    useRef:init=>refs[cursor++]??={current:init},
    useEffect:(fn,deps)=>{
      const i=cursor++;
      if(!effects[i]||deps.some((d,k)=>d!==effects[i].deps[k])){
        effects[i]?.cleanup?.();effects[i]={deps,cleanup:fn()};
      }
    },
    useCallback:fn=>refs[cursor++]??=fn
  };
  const mockAds={__esModule:true,
    default:()=>({initialize:async()=>{}}),
    TestIds:{ADAPTIVE_BANNER:"banner",REWARDED:"test-reward"},
    AdsConsent:{gatherConsent:async()=>({canRequestAds:allowed})},
    AdsConsentPrivacyOptionsRequirementStatus:{REQUIRED:"REQUIRED"},
    RewardedAdEventType:{LOADED:"load",EARNED_REWARD:"earned"},
    AdEventType:{CLOSED:"close",ERROR:"error"},
    RewardedAd:{createForAdRequest:id=>{
      assert.equal(id,release?"ca-app-pub-4883238234482248/4543924124":"test-reward");
      return {addAdEventListener:(name,fn)=>{listeners.set(name,fn);return ()=>listeners.delete(name)},
        load:()=>loads++,show:async()=>{shows++}};
    }}
  };
  const mocks={"react":React,"react-native":{AppState:{currentState:"active"}},
    "react-native-google-mobile-ads":mockAds,
    "expo-secure-store":{getItemAsync:async k=>store.get(k),setItemAsync:async(k,v)=>store.set(k,v)}};
  const api={};
  vm.runInNewContext(js,{exports:api,require:n=>mocks[n],__DEV__:false,process:{env:{EXPO_PUBLIC_ADMOB_LIVE:release?"1":"0"}},setTimeout,clearTimeout});
  function render(){cursor=0;return api.usePartFinderAds("104",active)}
  render();await new Promise(resolve=>setImmediate(resolve));
  return {banner:status=>render().onBanner(status),start:()=>render().reward(),event:name=>listeners.get(name)?.(),
    leave:()=>{active=false;render()},read:()=>({state,shows,loads,store})};
}
test("leaving a video early keeps access locked and allows a retry",async()=>{
  const h=await setup();h.start();h.start();h.event("load");h.event("close");
  assert.equal(h.read().loads,1);assert.equal(h.read().shows,1);
  assert.equal(h.read().state.until,0);assert.equal(h.read().store.size,0);
  h.start();h.event("error");assert.equal(h.read().state.busy,false);
});
test("earned reward is persisted once for one hour for this account",async()=>{
  const h=await setup();const start=Date.now();h.start();h.event("load");h.event("earned");
  const expiry=h.read().state.until;
  h.event("earned");h.event("close");h.start();
  assert.equal(h.read().loads,1);
  assert.ok(expiry>=start+3600000&&expiry<=Date.now()+3600000);
  assert.equal(h.read().store.get("fps_104"),String(expiry));
});
test("no ads without consent clearance, or if user leaves before load",async()=>{
  const blocked=await setup(false);blocked.start();assert.equal(blocked.read().loads,0);
  const h=await setup();h.start();h.leave();h.event("load");assert.equal(h.read().shows,0);
});
test("release uses publisher units and preview overrides production",()=>{
  const config=JSON.parse(read("eas.json")).build;
  assert.equal(config.production.env.EXPO_PUBLIC_ADMOB_LIVE,"1");
  assert.equal(config.preview.env.EXPO_PUBLIC_ADMOB_LIVE,"0");
  const app=JSON.parse(read("app.json")).expo;
  const id=app.plugins.find(p=>p[0]==="react-native-google-mobile-ads")[1].androidAppId;
  const units=src.match(/ca-app-pub-\d+\/\d+/g);
  assert.equal(new Set(units).size,2);
  for(const unit of units)assert.equal(unit.split("/")[0],id.split("~")[0]);
});

test("production selects the publisher unit and tracks the last banner result",async()=>{
  const h=await setup(true,true);
  assert.equal(h.read().state.live,true);
  h.banner("unavailable");assert.equal(h.read().state.banner,"unavailable");
  h.banner("loaded");assert.equal(h.read().state.banner,"loaded");
  h.start();assert.equal(h.read().loads,1);h.event("error");
  const blocked=await setup(false,true);
  blocked.banner("loaded");assert.equal(blocked.read().state.banner,"idle");
});
test("Play release builds an app bundle and standalone production stays APK",()=>{
  const builds=JSON.parse(read("eas.json")).build;
  assert.equal(builds.production.android.buildType,"apk");
  assert.equal(builds.play.android.buildType,"app-bundle");
  assert.equal(builds.play.distribution,"store");
  assert.equal(builds.play.extends,"production");
});
