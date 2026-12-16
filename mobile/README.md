# PartPilot mobile project

This folder contains the Expo React Native shell and the embedded PartPilot mobile prototype.

## Desktop catalogue

The app includes an offline parts directory. My PC and Prices share the same search. The research button retrieves stored details. Only a smaller set of parts with a supported rating can enter the upgrade comparison. See [sources, scope and refresh instructions](catalogue/README.md).

## Install and check the mobile project

From the repository root:

```bash
cd mobile
npm ci
npm run typecheck
npm run test:compatibility
npm run catalogue:check
```

Start the Expo development server:

```bash
npx expo start
```

The Google Sign-In package uses native code. Expo Go is not sufficient for testing that native sign-in flow; use an EAS development build or another custom development build.

## Android build

The existing EAS production profile creates an internal Android APK:

```bash
eas build --platform android --profile production
```

## FastAPI compatibility client

`src/api/compatibility.ts` contains the typed mobile client for:

`POST /v1/compatibility/check`

Example usage once the FastAPI service has been deployed:

```ts
import {
  checkCompatibility,
  type BuildSpec,
} from "./src/api/compatibility";

const candidateBuild: BuildSpec = {
  cpu: {
    model: "Exact CPU model from a trusted catalogue",
    socket: "AM5",
  },
  motherboard: {
    model: "Exact motherboard model from a trusted catalogue",
    socket: "AM5",
  },
};

const report = await checkCompatibility(candidateBuild, {
  apiBaseUrl: "https://YOUR-DEPLOYED-FASTAPI-HOST",
});
```

Replace the example URL with the real HTTPS URL of the deployed FastAPI service. No FastAPI deployment URL is configured in this repository yet. The current Cloudflare Worker URL in `App.tsx` serves the existing account and prototype endpoints; it must not be assumed to host this FastAPI route.

The client accepts structured, normalised component facts. It deliberately does not convert a typed product name into technical specifications. The current embedded form still collects free-text model names, so the client is not wired into the UI yet. A trusted hardware catalogue and a verified model-to-specification normaliser are required before that connection is safe.

For a local HTTP development server only, the caller must explicitly pass `allowInsecureHttp: true`. Do not use that option for production.

## iOS status

The current Expo configuration still targets Android only. The shared WebView import and typed API client are platform-neutral, but an iOS build is not yet enabled or verified.

Before enabling iOS, configure:
- the final iOS bundle identifier and Apple Developer/EAS signing credentials
- an iOS OAuth client in the existing Google Cloud project
- the reversed iOS client-ID URL scheme required by the Google Sign-In Expo config plugin

The Google Sign-In library requires a custom native development build and is not supported by Expo Go. Follow the [Google Sign-In Expo setup guide](https://react-native-google-signin.github.io/docs/setting-up/expo) before enabling the iOS target.

## Current limitations

The mobile prototype does not yet have a deployed FastAPI compatibility service, a verified production hardware catalogue, PostgreSQL/Supabase saved-build sync, live retailer price or postcode-specific shipping feeds, or a connected OpenAI assistant. Existing local recommendations and cached price displays must not be presented as verified compatibility results or live retailer offers.
