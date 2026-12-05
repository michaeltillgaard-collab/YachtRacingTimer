import React, { useCallback, useEffect, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { LogOut, RefreshCw, ShieldCheck, Users, X } from 'lucide-react';
import { auth } from '../firebaseAuth';
import type { Translations } from '../i18n/translations';
import {
  checkIsUserAdmin,
  fetchAdminDashboardData,
  saveLicensingPolicy,
  setUserAdminRole,
  setUserLicenseApproval,
  signInAdminWithGoogle,
  signOutAdmin,
} from '../services/adminLicensing';
import {
  ADMIN_PRIMARY_EMAIL,
  expireLocalTrialForTesting,
  resetLocalTrial,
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
  const [loadingDashboard, setLoadingDashboard] = useState(false);
  const [authError, setAuthError] = useState('');
  const [actionError, setActionError] = useState('');

  const [users, setUsers] = useState<AdminUserAccount[]>([]);
  const [adminUids, setAdminUids] = useState<Set<string>>(() => new Set());
  const [confirmAdminUid, setConfirmAdminUid] = useState<string | null>(null);
  const [licensingEnabled, setLicensingEnabled] = useState(true);
  const [trialDays, setTrialDays] = useState(30);
  const [savingPolicy, setSavingPolicy] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);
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
    setLoadingDashboard(true);
    try {
      const data = await fetchAdminDashboardData();
      setLicensingEnabled(data.policy.licensingEnabled);
      setTrialDays(data.policy.trialDays);
      setUsers(data.users);
      setAdminUids(new Set(data.adminUids));
      setConfirmAdminUid(null);
    } catch (err) {
      setActionError(formatAdminError(err));
    } finally {
      setLoadingDashboard(false);
    }
  }, [formatAdminError]);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      if (!nextUser) {
        setIsAdmin(false);
        setUsers([]);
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
      setConfirmAdminUid(null);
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
    setUsers([]);
    setAdminUids(new Set());
    setConfirmAdminUid(null);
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

  const handleToggleUserAdmin = async (account: AdminUserAccount, currentlyAdmin: boolean) => {
    if (confirmAdminUid !== account.uid) {
      setConfirmAdminUid(account.uid);
      return;
    }
    setBusyId(account.uid);
    setActionError('');
    const grant = !currentlyAdmin;
    try {
      await setUserAdminRole(account.uid, account.email, grant);
      setAdminUids((prev) => {
        const next = new Set(prev);
        if (grant) next.add(account.uid);
        else next.delete(account.uid);
        return next;
      });
      setConfirmAdminUid(null);
    } catch (err) {
      setActionError(formatAdminError(err));
    } finally {
      setBusyId(null);
    }
  };

  const pendingCount = users.filter((u) => u.licenseRequested && !u.licenseApproved).length;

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
              <div className="flex items-center justify-between gap-2">
                <span className={`truncate text-xs font-medium ${subCls}`}>
                  {t.adminSignedInAs(user.email || user.uid)}
                </span>
                <button
                  type="button"
                  disabled={loadingDashboard}
                  onClick={() => void loadDashboard()}
                  className={`inline-flex h-8 shrink-0 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-semibold ${btnMutedCls}`}
                >
                  <RefreshCw className={`h-3 w-3 ${loadingDashboard ? 'animate-spin' : ''}`} />
                  {t.adminRefreshBtn}
                </button>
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

              {/* Require approval toggle */}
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

              {/* Users & manual approvals */}
              <div className="flex flex-col gap-2.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-sm font-bold">
                    <Users className="h-4 w-4 text-[#22c55e]" />
                    <span>
                      {t.adminTabUsers} ({users.length})
                    </span>
                  </div>
                  {pendingCount > 0 && (
                    <span
                      className={`rounded-md px-2 py-0.5 text-[11px] font-bold ${
                        isDay
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-amber-500/15 text-amber-300'
                      }`}
                    >
                      {t.adminPendingCountLabel(pendingCount)}
                    </span>
                  )}
                </div>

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

                    const isPrimaryAdmin = u.email.trim().toLowerCase() === ADMIN_PRIMARY_EMAIL;
                    const isUserAdmin = isPrimaryAdmin || adminUids.has(u.uid);
                    const canToggleAdmin = !isPrimaryAdmin && user?.uid !== u.uid;
                    const isConfirmingAdmin = confirmAdminUid === u.uid;

                    return (
                      <div
                        key={u.uid}
                        className={`flex flex-col gap-2 rounded-xl border p-3 ${dividerCls}`}
                      >
                        <div className="flex flex-col gap-2.5 sm:flex-row sm:items-start sm:justify-between">
                          <div className="min-w-0">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span className="truncate text-sm font-bold">
                                {u.displayName || u.email}
                              </span>
                              <span
                                className={`rounded-md px-1.5 py-0.5 text-[10px] font-bold uppercase ${badgeCls}`}
                              >
                                {badgeText}
                              </span>
                              {isUserAdmin && (
                                <span
                                  className={`rounded-md px-1.5 py-0.5 text-[10px] font-bold uppercase ${
                                    isDay
                                      ? 'bg-sky-100 text-sky-800'
                                      : 'bg-sky-500/20 text-sky-300'
                                  }`}
                                >
                                  {t.adminUserBadgeAdmin}
                                </span>
                              )}
                            </div>
                            <div className={`mt-0.5 truncate text-xs ${subCls}`}>{u.email}</div>
                            {u.note && (
                              <div className={`mt-1 text-xs italic ${subCls}`}>{u.note}</div>
                            )}
                          </div>

                          <div className="flex shrink-0 flex-wrap items-center gap-1.5 sm:justify-end">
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

                            {canToggleAdmin && (
                              <button
                                type="button"
                                disabled={busyId === u.uid}
                                onClick={() => void handleToggleUserAdmin(u, isUserAdmin)}
                                className={`min-h-[34px] shrink-0 rounded-lg border px-2.5 text-xs font-semibold transition disabled:opacity-60 ${
                                  isConfirmingAdmin
                                    ? isUserAdmin
                                      ? 'border-[#ff5a47] bg-[#ff5a47] text-black'
                                      : 'border-sky-500 bg-sky-500 text-black'
                                    : isUserAdmin
                                    ? isDay
                                      ? 'border-sky-300 bg-sky-50 text-sky-800'
                                      : 'border-sky-500/40 bg-sky-500/10 text-sky-300'
                                    : btnMutedCls
                                }`}
                              >
                                {isConfirmingAdmin
                                  ? isUserAdmin
                                    ? t.adminRevokeAdminConfirmBtn
                                    : t.adminGrantAdminConfirmBtn
                                  : isUserAdmin
                                  ? t.adminRevokeAdminBtn
                                  : t.adminGrantAdminBtn}
                              </button>
                            )}
                          </div>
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
