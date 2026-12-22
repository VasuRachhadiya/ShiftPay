# Google Play Console — Data Safety & App Content Guide (ShiftPay)

> Verified against `com.shiftpay.calculator` (`android/app/src/main/AndroidManifest.xml`, `capacitor.config.ts`, `package.json`). Re-verify before submitting if you add new SDKs, backend services, or billing providers.

## App Identity

- **App Name:** ShiftPay
- **Package Name:** `com.shiftpay.calculator`
- **Target SDK:** API 37 (`minSdkVersion 26`)
- **Accounts / Backend:** None (100% local `localStorage` on device)
- **AI Features:** None

## URLs to Provide in Play Console

- **Privacy Policy URL:** `<PUBLIC_BASE_URL>/privacy-policy`
- **Delete Account URL:** Not required (no user accounts exist). Confirm `"App does not allow users to create an account"` under App Content → Account deletion.
- **Support / Grievance URL:** `<PUBLIC_BASE_URL>/grievance`

## Manifest Permissions Audit

| Permission | Source | Purpose | Dangerous Runtime Permission? |
| --- | --- | --- | --- |
| `android.permission.INTERNET` | App manifest & `@capacitor-community/admob` | Request AdMob ads & UMP consent forms | No |
| `android.permission.ACCESS_NETWORK_STATE` | `@capacitor-community/admob` | Check network before ad requests | No |
| `com.google.android.gms.permission.AD_ID` | Merged by Google Mobile Ads SDK (Android 13+) | Ad delivery, capping, fraud prevention | No (declare in Play Console Advertising ID section) |

> **Action in Play Console → App Content → Advertising ID:** Select **Yes**, and check **Advertising or marketing** and **Fraud prevention, security, and compliance** (if using AdMob on the Free tier).

## Data Safety Form Answers

- **Does your app collect or share any of the required user data types?**
  - **Yes** — strictly because the Free tier includes the Google Mobile Ads SDK (`@capacitor-community/admob`).
  - ShiftPay's own shift logs, pay rates, notes, and PDFs stay strictly **on-device** and are **not** collected or transmitted off-device by ShiftPay.
- **Is all of the user data collected by your app encrypted in transit?** **Yes** (Google Mobile Ads / UMP transmit over HTTPS/TLS).
- **Do you provide a way for users to request that their data be deleted?**
  - For ShiftPay app data: users delete immediately inside **Settings → Reset data**, **History → Delete**, or by uninstalling the app.

### Data Types Declared (due to Google Mobile Ads SDK on Free tier)

| Category | Data Type | Collected | Shared | Purpose | Required or Optional? |
| --- | --- | --- | --- | --- | --- |
| Location | Approximate location (derived from IP) | Yes (by AdMob SDK) | Yes (by AdMob SDK) | Advertising or marketing, Fraud prevention | Optional (depends on user consent / Pro tier) |
| App activity | App interactions (ad views/clicks) | Yes (by AdMob SDK) | Yes (by AdMob SDK) | Advertising or marketing, Fraud prevention | Optional |
| Device or other IDs | Advertising ID (`AD_ID`) | Yes (by AdMob SDK when permitted) | Yes (by AdMob SDK) | Advertising or marketing, Fraud prevention | Optional (respects consent / NPA) |
| App info and performance | Diagnostics (SDK crash/performance) | Yes (by AdMob SDK) | No / per Google Mobile Ads disclosure | Fraud prevention, Analytics (SDK operations) | Optional / AdMob standard |

> Cross-check these entries against Google's latest official [Play Data Safety guide for Google Mobile Ads SDK](https://developers.google.com/admob/android/privacy/play-data-disclosure) right before publishing, because SDK minor updates can change exact items.

## App Content Declarations Checklist

- **Ads:** Select **Yes, my app contains ads** (Free tier displays AdMob Banner & Rewarded ads).
- **Target Audience:** Select **18 and over** (workplace shift & paycheck calculator; not directed to children).
- **Financial Features:** Select **My app doesn't provide any financial features** (it is an offline calculator/logger, not banking, lending, crypto, or money transfer).
- **Government Apps / News / Health:** **No**.
- **In-App Purchases:** Once Play Billing is wired, mark **Yes** for the one-time Pro unlock (`₹149 / $2.99`).
