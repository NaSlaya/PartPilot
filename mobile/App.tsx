import React, { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator, BackHandler, KeyboardAvoidingView, Modal,
  Platform, Pressable, StatusBar, StyleSheet, Text, TextInput, View
} from "react-native";
import WebView from "react-native-webview/lib/WebView.android";
import { GoogleSignin } from "@react-native-google-signin/google-signin";
import * as SecureStore from "expo-secure-store";
import { partPilotHtml } from "./partpilotHtml";
import { createUpgradeCheckRequestFromWebViewMessage } from "./src/api/upgrade-bridge";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";

const API = "https://partpilot-api.wrightmax119.workers.dev";
const KEY = "partpilot_session";
const lookupOffers = require("./src/market.js").service(fetch);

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
  const priceJobs = useRef(0);
  const browserRef = useRef<any>(null);

  const [browserUrl, setBrowserUrl] = useState<string | null>(null);
  const [browserCanGoBack, setBrowserCanGoBack] = useState(false);
  const [currentTab, setCurrentTab] = useState("home");

  const [authReady, setAuthReady] = useState(false);
  const [account, setAccount] = useState<Account | null>(null);
  const [pendingToken, setPendingToken] = useState<string | null>(null);
  const [username, setUsername] = useState("");
  const [available, setAvailable] = useState<boolean | null>(null);
  const [usernameMessage, setUsernameMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const closeBrowser = () => {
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

  const handleMainNavigation = (request: { url: string }) => {
    const url = request.url;
    if (
      url.startsWith("https://partpilot.invalid") ||
      url.startsWith("http://partpilot.invalid") ||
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

      <WebView
        ref={mainRef}
        source={{ html: partPilotHtml, baseUrl: "https://partpilot.invalid/" }}
        style={styles.webview}
        originWhitelist={["*"]}
        javaScriptEnabled
        domStorageEnabled
        startInLoadingState
        renderLoading={() => (
          <View style={styles.loading}>
            <ActivityIndicator size="large" color="#69a7ff" />
          </View>
        )}
        onLoadEnd={() => {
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
            if (message?.type === "priceSearch") {
              if (!/^(https:\/\/partpilot\.invalid\/?|about:blank)$/.test(event.nativeEvent.url)) return;
              const {id, q, category, mpn} = message;
              if (!Number.isSafeInteger(id) || id < 1 || typeof q !== "string" || q.length > 180) return;
              const reply = (data: unknown) => {
                const payload = JSON.stringify({id, data}).replace(/</g, "\\u003c")
                  .replace(/\u2028/g, "\\u2028").replace(/\u2029/g, "\\u2029");
                mainRef.current?.injectJavaScript("window.partPilotPrices?.(" + payload + ");true;");
              };
              if (priceJobs.current >= 2) {
                reply({products: [], message: "Two checks are still running. Try again shortly."});
                return;
              }
              priceJobs.current++;
              try {
                reply(await lookupOffers({q, category: typeof category === "string" ? category.slice(0,32) : "all",
                  mpn: typeof mpn === "string" ? mpn.slice(0,100) : ""}));
              } catch {
                reply({products: [], message: "Couldn’t reach the stores. Please check your connection and retry."});
              } finally {
                priceJobs.current--;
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

            if (message.type === "donationCheckout") {
              const amountCents = Number(message.amountCents);

              const reply = (result: any) => {
                const payload = JSON.stringify(result)
                  .replace(/</g, "\\u003c")
                  .replace(/>/g, "\\u003e")
                  .replace(/&/g, "\\u0026");

                mainRef.current?.injectJavaScript(
                  `if(window.partPilotDonationResult){window.partPilotDonationResult(${payload});}true;`
                );
              };

              if (
                !Number.isInteger(amountCents) ||
                amountCents < 100 ||
                amountCents > 100000
              ) {
                reply({ error: "Donation amount must be between $1 and $1000 AUD." });
              } else {
                try {
                  const token = await SecureStore.getItemAsync(KEY);

                  if (!token) {
                    reply({ error: "Please sign in with Google before donating." });
                  } else {
                    const response = await fetch(`${API}/donate`, {
                      method: "POST",
                      headers: {
                        "Content-Type": "application/json",
                        "Authorization": `Bearer ${token}`
                      },
                      body: JSON.stringify({ amountCents })
                    });

                    const data = await json(response);

                    if (!response.ok) {
                      throw new Error(data.error || data.message || "Could not create payment session.");
                    }

                    if (
                      !data.checkoutUrl ||
                      typeof data.checkoutUrl !== "string" ||
                      !data.checkoutUrl.startsWith("https://") ||
                      new URL(data.checkoutUrl).hostname !== "checkout.stripe.com"
                    ) {
                      throw new Error("Stripe did not return a valid checkout link.");
                    }

                    setBrowserCanGoBack(false);
                    setBrowserUrl(data.checkoutUrl);

                    mainRef.current?.injectJavaScript(
                      'if(document.getElementById("donateStatus")){document.getElementById("donateStatus").textContent="Opening secure Stripe checkout...";}if(document.getElementById("donateButton")){document.getElementById("donateButton").disabled=false;document.getElementById("donateButton").textContent="Continue to secure payment";}true;'
                    );
                  }
                } catch (error: any) {
                  reply({
                    error: error?.message || "Payment could not be started. Please try again."
                  });
                }
              }
            }
          } catch {}
        }}
        setSupportMultipleWindows
      />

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
                  <ActivityIndicator size="large" color="#69a7ff" />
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
        visible={!authReady || !account}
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
              <Text style={styles.authBrand}>PARTPILOT</Text>

              <Text style={styles.authTitle}>
                {!authReady ? "Loading account" :
                  pendingToken ? "Choose your username" : "Welcome to PartPilot"}
              </Text>

              <Text style={styles.authDescription}>
                {!authReady ? "Checking your saved account..." :
                  pendingToken
                    ? "Choose a unique username for your account."
                    : "Sign in with Google to access PartPilot."}
              </Text>

              {!authReady && (
                <ActivityIndicator size="large" color="#69a7ff" />
              )}

              {authReady && !pendingToken && (
                <Pressable
                  style={[styles.googleButton, busy && styles.disabledButton]}
                  onPress={signIn}
                  disabled={busy}
                >
                  {busy
                    ? <ActivityIndicator color="#fff" />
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
                    placeholderTextColor="#8290a5"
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
                      ? <ActivityIndicator color="#fff" />
                      : <Text style={styles.googleButtonText}>Create PartPilot account</Text>}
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
    backgroundColor: "#090d16",
  },
  webview: {
    flex: 1,
    backgroundColor: "#090d16",
  },
  loading: {
    ...StyleSheet.absoluteFill,
    backgroundColor: "#090d16",
    alignItems: "center",
    justifyContent: "center",
  },
  browserContainer: {
    flex: 1,
    backgroundColor: "#090d16",
  },
  browserHeader: {
    minHeight: 56,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 12,
    backgroundColor: "#111b2b",
    borderBottomWidth: 1,
    borderBottomColor: "#26364d",
  },
  browserButton: {
    paddingVertical: 10,
    paddingHorizontal: 8,
  },
  browserButtonText: {
    color: "#69a7ff",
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
    backgroundColor: "rgba(5,9,17,0.96)",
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
    backgroundColor: "#111b2b",
    borderColor: "#26364d",
    borderWidth: 1,
    borderRadius: 20,
    padding: 25,
  },
  authBrand: {
    color: "#69a7ff",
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
    color: "#aab7ca",
    fontSize: 14,
    lineHeight: 21,
    textAlign: "center",
    marginBottom: 24,
  },
  googleButton: {
    minHeight: 52,
    backgroundColor: "#2878e5",
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 16,
    marginTop: 10,
  },
  googleButtonText: {
    color: "#ffffff",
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
    borderColor: "#354967",
    borderRadius: 10,
    paddingHorizontal: 14,
    color: "#ffffff",
    backgroundColor: "#0b1422",
    fontSize: 16,
  },
  usernameRules: {
    color: "#8999af",
    fontSize: 12,
    lineHeight: 18,
    marginTop: 8,
    marginBottom: 12,
  },
  checkButton: {
    minHeight: 46,
    borderWidth: 1,
    borderColor: "#69a7ff",
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 10,
  },
  checkButtonText: {
    color: "#8cbdff",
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
    color: "#aab7ca",
  },
});
