// Legal templates should be reviewed by qualified counsel before commercial launch.
import { useState } from 'react';
import { ArrowLeft, CheckCircle2 } from 'lucide-react';
import {
  ANDROID_PERMISSIONS,
  COMPLIANCE_CONFIG,
  OPEN_SOURCE_LICENSES,
  SDK_INVENTORY,
  STORAGE_INVENTORY,
} from './compliance.config';
import { redactPII } from './security';

export const LEGAL_ROUTES = [
  { path: '/privacy-policy', label: 'Privacy Policy' },
  { path: '/terms', label: 'Terms' },
  { path: '/cookies', label: 'Cookies & Storage' },
  { path: '/grievance', label: 'Grievance' },
  { path: '/accessibility', label: 'Accessibility' },
  { path: '/licenses', label: 'Licenses' },
] as const;

export function isLegalRoute(path: string): boolean {
  return LEGAL_ROUTES.some((r) => r.path === path);
}

interface GrievanceRecord {
  ticketId: string;
  category: string;
  contact: string;
  summary: string;
  submittedAt: string;
}

const GRIEVANCE_KEY = 'shiftpay_grievances';

function loadGrievances(): GrievanceRecord[] {
  try {
    const raw = window.localStorage.getItem(GRIEVANCE_KEY);
    const parsed = raw ? (JSON.parse(raw) as unknown) : [];
    return Array.isArray(parsed) ? (parsed as GrievanceRecord[]) : [];
  } catch {
    return [];
  }
}

function saveGrievance(record: GrievanceRecord): void {
  try {
    const existing = loadGrievances();
    window.localStorage.setItem(
      GRIEVANCE_KEY,
      JSON.stringify([record, ...existing].slice(0, 20))
    );
  } catch {
    return;
  }
}

interface LegalPageProps {
  path: string;
  onBack: () => void;
  onOpenPrivacySettings: () => void;
  onNavigate: (path: string) => void;
}

export function LegalPage({
  path,
  onBack,
  onOpenPrivacySettings,
  onNavigate,
}: LegalPageProps) {
  const c = COMPLIANCE_CONFIG;

  return (
    <article className="space-y-4 pb-8">
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 text-xs font-semibold text-slate-800 hover:bg-slate-100 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100 dark:hover:bg-zinc-800"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to {c.appName}
        </button>
        <span className="text-[11px] font-medium text-slate-600 dark:text-zinc-400">
          v{c.policyVersion} · {c.effectiveDate}
        </span>
      </div>

      <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-4 text-xs leading-relaxed text-slate-700 shadow-sm dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300">
        {path === '/privacy-policy' && (
          <PrivacyPolicySection onOpenPrivacySettings={onOpenPrivacySettings} onNavigate={onNavigate} />
        )}
        {path === '/terms' && <TermsSection />}
        {path === '/cookies' && <CookiesSection onOpenPrivacySettings={onOpenPrivacySettings} />}
        {path === '/grievance' && <GrievanceSection />}
        {path === '/accessibility' && <AccessibilitySection />}
        {path === '/licenses' && <LicensesSection />}
      </div>
    </article>
  );
}

function SectionHeading({ children }: { children: React.ReactNode }) {
  return (
    <h3 className="pt-2 text-xs font-bold uppercase tracking-wide text-slate-900 dark:text-zinc-100">
      {children}
    </h3>
  );
}

