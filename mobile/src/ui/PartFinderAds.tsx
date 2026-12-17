import React, { useCallback, useEffect, useRef, useState } from "react";
import { AppState, View } from "react-native";
import mobileAds, {
  AdsConsent, AdsConsentPrivacyOptionsRequirementStatus, BannerAd, BannerAdSize,
  RewardedAd, RewardedAdEventType, AdEventType, TestIds,
} from "react-native-google-mobile-ads";
import * as SecureStore from "expo-secure-store";

// Opt in to the publisher units only in release profiles.
declare const process: {env:{EXPO_PUBLIC_ADMOB_LIVE?:string}};
const live = !__DEV__ && process.env.EXPO_PUBLIC_ADMOB_LIVE === "1";
const bannerId = live ? "ca-app-pub-4883238234482248/6134181279" : TestIds.ADAPTIVE_BANNER;
const rewardId = live ? "ca-app-pub-4883238234482248/4543924124" : TestIds.REWARDED;
const request = { requestNonPersonalizedAdsOnly: true };
const ONE_HOUR = 3600000;
type BannerStatus = "idle" | "loaded" | "unavailable";
type AdsState = { live: boolean; banner: BannerStatus; ready: boolean; privacy: boolean; until: number; busy: boolean; message: string };
const initial: AdsState = {live, banner:"idle", ready:false, privacy:false, until:0, busy:false, message:"Checking ad availability…"};

export function usePartFinderAds(accountNumber: string | undefined, inAdvanced: boolean) {
  const [state, set] = useState(initial);
  const key = accountNumber ? "fps_" + encodeURIComponent(accountNumber).replace(/[^a-z0-9_.-]/gi, "_") : "";
  const busy = useRef(false);
  const stop = useRef<() => void>(() => {});
  useEffect(() => {
    if (!inAdvanced && busy.current) {
      stop.current();
      set(s => ({...s, busy:false, message:""}));
    }
  }, [inAdvanced]);
  const consentRun = useRef(0);
  const onBanner = useCallback((banner: BannerStatus) => {
    set(s => s.banner === banner || !s.ready ? s : {...s, banner});
  }, []);
  const configure = useCallback(async (privacy = false) => {
    const run = ++consentRun.current;
    set(s => ({...s, ready:false, banner:"idle", message:"Checking ad availability…"}));
    try {
      const info = privacy ? await AdsConsent.showPrivacyOptionsForm() :
        await AdsConsent.gatherConsent().catch(() => AdsConsent.getConsentInfo());
      if (run !== consentRun.current) return;
      const required = info.privacyOptionsRequirementStatus === AdsConsentPrivacyOptionsRequirementStatus.REQUIRED;
      set(s => ({...s, privacy:required}));
      if (!info.canRequestAds) throw new Error("Consent unavailable");
      await mobileAds().initialize();
      if (run !== consentRun.current) return;
      set(s => ({...s, ready:true, message:""}));
    } catch {
      if (run !== consentRun.current) return;
      set(s => ({...s, ready:false, message:"Ads are unavailable. Try again later."}));
    }
  }, []);
  useEffect(() => {
    let active = true;
    set(initial);
    if (key) {
      void configure();
      SecureStore.getItemAsync(key).then(v => {
        if (active && Number(v) > Date.now()) set(s=>({...s,until:Number(v)}));
      }).catch(()=>{});
    }
    return () => {active = false; ++consentRun.current; stop.current();};
  }, [key, configure]);

  const reward = () => {
    if (!inAdvanced || busy.current || !state.ready || !key || Date.now() < state.until) return;
    busy.current = true;
    set(s=>({...s,busy:true,message:"Loading your video…"}));
    let earned = false;
    let finished = false;
    const callbacks: Array<() => void> = [];
    const timer = setTimeout(() => finish("Video unavailable. Try again later."), 16000);
    function cleanup() {
      finished = true;
      clearTimeout(timer);
      callbacks.splice(0).forEach(unsubscribe => unsubscribe());
      busy.current = false;
    }
    function finish(message: string) {
      if (finished) return;
      cleanup();
      set(s=>({...s,busy:false,message:earned ? "" : message}));
    }
    stop.current = cleanup;
    const fail = () => finish("No video available. You can still compare parts.");
    try {
      const ad = RewardedAd.createForAdRequest(rewardId,request);
      callbacks.push(ad.addAdEventListener(RewardedAdEventType.LOADED, () => {
        clearTimeout(timer);
        if (finished || AppState.currentState !== "active") return finish("Video cancelled.");
        ad.show().catch(fail);
      }));
      callbacks.push(ad.addAdEventListener(RewardedAdEventType.EARNED_REWARD, () => {
        if (finished || earned) return;
        earned = true;
        const until = Date.now()+ONE_HOUR;
        set(s=>({...s,until,message:""}));
        SecureStore.setItemAsync(key,String(until)).catch(()=>{});
      }));
      callbacks.push(ad.addAdEventListener(AdEventType.ERROR, fail));
      callbacks.push(ad.addAdEventListener(AdEventType.CLOSED, () =>
        finish("Video closed early. Watch the full video to unlock FPS estimates.")));
      ad.load();
    } catch { fail(); }
  };
  return {state, reward, configure, onBanner};
}

export function PriceBanner({onStatus}: {onStatus: (status: BannerStatus) => void}) {
  return <View style={{alignItems:"center",backgroundColor:"#0c1114",paddingBottom:8}}>
    <BannerAd unitId={bannerId} size={BannerAdSize.ANCHORED_ADAPTIVE_BANNER}
      requestOptions={request}
      onAdLoaded={() => onStatus("loaded")}
      onAdFailedToLoad={() => onStatus("unavailable")} />
  </View>;
}
