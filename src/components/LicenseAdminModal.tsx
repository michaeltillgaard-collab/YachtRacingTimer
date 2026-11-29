import React, { useCallback, useEffect, useState } from 'react';
import { Check, Copy, KeyRound, Lock, Plus, Shield, Trash2, X } from 'lucide-react';
import type { Translations } from '../i18n/translations';
import type { DisplayTheme } from './SettingsModal';

interface LicenseCodeItem {
  id: string;
  code: string;
  label: string;
  durationDays: number | null;
  maxUses: number;
  usedCount: number;
  revoked: boolean;
  createdAt: number;
}

interface AdminStats {
  totalDevices: number;
  activeTrials: number;
  expiredTrials: number;
  licensedDevices: number;
}

interface LicenseAdminModalProps {
  open: boolean;
  onClose: () => void;
  theme: DisplayTheme;
  t: Translations;
}

export const LicenseAdminModal: React.FC<LicenseAdminModalProps> = ({
  open,
  onClose,
  theme,
  t,
}) => {
  // Admin Bearer token lives strictly in React memory (never persisted to localStorage)
  const [adminToken, setAdminToken] = useState<string | null>(null);
  const [needsSetup, setNeedsSetup] = useState(false);
  const [configuredViaEnv, setConfiguredViaEnv] = useState(false);
  const [statusLoading, setStatusLoading] = useState(false);

  const [passcodeInput, setPasscodeInput] = useState('');
  const [confirmPasscodeInput, setConfirmPasscodeInput] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [authBusy, setAuthBusy] = useState(false);

  const [stats, setStats] = useState<AdminStats | null>(null);
  const [codes, setCodes] = useState<LicenseCodeItem[]>([]);
  const [codesLoading, setCodesLoading] = useState(false);

  const [newLabel, setNewLabel] = useState('');
  const [newDuration, setNewDuration] = useState<'365' | '30' | 'lifetime'>('365');
  const [newMaxUses, setNewMaxUses] = useState<'1' | '5' | '0'>('1');
  const [creating, setCreating] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const isDay = theme === 'day';

  const fetchAdminData = useCallback(async (token: string) => {
    setCodesLoading(true);
    try {
      const res = await fetch('/api/admin/codes', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.status === 401) {
        setAdminToken(null);
        return;
      }
      if (!res.ok) return;
      const data = (await res.json()) as {
        stats: AdminStats;
        codes: LicenseCodeItem[];
      };
      setStats(data.stats);
      setCodes(data.codes);
    } finally {
      setCodesLoading(false);
    }
  }, []);

  const checkAdminStatus = useCallback(async () => {
    setStatusLoading(true);
    setAuthError(null);
    try {
      const headers: Record<string, string> = {};
      if (adminToken) {
        headers.Authorization = `Bearer ${adminToken}`;
      }
      const res = await fetch('/api/admin/status', { headers });
      if (!res.ok) return;
      const data = (await res.json()) as {
        needsSetup: boolean;
        configuredViaEnv: boolean;
        authenticated: boolean;
      };
      setNeedsSetup(data.needsSetup);
      setConfiguredViaEnv(data.configuredViaEnv);
      if (adminToken && !data.authenticated) {
        setAdminToken(null);
      } else if (adminToken && data.authenticated) {
        await fetchAdminData(adminToken);
      }
    } finally {
      setStatusLoading(false);
    }
  }, [adminToken, fetchAdminData]);

  useEffect(() => {
    if (open) {
      void checkAdminStatus();
    } else {
      setPasscodeInput('');
      setConfirmPasscodeInput('');
      setAuthError(null);
    }
  }, [open, checkAdminStatus]);

  if (!open) return null;

  const handleSetupSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    if (passcodeInput.trim().length < 8) {
      setAuthError(t.adminSetupTooShortErr);
      return;
    }
    if (passcodeInput !== confirmPasscodeInput) {
      setAuthError(t.adminSetupMismatchErr);
      return;
    }
    setAuthBusy(true);
    try {
      const res = await fetch('/api/admin/setup', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Requested-With': 'YachtRacingTimer',
        },
        body: JSON.stringify({ passcode: passcodeInput.trim() }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        token?: string;
        error?: string;
      };
      if (!res.ok || !data.token) {
        setAuthError(data.error || 'Setup failed');
        return;
      }
      setPasscodeInput('');
      setConfirmPasscodeInput('');
      setNeedsSetup(false);
      setAdminToken(data.token);
      await fetchAdminData(data.token);
    } finally {
      setAuthBusy(false);
    }
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    if (!passcodeInput.trim()) return;
    setAuthBusy(true);
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Requested-With': 'YachtRacingTimer',
        },
        body: JSON.stringify({ passcode: passcodeInput.trim() }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        token?: string;
        error?: string;
      };
      if (!res.ok || !data.token) {
        setAuthError(data.error || 'Login failed');
        return;
      }
      setPasscodeInput('');
      setAdminToken(data.token);
      await fetchAdminData(data.token);
    } finally {
      setAuthBusy(false);
    }
  };

  const handleGenerateCode = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminToken || creating) return;
    setCreating(true);
    try {
      const durationDays =
        newDuration === 'lifetime' ? null : Number(newDuration);
      const maxUses = Number(newMaxUses);
      const res = await fetch('/api/admin/codes', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Requested-With': 'YachtRacingTimer',
          Authorization: `Bearer ${adminToken}`,
        },
        body: JSON.stringify({
          label: newLabel.trim(),
          durationDays,
          maxUses,
          count: 1,
        }),
      });
      if (res.ok) {
        setNewLabel('');
        await fetchAdminData(adminToken);
      } else if (res.status === 401) {
        setAdminToken(null);
      }
    } finally {
      setCreating(false);
    }
  };

  const handleToggleRevoke = async (id: string) => {
    if (!adminToken) return;
    const res = await fetch(`/api/admin/codes/${encodeURIComponent(id)}/revoke`, {
      method: 'POST',
      headers: {
        'X-Requested-With': 'YachtRacingTimer',
        Authorization: `Bearer ${adminToken}`,
      },
    });
    if (res.ok) {
      await fetchAdminData(adminToken);
    } else if (res.status === 401) {
      setAdminToken(null);
    }
  };

  const handleDeleteCode = async (id: string) => {
    if (!adminToken) return;
    const res = await fetch(`/api/admin/codes/${encodeURIComponent(id)}`, {
      method: 'DELETE',
      headers: {
        'X-Requested-With': 'YachtRacingTimer',
        Authorization: `Bearer ${adminToken}`,
      },
    });
    if (res.ok) {
      await fetchAdminData(adminToken);
    } else if (res.status === 401) {
      setAdminToken(null);
    }
  };

  const handleCopy = async (item: LicenseCodeItem) => {
    try {
      await navigator.clipboard.writeText(item.code);
      setCopiedId(item.id);
      setTimeout(() => setCopiedId((prev) => (prev === item.id ? null : prev)), 1800);
    } catch {
      // Ignore clipboard failure
    }
  };

  const overlayCls = isDay ? 'bg-slate-900/50' : 'bg-black/80';
  const panelCls = isDay
    ? 'border-slate-300 bg-white text-slate-900'
    : 'border-neutral-800 bg-[#0b0f10] text-neutral-100';
  const dividerCls = isDay ? 'border-slate-200' : 'border-neutral-800';
  const subCls = isDay ? 'text-slate-500' : 'text-neutral-400';
  const inputCls = isDay
    ? 'border-slate-300 bg-slate-50 text-slate-900 focus:border-[#dc2626]'
    : 'border-neutral-700 bg-black text-white focus:border-[#18ff4d]';
  const mutedBtnCls = isDay
    ? 'border-slate-300 bg-slate-100 text-slate-800 active:bg-slate-200'
    : 'border-neutral-700 bg-neutral-900 text-neutral-200 active:bg-neutral-800';

  return (
    <div
      className={`fixed inset-0 z-50 flex items-end justify-center p-0 sm:items-center sm:p-5 ${overlayCls}`}
      onClick={onClose}
    >
      <div
        className={`animate-sheet-up max-h-[90dvh] w-full max-w-xl overflow-y-auto rounded-t-2xl border shadow-2xl sm:rounded-2xl ${panelCls}`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className={`flex items-center justify-between border-b px-4 py-3.5 ${dividerCls}`}>
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#18ff4d]/40 bg-[#18ff4d]/10 text-[#18ff4d]">
              <Shield className="h-4 w-4" />
            </div>
            <div>
              <h2 className="m-0 text-base font-bold leading-tight">{t.adminTitle}</h2>
              <p className={`m-0 text-xs ${subCls}`}>{t.adminSubtitle}</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {adminToken && (
              <button
                type="button"
                onClick={() => setAdminToken(null)}
                className={`inline-flex h-9 items-center gap-1.5 rounded-xl border px-2.5 text-xs font-semibold ${mutedBtnCls}`}
              >
                <Lock className="h-3.5 w-3.5" />
                {t.adminSignOutBtn}
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label={t.close}
              className={`inline-flex h-9 w-9 items-center justify-center rounded-xl border ${mutedBtnCls}`}
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        <div className="p-4">
          {statusLoading ? (
            <p className={`py-8 text-center text-sm ${subCls}`}>{t.licenseChecking}</p>
          ) : !adminToken ? (
            needsSetup ? (
              <form onSubmit={handleSetupSubmit} className="flex flex-col gap-3">
                <div>
                  <h3 className="m-0 text-sm font-bold">{t.adminSetupTitle}</h3>
                  <p className={`mt-1 mb-0 text-xs leading-relaxed ${subCls}`}>
                    {t.adminSetupDesc}
                  </p>
                </div>

                <input
                  type="password"
                  autoComplete="new-password"
                  placeholder={t.adminSetupPasscodeLabel}
                  value={passcodeInput}
                  onChange={(e) => setPasscodeInput(e.target.value)}
                  className={`w-full rounded-xl border px-3.5 py-2.5 text-sm focus:outline-none ${inputCls}`}
                />
                <input
                  type="password"
                  autoComplete="new-password"
                  placeholder={t.adminSetupConfirmLabel}
                  value={confirmPasscodeInput}
                  onChange={(e) => setConfirmPasscodeInput(e.target.value)}
                  className={`w-full rounded-xl border px-3.5 py-2.5 text-sm focus:outline-none ${inputCls}`}
                />

                {authError && (
                  <p className="m-0 text-xs font-medium text-red-500">{authError}</p>
                )}

                <button
                  type="submit"
                  disabled={authBusy}
                  className="min-h-[42px] rounded-xl bg-[#22c55e] px-4 text-sm font-bold text-black disabled:opacity-50"
                >
                  {t.adminSetupSubmitBtn}
                </button>
              </form>
            ) : (
              <form onSubmit={handleLoginSubmit} className="flex flex-col gap-3">
                <div>
                  <h3 className="m-0 text-sm font-bold">{t.adminLoginTitle}</h3>
                  <p className={`mt-1 mb-0 text-xs leading-relaxed ${subCls}`}>
                    {t.adminLoginDesc}
                  </p>
                  {configuredViaEnv && (
                    <span
                      className={`mt-2 inline-block rounded-lg border px-2 py-0.5 text-[11px] font-medium ${
                        isDay
                          ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                          : 'border-emerald-800 bg-emerald-950/60 text-emerald-300'
                      }`}
                    >
                      {t.adminEnvBadge}
                    </span>
                  )}
                </div>

                <input
                  type="password"
                  autoComplete="current-password"
                  placeholder={t.adminPasscodePlaceholder}
                  value={passcodeInput}
                  onChange={(e) => setPasscodeInput(e.target.value)}
                  className={`w-full rounded-xl border px-3.5 py-2.5 text-sm focus:outline-none ${inputCls}`}
                />

                {authError && (
                  <p className="m-0 text-xs font-medium text-red-500">{authError}</p>
                )}

                <button
                  type="submit"
                  disabled={authBusy || !passcodeInput.trim()}
                  className="min-h-[42px] rounded-xl bg-[#22c55e] px-4 text-sm font-bold text-black disabled:opacity-50"
                >
                  {t.adminLoginBtn}
                </button>
              </form>
            )
          ) : (
            <div className="flex flex-col gap-4">
              {/* Stats row */}
              {stats && (
                <div className="grid grid-cols-3 gap-2">
                  <div
                    className={`rounded-xl border p-2.5 text-center ${
                      isDay ? 'border-slate-200 bg-slate-50' : 'border-neutral-800 bg-neutral-900/70'
                    }`}
                  >
                    <div className="font-mono text-lg font-bold tabular-nums">
                      {stats.activeTrials}
                    </div>
                    <div className={`text-[11px] ${subCls}`}>{t.adminStatTrials}</div>
                  </div>
                  <div
                    className={`rounded-xl border p-2.5 text-center ${
                      isDay ? 'border-slate-200 bg-slate-50' : 'border-neutral-800 bg-neutral-900/70'
                    }`}
                  >
                    <div className="font-mono text-lg font-bold tabular-nums text-[#22c55e]">
                      {stats.licensedDevices}
                    </div>
                    <div className={`text-[11px] ${subCls}`}>{t.adminStatLicensed}</div>
                  </div>
                  <div
                    className={`rounded-xl border p-2.5 text-center ${
                      isDay ? 'border-slate-200 bg-slate-50' : 'border-neutral-800 bg-neutral-900/70'
                    }`}
                  >
                    <div className="font-mono text-lg font-bold tabular-nums">
                      {codes.length}
                    </div>
                    <div className={`text-[11px] ${subCls}`}>{t.adminStatCodes}</div>
                  </div>
                </div>
              )}

              {/* Create code form */}
              <form
                onSubmit={handleGenerateCode}
                className={`flex flex-col gap-2.5 rounded-xl border p-3 ${
                  isDay ? 'border-slate-200 bg-slate-50' : 'border-neutral-800 bg-neutral-900/50'
                }`}
              >
                <div className="text-xs font-bold">{t.adminNewCodeHeading}</div>
                <input
                  type="text"
                  maxLength={80}
                  placeholder={t.adminLabelPlaceholder}
                  value={newLabel}
                  onChange={(e) => setNewLabel(e.target.value)}
                  className={`w-full rounded-xl border px-3 py-2 text-xs focus:outline-none ${inputCls}`}
                />
                <div className="grid grid-cols-2 gap-2">
                  <select
                    value={newDuration}
                    onChange={(e) =>
                      setNewDuration(e.target.value as '365' | '30' | 'lifetime')
                    }
                    className={`rounded-xl border px-2.5 py-2 text-xs font-semibold focus:outline-none ${inputCls}`}
                  >
                    <option value="365">{t.adminDuration365}</option>
                    <option value="30">{t.adminDuration30}</option>
                    <option value="lifetime">{t.adminDurationLifetime}</option>
                  </select>
                  <select
                    value={newMaxUses}
                    onChange={(e) => setNewMaxUses(e.target.value as '1' | '5' | '0')}
                    className={`rounded-xl border px-2.5 py-2 text-xs font-semibold focus:outline-none ${inputCls}`}
                  >
                    <option value="1">{t.adminUses1}</option>
                    <option value="5">{t.adminUses5}</option>
                    <option value="0">{t.adminUsesUnlimited}</option>
                  </select>
                </div>
                <button
                  type="submit"
                  disabled={creating}
                  className="inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-xl bg-[#22c55e] px-3 py-2 text-xs font-bold text-black disabled:opacity-50"
                >
                  <Plus className="h-3.5 w-3.5" />
                  {t.adminGenerateBtn}
                </button>
              </form>

              {/* Issued codes list */}
              <div className="flex flex-col gap-2">
                {codesLoading && codes.length === 0 ? (
                  <p className={`py-4 text-center text-xs ${subCls}`}>…</p>
                ) : codes.length === 0 ? (
                  <p className={`py-4 text-center text-xs ${subCls}`}>{t.adminNoCodes}</p>
                ) : (
                  codes.map((item) => (
                    <div
                      key={item.id}
                      className={`flex flex-col gap-2 rounded-xl border p-3 sm:flex-row sm:items-center sm:justify-between ${
                        item.revoked
                          ? isDay
                            ? 'border-red-200 bg-red-50/50 opacity-75'
                            : 'border-red-900/50 bg-red-950/20 opacity-75'
                          : isDay
                          ? 'border-slate-200 bg-white'
                          : 'border-neutral-800 bg-neutral-950'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="inline-flex items-center gap-1.5 font-mono text-sm font-bold tracking-wider">
                            <KeyRound className="h-3.5 w-3.5 text-[#ff5a47]" />
                            {item.code}
                          </span>
                          <span
                            className={`rounded-md px-1.5 py-0.5 font-mono text-[10px] font-semibold ${
                              isDay
                                ? 'bg-slate-100 text-slate-700'
                                : 'bg-neutral-800 text-neutral-300'
                            }`}
                          >
                            {t.adminUsesLabel(item.usedCount, item.maxUses)}
                          </span>
                          <span
                            className={`rounded-md px-1.5 py-0.5 text-[10px] font-semibold ${
                              isDay
                                ? 'bg-slate-100 text-slate-700'
                                : 'bg-neutral-800 text-neutral-300'
                            }`}
                          >
                            {item.durationDays === null
                              ? t.adminLifetimeLabel
                              : t.adminDaysLabel(item.durationDays)}
                          </span>
                          {item.revoked && (
                            <span className="rounded-md bg-red-500/20 px-1.5 py-0.5 text-[10px] font-bold text-red-400">
                              {t.adminRevokedBadge}
                            </span>
                          )}
                        </div>
                        {item.label && (
                          <div className={`mt-1 truncate text-xs ${subCls}`}>
                            {item.label}
                          </div>
                        )}
                      </div>

                      <div className="flex shrink-0 items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => void handleCopy(item)}
                          className={`inline-flex h-8 items-center gap-1 rounded-lg border px-2.5 text-[11px] font-semibold ${mutedBtnCls}`}
                        >
                          {copiedId === item.id ? (
                            <Check className="h-3 w-3 text-[#22c55e]" />
                          ) : (
                            <Copy className="h-3 w-3" />
                          )}
                          {copiedId === item.id ? t.adminCopiedBtn : t.adminCopyBtn}
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleToggleRevoke(item.id)}
                          className={`inline-flex h-8 items-center rounded-lg border px-2.5 text-[11px] font-semibold ${mutedBtnCls}`}
                        >
                          {item.revoked ? t.adminRestoreBtn : t.adminRevokeBtn}
                        </button>
                        <button
                          type="button"
                          onClick={() => void handleDeleteCode(item.id)}
                          aria-label={t.adminDeleteBtn}
                          className={`inline-flex h-8 w-8 items-center justify-center rounded-lg border ${mutedBtnCls}`}
                        >
                          <Trash2 className="h-3.5 w-3.5 text-red-400" />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