function PrivacyPolicySection({
  onOpenPrivacySettings,
  onNavigate,
}: {
  onOpenPrivacySettings: () => void;
  onNavigate: (path: string) => void;
}) {
  const c = COMPLIANCE_CONFIG;
  return (
    <>
      <h2 className="text-base font-bold text-slate-900 dark:text-zinc-50">
        Privacy Policy
      </h2>
      <p>
        This Privacy Policy explains how <strong>{c.legalEntityName}</strong> ({c.registeredLocation}) operates{' '}
        <strong>{c.appName}</strong> ({c.platform}) in accordance with the India Digital Personal Data Protection
        (DPDP) Act, 2023 &amp; Rules, 2025, EU GDPR/ePrivacy, and US CCPA/CPRA.
      </p>

      <SectionHeading>1. Data We Process (Actual Inventory)</SectionHeading>
      <p>
        {c.appName} does <strong>not</strong> use user accounts, logins, cloud databases, analytics pixels, or AI
        processing. All shift logs, pay rates, presets, and preferences remain strictly in local device storage
        (<code>localStorage</code>).
      </p>
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left text-[11px]">
          <thead>
            <tr className="border-b border-slate-200 dark:border-zinc-700">
              <th className="py-1.5 pr-2 font-semibold text-slate-900 dark:text-zinc-100">Key / Cache</th>
              <th className="py-1.5 pr-2 font-semibold text-slate-900 dark:text-zinc-100">Purpose</th>
              <th className="py-1.5 font-semibold text-slate-900 dark:text-zinc-100">Retention</th>
            </tr>
          </thead>
          <tbody>
            {STORAGE_INVENTORY.map((item) => (
              <tr key={item.name} className="border-b border-slate-100 dark:border-zinc-800">
                <td className="py-1.5 pr-2 font-mono text-[10px] text-slate-900 dark:text-zinc-100">{item.name}</td>
                <td className="py-1.5 pr-2">{item.purpose}</td>
                <td className="py-1.5">{item.retention}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <SectionHeading>2. Third-Party SDKs &amp; Advertising</SectionHeading>
      {SDK_INVENTORY.map((sdk) => (
        <div key={sdk.name} className="rounded-xl bg-slate-50 p-2.5 dark:bg-zinc-800/60">
          <p className="font-semibold text-slate-900 dark:text-zinc-100">
            {sdk.name} — {sdk.provider}
          </p>
          <p className="mt-0.5">{sdk.purpose}</p>
          <p className="mt-0.5 text-[11px] text-slate-600 dark:text-zinc-400">
            <strong>Data:</strong> {sdk.dataProcessed}
          </p>
          <p className="mt-0.5 text-[11px] text-slate-600 dark:text-zinc-400">
            <strong>Active when:</strong> {sdk.activeWhen}
          </p>
        </div>
      ))}

      <SectionHeading>3. Android Permissions</SectionHeading>
      <ul className="list-disc space-y-1 pl-4">
        {ANDROID_PERMISSIONS.map((p) => (
          <li key={p.permission}>
            <code className="text-[10px] font-semibold">{p.permission}</code> — {p.purpose}
          </li>
        ))}
      </ul>

      <SectionHeading>4. Your Privacy Rights &amp; Consent Withdrawal</SectionHeading>
      <p>
        Under the DPDP Act, GDPR, and CCPA/CPRA, you may access, export (CSV/PDF), correct, or delete your local
        records at any time directly inside {c.appName} (Settings → Reset data or History → Edit/Delete). You can
        withdraw optional advertising consent anytime via{' '}
        <button
          type="button"
          onClick={onOpenPrivacySettings}
          className="font-semibold text-emerald-800 underline dark:text-emerald-300"
        >
          Privacy &amp; Consent Settings
        </button>
        . Global Privacy Control (GPC) signals are honored automatically on web.
      </p>

      <SectionHeading>5. Children&apos;s Privacy</SectionHeading>
      <p>
        {c.appName} is a workplace shift and paycheck calculator not intended for children under 13 (or under 18
        without verifiable parental authorization under India&apos;s DPDP Act). No accounts are created and no
        targeted profiling is performed on minors.
      </p>

      <SectionHeading>6. Grievance Officer &amp; Regulatory Complaints</SectionHeading>
      <p>
        Grievance Officer: <strong>{c.grievanceOfficerName}</strong> ({c.grievanceOfficerEmail}) · Support:{' '}
        <a href={`mailto:${c.supportEmail}`} className="underline">
          {c.supportEmail}
        </a>
        . Submit a request via{' '}
        <button
          type="button"
          onClick={() => onNavigate('/grievance')}
          className="font-semibold text-emerald-800 underline dark:text-emerald-300"
        >
          Grievance Redressal
        </button>
        . In India, you also have the right to lodge a complaint with the <strong>Data Protection Board of India</strong>{' '}
        (DPDP Act, 2023) after exhausting grievance redressal; EEA/UK residents may contact their local supervisory
        authority.
      </p>
    </>
  );
}

function TermsSection() {
  const c = COMPLIANCE_CONFIG;
  return (
    <>
      <h2 className="text-base font-bold text-slate-900 dark:text-zinc-50">
        Terms of Service
      </h2>
      <p>
        These Terms govern use of <strong>{c.appName}</strong>, provided by <strong>{c.legalEntityName}</strong> (
        {c.registeredLocation}).
      </p>

      <SectionHeading>1. Purpose &amp; Calculation Disclaimer</SectionHeading>
      <p>
        {c.appName} provides estimates for personal shift tracking, overtime, night bonus, holiday pay, and PDF/CSV
        payslip summaries. Always verify final payroll, tax deductions, and statutory entitlements against your
        employer&apos;s official records.
      </p>

      <SectionHeading>2. Acceptable Use</SectionHeading>
      <p>
        Do not misuse the app, attempt to bypass platform security or ad-serving controls, or use exported payslips
        to forge official employer payroll documents.
      </p>

      <SectionHeading>3. Pro Unlock &amp; Payments</SectionHeading>
      <p>
        ShiftPay Pro is planned as a one-time unlock ({c.proPriceDisplay}) via official app-store billing (Google Play
        Billing / RevenueCat) with no raw payment card details collected or stored by {c.appName}. If recurring
        subscriptions are ever introduced in the future, cancellation will be managed directly through Google Play
        Subscriptions.
      </p>

      <SectionHeading>4. Intellectual Property &amp; Copyright / DMCA</SectionHeading>
      <p>
        All app code, branding, and UI assets remain the property of {c.legalEntityName} (excluding open-source
        libraries listed on the Licenses page). To report copyright infringement or submit a DMCA takedown notice,
        email{' '}
        <a href={`mailto:${c.supportEmail}`} className="underline">
          {c.supportEmail}
        </a>{' '}
        with identification of the copyrighted work, the allegedly infringing material, and your contact details.
      </p>

      <SectionHeading>5. Limitation of Liability &amp; Governing Law</SectionHeading>
      <p>
        To the extent permitted by law, {c.appName} is provided &ldquo;as is&rdquo; without warranties of accuracy or
        availability, and liability is limited to the amount paid (if any) for the app in the preceding 12 months.
        These Terms are governed by the laws of India, with jurisdiction at {c.registeredLocation}.
      </p>
    </>
  );
}

function CookiesSection({ onOpenPrivacySettings }: { onOpenPrivacySettings: () => void }) {
  return (
    <>
      <h2 className="text-base font-bold text-slate-900 dark:text-zinc-50">
        Cookies &amp; Device Storage Notice
      </h2>
      <p>
        <strong>HTTP / JavaScript Cookies used:</strong> None. {COMPLIANCE_CONFIG.appName} does not set or read{' '}
        <code>document.cookie</code>.
      </p>
      <p>Instead, the app uses only the following essential device storage entries and offline cache:</p>
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left text-[11px]">
          <thead>
            <tr className="border-b border-slate-200 dark:border-zinc-700">
              <th className="py-1.5 pr-2 font-semibold text-slate-900 dark:text-zinc-100">Name</th>
              <th className="py-1.5 pr-2 font-semibold text-slate-900 dark:text-zinc-100">Type</th>
              <th className="py-1.5 pr-2 font-semibold text-slate-900 dark:text-zinc-100">Category</th>
              <th className="py-1.5 font-semibold text-slate-900 dark:text-zinc-100">Purpose</th>
            </tr>
          </thead>
          <tbody>
            {STORAGE_INVENTORY.map((item) => (
              <tr key={item.name} className="border-b border-slate-100 dark:border-zinc-800">
                <td className="py-1.5 pr-2 font-mono text-[10px] text-slate-900 dark:text-zinc-100">{item.name}</td>
                <td className="py-1.5 pr-2">{item.type}</td>
                <td className="py-1.5 pr-2">{item.category}</td>
                <td className="py-1.5">{item.purpose}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <SectionHeading>Third-Party Advertising SDK</SectionHeading>
      <p>
        In the native Android Free tier, <strong>@capacitor-community/admob</strong> (Google Mobile Ads SDK / UMP)
        may use device storage or the Android Advertising ID when permitted. You can change or withdraw personalized
        ad consent anytime via{' '}
        <button
          type="button"
          onClick={onOpenPrivacySettings}
          className="font-semibold text-emerald-800 underline dark:text-emerald-300"
        >
          Privacy &amp; Consent Settings
        </button>
        .
      </p>
    </>
  );
}

function GrievanceSection() {
  const c = COMPLIANCE_CONFIG;
  const [category, setCategory] = useState('Privacy / Data Rights');
  const [contact, setContact] = useState('');
  const [summary, setSummary] = useState('');
  const [ticket, setTicket] = useState<GrievanceRecord | null>(null);
  const [recent] = useState<GrievanceRecord[]>(() => loadGrievances());

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!summary.trim()) return;
    const id = `SP-GRV-${Date.now().toString(36).toUpperCase().slice(-6)}`;
    const safeContact = String(redactPII(contact.trim()));
    const record: GrievanceRecord = {
      ticketId: id,
      category,
      contact: safeContact ? 'Provided (redacted in local receipt)' : 'Not provided',
      summary: summary.trim().slice(0, 500),
      submittedAt: new Date().toISOString(),
    };
    saveGrievance(record);
    setTicket(record);
    setContact('');
    setSummary('');
  }

  return (
    <>
      <h2 className="text-base font-bold text-slate-900 dark:text-zinc-50">
        Grievance Redressal
      </h2>
      <div className="rounded-xl bg-slate-50 p-3 dark:bg-zinc-800/60">
        <p className="font-semibold text-slate-900 dark:text-zinc-100">
          Grievance Officer: {c.grievanceOfficerName}
        </p>
        <p>
          Email:{' '}
          <a href={`mailto:${c.grievanceOfficerEmail}`} className="underline">
            {c.grievanceOfficerEmail}
          </a>
        </p>
        <p className="mt-1 text-[11px] text-slate-600 dark:text-zinc-400">
          <strong>SLAs:</strong> {c.sla.acknowledgmentHours}-hour acknowledgment ·{' '}
          {c.sla.consumerProtectionDays}-day resolution (India Consumer Protection Rules / GDPR) ·{' '}
          {c.sla.dpdpDays}-day maximum (India DPDP Act).
        </p>
      </div>

      {ticket && (
        <div className="flex items-start gap-2 rounded-xl border border-emerald-300 bg-emerald-50 p-3 text-emerald-900 dark:border-emerald-700 dark:bg-emerald-950/50 dark:text-emerald-200">
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
          <div>
            <p className="font-bold">Ticket Created: {ticket.ticketId}</p>
            <p className="text-[11px]">
              Saved locally on this device while offline. Once published, email your Ticket ID to{' '}
              <strong>{c.grievanceOfficerEmail}</strong> so our Grievance Officer can respond within{' '}
              {c.sla.acknowledgmentHours} hours.
            </p>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-2.5">
        <label className="block space-y-1">
          <span className="text-[11px] font-semibold text-slate-800 dark:text-zinc-200">
            Category
          </span>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-xs text-slate-900 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100"
          >
            <option>Privacy / Data Rights</option>
            <option>Ads / Consent Issue</option>
            <option>Billing / Pro Unlock</option>
            <option>Accessibility Feedback</option>
            <option>Copyright / DMCA</option>
            <option>Other</option>
          </select>
        </label>
        <label className="block space-y-1">
          <span className="text-[11px] font-semibold text-slate-800 dark:text-zinc-200">
            Reply email (optional, not stored raw locally)
          </span>
          <input
            type="email"
            value={contact}
            onChange={(e) => setContact(e.target.value)}
            placeholder="you@example.com"
            className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-xs text-slate-900 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100"
          />
        </label>
        <label className="block space-y-1">
          <span className="text-[11px] font-semibold text-slate-800 dark:text-zinc-200">
            Issue description
          </span>
          <textarea
            required
            rows={3}
            maxLength={500}
            value={summary}
            onChange={(e) => setSummary(e.target.value)}
            placeholder="Describe your concern..."
            className="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-xs text-slate-900 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100"
          />
        </label>
        <button
          type="submit"
          className="flex h-10 w-full items-center justify-center rounded-xl bg-emerald-700 text-xs font-semibold text-white hover:bg-emerald-800 dark:bg-emerald-800 dark:hover:bg-emerald-700"
        >
          Submit Grievance &amp; Generate Ticket ID
        </button>
      </form>

      {recent.length > 0 && (
        <div className="space-y-1.5 border-t border-slate-200 pt-2 dark:border-zinc-800">
          <p className="text-[11px] font-semibold text-slate-800 dark:text-zinc-200">
            Recent local receipts ({recent.length})
          </p>
          <ul className="space-y-1">
            {recent.slice(0, 3).map((r) => (
              <li
                key={r.ticketId}
                className="flex items-center justify-between text-[11px] text-slate-600 dark:text-zinc-400"
              >
                <span className="font-mono font-semibold text-slate-800 dark:text-zinc-200">
                  {r.ticketId}
                </span>
                <span>{r.category}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </>
  );
}

function AccessibilitySection() {
  const c = COMPLIANCE_CONFIG;
  return (
    <>
      <h2 className="text-base font-bold text-slate-900 dark:text-zinc-50">
        Accessibility Statement
      </h2>
      <p>
        {c.appName} aims to conform to <strong>WCAG 2.1 Level AA</strong>, aligned with US ADA and European
        Accessibility Act (EAA) expectations.
      </p>
      <ul className="list-disc space-y-1 pl-4">
        <li>Semantic HTML landmarks (<code>&lt;header&gt;</code>, <code>&lt;main&gt;</code>, <code>&lt;nav&gt;</code>, <code>&lt;footer&gt;</code>) and <code>&lt;html lang=&quot;en&quot;&gt;</code>.</li>
        <li>Keyboard navigation with visible <code>:focus-visible</code> indicators and Escape key dialog dismissal.</li>
        <li>Associated form labels and <code>aria-label</code> descriptions on icon-only controls.</li>
        <li>Minimum 4.5:1 text contrast checked across both Light and Dark themes.</li>
      </ul>
      <p>
        If you encounter an accessibility barrier, contact{' '}
        <a href={`mailto:${c.supportEmail}`} className="underline">
          {c.supportEmail}
        </a>
        .
      </p>
    </>
  );
}

function LicensesSection() {
  return (
    <>
      <h2 className="text-base font-bold text-slate-900 dark:text-zinc-50">
        Open-Source Licenses
      </h2>
      <p>
        Generated from the installed packages in <code>package.json</code> / <code>node_modules</code>.
      </p>
      <ul className="divide-y divide-slate-100 dark:divide-zinc-800">
        {OPEN_SOURCE_LICENSES.map((pkg) => (
          <li key={pkg.name} className="flex items-start justify-between gap-3 py-2">
            <div className="min-w-0">
              <p className="truncate font-mono text-[11px] font-semibold text-slate-900 dark:text-zinc-100">
                {pkg.name}@{pkg.version}
                {pkg.dev ? ' (dev)' : ''}
              </p>
              <p className="text-[10px] text-slate-600 dark:text-zinc-400">
                {pkg.author || 'Contributors'}
              </p>
            </div>
            <span className="shrink-0 rounded-md bg-slate-100 px-2 py-0.5 text-[10px] font-semibold text-slate-800 dark:bg-zinc-800 dark:text-zinc-200">
              {pkg.license}
            </span>
          </li>
        ))}
      </ul>
    </>
  );
}

interface LegalFooterProps {
  onNavigate: (path: string) => void;
  onOpenPrivacySettings: () => void;
}

export function LegalFooter({ onNavigate, onOpenPrivacySettings }: LegalFooterProps) {
  return (
    <footer className="mt-6 border-t border-slate-200 pt-4 pb-2 text-center dark:border-zinc-800">
      <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1.5 text-[11px] font-medium text-slate-600 dark:text-zinc-400">
        {LEGAL_ROUTES.map((route) => (
          <button
            key={route.path}
            type="button"
            onClick={() => onNavigate(route.path)}
            className="hover:text-emerald-800 hover:underline dark:hover:text-emerald-300"
          >
            {route.label}
          </button>
        ))}
        <button
          type="button"
          onClick={onOpenPrivacySettings}
          className="font-semibold text-emerald-800 hover:underline dark:text-emerald-300"
        >
          Your Privacy Choices
        </button>
      </div>
      <p className="mt-2 text-[10px] text-slate-600 dark:text-zinc-400">
        {COMPLIANCE_CONFIG.appName} · {COMPLIANCE_CONFIG.legalEntityName}
      </p>
    </footer>
  );
}
