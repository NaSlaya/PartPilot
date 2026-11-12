import React from "react";
import { StatusBar, StyleSheet, View, ActivityIndicator } from "react-native";
import { WebView } from "react-native-webview";

const partPilotHtml = require("./assets/partpilot.html");

export default function App() {
  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#090d16" />
      <WebView
        source={partPilotHtml}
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
        setSupportMultipleWindows={false}
        allowsBackForwardNavigationGestures={false}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#090d16" },
  webview: { flex: 1, backgroundColor: "#090d16" },
  loading: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: "#090d16",
    alignItems: "center",
    justifyContent: "center",
  },
});
