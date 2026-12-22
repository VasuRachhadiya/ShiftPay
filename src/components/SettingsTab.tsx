import { useState } from 'react';
import { Crown, Lock, Moon, Plus, ShieldCheck, Star, Sun, Trash2 } from 'lucide-react';
import type { JobProfile, Settings, ShiftPreset, Theme } from '../types';
import { createId } from '../utils/calculator';
import { createDefaultJob, FREE_MAX_JOBS, MAX_PRESETS } from '../utils/storage';
import { LEGAL_ROUTES } from '../compliance/LegalPages';

interface SettingsTabProps {
  settings: Settings;
  shiftCount: number;
  onUpdateSettings: (next: Settings) => void;
  onResetAll: () => void;
  onOpenUpgrade: () => void;
  onOpenPrivacySettings: () => void;
  onNavigate: (path: string) => void;
}

const CURRENCIES = ['₹', '$', '£', '€', '¥', 'A$', 'C$'];

function toNum(raw: string, fallback = 0): number {
  const n = Number(raw);
  return Number.isFinite(n) && n >= 0 ? n : fallback;
}

export function SettingsTab({
  settings,
  shiftCount,
  onUpdateSettings,
  onResetAll,
  onOpenUpgrade,
  onOpenPrivacySettings,
  onNavigate,
}: SettingsTabProps) {
  const [confirmReset, setConfirmReset] = useState(false);

  const canAddJob = settings.isPro || settings.jobs.length < FREE_MAX_JOBS;
  const canAddPreset = settings.presets.length < MAX_PRESETS;

  function setTheme(theme: Theme) {
    onUpdateSettings({ ...settings, theme });
  }

  function setCurrency(currency: string) {
    onUpdateSettings({ ...settings, currency: currency.slice(0, 4) });
  }

  function togglePro() {
    const nextPro = !settings.isPro;
    const jobs = nextPro ? settings.jobs : settings.jobs.slice(0, FREE_MAX_JOBS);
    const activeJobId = jobs.some((j) => j.id === settings.activeJobId)
      ? settings.activeJobId
      : jobs[0].id;
    onUpdateSettings({ ...settings, isPro: nextPro, jobs, activeJobId });
  }

  function updateJob(id: string, patch: Partial<JobProfile>) {
    onUpdateSettings({
      ...settings,
      jobs: settings.jobs.map((j) => (j.id === id ? { ...j, ...patch } : j)),
    });
  }

  function addJob() {
    if (!canAddJob) return;
    const newJob = createDefaultJob(createId(), `Job ${settings.jobs.length + 1}`);
    onUpdateSettings({
      ...settings,
      jobs: [...settings.jobs, newJob],
    });
  }

  function removeJob(id: string) {
    if (settings.jobs.length <= 1) return;
    const jobs = settings.jobs.filter((j) => j.id !== id);
    const activeJobId =
      settings.activeJobId === id ? jobs[0].id : settings.activeJobId;
    onUpdateSettings({ ...settings, jobs, activeJobId });
  }

  function updatePreset(id: string, patch: Partial<ShiftPreset>) {
    onUpdateSettings({
      ...settings,
      presets: settings.presets.map((p) => (p.id === id ? { ...p, ...patch } : p)),
    });
  }

  function addPreset() {
    if (!canAddPreset) return;
    const next: ShiftPreset = {
      id: createId(),
      name: `Preset ${settings.presets.length + 1}`,
      startTime: '09:00',
      endTime: '17:30',
      breakMinutes: 30,
      isHoliday: false,
    };
    onUpdateSettings({ ...settings, presets: [...settings.presets, next] });
  }

  function removePreset(id: string) {
    onUpdateSettings({
      ...settings,
      presets: settings.presets.filter((p) => p.id !== id),
    });
  }

  return (
    <div className="space-y-4">
      <section className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
        <h2 className="text-sm font-semibold text-slate-900 dark:text-zinc-100">
          Appearance
        </h2>
        <div className="mt-3 grid grid-cols-2 gap-2 rounded-xl bg-slate-100 p-1 dark:bg-zinc-800">
          <button
            type="button"
            onClick={() => setTheme('light')}
            className={`flex items-center justify-center gap-2 rounded-lg py-2 text-sm font-medium transition ${
              settings.theme === 'light'
                ? 'bg-white text-slate-900 shadow-sm dark:bg-zinc-700 dark:text-white'
                : 'text-slate-500 hover:text-slate-700 dark:text-zinc-400 dark:hover:text-zinc-200'
            }`}
          >
            <Sun className="h-4 w-4" />
            Light
          </button>
          <button
            type="button"
            onClick={() => setTheme('dark')}
            className={`flex items-center justify-center gap-2 rounded-lg py-2 text-sm font-medium transition ${
              settings.theme === 'dark'
                ? 'bg-white text-slate-900 shadow-sm dark:bg-zinc-900 dark:text-white'
                : 'text-slate-500 hover:text-slate-700 dark:text-zinc-400 dark:hover:text-zinc-200'
            }`}
          >
            <Moon className="h-4 w-4" />
            Dark
          </button>
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
        <h2 className="text-sm font-semibold text-slate-900 dark:text-zinc-100">
          Currency symbol
        </h2>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {CURRENCIES.map((symbol) => {
            const active = settings.currency === symbol;
            return (
              <button
                key={symbol}
                type="button"
                onClick={() => setCurrency(symbol)}
                className={`min-w-[2.5rem] rounded-xl border px-3 py-1.5 text-sm font-semibold transition ${
                  active
                    ? 'border-emerald-600 bg-emerald-50 text-emerald-800 dark:border-emerald-500 dark:bg-emerald-500/15 dark:text-emerald-300'
                    : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-300 dark:hover:bg-zinc-700'
                }`}
              >
                {symbol}
              </button>
            );
          })}
          <input
            type="text"
            value={settings.currency}
            onChange={(e) => setCurrency(e.target.value)}
            maxLength={4}
            aria-label="Custom currency symbol"
            placeholder="Custom"
            className="w-20 rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-center text-sm font-semibold text-slate-900 outline-none focus:border-emerald-500 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100"
          />
        </div>
      </section>

      <section className="space-y-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
        <div className="flex items-center justify-between gap-2">
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-sm font-semibold text-slate-900 dark:text-zinc-100">
                Job profiles
              </h2>
              <span
                className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                  settings.isPro
                    ? 'bg-amber-100 text-amber-800 dark:bg-amber-500/20 dark:text-amber-300'
                    : 'bg-slate-100 text-slate-600 dark:bg-zinc-800 dark:text-zinc-300'
                }`}
              >
                {settings.isPro ? `Pro · ${settings.jobs.length}` : 'Free · 1 max'}
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={addJob}
            className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
              canAddJob
                ? 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100 dark:bg-emerald-500/15 dark:text-emerald-300'
                : 'bg-amber-50 text-amber-800 dark:bg-amber-500/15 dark:text-amber-300'
            }`}
          >
            {canAddJob ? (
              <Plus className="h-3.5 w-3.5" />
            ) : (
              <Lock className="h-3 w-3" />
            )}
            Add job
          </button>
        </div>

        {!settings.isPro ? (
          <div className="flex flex-col gap-2 rounded-xl border border-amber-200/80 bg-amber-50/70 p-3 dark:border-amber-500/30 dark:bg-amber-500/10">
            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="flex items-center gap-1 text-xs font-semibold text-amber-900 dark:text-amber-200">
                  <Crown className="h-3.5 w-3.5 shrink-0" />
                  Unlimited jobs with Pro
                </p>
                <p className="text-[11px] text-amber-700 dark:text-amber-300/80">
                  No ads, clean PDFs, CSV export & unlimited profiles
                </p>
              </div>
              <button
                type="button"
                onClick={onOpenUpgrade}
                className="shrink-0 rounded-lg bg-amber-600 px-2.5 py-1.5 text-xs font-semibold text-white transition active:scale-95 hover:bg-amber-700"
              >
                Upgrade
              </button>
            </div>
            <button
              type="button"
              onClick={togglePro}
              className="self-start rounded-md bg-white/80 px-2 py-0.5 text-[10px] font-semibold text-amber-800 ring-1 ring-amber-200 dark:bg-zinc-900 dark:text-amber-300 dark:ring-amber-500/30"
            >
              Dev toggle: Enable Pro locally
            </button>
          </div>
        ) : (
          <div className="flex items-center justify-between rounded-xl border border-amber-200/80 bg-amber-50/60 px-3 py-2 dark:border-amber-500/30 dark:bg-amber-500/10">
            <span className="flex items-center gap-1.5 text-xs font-semibold text-amber-900 dark:text-amber-200">
              <Crown className="h-3.5 w-3.5" />
              Pro active (dev mode)
            </span>
            <button
              type="button"
              onClick={togglePro}
              className="rounded-lg bg-white/80 px-2 py-1 text-[11px] font-medium text-amber-900 dark:bg-zinc-900 dark:text-amber-200"
            >
              Switch to Free
            </button>
          </div>
        )}

        <div className="space-y-3">
          {settings.jobs.map((job) => {
            const isDefault = settings.activeJobId === job.id;
            return (
              <div
                key={job.id}
                className="space-y-3 rounded-xl border border-slate-200/80 bg-slate-50/70 p-3 dark:border-zinc-800 dark:bg-zinc-800/50"
              >
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateSettings({ ...settings, activeJobId: job.id })
                    }
                    className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg transition ${
                      isDefault
                        ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-500/20 dark:text-emerald-400'
                        : 'text-slate-400 hover:bg-slate-200/70 dark:text-zinc-500 dark:hover:bg-zinc-700'
                    }`}
                    aria-label={`Set ${job.name} active`}
                    title="Active job"
                  >
                    <Star className={`h-4 w-4 ${isDefault ? 'fill-current' : ''}`} />
                  </button>
                  <input
                    type="text"
                    value={job.name}
                    onChange={(e) => updateJob(job.id, { name: e.target.value })}
                    maxLength={28}
                    aria-label="Job name"
                    className="min-w-0 flex-1 rounded-lg border border-transparent bg-transparent px-2 py-1 text-sm font-semibold text-slate-900 outline-none focus:border-emerald-500 focus:bg-white dark:text-zinc-100 dark:focus:bg-zinc-900"
                  />
                  <button
                    type="button"
                    onClick={() => removeJob(job.id)}
                    disabled={settings.jobs.length <= 1}
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 disabled:opacity-30 dark:text-zinc-500 dark:hover:bg-rose-500/15 dark:hover:text-rose-400"
                    aria-label={`Delete ${job.name}`}
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <label className="space-y-1">
                    <span className="text-[11px] font-medium text-slate-500 dark:text-zinc-400">
                      Base rate ({settings.currency}/h)
                    </span>
                    <input
                      type="number"
                      min={0}
                      step="0.01"
                      value={job.hourlyRate}
                      onChange={(e) =>
                        updateJob(job.id, { hourlyRate: toNum(e.target.value) })
                      }
                      className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-sm font-semibold tabular-nums text-slate-900 outline-none focus:border-emerald-500 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="text-[11px] font-medium text-slate-500 dark:text-zinc-400">
                      Standard hrs / day
                    </span>
                    <input
                      type="number"
                      min={0}
                      max={24}
                      step="0.5"
                      value={job.standardDailyHours}
                      onChange={(e) =>
                        updateJob(job.id, {
                          standardDailyHours: Math.min(24, toNum(e.target.value)),
                        })
                      }
                      className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-sm font-semibold tabular-nums text-slate-900 outline-none focus:border-emerald-500 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="text-[11px] font-medium text-slate-500 dark:text-zinc-400">
                      Overtime multiplier
                    </span>
                    <input
                      type="number"
                      min={1}
                      step="0.1"
                      value={job.overtimeMultiplier}
                      onChange={(e) =>
                        updateJob(job.id, {
                          overtimeMultiplier: toNum(e.target.value, 1),
                        })
                      }
                      className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-sm font-semibold tabular-nums text-slate-900 outline-none focus:border-emerald-500 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="text-[11px] font-medium text-slate-500 dark:text-zinc-400">
                      Holiday / Double (x)
                    </span>
                    <input
                      type="number"
                      min={1}
                      step="0.1"
                      value={job.holidayMultiplier}
                      onChange={(e) =>
                        updateJob(job.id, {
                          holidayMultiplier: toNum(e.target.value, 1),
                        })
                      }
                      className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-sm font-semibold tabular-nums text-slate-900 outline-none focus:border-emerald-500 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
                    />
                  </label>
                  <label className="col-span-2 space-y-1">
                    <span className="text-[11px] font-medium text-slate-500 dark:text-zinc-400">
                      Night bonus ({settings.currency}/h · 10 PM to 6 AM)
                    </span>
                    <input
                      type="number"
                      min={0}
                      step="0.01"
                      value={job.nightBonusPerHour}
                      onChange={(e) =>
                        updateJob(job.id, {
                          nightBonusPerHour: toNum(e.target.value),
                        })
                      }
                      className="w-full rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-sm font-semibold tabular-nums text-slate-900 outline-none focus:border-emerald-500 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
                    />
                  </label>
                </div>
              </div>
            );
          })}
        </div>
        <p className="text-xs text-slate-500 dark:text-zinc-400">
          Past shifts keep the rates they were logged with.
        </p>
      </section>

      <section className="space-y-3 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-zinc-100">
            Quick shift presets{' '}
            <span className="text-xs font-normal text-slate-600 dark:text-zinc-400">
              ({settings.presets.length}/{MAX_PRESETS})
            </span>
          </h2>
          {canAddPreset && (
            <button
              type="button"
              onClick={addPreset}
              className="inline-flex items-center gap-1 rounded-lg bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700 transition hover:bg-emerald-100 dark:bg-emerald-500/15 dark:text-emerald-300"
            >
              <Plus className="h-3.5 w-3.5" />
              Add preset
            </button>
          )}
        </div>

        <div className="space-y-2.5">
          {settings.presets.map((preset) => (
            <div
              key={preset.id}
              className="space-y-2 rounded-xl border border-slate-200/80 bg-slate-50/70 p-3 dark:border-zinc-800 dark:bg-zinc-800/50"
            >
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  value={preset.name}
                  onChange={(e) =>
                    updatePreset(preset.id, { name: e.target.value })
                  }
                  maxLength={20}
                  aria-label="Preset name"
                  className="min-w-0 flex-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-sm font-semibold text-slate-900 outline-none focus:border-emerald-500 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
                />
                <button
                  type="button"
                  onClick={() => removePreset(preset.id)}
                  className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-400 transition hover:bg-rose-50 hover:text-rose-600 dark:text-zinc-500 dark:hover:bg-rose-500/15 dark:hover:text-rose-400"
                  aria-label={`Remove ${preset.name}`}
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
              <div className="grid grid-cols-3 gap-2">
                <label className="space-y-0.5">
                  <span className="text-[10px] text-slate-500 dark:text-zinc-400">
                    Start
                  </span>
                  <input
                    type="time"
                    value={preset.startTime}
                    onChange={(e) =>
                      updatePreset(preset.id, { startTime: e.target.value })
                    }
                    className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs tabular-nums text-slate-900 outline-none focus:border-emerald-500 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
                  />
                </label>
                <label className="space-y-0.5">
                  <span className="text-[10px] text-slate-500 dark:text-zinc-400">
                    End
                  </span>
                  <input
                    type="time"
                    value={preset.endTime}
                    onChange={(e) =>
                      updatePreset(preset.id, { endTime: e.target.value })
                    }
                    className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs tabular-nums text-slate-900 outline-none focus:border-emerald-500 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
                  />
                </label>
                <label className="space-y-0.5">
                  <span className="text-[10px] text-slate-500 dark:text-zinc-400">
                    Break (m)
                  </span>
                  <input
                    type="number"
                    min={0}
                    max={600}
                    value={preset.breakMinutes}
                    onChange={(e) =>
                      updatePreset(preset.id, {
                        breakMinutes: Math.round(toNum(e.target.value)),
                      })
                    }
                    className="w-full rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs tabular-nums text-slate-900 outline-none focus:border-emerald-500 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-100"
                  />
                </label>
              </div>
              <button
                type="button"
                onClick={() =>
                  updatePreset(preset.id, { isHoliday: !preset.isHoliday })
                }
                className={`rounded-lg border px-2.5 py-1 text-[11px] font-semibold transition ${
                  preset.isHoliday
                    ? 'border-rose-300 bg-rose-50 text-rose-700 dark:border-rose-500/40 dark:bg-rose-500/15 dark:text-rose-300'
                    : 'border-slate-200 bg-white text-slate-500 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-400'
                }`}
              >
                {preset.isHoliday ? 'Holiday / Double Pay: ON' : 'Holiday / Double Pay: OFF'}
              </button>
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-2.5 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
        <div className="flex items-center gap-2">
          <ShieldCheck className="h-4 w-4 text-emerald-700 dark:text-emerald-400" />
          <h2 className="text-sm font-semibold text-slate-900 dark:text-zinc-100">
            Privacy &amp; Legal
          </h2>
        </div>
        <button
          type="button"
          onClick={onOpenPrivacySettings}
          className="flex h-10 w-full items-center justify-between rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs font-semibold text-slate-900 transition hover:bg-slate-100 dark:border-zinc-700 dark:bg-zinc-800 dark:text-zinc-100 dark:hover:bg-zinc-700"
        >
          <span>Privacy &amp; Consent Settings</span>
          <span className="text-[11px] font-medium text-emerald-700 dark:text-emerald-400">
            Manage
          </span>
        </button>
        <div className="flex flex-wrap gap-1.5">
          {LEGAL_ROUTES.map((route) => (
            <button
              key={route.path}
              type="button"
              onClick={() => onNavigate(route.path)}
              className="rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-medium text-slate-700 hover:bg-slate-50 dark:border-zinc-700 dark:bg-zinc-800/70 dark:text-zinc-300 dark:hover:bg-zinc-800"
            >
              {route.label}
            </button>
          ))}
        </div>
        <div className="flex items-center justify-between border-t border-slate-100 pt-2.5 dark:border-zinc-800">
          <span className="text-[11px] text-slate-600 dark:text-zinc-400">
            Pro is a one-time unlock (no recurring billing).
          </span>
          <button
            type="button"
            onClick={onOpenUpgrade}
            className="text-[11px] font-semibold text-emerald-700 hover:underline dark:text-emerald-400"
          >
            Manage / Restore
          </button>
        </div>
      </section>

      <section className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm dark:border-zinc-800 dark:bg-zinc-900">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-semibold text-slate-900 dark:text-zinc-100">
              Local storage
            </h2>
            <p className="text-xs text-slate-500 dark:text-zinc-400">
              {shiftCount} {shiftCount === 1 ? 'shift' : 'shifts'} saved on this device
            </p>
          </div>
          {confirmReset ? (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  onResetAll();
                  setConfirmReset(false);
                }}
                className="rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white"
              >
                Confirm
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="rounded-lg bg-slate-100 px-2.5 py-1.5 text-xs font-medium text-slate-600 dark:bg-zinc-800 dark:text-zinc-300"
              >
                Cancel
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="rounded-lg border border-rose-200 px-3 py-1.5 text-xs font-semibold text-rose-600 transition hover:bg-rose-50 dark:border-rose-900/60 dark:text-rose-400 dark:hover:bg-rose-500/10"
            >
              Reset data
            </button>
          )}
        </div>
      </section>
    </div>
  );
}
