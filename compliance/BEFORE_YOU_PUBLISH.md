# Before You Publish — ShiftPay

> Legal templates and compliance configs should be reviewed by qualified legal counsel before commercial launch.

## 1. Central Config Fields to Replace (`src/compliance/compliance.config.ts`)

| Field | Current Placeholder | Replace With |
| --- | --- | --- |
| `legalEntityName` | `TODO_LEGAL_NAME` | Your registered legal name / sole proprietorship / company name |
| `registeredLocation` | `TODO_CITY_STATE_INDIA` | City, State, India (governing law & jurisdiction) |
| `supportEmail` | `TODO_SUPPORT_EMAIL@example.com` | Active support email monitored by your team |
| `grievanceOfficerName` | `TODO_GRIEVANCE_OFFICER_NAME` | Designated Grievance Officer (India DPDP Act / IT Rules) |
| `grievanceOfficerEmail` | `TODO_GRIEVANCE_EMAIL@example.com` | Dedicated Grievance Officer email (48h acknowledgment SLA) |
| `effectiveDate` | Auto-populated ISO date | Freeze to launch date on commercial release |
| `policyVersion` | `1.0.0` | Increment whenever material privacy/terms changes occur (forces re-consent) |

## 2. Environment Variables (`.env` / CI secrets — never commit)

Copy `.env.example` to `.env` and populate before production builds:

- `VITE_PUBLIC_BASE_URL` — Public HTTPS origin hosting ShiftPay legal pages (e.g., `https://shiftpay.example.com`).
- `VITE_ADMOB_ANDROID_BANNER_ID` — Production Android Banner Ad Unit ID.
- `VITE_ADMOB_ANDROID_REWARDED_ID` — Production Android Rewarded Ad Unit ID.
- `VITE_ADMOB_IOS_BANNER_ID` / `VITE_ADMOB_IOS_REWARDED_ID` — Optional if iOS is added later.

## 3. Code & Manifest Switchovers Before Production

- Replace Google's test AdMob App ID (`ca-app-pub-3940256099942544~3347511713`) in `android/app/src/main/AndroidManifest.xml` with your real AdMob App ID.
- In `src/services/monetization.ts`, change `initializeForTesting: true` and `isTesting: true` to `false` for release builds.
- Wire real Google Play Billing / RevenueCat calls inside `purchasePro()` and `restorePurchases()` in `src/services/monetization.ts`.
- Remove or gate behind `import.meta.env.DEV` the `"Dev toggle: Enable Pro locally"` button in `src/components/SettingsTab.tsx`.
- Wire `/grievance` form submission to a real HTTPS endpoint or email relay so tickets reach your Grievance Officer directly (currently stores local receipts only because ShiftPay has no backend).
- Replace default launcher icons/splash screens in `android/app/src/main/res/`.
- Bump `versionCode` and `versionName` in `android/app/build.gradle`.
- Test the signed release `.aab` (`minifyEnabled true`) on a physical Android device to confirm R8/ProGuard does not strip AdMob/billing classes.

## 4. Non-Code Launch Steps

- **Host Legal Pages over HTTPS**: Ensure `/privacy-policy`, `/terms`, `/cookies`, `/grievance`, `/accessibility`, and `/licenses` return HTTP 200 (configure SPA rewrite fallback to `index.html` and apply the security headers from `public/_headers`).
- **Google AdMob & UMP**: Create a GDPR/CPRA message in **AdMob → Privacy & messaging** matching `com.shiftpay.calculator`, and publish an `app-ads.txt` file on your developer website domain.
- **Vendor DPAs & Terms**: Accept Google AdMob / Google Play Developer Distribution Agreement terms; add RevenueCat DPA if integrated.
- **Play Console**: Complete App Content declarations, Advertising ID declaration, Data Safety form (see `compliance/PLAY_STORE_DATA_SAFETY.md`), and target audience (18+ / workplace utility; not directed to children).
- **Tax / GST / Invoicing**: If monetizing Pro unlocks in India or globally, configure Google Play Merchant tax profile, GSTIN (if applicable), and bank payout details.
- **Keystore Backup**: Store your release `.jks` keystore and passwords securely outside the repository (already gitignored in `.gitignore`).
