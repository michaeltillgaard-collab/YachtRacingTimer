import React, { useCallback, useEffect, useState } from 'react';
import {
  Check,
  Copy,
  Eye,
  EyeOff,
  LogOut,
  Plus,
  RotateCcw,
  ShieldCheck,
  Trash2,
  X,
} from 'lucide-react';
import type { Translations } from '../i18n/translations';
import type { DisplayTheme } from './SettingsModal';

interface LicenseRecord {
  id: string;
  code: string;
  label: string;
  maxActivations: number;
  activations: number;
  revoked: boolean;
  createdAt: string;
  expiresAt: string | null;
  lastActivatedAt: string | null;
}

interface AuthStatus {
  envConfigured: boolean;
  claimed: boolean;
  authenticated: boolean;
  licensingEnabled: boolean;
}

interface AdminLicenseModalProps {
  open: boolean;
  onClose: () => void;
  adminToken: string | null;
  onSetAdminToken: (token: string | null) => void;
  onLicensePolicyChanged: () => void;
  theme: DisplayTheme;
  t: Translations;
}

export const AdminLicenseModal: React.FC<AdminLicenseModalProps> = ({
  open,
  onClose,
  adminToken,
  onSetAdminToken,
  onLicensePolicyChanged,
  theme,
  t,
}) => {
  const [authStatus, setAuthStatus] = useState<AuthStatus | null>(null);
  const [loadingStatus, setLoadingStatus] = useState(false);

  const [passcode, setPasscode] = useState('');
  const [confirmPasscode, setConfirmPasscode] = useState('');
  const [showPasscode, setShowPasscode] = useState(false);
  const [authError, setAuthError] = useState('');
  const [authSubmitting, setAuthSubmitting] = useState(false);

  const [licenses, setLicenses] = useState<LicenseRecord[]>([]);
  const [licensingEnabled, setLicensingEnabled] = useState(true);
  const [label, setLabel] = useState('');
  const [maxActivations, setMaxActivations] = useState(2);
  const [validityDays, setValidityDays] = useState<string>('');
  const [creating, setCreating] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const isDay = theme === 'day';

  const fetchAuthAndLicenses = useCallback(async () => {
    setLoadingStatus(true);
    try {
      const headers: Record<string, string> = {};
      if (adminToken) {
        headers.Authorization = `Bearer ${adminToken}`;
      }
      const res = await fetch('/api/admin/auth-status', {
        credentials: 'same-origin',
        headers,
      });
      if (!res.ok) return;
      const status = (await res.json()) as AuthStatus;
      setAuthStatus(status);
      setLicensingEnabled(status.licensingEnabled);

      if (adminToken && !status.authenticated) {
        onSetAdminToken(null);
        return;
      }

      if (status.authenticated && adminToken) {
        const listRes = await fetch('/api/admin/licenses', {
          credentials: 'same-origin',
          headers: { Authorization: `Bearer ${adminToken}` },
        });
        if (listRes.ok) {
          const data = (await listRes.json()) as {
            licensingEnabled: boolean;
            licenses: LicenseRecord[];
          };
          setLicensingEnabled(data.licensingEnabled);
          setLicenses(data.licenses);
        }
      }
    } finally {
      setLoadingStatus(false);
    }
  }, [adminToken, onSetAdminToken]);

  useEffect(() => {
    if (open) {
      setAuthError('');
      void fetchAuthAndLicenses();
    } else {
      setPasscode('');
      setConfirmPasscode('');
      setShowPasscode(false);
      setAuthError('');
    }
  }, [open, fetchAuthAndLicenses]);

  if (!open) return null;

  const needsSetup = Boolean(authStatus && !authStatus.envConfigured && !authStatus.claimed);
  const isAuthenticated = Boolean(adminToken && authStatus?.authenticated);

  const mapAuthError = (err?: string): string => {
    switch (err) {
      case 'PASSCODE_TOO_SHORT':
        return t.adminErrShort;
      case 'TOO_MANY_ATTEMPTS':
        return t.adminErrTooMany;
      case 'INVALID_CREDENTIALS':
        return t.adminErrInvalid;
      default:
        return t.adminErrGeneric;
    }
  };

  const handleSetupSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (passcode.length < 6) {
      setAuthError(t.adminErrShort);
      return;
    }
    if (passcode !== confirmPasscode) {
      setAuthError(t.adminErrMismatch);
      return;
    }
    setAuthSubmitting(true);
    setAuthError('');
    try {
      const res = await fetch('/api/admin/setup', {
        method: 'POST',
        credentials: 'same-origin',
        headers: {
          'Content-Type': 'application/json',
          'X-Requested-With': 'XMLHttpRequest',
        },
        body: JSON.stringify({ passcode }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        token?: string;
        error?: string;
      };
      if (!res.ok || !data.ok || !data.token) {
        setAuthError(mapAuthError(data.error));
        return;
      }
      setPasscode('');
      setConfirmPasscode('');
      onSetAdminToken(data.token);
    } catch {
      setAuthError(t.adminErrGeneric);
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!passcode) {
      setAuthError(t.adminErrInvalid);
      return;
    }
    setAuthSubmitting(true);
    setAuthError('');
    try {
      const res = await fetch('/api/admin/login', {
        method: 'POST',
        credentials: 'same-origin',
        headers: {
          'Content-Type': 'application/json',
          'X-Requested-With': 'XMLHttpRequest',
        },
        body: JSON.stringify({ passcode }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        token?: string;
        error?: string;
      };
      if (!res.ok || !data.ok || !data.token) {
        if (data.error === 'SETUP_REQUIRED') {
          await fetchAuthAndLicenses();
        } else {
          setAuthError(mapAuthError(data.error));
        }
        return;
      }
      setPasscode('');
      onSetAdminToken(data.token);
    } catch {
      setAuthError(t.adminErrGeneric);
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleLogout = async () => {
    if (adminToken) {
      try {
        await fetch('/api/admin/logout', {
          method: 'POST',
          credentials: 'same-origin',
          headers: {
            Authorization: `Bearer ${adminToken}`,
            'X-Requested-With': 'XMLHttpRequest',
          },
        });
      } catch {
        // Ignore network issues on logout
      }
    }
    onSetAdminToken(null);
    setLicenses([]);
  };

  const handleToggleLicensing = async () => {
    if (!adminToken) return;
    const next = !licensingEnabled;
    const res = await fetch('/api/admin/settings', {
      method: 'POST',
      credentials: 'same-origin',
      headers: {
        Authorization: `Bearer ${adminToken}`,
        'Content-Type': 'application/json',
        'X-Requested-With': 'XMLHttpRequest',
      },
      body: JSON.stringify({ licensingEnabled: next }),
    });
    if (res.ok) {
      setLicensingEnabled(next);
      onLicensePolicyChanged();
    }
  };

  const handleCreateLicense = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminToken) return;
    setCreating(true);
    try {
      const res = await fetch('/api/admin/licenses', {
        method: 'POST',
        credentials: 'same-origin',
        headers: {
          Authorization: `Bearer ${adminToken}`,
          'Content-Type': 'application/json',
          'X-Requested-With': 'XMLHttpRequest',
        },
        body: JSON.stringify({
          label,
          maxActivations,
          expiresInDays: validityDays ? Number(validityDays) : null,
        }),
      });
      if (res.ok) {
        const data = (await res.json()) as { licenses: LicenseRecord[] };
        setLicenses((prev) => [...data.licenses, ...prev]);
        setLabel('');
      }
    } finally {
      setCreating(false);
    }
  };

  const handlePatchLicense = async (
    id: string,
    body: { revoked?: boolean; resetActivations?: boolean }
  ) => {
    if (!adminToken) return;
    setBusyId(id);
    try {
      const res = await fetch(`/api/admin/licenses/${encodeURIComponent(id)}`, {
        method: 'PATCH',
        credentials: 'same-origin',
        headers: {
          Authorization: `Bearer ${adminToken}`,
          'Content-Type': 'application/json',
          'X-Requested-With': 'XMLHttpRequest',
        },
        body: JSON.stringify(body),
      });
      if (res.ok) {
        const data = (await res.json()) as { license: LicenseRecord };
        setLicenses((prev) => prev.map((item) => (item.id === id ? data.license : item)));
        onLicensePolicyChanged();
      }
    } finally {
      setBusyId(null);
    }
  };

  const handleDeleteLicense = async (id: string) => {
    if (!adminToken) return;
    setBusyId(id);
    try {
      const res = await fetch(`/api/admin/licenses/${encodeURIComponent(id)}`, {
        method: 'DELETE',
        credentials: 'same-origin',
        headers: {
          Authorization: `Bearer ${adminToken}`,
          'X-Requested-With': 'XMLHttpRequest',
        },
      });
      if (res.ok) {
        setLicenses((prev) => prev.filter((item) => item.id !== id));
        onLicensePolicyChanged();
      }
    } finally {
      setBusyId(null);
    }
  };

  const handleCopyCode = async (record: LicenseRecord) => {
    try {
      await navigator.clipboard.writeText(record.code);
      setCopiedId(record.id);
      setTimeout(() => setCopiedId((cur) => (cur === record.id ? null : cur)), 1800);
    } catch {
      // Ignore clipboard failure
    }
  };

  const overlayCls = isDay ? 'bg-slate-900/50' : 'bg-black/80';
  const panelCls = isDay
    ? 'border-slate-300 bg-white text-slate-900'
    : 'border-neutral-800 bg-[#0b0f10] text-neutral-100';
  const dividerCls = isDay
    ? 'divide-slate-200 border-slate-200'
    : 'divide-neutral-800/80 border-neutral-800';
  const subCls = isDay ? 'text-slate-500' : 'text-neutral-400';
  const btnMutedCls = isDay
    ? 'border-slate-300 bg-slate-100 text-slate-800 active:bg-slate-200'
    : 'border-neutral-700 bg-neutral-900 text-neutral-200 active:bg-neutral-800';
  const inputCls = isDay
    ? 'border-slate-300 bg-slate-50 text-slate-900 focus:border-[#dc2626]'
    : 'border-neutral-700 bg-black text-white focus:border-[#22c55e]';

  return (
    <div
      className={`fixed inset-0 z-50 flex items-end justify-center p-0 sm:items-center sm:p-5 ${overlayCls}`}
      onClick={onClose}
    >
      <div
        className={`animate-sheet-up max-h-[92dvh] w-full max-w-xl overflow-y-auto rounded-t-2xl border shadow-2xl sm:rounded-2xl ${panelCls}`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className={`flex items-center justify-between border-b px-4 py-3.5 ${dividerCls}`}>
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#22c55e]/40 bg-[#22c55e]/10 text-[#22c55e]">
              <ShieldCheck className="h-4 w-4" />
            </div>
            <div>
              <h2 className="m-0 text-base font-bold leading-tight">{t.adminModalTitle}</h2>
              <p className={`m-0 text-xs ${subCls}`}>{t.adminModalSubtitle}</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {isAuthenticated && (
              <button
                type="button"
                onClick={handleLogout}
                className={`inline-flex h-9 items-center gap-1.5 rounded-xl border px-3 text-xs font-semibold ${btnMutedCls}`}
              >
                <LogOut className="h-3.5 w-3.5" />
                {t.adminLogoutBtn}
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label={t.closeSettingsAria}
              className={`inline-flex h-9 w-9 items-center justify-center rounded-xl border ${btnMutedCls}`}
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="p-4 sm:p-5">
          {loadingStatus && !authStatus ? (
            <p className={`py-8 text-center text-sm ${subCls}`}>…</p>
          ) : !isAuthenticated ? (
            <form
              onSubmit={needsSetup ? handleSetupSubmit : handleLoginSubmit}
              className="flex flex-col gap-3.5"
            >
              {needsSetup ? (
                <div
                  className={`rounded-xl border px-3.5 py-2.5 text-xs leading-relaxed ${
                    isDay
                      ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                      : 'border-[#22c55e]/30 bg-[#22c55e]/10 text-emerald-200'
                  }`}
                >
                  {t.adminSetupNotice}
                </div>
              ) : (
                <div className={`text-xs font-medium ${subCls}`}>
                  {authStatus?.envConfigured ? t.adminEnvBadge : t.adminClaimedBadge}
                </div>
              )}

              <div>
                <label className="mb-1.5 block text-xs font-semibold">
                  {t.adminPasscodeLabel}
                </label>
                <div className="relative">
                  <input
                    type={showPasscode ? 'text' : 'password'}
                    autoComplete={needsSetup ? 'new-password' : 'current-password'}
                    value={passcode}
                    onChange={(e) => setPasscode(e.target.value)}
                    className={`min-h-[44px] w-full rounded-xl border pr-11 pl-3.5 text-sm font-semibold focus:outline-none ${inputCls}`}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPasscode((v) => !v)}
                    aria-label={showPasscode ? t.adminHideCodeAria : t.adminShowCodeAria}
                    className={`absolute top-1/2 right-2 inline-flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-lg ${subCls}`}
                  >
                    {showPasscode ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              {needsSetup && (
                <div>
                  <label className="mb-1.5 block text-xs font-semibold">
                    {t.adminConfirmLabel}
                  </label>
                  <input
                    type={showPasscode ? 'text' : 'password'}
                    autoComplete="new-password"
                    value={confirmPasscode}
                    onChange={(e) => setConfirmPasscode(e.target.value)}
                    className={`min-h-[44px] w-full rounded-xl border px-3.5 text-sm font-semibold focus:outline-none ${inputCls}`}
                  />
                </div>
              )}

              {authError && (
                <p
                  role="alert"
                  className={`m-0 rounded-xl border px-3 py-2 text-xs font-medium ${
                    isDay
                      ? 'border-red-200 bg-red-50 text-[#dc2626]'
                      : 'border-[#ff5a47]/40 bg-[#ff5a47]/10 text-[#ff7a6b]'
                  }`}
                >
                  {authError}
                </p>
              )}

              <button
                type="submit"
                disabled={authSubmitting}
                className="min-h-[46px] rounded-xl bg-[#22c55e] font-bold text-black transition active:bg-[#16a34a] disabled:opacity-60"
              >
                {needsSetup ? t.adminSetupBtn : t.adminLoginBtn}
              </button>
            </form>
          ) : (
            <div className="flex flex-col gap-5">
              {/* Require license toggle */}
              <div
                className={`flex items-center justify-between gap-4 rounded-xl border px-3.5 py-3 ${dividerCls}`}
              >
                <div className="min-w-0">
                  <div className="text-sm font-semibold">{t.adminRequireLicenseLabel}</div>
                  <div className={`text-xs ${subCls}`}>{t.adminRequireLicenseDesc}</div>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={licensingEnabled}
                  onClick={handleToggleLicensing}
                  className={`relative h-7 w-12 shrink-0 rounded-full transition-colors ${
                    licensingEnabled ? 'bg-[#22c55e]' : isDay ? 'bg-slate-300' : 'bg-neutral-700'
                  }`}
                >
                  <span
                    className={`absolute top-0.5 left-0.5 h-6 w-6 rounded-full bg-white shadow transition-transform ${
                      licensingEnabled ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>

              {/* Generate license code form */}
              <form
                onSubmit={handleCreateLicense}
                className={`flex flex-col gap-3 rounded-xl border p-3.5 ${dividerCls}`}
              >
                <div className="text-sm font-bold">{t.adminCreateTitle}</div>
                <input
                  type="text"
                  maxLength={80}
                  placeholder={t.adminLabelPlaceholder}
                  value={label}
                  onChange={(e) => setLabel(e.target.value)}
                  className={`min-h-[42px] w-full rounded-xl border px-3 text-sm focus:outline-none ${inputCls}`}
                />
                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label className={`mb-1 block text-[11px] font-semibold ${subCls}`}>
                      {t.adminMaxDevicesLabel}
                    </label>
                    <select
                      value={maxActivations}
                      onChange={(e) => setMaxActivations(Number(e.target.value))}
                      className={`min-h-[40px] w-full rounded-xl border px-2.5 text-sm font-semibold focus:outline-none ${inputCls}`}
                    >
                      <option value={1}>1</option>
                      <option value={2}>2</option>
                      <option value={3}>3</option>
                      <option value={5}>5</option>
                      <option value={10}>10</option>
                    </select>
                  </div>
                  <div>
                    <label className={`mb-1 block text-[11px] font-semibold ${subCls}`}>
                      {t.adminValidityLabel}
                    </label>
                    <select
                      value={validityDays}
                      onChange={(e) => setValidityDays(e.target.value)}
                      className={`min-h-[40px] w-full rounded-xl border px-2.5 text-sm font-semibold focus:outline-none ${inputCls}`}
                    >
                      <option value="">{t.adminValidityUnlimited}</option>
                      <option value="30">{t.adminValidityDays(30)}</option>
                      <option value="90">{t.adminValidityDays(90)}</option>
                      <option value="365">{t.adminValidityDays(365)}</option>
                    </select>
                  </div>
                </div>
                <button
                  type="submit"
                  disabled={creating}
                  className="inline-flex min-h-[42px] items-center justify-center gap-1.5 rounded-xl bg-[#22c55e] px-4 text-sm font-bold text-black transition active:bg-[#16a34a] disabled:opacity-60"
                >
                  <Plus className="h-4 w-4" />
                  {t.adminGenerateBtn}
                </button>
              </form>

              {/* License list */}
              <div className="flex flex-col gap-2.5">
                {licenses.length === 0 ? (
                  <p className={`py-4 text-center text-xs ${subCls}`}>{t.adminNoLicenses}</p>
                ) : (
                  licenses.map((item) => {
                    const expired = Boolean(
                      item.expiresAt && Date.parse(item.expiresAt) <= Date.now()
                    );
                    const statusLabel = item.revoked
                      ? t.adminStatusRevoked
                      : expired
                      ? t.adminStatusExpired
                      : t.adminStatusActive;
                    const statusCls = item.revoked || expired
                      ? isDay
                        ? 'bg-red-100 text-[#dc2626]'
                        : 'bg-[#ff5a47]/15 text-[#ff7a6b]'
                      : isDay
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'bg-[#22c55e]/15 text-[#22c55e]';

                    return (
                      <div
                        key={item.id}
                        className={`flex flex-col gap-2 rounded-xl border p-3 ${dividerCls}`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="font-mono text-sm font-bold tracking-wider">
                                {item.code}
                              </span>
                              <span
                                className={`rounded-md px-1.5 py-0.5 text-[10px] font-bold uppercase ${statusCls}`}
                              >
                                {statusLabel}
                              </span>
                            </div>
                            <div className={`mt-0.5 text-xs ${subCls}`}>
                              {item.label ? `${item.label} · ` : ''}
                              {t.adminActivationsText(item.activations, item.maxActivations)}
                              {item.expiresAt
                                ? ` · ${new Date(item.expiresAt).toLocaleDateString()}`
                                : ''}
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={() => handleCopyCode(item)}
                            className={`inline-flex h-8 shrink-0 items-center gap-1 rounded-lg border px-2.5 text-xs font-semibold ${btnMutedCls}`}
                          >
                            {copiedId === item.id ? (
                              <>
                                <Check className="h-3.5 w-3.5 text-[#22c55e]" />
                                {t.adminCopiedBtn}
                              </>
                            ) : (
                              <>
                                <Copy className="h-3.5 w-3.5" />
                                {t.adminCopyBtn}
                              </>
                            )}
                          </button>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            disabled={busyId === item.id}
                            onClick={() => handlePatchLicense(item.id, { resetActivations: true })}
                            className={`inline-flex h-7 items-center gap-1 rounded-lg border px-2 text-[11px] font-semibold ${btnMutedCls}`}
                          >
                            <RotateCcw className="h-3 w-3" />
                            {t.adminResetBtn}
                          </button>
                          <button
                            type="button"
                            disabled={busyId === item.id}
                            onClick={() => handlePatchLicense(item.id, { revoked: !item.revoked })}
                            className={`inline-flex h-7 items-center rounded-lg border px-2 text-[11px] font-semibold ${btnMutedCls}`}
                          >
                            {item.revoked ? t.adminRestoreBtn : t.adminRevokeBtn}
                          </button>
                          <button
                            type="button"
                            disabled={busyId === item.id}
                            onClick={() => handleDeleteLicense(item.id)}
                            aria-label={`${t.adminDeleteBtn} ${item.code}`}
                            className={`ml-auto inline-flex h-7 items-center gap-1 rounded-lg border px-2 text-[11px] font-semibold ${
                              isDay
                                ? 'border-red-200 bg-red-50 text-[#dc2626]'
                                : 'border-[#ff5a47]/40 bg-[#ff5a47]/10 text-[#ff7a6b]'
                            }`}
                          >
                            <Trash2 className="h-3 w-3" />
                            {t.adminDeleteBtn}
                          </button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
