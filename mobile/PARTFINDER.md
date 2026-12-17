# PartFinder 2.1 — design refresh

Existing Android package, Expo slug/project ID, WebView origin, authentication bridge and local-storage keys are intentionally preserved. Existing signing credentials are required for an in-place Android update. Worker URLs and API contracts are unchanged.

- Graphite/mint design, search-first home, responsive workspace and six existing tabs.
- Custom monitor, tower and magnifier launcher icon (PNG plus SVG master).
- Native startup loader: magnifier enters from the left, scans around the PC and fades out on WebView readiness. Native-driver transforms, reduced-motion support.
- Search animation, clearer result labels, shorter copy.
- Empty advertisement placeholders are hidden unless the existing ads-enabled state is set.
- No new runtime dependencies.

Build from partfinder-redesign using the existing signed Expo production profile or Android workflow. A debug APK cannot replace a release-signed app. Run mobile typecheck and compatibility tests plus browser smoke; verify native animation on a device.
