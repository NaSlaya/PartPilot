import { PriceBanner, usePartFinderAds } from "./src/ui/PartFinderAds";
import React, { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator, Alert, Linking, BackHandler, KeyboardAvoidingView, Modal,
  Platform, Pressable, StatusBar, StyleSheet, Text, TextInput, View
} from "react-native";
import WebView from "react-native-webview/lib/WebView.android";
import { GoogleSignin } from "@react-native-google-signin/google-signin";
import * as SecureStore from "expo-secure-store";
import { partPilotHtml } from "./partpilotHtml";
import { FinderLoading } from "./src/ui/FinderLoading";
import { fetchPriceData, priceReplyScript } from "./src/api/price-bridge";
import { createUpgradeCheckRequestFromWebViewMessage } from "./src/api/upgrade-bridge";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";

const openPolicy = (path: "privacy" | "delete-account") => {
  const url = "https://partfinderau.pages.dev/" + path;
  void Linking.openURL(url).catch(() => Alert.alert("Open in your browser", url));
};

const appHtml = partPilotHtml.replace(
  "<h3>PartFinder account</h3>",
  `<h3>PartFinder account</h3>
   <button class="soft" onclick="window.ReactNativeWebView.postMessage(JSON.stringify({type:'privacy'}))">Privacy policy</button>
   <button class="soft" onclick="window.ReactNativeWebView.postMessage(JSON.stringify({type:'delete-account'}))">Request account deletion</button>`
);

const API = "https://partpilot-api.wrightmax119.workers.dev";
const KEY = "partpilot_session";

GoogleSignin.configure({
  webClientId: "797135212484-llii0jq3l0fos0qhpa3bn21dqqrej8bl.apps.googleusercontent.com",
  offlineAccess: false,
});

type Account = {
  accountNumber: string;
  username: string;
  createdAt?: string;
};

async function json(response: Response): Promise<any> {
  try { return await response.json(); } catch { return {}; }
}

