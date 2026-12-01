import React, { useCallback, useEffect, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  Check,
  Copy,
  LogOut,
  Plus,
  RotateCcw,
  ShieldCheck,
  Trash2,
  Users,
  X,
} from 'lucide-react';
import { auth } from '../firebaseAuth';
import type { Translations } from '../i18n/translations';
import {
  checkIsUserAdmin,
  createFirebaseLicense,
  deleteFirebaseLicense,
  fetchAdminDashboardData,
  fetchAdminUsers,
  saveLicensingPolicy,
  setUserLicenseApproval,
  signInAdminWithGoogle,
  signOutAdmin,
  updateFirebaseLicense,
} from '../services/adminLicensing';
import {
  expireLocalTrialForTesting,
  resetLocalTrial,
  type AdminLicenseItem,
  type AdminUserAccount,
} from '../services/licensingLocal';
import type { DisplayTheme } from './SettingsModal';

interface AdminLicenseModalProps {
  open: boolean;
  onClose: () => void;
  onLicensePolicyChanged: () => void;
  theme: DisplayTheme;
  t: Translations;
}

export const AdminLicenseModal: React.FC<AdminLicenseModalProps> = ({
  open,
  onClose,
  onLicensePolicyChanged,
  theme,
  t,
}) => {
  const [user, setUser] = useState<User | null>(() => auth.currentUser);
  const [isAdmin, setIsAdmin] = useState(false);
  const [checkingAuth, setCheckingAuth] = useState(false);
  const [signingIn, setSigningIn] = useState(false);
  const [authError, setAuthError] = useState('');
  const [actionError, setActionError] = useState('');

  const [activeTab, setActiveTab] = useState<'licenses' | 'users'>('licenses');
  const [licenses, setLicenses] = useState<AdminLicenseItem[]>([]);
  const [users, setUsers] = useState<AdminUserAccount[]>([]);
  const [licensingEnabled, setLicensingEnabled] = useState(true);
  const [trialDays, setTrialDays] = useState(30);
  const [savingPolicy, setSavingPolicy] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);

  const [label, setLabel] = useState('');
  const [maxActivations, setMaxActivations] = useState(2);
  const [validityDays, setValidityDays] = useState<string>('');
  const [creating, setCreating] = useState(false);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const isDay = theme === 'day';

  const formatAdminError = useCallback(
    (err: unknown): string => {
      const msg = err instanceof Error ? err.message.toLowerCase() : String(err).toLowerCase();
      if (msg.includes('permission') || msg.includes('insufficient')) {
        return t.adminPermissionErr;
      }
      return t.adminErrGeneric;
    },
    [t]
  );

  const loadDashboard = useCallback(async () => {
    setActionError('');
    try {
      const [data, userList] = await Promise.all([
        fetchAdminDashboardData(),
        fetchAdminUsers().catch(() => [] as AdminUserAccount[]),
      ]);
      setLicensingEnabled(data.policy.licensingEnabled);
      setTrialDays(data.policy.trialDays);
      setLicenses(data.licenses);
      setUsers(userList);
    } catch (err) {
      setActionError(formatAdminError(err));
    }
  }, [formatAdminError]);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      if (!nextUser) {
        setIsAdmin(false);
        setLicenses([]);
        return;
      }
      setCheckingAuth(true);
      try {
        const ok = await checkIsUserAdmin(nextUser);
        setIsAdmin(ok);
      } finally {
        setCheckingAuth(false);
      }
    });
    return unsub;
  }, []);

  useEffect(() => {
    if (!open) {
      setAuthError('');
      setActionError('');
      setSavedNotice(false);
      return;
    }
    if (user && isAdmin) {
      void loadDashboard();
    }
  }, [open, user, isAdmin, loadDashboard]);

  if (!open) return null;

  const handleGoogleLogin = async () => {
    setSigningIn(true);
    setAuthError('');
    try {
      const loggedIn = await signInAdminWithGoogle();
      setUser(loggedIn);
      const ok = await checkIsUserAdmin(loggedIn);
      setIsAdmin(ok);
    } catch (err) {
      const code = (err as { code?: string })?.code || '';
      if (code === 'auth/unauthorized-domain') {
        setAuthError(t.adminAuthDomainErr);
      } else {
        setAuthError(t.adminErrGeneric);
      }
    } finally {
      setSigningIn(false);
    }
  };

  const handleLogout = async () => {
    await signOutAdmin();
    setIsAdmin(false);
    setLicenses([]);
  };

  const handleToggleLicensing = async () => {
    if (!user || !isAdmin) return;
    const next = !licensingEnabled;
    setSavingPolicy(true);
    setActionError('');
    try {
      await saveLicensingPolicy(user.uid, next, trialDays);
      setLicensingEnabled(next);
      onLicensePolicyChanged();
    } catch (err) {
      setActionError(formatAdminError(err));
    } finally {
      setSavingPolicy(false);
    }
  };

  const handleSaveTrialDays = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !isAdmin) return;
    setSavingPolicy(true);
    setActionError('');
    try {
      await saveLicensingPolicy(user.uid, licensingEnabled, trialDays);
      setSavedNotice(true);
      setTimeout(() => setSavedNotice(false), 1800);
      onLicensePolicyChanged();
    } catch (err) {
      setActionError(formatAdminError(err));
    } finally {
      setSavingPolicy(false);
    }
  };

  const handleCreateLicense = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !isAdmin) return;
    setCreating(true);
    setActionError('');
    try {
      const created = await createFirebaseLicense(user.uid, {
        label,
        maxActivations,
        expiresInDays: validityDays ? Number(validityDays) : null,
      });
      setLicenses((prev) => [created, ...prev]);
      setLabel('');
    } catch (err) {
      setActionError(formatAdminError(err));
    } finally {
      setCreating(false);
    }
  };

  const handlePatchLicense = async (
    item: AdminLicenseItem,
    patch: { revoked?: boolean; resetActivations?: boolean }
  ) => {
    setBusyId(item.id);
    setActionError('');
    try {
      const updated = await updateFirebaseLicense(item, patch);
      setLicenses((prev) => prev.map((cur) => (cur.id === item.id ? updated : cur)));
      onLicensePolicyChanged();
    } catch (err) {
      setActionError(formatAdminError(err));
    } finally {
      setBusyId(null);
    }
  };

  const handleDeleteLicense = async (item: AdminLicenseItem) => {
    setBusyId(item.id);
    setActionError('');
    try {
      await deleteFirebaseLicense(item);
      setLicenses((prev) => prev.filter((cur) => cur.id !== item.id));
      onLicensePolicyChanged();
    } catch (err) {
      setActionError(formatAdminError(err));
    } finally {
      setBusyId(null);
    }
  };

  const handleCopyCode = async (record: AdminLicenseItem) => {
    try {
      await navigator.clipboard.writeText(record.code);
      setCopiedId(record.id);
      setTimeout(() => setCopiedId((cur) => (cur === record.id ? null : cur)), 1800);
    } catch {
      // Ignore clipboard failure
    }
  };

  const handleToggleUserApproval = async (account: AdminUserAccount) => {
    setBusyId(account.uid);
    setActionError('');
    const nextApproved = !account.licenseApproved;
    try {
      await setUserLicenseApproval(account.uid, nextApproved);
      setUsers((prev) =>
        prev.map((u) => (u.uid === account.uid ? { ...u, licenseApproved: nextApproved } : u))
      );
      onLicensePolicyChanged();
    } catch (err) {
      setActionError(formatAdminError(err));
    } finally {
      setBusyId(null);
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
            {user && (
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
          {checkingAuth ? (
            <p className={`py-8 text-center text-sm ${subCls}`}>…</p>
          ) : !user ? (
            <div className="flex flex-col gap-3.5">
              <p className={`m-0 text-xs leading-relaxed ${subCls}`}>{t.adminGoogleDesc}</p>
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
                type="button"
                disabled={signingIn}
                onClick={handleGoogleLogin}
                className="min-h-[46px] rounded-xl bg-[#22c55e] px-4 font-bold text-black transition active:bg-[#16a34a] disabled:opacity-60"
              >
                {t.adminGoogleLoginBtn}
              </button>
            </div>
          ) : !isAdmin ? (
            <div className="flex flex-col gap-3">
              <div
                role="alert"
                className={`rounded-xl border px-3.5 py-3 text-xs font-medium ${
                  isDay
                    ? 'border-red-200 bg-red-50 text-[#dc2626]'
                    : 'border-[#ff5a47]/40 bg-[#ff5a47]/10 text-[#ff7a6b]'
                }`}
              >
                {t.adminNotAuthorized(user.email || user.uid)}
              </div>
              <button
                type="button"
                onClick={handleLogout}
                className={`min-h-[42px] rounded-xl border text-xs font-semibold ${btnMutedCls}`}
              >
                {t.adminLogoutBtn}
              </button>
            </div>
          ) : (
            <div className="flex flex-col gap-4">
              <div className={`text-xs font-medium ${subCls}`}>
                {t.adminSignedInAs(user.email || user.uid)}
              </div>

              {actionError && (
                <div
                  role="alert"
                  className={`rounded-xl border px-3.5 py-2.5 text-xs font-medium ${
                    isDay
                      ? 'border-red-200 bg-red-50 text-[#dc2626]'
                      : 'border-[#ff5a47]/40 bg-[#ff5a47]/10 text-[#ff7a6b]'
                  }`}
                >
                  {actionError}
                </div>
              )}

              {/* Tab Switcher: Licenses / Users */}
              <div
                className={`grid grid-cols-2 rounded-xl border p-1 ${
                  isDay ? 'border-slate-300 bg-slate-100' : 'border-neutral-800 bg-neutral-900'
                }`}
              >
                <button
                  type="button"
                  onClick={() => setActiveTab('licenses')}
                  className={`rounded-lg py-1.5 text-xs font-bold transition ${
                    activeTab === 'licenses' ? 'bg-[#22c55e] text-black' : subCls
                  }`}
                >
                  {t.adminTabLicenses} ({licenses.length})
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab('users')}
                  className={`inline-flex items-center justify-center gap-1.5 rounded-lg py-1.5 text-xs font-bold transition ${
                    activeTab === 'users' ? 'bg-[#22c55e] text-black' : subCls
                  }`}
                >
                  <Users className="h-3.5 w-3.5" />
                  <span>
                    {t.adminTabUsers} ({users.length})
                  </span>
                  {users.some((u) => u.licenseRequested && !u.licenseApproved) && (
                    <span className="h-2 w-2 rounded-full bg-amber-400" />
                  )}
                </button>
              </div>

              {activeTab === 'users' ? (
                <div className="flex flex-col gap-2.5">
                  {users.length === 0 ? (
                    <p className={`py-6 text-center text-xs ${subCls}`}>{t.adminNoUsers}</p>
                  ) : (
                    users.map((u) => {
                      const badgeCls = u.licenseApproved
                        ? isDay
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-[#22c55e]/15 text-[#22c55e]'
                        : u.licenseRequested
                        ? isDay
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-amber-500/15 text-amber-300'
                        : isDay
                        ? 'bg-slate-100 text-slate-700'
                        : 'bg-neutral-800 text-neutral-300';
                      const badgeText = u.licenseApproved
                        ? t.adminUserBadgeApproved
                        : u.licenseRequested
                        ? t.adminUserBadgeRequested
                        : t.adminUserBadgeTrial;

                      return (
                        <div
                          key={u.uid}
                          className={`flex flex-col gap-2 rounded-xl border p-3 ${dividerCls}`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="truncate text-sm font-bold">
                                  {u.displayName || u.email}
                                </span>
                                <span
                                  className={`rounded-md px-1.5 py-0.5 text-[10px] font-bold uppercase ${badgeCls}`}
                                >
                                  {badgeText}
                                </span>
                              </div>
                              <div className={`mt-0.5 truncate text-xs ${subCls}`}>{u.email}</div>
                              {u.note && (
                                <div className={`mt-1 text-xs italic ${subCls}`}>{u.note}</div>
                              )}
                            </div>

                            <button
                              type="button"
                              disabled={busyId === u.uid}
                              onClick={() => handleToggleUserApproval(u)}
                              className={`min-h-[34px] shrink-0 rounded-lg px-3 text-xs font-bold transition disabled:opacity-60 ${
                                u.licenseApproved
                                  ? `border ${btnMutedCls}`
                                  : 'bg-[#22c55e] text-black active:bg-[#16a34a]'
                              }`}
                            >
                              {u.licenseApproved ? t.adminRevokeUserBtn : t.adminApproveUserBtn}
                            </button>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              ) : (
                <>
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
                      disabled={savingPolicy}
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

                  {/* Trial days configuration + quick test helpers */}
                  <form
                    onSubmit={handleSaveTrialDays}
                    className={`flex flex-col gap-2.5 rounded-xl border p-3.5 ${dividerCls}`}
                  >
                    <div className="flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <div className="text-sm font-semibold">{t.adminTrialDaysLabel}</div>
                        <div className={`text-xs ${subCls}`}>{t.adminTrialDaysDesc}</div>
                      </div>
                      <div className="flex shrink-0 items-center gap-2">
                        <input
                          type="number"
                          min={0}
                          max={3650}
                          value={trialDays}
                          onChange={(e) => setTrialDays(Math.max(0, Number(e.target.value) || 0))}
                          className={`min-h-[38px] w-20 rounded-xl border px-2.5 text-center font-mono text-sm font-bold focus:outline-none ${inputCls}`}
                        />
                        <button
                          type="submit"
                          disabled={savingPolicy}
                          className="min-h-[38px] rounded-xl bg-[#22c55e] px-3 text-xs font-bold text-black"
                        >
                          {savedNotice ? t.adminSavedBadge : t.adminSavePolicyBtn}
                        </button>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2 pt-1">
                      <button
                        type="button"
                        onClick={() => {
                          expireLocalTrialForTesting();
                          onLicensePolicyChanged();
                          onClose();
                        }}
                        className={`h-8 rounded-lg border px-2.5 text-[11px] font-semibold ${btnMutedCls}`}
                      >
                        {t.adminTestLockBtn}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          resetLocalTrial();
                          onLicensePolicyChanged();
                        }}
                        className={`h-8 rounded-lg border px-2.5 text-[11px] font-semibold ${btnMutedCls}`}
                      >
                        {t.adminResetTrialBtn}
                      </button>
                    </div>
                  </form>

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
                          item.expiresAtMs && item.expiresAtMs <= Date.now()
                        );
                        const statusLabel = item.revoked
                          ? t.adminStatusRevoked
                          : expired
                          ? t.adminStatusExpired
                          : t.adminStatusActive;
                        const statusCls =
                          item.revoked || expired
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
                                  {item.expiresAtMs
                                    ? ` · ${new Date(item.expiresAtMs).toLocaleDateString()}`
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
                                onClick={() =>
                                  handlePatchLicense(item, { resetActivations: true })
                                }
                                className={`inline-flex h-7 items-center gap-1 rounded-lg border px-2 text-[11px] font-semibold ${btnMutedCls}`}
                              >
                                <RotateCcw className="h-3 w-3" />
                                {t.adminResetBtn}
                              </button>
                              <button
                                type="button"
                                disabled={busyId === item.id}
                                onClick={() =>
                                  handlePatchLicense(item, { revoked: !item.revoked })
                                }
                                className={`inline-flex h-7 items-center rounded-lg border px-2 text-[11px] font-semibold ${btnMutedCls}`}
                              >
                                {item.revoked ? t.adminRestoreBtn : t.adminRevokeBtn}
                              </button>
                              <button
                                type="button"
                                disabled={busyId === item.id}
                                onClick={() => handleDeleteLicense(item)}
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
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
