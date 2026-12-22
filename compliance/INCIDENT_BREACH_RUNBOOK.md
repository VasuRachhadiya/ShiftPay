# Security Incident & Data Breach Runbook — ShiftPay

> Review and customize contact details from `src/compliance/compliance.config.ts` before publishing. Note: ShiftPay currently has **no backend database or user accounts**; all shift logs reside strictly on the user's device. This runbook covers website/hosting compromises, malicious dependency/supply-chain releases, ad-SDK incidents, Play Console account compromises, or future backend breaches.

## Severity & Contacts

- **Incident Lead:** `TODO_LEGAL_NAME` (`TODO_SUPPORT_EMAIL@example.com`)
- **Grievance Officer (DPDP / IT Rules):** `TODO_GRIEVANCE_OFFICER_NAME` (`TODO_GRIEVANCE_EMAIL@example.com`)
- **India CERT-In Reporting:** https://www.cert-in.org.in / `incident@cert-in.org.in`
- **Data Protection Board of India:** Official portal notified under DPDP Act, 2023

---

## Timeline & Mandatory Deadlines

### Phase 1: Contain & Triage (`0 – 2 hours`)
1. Confirm scope: Which asset is affected (web host, CDN, Play Store build, GitHub repo, AdMob/Play Console, or future backend)?
2. Preserve evidence **without destroying logs**: snapshot server/CDN/CI/Play Console logs and retain for at least **180 days (CERT-In)** / **365 days** best practice.
3. Contain immediately: revoke compromised tokens/keys, pause affected deployments, roll back a malicious release, rotate Play/AdMob/CI credentials, and enable 2FA where missing.
4. Determine whether any **personal data** was accessed, exfiltrated, or altered (note: check `localStorage`/device impact vs. website/SDK impact).

### Phase 2: India CERT-In Reporting (`Within 6 hours` of noticing/being brought to notice)
Applicable to cyber incidents listed under CERT-In Directions (2022), including unauthorized access, data breach/leak, supply-chain/malicious code, identity theft, or website defacement:
1. Email `incident@cert-in.org.in` (using the official CERT-In Incident Reporting Form).
2. Include: affected domain/package (`com.shiftpay.calculator`), incident type, UTC/IST detection time, affected systems, indicators of compromise (IPs/hashes/versions), containment steps taken, and point of contact.
3. Record ticket/acknowledgment ID internally.

### Phase 3: Regulator & User Notification (`Within 72 hours`)
- **India DPDP Act, 2023 & Rules, 2025:** Notify the **Data Protection Board of India** (without delay / within 72h detailed follow-up) and **every affected Data Principal** if personal data breach is confirmed.
- **EU GDPR (Art. 33 / 34):** If EEA residents' personal data is impacted and poses a risk to rights/freedoms, notify the relevant Supervisory Authority within **72 hours** of awareness (and affected individuals without undue delay if high risk).
- **US State Laws / CCPA:** Follow state breach notification timelines (typically 30–60 days or without unreasonable delay).

### Phase 4: Remediation & Post-Mortem (`Within 7 days`)
1. Ship patched build (`npm.cmd run android:sync` + Play Console update; bump `policyVersion` if disclosures change).
2. Rotate all signing/API/CI credentials if exposed and audit `package-lock.json` / dependencies.
3. Publish brief status notice if users must update or clear cached web data.
4. Document root cause, timeline, and preventive controls.

---

## User Notification Email Template

```text
Subject: Important Security Notice Regarding ShiftPay

Hello,

We are writing to inform you of a security incident affecting ShiftPay
([web / Android version X.X]) identified on [DATE, TIME UTC/IST].

What happened:
[Brief plain-language description of the incident.]

What information was involved:
[State exact categories involved. Reminder: ShiftPay stores shift logs and
pay rates locally on your device and does not operate user accounts.]

What we have done:
[Containment, rollback, credential rotation, and patched version details.]

What you should do:
1. Update ShiftPay to version [X.Y] on Google Play / reload the web app.
2. [Any specific user action, e.g., ignore suspicious messages or clear cache.]

Contact & Grievance Officer:
[Grievance Officer Name] — [Grievance Officer Email]
Support: [Support Email]

You also have the right to raise a complaint with the Data Protection Board
of India (or your local data protection authority in the EEA/UK).

Sincerely,
[Legal Entity Name]
```