export default function App() {
  const mainRef = useRef<any>(null);
  const activePriceRequest = useRef<{ id: string; controller: AbortController } | null>(null);
  useEffect(() => () => activePriceRequest.current?.controller.abort(), []);
  const checkoutPending = useRef(false);
  const browserRef = useRef<any>(null);

  const [browserUrl, setBrowserUrl] = useState<string | null>(null);
  const [browserCanGoBack, setBrowserCanGoBack] = useState(false);
  const [currentTab, setCurrentTab] = useState("home");

  const [webReady,setWebReady]=useState(false);
  const [bootVisible,setBootVisible]=useState(true);
  useEffect(()=>{const timeout=setTimeout(()=>setWebReady(true),10000);return()=>clearTimeout(timeout);},[]);
  const [authReady, setAuthReady] = useState(false);
  const [account, setAccount] = useState<Account | null>(null);
  const [pendingToken, setPendingToken] = useState<string | null>(null);
  const [username, setUsername] = useState("");
  const [available, setAvailable] = useState<boolean | null>(null);
  const [usernameMessage, setUsernameMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const ads = usePartFinderAds(bootVisible || account?.accountNumber == null ? undefined : String(account.accountNumber), currentTab === "advanced" && !browserUrl);
  const sendAds = () => mainRef.current?.injectJavaScript(
    `window.partFinderAds?.(${JSON.stringify(ads.state)});true;`
  );
  useEffect(() => { if (webReady) sendAds(); }, [ads.state, webReady]);

  const closeBrowser = () => {
    mainRef.current?.injectJavaScript("window.refreshDonors?.();true;");
    setBrowserUrl(null);
    setBrowserCanGoBack(false);
  };

  const updateWebAccount = (value: Account | null) => {
    const data = value ? JSON.stringify(value) : "null";
    mainRef.current?.injectJavaScript(
      `if(window.partPilotSetAccount){window.partPilotSetAccount(${data});}true;`
    );
  };

  useEffect(() => {
    let active = true;

    (async () => {
      try {
        const token = await SecureStore.getItemAsync(KEY);
        if (token) {
          const response = await fetch(`${API}/auth/me`, {
            headers: { Authorization: `Bearer ${token}` }
          });
          const data = await json(response);

          if (response.ok && data.account) {
            if (active) setAccount(data.account);
          } else if (response.status === 401 || response.status === 404) {
            await SecureStore.deleteItemAsync(KEY);
          } else {
            if (active) setError(data.error || "Could not verify your session.");
          }
        }
      } catch {
        if (active) setError("Unable to connect. Check your internet and retry.");
      } finally {
        if (active) setAuthReady(true);
      }
    })();

    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (authReady) {
      const timer = setTimeout(() => updateWebAccount(account), 300);
      return () => clearTimeout(timer);
    }
  }, [account, authReady]);

  const finishLogin = async (data: any) => {
    if (!data.session || !data.account) {
      throw new Error("The server did not return a valid account.");
    }
    await SecureStore.setItemAsync(KEY, data.session);
    setAccount(data.account);
    setPendingToken(null);
    setUsername("");
    setAvailable(null);
    setUsernameMessage("");
    setError("");
  };

  const sendGoogleToken = async (idToken: string, name?: string) => {
    const response = await fetch(`${API}/auth/google`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ idToken, ...(name ? { username: name } : {}) })
    });
    const data = await json(response);

    if (data.needsUsername) {
      setPendingToken(idToken);
      setUsernameMessage("Choose a username to finish creating your account.");
      return;
    }
    if (!response.ok) throw new Error(data.error || "Google sign-in failed.");
    await finishLogin(data);
  };

  const signIn = async () => {
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      await GoogleSignin.hasPlayServices({
        showPlayServicesUpdateDialog: true
      });
      const result = await GoogleSignin.signIn();
      if (result.type !== "success") return;
      const token = result.data.idToken;
      if (!token) throw new Error("Google did not return an ID token.");
      await sendGoogleToken(token);
    } catch (e: any) {
      setError(e?.message || "Google sign-in failed.");
    } finally {
      setBusy(false);
    }
  };

  const checkUsername = async () => {
    const name = username.trim();
    if (!/^[A-Za-z0-9_]{3,20}$/.test(name)) {
      setAvailable(false);
      setUsernameMessage("Use 3–20 letters, numbers or underscores.");
      return;
    }
    setBusy(true);
    setAvailable(null);
    setUsernameMessage("Checking...");
    try {
      const response = await fetch(
        `${API}/auth/username?username=${encodeURIComponent(name)}`
      );
      const data = await json(response);
      if (!response.ok) throw new Error(data.error || "Username check failed.");
      setAvailable(data.available === true);
      setUsernameMessage(data.available ? "Username is available!" : "Username is taken.");
    } catch (e: any) {
      setUsernameMessage(e?.message || "Username check failed.");
    } finally {
      setBusy(false);
    }
  };

  const createAccount = async () => {
    if (!pendingToken || available !== true) return;
    setBusy(true);
    setError("");
    try {
      await sendGoogleToken(pendingToken, username.trim());
    } catch (e: any) {
      setError(e?.message || "Could not create your account.");
    } finally {
      setBusy(false);
    }
  };

  const signOut = async () => {
    if (busy) return;
    setBusy(true);
    try {
      await SecureStore.deleteItemAsync(KEY);
      try { await GoogleSignin.signOut(); } catch {}
      setAccount(null);
      setPendingToken(null);
      setUsername("");
      setAvailable(null);
      updateWebAccount(null);
    } catch (e: any) {
      setError(e?.message || "Sign out failed.");
    } finally {
      setBusy(false);
    }
  };

  const startCheckout = async (amountCents: number) => {
    if (checkoutPending.current) return;
    const reply = (message: string) => mainRef.current?.injectJavaScript(
      `window.partFinderCheckoutResult?.(${JSON.stringify(message)});true;`
    );
    if (!Number.isInteger(amountCents) || amountCents % 100 || amountCents < 100 || amountCents > 100000) {
      reply("Choose a whole dollar amount from $1 to $1000.");
      return;
    }
    checkoutPending.current = true;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 20000);
    try {
      const token = account && await SecureStore.getItemAsync(KEY);
      if (!token) {
        setAccount(null);
        reply("Sign in to continue.");
        return;
      }
      const response = await fetch(`${API}/donate`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        body: JSON.stringify({ amountCents }),
        signal: controller.signal,
      });
      if (await SecureStore.getItemAsync(KEY) !== token) return;
      if (response.status === 401) {
        await SecureStore.deleteItemAsync(KEY);
        setAccount(null);
        reply("Your session expired. Sign in again to continue.");
        return;
      }
      const data = await json(response);
      if (!response.ok || typeof data.checkoutUrl !== "string" ||
          !/^https:\/\/checkout\.stripe\.com\//i.test(data.checkoutUrl)) {
        reply("Could not open Stripe checkout. Please try again.");
        return;
      }
      setBrowserCanGoBack(false);
      setBrowserUrl(data.checkoutUrl);
      reply("Checkout opened. Check your receipt before donating again.");
    } catch {
      reply("Could not connect to checkout. Check your connection and try again.");
    } finally {
      clearTimeout(timer);
      checkoutPending.current = false;
    }
  };

  const handleMainNavigation = (request: { url: string }) => {
    const url = request.url;
    if (
      /^https:\/\/partpilot\.invalid\/?$/.test(url) ||
      url === "about:blank"
    ) return true;

    if (/^https?:\/\//i.test(url)) {
      setBrowserUrl(url);
      setBrowserCanGoBack(false);
    }
    return false;
  };

  const handleBrowserNavigation = (request: { url: string }) =>
    /^https?:\/\//i.test(request.url) || request.url === "about:blank";

  useEffect(() => {
    const subscription = BackHandler.addEventListener(
      "hardwareBackPress",
      () => {
        if (browserUrl) {
          if (browserCanGoBack) browserRef.current?.goBack();
          else closeBrowser();
          return true;
        }

        if (currentTab !== "home") {
          mainRef.current?.injectJavaScript(
            'if(typeof showTab === "function"){showTab("home");}true;'
          );
          setCurrentTab("home");
          return true;
        }
        return false;
      }
    );
    return () => subscription.remove();
  }, [browserUrl, browserCanGoBack, currentTab]);

  return (
    <SafeAreaProvider>
    <SafeAreaView style={styles.container} edges={["top", "bottom"]}>
      <StatusBar barStyle="light-content" />

      {account && ads.state.ready && !bootVisible && !browserUrl &&
        (currentTab === "prices" || currentTab === "upgrade") && <PriceBanner onStatus={ads.onBanner} />}
      <WebView
        ref={mainRef}
        source={{ html: appHtml, baseUrl: "https://partpilot.invalid/" }}
        style={styles.webview}
        originWhitelist={["*"]}
        javaScriptEnabled
        domStorageEnabled
        onLoadEnd={() => {
          setWebReady(true);
          sendAds();
          if (authReady) updateWebAccount(account);
        }}
        onShouldStartLoadWithRequest={handleMainNavigation}
        onOpenWindow={(event) => {
          const url = event.nativeEvent.targetUrl;
          if (/^https?:\/\//i.test(url)) {
            setBrowserUrl(url);
            setBrowserCanGoBack(false);
          }
        }}
        onMessage={async (event) => {
          try {
            const message = JSON.parse(event.nativeEvent.data);
            if (message?.type === "privacy" || message?.type === "delete-account") {
              if (event.nativeEvent.url.replace(/\/$/, "") === "https://partpilot.invalid") openPolicy(message.type);
              return;
            }
            if (["fpsReward","privacyOptions","retryAds"].includes(message?.type)) {
              if (!account || !/^https:\/\/partpilot\.invalid\/?$/.test(event.nativeEvent.url)) return;
              if (message.type === "fpsReward" && currentTab === "advanced") ads.reward();
              if (message.type === "privacyOptions" && ads.state.privacy) void ads.configure(true);
              if (message.type === "retryAds" && !ads.state.ready) void ads.configure();
              return;
            }
            if (message?.type === "donate") {
              if (!/^https:\/\/partpilot\.invalid\/?$/.test(event.nativeEvent.url)) return;
              await startCheckout(message.amountCents);
              return;
            }
            if (message?.type === "priceRequest" || message?.type === "priceCancel") {
              const origin = event.nativeEvent.url;
              if (origin && !/^(https:\/\/partpilot\.invalid\/?|about:blank)$/.test(origin)) return;
              const id = message.id;
              if (typeof id !== "string" || !/^[a-z0-9-]{1,80}$/i.test(id)) return;
              if (message.type === "priceCancel") {
                if (activePriceRequest.current?.id === id) activePriceRequest.current.controller.abort();
                return;
              }
              activePriceRequest.current?.controller.abort();
              const controller = new AbortController();
              activePriceRequest.current = { id, controller };
              const timeout = setTimeout(() => controller.abort(), message.source === "live" ? 23000 : 14000);
              try {
                const data = await fetchPriceData(message, controller.signal);
                if (activePriceRequest.current?.id === id) {
                  mainRef.current?.injectJavaScript(priceReplyScript({id, data}));
                }
              } catch (error) {
                if (activePriceRequest.current?.id === id) {
                  mainRef.current?.injectJavaScript(priceReplyScript({id, error: controller.signal.aborted ? "Price request timed out or was cancelled." : error instanceof Error ? error.message : "Native network request failed."}));
                }
              } finally {
                clearTimeout(timeout);
                if (activePriceRequest.current?.id === id) activePriceRequest.current = null;
              }
              return;
            }
            if (message?.type === "prepareUpgradeCheck") {
              try {
                const request = createUpgradeCheckRequestFromWebViewMessage(message);
                const payload = JSON.stringify(request).replace(/</g, "\\u003c");
                mainRef.current?.injectJavaScript(
                  `if(window.partPilotReceiveUpgradeRequest){window.partPilotReceiveUpgradeRequest(${payload});}true;`
                );
              } catch (upgradeError) {
                const detail =
                  upgradeError instanceof Error
                    ? upgradeError.message
                    : "Could not prepare the compatibility request.";
                const payload = JSON.stringify(detail).replace(/</g, "\\u003c");
                mainRef.current?.injectJavaScript(
                  `if(window.partPilotUpgradeRequestError){window.partPilotUpgradeRequestError(${payload});}true;`
                );
              }
            }
            if (message.type === "tab" && typeof message.tab === "string") {
              setCurrentTab(message.tab);
            }
            if (
              message.type === "accountAction" &&
              message.action === "signout"
            ) signOut();
            if (
              message.type === "accountAction" &&
              message.action === "signin"
            ) setError("");
          } catch {}
        }}
        setSupportMultipleWindows
      />

      {bootVisible && <FinderLoading ready={webReady} onDone={()=>setBootVisible(false)} />}

      <Modal
        visible={browserUrl !== null}
        animationType="slide"
        onRequestClose={() => {
          if (browserCanGoBack) browserRef.current?.goBack();
          else closeBrowser();
        }}
      >
        <View style={styles.browserContainer}>
          <StatusBar barStyle="light-content" />
          <View style={styles.browserHeader}>
            <Pressable
              style={styles.browserButton}
              onPress={() => {
                if (browserCanGoBack) browserRef.current?.goBack();
                else closeBrowser();
              }}
            >
              <Text style={styles.browserButtonText}>‹ Back</Text>
            </Pressable>

            <Text style={styles.browserTitle} numberOfLines={1}>
              In-app browser
            </Text>

            <Pressable style={styles.browserButton} onPress={closeBrowser}>
              <Text style={styles.browserButtonText}>Close ✕</Text>
            </Pressable>
          </View>

          {browserUrl !== null && (
            <WebView
              key={browserUrl}
              ref={browserRef}
              source={{ uri: browserUrl }}
              style={styles.webview}
              originWhitelist={["*"]}
              javaScriptEnabled
              domStorageEnabled
              startInLoadingState
              renderLoading={() => (
                <View style={styles.loading}>
                  <ActivityIndicator size="large" color="#9df8da" />
                </View>
              )}
              onShouldStartLoadWithRequest={handleBrowserNavigation}
              onOpenWindow={(event) => {
                const url = event.nativeEvent.targetUrl;
                if (/^https?:\/\//i.test(url)) {
                  setBrowserUrl(url);
                  setBrowserCanGoBack(false);
                }
              }}
              onNavigationStateChange={(navigation) =>
                setBrowserCanGoBack(navigation.canGoBack)
              }
              setSupportMultipleWindows
            />
          )}
        </View>
      </Modal>

      <Modal
        visible={!bootVisible && (!authReady || !account)}
        animationType="fade"
        transparent
        onRequestClose={() => {}}
      >
        <View style={styles.authOverlay}>
          <KeyboardAvoidingView
            behavior={Platform.OS === "ios" ? "padding" : undefined}
            style={styles.authKeyboard}
          >
            <View style={styles.authCard}>
              <Text style={styles.authBrand}>PARTFINDER</Text>

              <Text style={styles.authTitle}>
                {!authReady ? "Loading account" :
                  pendingToken ? "Choose your username" : "Welcome to PartFinder"}
              </Text>

              <Text style={styles.authDescription}>
                {!authReady ? "Checking your saved account..." :
                  pendingToken
                    ? "Choose a unique username for your account."
                    : "Sign in with Google to access PartFinder."}
              </Text>

              <Pressable accessibilityRole="link" onPress={() => openPolicy("privacy")}
                style={{minHeight: 44, justifyContent: "center"}}>
                <Text style={{color: "#9df8da", textAlign: "center", textDecorationLine: "underline"}}>Privacy policy</Text>
              </Pressable>
              {!authReady && (
                <ActivityIndicator size="large" color="#9df8da" />
              )}

              {authReady && !pendingToken && (
                <Pressable
                  style={[styles.googleButton, busy && styles.disabledButton]}
                  onPress={signIn}
                  disabled={busy}
                >
                  {busy
                    ? <ActivityIndicator color="#10231e" />
                    : <Text style={styles.googleButtonText}>Continue with Google</Text>}
                </Pressable>
              )}

              {authReady && pendingToken && (
                <>
                  <Text style={styles.fieldLabel}>Your username</Text>
                  <TextInput
                    style={styles.usernameInput}
                    value={username}
                    onChangeText={(value) => {
                      setUsername(value);
                      setAvailable(null);
                      setUsernameMessage("");
                      setError("");
                    }}
                    placeholder="Choose a username"
                    placeholderTextColor="#91a5a5"
                    autoCapitalize="none"
                    autoCorrect={false}
                    maxLength={20}
                    editable={!busy}
                  />

                  <Text style={styles.usernameRules}>
                    3–20 characters, letters, numbers and underscores only.
                  </Text>

                  <Pressable
                    style={styles.checkButton}
                    onPress={checkUsername}
                    disabled={busy}
                  >
                    <Text style={styles.checkButtonText}>
                      Check username availability
                    </Text>
                  </Pressable>

                  {!!usernameMessage && (
                    <Text style={[
                      styles.usernameMessage,
                      available === true ? styles.successText :
                      available === false ? styles.errorText : styles.neutralText
                    ]}>
                      {usernameMessage}
                    </Text>
                  )}

                  <Pressable
                    style={[
                      styles.googleButton,
                      (busy || available !== true) && styles.disabledButton
                    ]}
                    onPress={createAccount}
                    disabled={busy || available !== true}
                  >
                    {busy
                      ? <ActivityIndicator color="#10231e" />
                      : <Text style={styles.googleButtonText}>Create PartFinder account</Text>}
                  </Pressable>
                </>
              )}

              {!!error && <Text style={styles.errorText}>{error}</Text>}
            </View>
          </KeyboardAvoidingView>
        </View>
      </Modal>
    </SafeAreaView>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#10171a",
  },
  webview: {
    flex: 1,
    backgroundColor: "#0c1114",
  },
  loading: {
    ...StyleSheet.absoluteFill,
    backgroundColor: "#0c1114",
    alignItems: "center",
    justifyContent: "center",
  },
  browserContainer: {
    flex: 1,
    backgroundColor: "#0c1114",
  },
  browserHeader: {
    minHeight: 56,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 12,
    backgroundColor: "#151c20",
    borderBottomWidth: 1,
    borderBottomColor: "#303d41",
  },
  browserButton: {
    paddingVertical: 10,
    paddingHorizontal: 8,
  },
  browserButtonText: {
    color: "#9df8da",
    fontSize: 15,
    fontWeight: "600",
  },
  browserTitle: {
    color: "#ffffff",
    fontSize: 14,
    fontWeight: "600",
    flex: 1,
    textAlign: "center",
    paddingHorizontal: 8,
  },
  authOverlay: {
    flex: 1,
    backgroundColor: "rgba(12,17,20,0.97)",
    justifyContent: "center",
    alignItems: "center",
    padding: 22,
  },
  authKeyboard: {
    width: "100%",
    maxWidth: 440,
    justifyContent: "center",
  },
  authCard: {
    width: "100%",
    backgroundColor: "#151c20",
    borderColor: "#303d41",
    borderWidth: 1,
    borderRadius: 20,
    padding: 25,
  },
  authBrand: {
    color: "#9df8da",
    fontSize: 13,
    fontWeight: "800",
    letterSpacing: 3,
    textAlign: "center",
    marginBottom: 20,
  },
  authTitle: {
    color: "#ffffff",
    fontSize: 25,
    fontWeight: "800",
    textAlign: "center",
    marginBottom: 12,
  },
  authDescription: {
    color: "#a4b5b5",
    fontSize: 14,
    lineHeight: 21,
    textAlign: "center",
    marginBottom: 24,
  },
  googleButton: {
    minHeight: 52,
    backgroundColor: "#9df8da",
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 16,
    marginTop: 10,
  },
  googleButtonText: {
    color: "#10231e",
    fontSize: 15,
    fontWeight: "700",
  },
  disabledButton: {
    opacity: 0.5,
  },
  fieldLabel: {
    color: "#ffffff",
    fontSize: 14,
    fontWeight: "700",
    marginBottom: 8,
  },
  usernameInput: {
    minHeight: 50,
    borderWidth: 1,
    borderColor: "#405155",
    borderRadius: 10,
    paddingHorizontal: 14,
    color: "#ffffff",
    backgroundColor: "#0e171a",
    fontSize: 16,
  },
  usernameRules: {
    color: "#a4b5b5",
    fontSize: 12,
    lineHeight: 18,
    marginTop: 8,
    marginBottom: 12,
  },
  checkButton: {
    minHeight: 46,
    borderWidth: 1,
    borderColor: "#9df8da",
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 10,
  },
  checkButtonText: {
    color: "#9df8da",
    fontSize: 14,
    fontWeight: "700",
  },
  usernameMessage: {
    fontSize: 13,
    textAlign: "center",
    marginTop: 12,
  },
  successText: {
    color: "#54d69b",
  },
  errorText: {
    color: "#ff7777",
    fontSize: 13,
    textAlign: "center",
    marginTop: 14,
    lineHeight: 19,
  },
  neutralText: {
    color: "#a4b5b5",
  },
});
