import React, { useCallback, useEffect, useState } from 'react';
import type { User } from 'firebase/auth';
import {
  AlertTriangle,
  Check,
  Cloud,
  KeyRound,
  LogOut,
  Mail,
  RefreshCw,
  ShieldCheck,
  Trash2,
  UserCheck,
  X,
} from 'lucide-react';
import type { Translations } from '../i18n/translations';
import type { AccessStatus, CachedAccountInfo } from '../services/licensingLocal';
import {
  deleteCurrentUserAccount,
  ensureAndFetchUserAccount,
  getCurrentAuthUser,
  reauthenticateCurrentUser,
  registerUserWithEmail,
  reloadCurrentAuthUser,
  requestFreeAccountLicense,
  resendUserVerificationEmail,
  sendUserPasswordReset,
  signInUserWithEmail,
  signInUserWithGoogle,
  signOutCurrentUser,
  subscribeUserAuth,
} from '../services/userAccount';
import type { DisplayTheme } from './SettingsModal';

interface AuthModalProps {
  open: boolean;
  onClose: () => void;
  onAuthUpdated: () => Promise<void> | void;
  onSyncNow: () => Promise<void>;
  accessStatus: AccessStatus;
  theme: DisplayTheme;
  t: Translations;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  open,
  onClose,
  onAuthUpdated,
  onSyncNow,
  accessStatus,
  theme,
  t,
}) => {
  const [user, setUser] = useState<User | null>(() => getCurrentAuthUser());
  const [accountInfo, setAccountInfo] = useState<CachedAccountInfo | null>(accessStatus.account);
  const [mode, setMode] = useState<'signin' | 'signup'>('signin');

  const [displayName, setDisplayName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const [note, setNote] = useState(accessStatus.account?.note ?? '');
  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [infoMsg, setInfoMsg] = useState('');
  const [resendSent, setResendSent] = useState(false);
  const [syncedBadge, setSyncedBadge] = useState(false);

  const [confirmDelete, setConfirmDelete] = useState(false);
  const [deletePassword, setDeletePassword] = useState('');
  const [needsReauth, setNeedsReauth] = useState(false);

  const isDay = theme === 'day';

  const mapAuthError = useCallback(
    (err: unknown): string => {
      const code = (err as { code?: string })?.code || '';
      const msg = err instanceof Error ? err.message.toLowerCase() : String(err).toLowerCase();
      switch (code) {
        case 'auth/invalid-email':
          return t.authErrInvalidEmail;
        case 'auth/invalid-credential':
        case 'auth/wrong-password':
        case 'auth/user-not-found':
          return t.authErrInvalidCreds;
        case 'auth/email-already-in-use':
          return t.authErrEmailInUse;
        case 'auth/weak-password':
          return t.authErrWeakPassword;
        case 'auth/popup-blocked':
        case 'auth/popup-closed-by-user':
        case 'auth/cancelled-popup-request':
          return t.authErrPopupBlocked;
        case 'auth/too-many-requests':
          return t.authErrTooManyRequests;
        case 'auth/unauthorized-domain':
          return t.adminAuthDomainErr;
        case 'auth/requires-recent-login':
          return t.authErrRequiresRecentLogin;
        case 'auth/account-exists-with-different-credential':
          return t.authErrDiffCred;
        case 'auth/operation-not-allowed':
          return t.authErrOpNotAllowed;
        default:
          if (msg.includes('permission') || msg.includes('insufficient')) {
            return t.adminPermissionErr;
          }
          if (code && code !== 'auth/network-request-failed') {
            return `${t.authErrGeneric} (${code})`;
          }
          return t.authErrGeneric;
      }
    },
    [t]
  );

  useEffect(() => {
    if (!open) {
      setErrorMsg('');
      setInfoMsg('');
      setConfirmDelete(false);
      setDeletePassword('');
      setNeedsReauth(false);
      return;
    }

    const unsub = subscribeUserAuth(async (nextUser) => {
      setUser(nextUser);
      if (!nextUser) {
        setAccountInfo(null);
        return;
      }
      try {
        const info = await ensureAndFetchUserAccount(nextUser);
        setAccountInfo(info);
        setNote((prev) => prev || info.note || '');
      } catch {
        // Ignore transient offline error
      }
    });

    return unsub;
  }, [open]);

  if (!open) return null;

  const handleGoogleSignIn = async () => {
    setBusy(true);
    setErrorMsg('');
    setInfoMsg('');
    try {
      const loggedIn = await signInUserWithGoogle();
      setUser(loggedIn);
      const info = await ensureAndFetchUserAccount(loggedIn);
      setAccountInfo(info);
      setNote(info.note || '');
      await onAuthUpdated();
    } catch (err) {
      setErrorMsg(mapAuthError(err));
    } finally {
      setBusy(false);
    }
  };

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setErrorMsg('');
    setInfoMsg('');
    try {
      const loggedIn =
        mode === 'signup'
          ? await registerUserWithEmail(email, password, displayName)
          : await signInUserWithEmail(email, password);
      setUser(loggedIn);
      const info = await ensureAndFetchUserAccount(loggedIn);
      setAccountInfo(info);
      setNote(info.note || '');
      await onAuthUpdated();
    } catch (err) {
      setErrorMsg(mapAuthError(err));
    } finally {
      setBusy(false);
    }
  };

  const handleForgotPassword = async () => {
    if (!email.trim()) {
      setErrorMsg(t.authErrInvalidEmail);
      return;
    }
    setBusy(true);
    setErrorMsg('');
    setInfoMsg('');
    try {
      await sendUserPasswordReset(email);
      setInfoMsg(t.authResetSentMsg);
    } catch (err) {
      setErrorMsg(mapAuthError(err));
    } finally {
      setBusy(false);
    }
  };

  const handleCheckVerified = async () => {
    setBusy(true);
    setErrorMsg('');
    try {
      const refreshed = await reloadCurrentAuthUser();
      setUser(refreshed);
      if (!refreshed || !refreshed.emailVerified) {
        setErrorMsg(t.authStillUnverifiedErr);
        return;
      }
      const info = await ensureAndFetchUserAccount(refreshed);
      setAccountInfo(info);
      await onAuthUpdated();
    } catch (err) {
      setErrorMsg(mapAuthError(err));
    } finally {
      setBusy(false);
    }
  };

  const handleResendVerification = async () => {
    setBusy(true);
    setErrorMsg('');
    try {
      await resendUserVerificationEmail();
      setResendSent(true);
      window.setTimeout(() => setResendSent(false), 3000);
    } catch (err) {
      setErrorMsg(mapAuthError(err));
    } finally {
      setBusy(false);
    }
  };

  const handleRequestLicense = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setBusy(true);
    setErrorMsg('');
    setInfoMsg('');
    try {
      const updated = await requestFreeAccountLicense(user, note);
      setAccountInfo(updated);
      setInfoMsg(t.authRequestSentMsg);
      await onAuthUpdated();
    } catch (err) {
      setErrorMsg(mapAuthError(err));
    } finally {
      setBusy(false);
    }
  };

  const handleSyncNow = async () => {
    setBusy(true);
    setErrorMsg('');
    try {
      await onSyncNow();
      setSyncedBadge(true);
      window.setTimeout(() => setSyncedBadge(false), 2000);
    } catch (err) {
      setErrorMsg(mapAuthError(err));
    } finally {
      setBusy(false);
    }
  };

  const handleSignOut = async () => {
    setBusy(true);
    setErrorMsg('');
    setInfoMsg('');
    try {
      await signOutCurrentUser();
      setUser(null);
      setAccountInfo(null);
      setPassword('');
      await onAuthUpdated();
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteAccount = async () => {
    setBusy(true);
    setErrorMsg('');
    try {
      if (needsReauth) {
        await reauthenticateCurrentUser(deletePassword || undefined);
      }
      await deleteCurrentUserAccount();
      setUser(null);
      setAccountInfo(null);
      setConfirmDelete(false);
      await onAuthUpdated();
      onClose();
    } catch (err) {
      const code = (err as { code?: string })?.code || '';
      if (code === 'auth/requires-recent-login') {
        setNeedsReauth(true);
        setErrorMsg(t.authErrRequiresRecentLogin);
      } else {
        setErrorMsg(mapAuthError(err));
      }
    } finally {
      setBusy(false);
    }
  };

  const usesPasswordProvider = Boolean(
    user?.providerData?.some((p) => p.providerId === 'password')
  );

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

  const accountLicensed = Boolean(accountInfo?.emailVerified && accountInfo?.licenseApproved);
  const licenseRequested = Boolean(accountInfo?.licenseRequested);

  return (
    <div
      className={`fixed inset-0 z-50 flex items-end justify-center p-0 sm:items-center sm:p-5 ${overlayCls}`}
      onClick={onClose}
    >
      <div
        className={`animate-sheet-up max-h-[92dvh] w-full max-w-md overflow-y-auto rounded-t-2xl border shadow-2xl sm:rounded-2xl ${panelCls}`}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className={`flex items-center justify-between border-b px-4 py-3.5 ${dividerCls}`}>
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#22c55e]/40 bg-[#22c55e]/10 text-[#22c55e]">
              <UserCheck className="h-4 w-4" />
            </div>
            <div>
              <h2 className="m-0 text-base font-bold leading-tight">{t.authModalTitle}</h2>
              <p className={`m-0 text-xs ${subCls}`}>{t.authModalSubtitle}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={t.closeSettingsAria}
            className={`inline-flex h-9 w-9 items-center justify-center rounded-xl border ${btnMutedCls}`}
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="flex flex-col gap-4 p-4 sm:p-5">
          {errorMsg && (
            <div
              role="alert"
              className={`rounded-xl border px-3 py-2.5 text-xs font-medium ${
                isDay
                  ? 'border-red-200 bg-red-50 text-[#dc2626]'
                  : 'border-[#ff5a47]/40 bg-[#ff5a47]/10 text-[#ff7a6b]'
              }`}
            >
              {errorMsg}
            </div>
          )}

          {infoMsg && (
            <div
              className={`rounded-xl border px-3 py-2.5 text-xs font-medium ${
                isDay
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                  : 'border-[#22c55e]/35 bg-[#22c55e]/10 text-[#4ade80]'
              }`}
            >
              {infoMsg}
            </div>
          )}

          {!user ? (
            /* Signed out: Google + Email/Password */
            <div className="flex flex-col gap-3.5">
              <button
                type="button"
                disabled={busy}
                onClick={handleGoogleSignIn}
                className={`inline-flex min-h-[46px] items-center justify-center gap-2.5 rounded-xl border px-4 text-sm font-bold transition disabled:opacity-60 ${
                  isDay
                    ? 'border-slate-300 bg-white text-slate-900 hover:bg-slate-50 active:bg-slate-100'
                    : 'border-neutral-700 bg-neutral-900 text-white hover:bg-neutral-800'
                }`}
              >
                <svg className="h-4 w-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    fill="#4285F4"
                    d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.91 6.72-4.91z"
                  />
                </svg>
                {t.authGoogleBtn}
              </button>

              <div className="flex items-center gap-2.5">
                <div className={`h-px flex-1 ${isDay ? 'bg-slate-200' : 'bg-neutral-800'}`} />
                <span className={`text-[11px] font-medium ${subCls}`}>{t.authOrEmailDivider}</span>
                <div className={`h-px flex-1 ${isDay ? 'bg-slate-200' : 'bg-neutral-800'}`} />
              </div>

              <div
                className={`grid grid-cols-2 rounded-xl border p-0.5 ${
                  isDay ? 'border-slate-300 bg-slate-100' : 'border-neutral-800 bg-neutral-900'
                }`}
              >
                <button
                  type="button"
                  onClick={() => {
                    setMode('signin');
                    setErrorMsg('');
                    setInfoMsg('');
                  }}
                  className={`rounded-lg py-1.5 text-xs font-bold transition ${
                    mode === 'signin' ? 'bg-[#22c55e] text-black' : subCls
                  }`}
                >
                  {t.authTabSignIn}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setMode('signup');
                    setErrorMsg('');
                    setInfoMsg('');
                  }}
                  className={`rounded-lg py-1.5 text-xs font-bold transition ${
                    mode === 'signup' ? 'bg-[#22c55e] text-black' : subCls
                  }`}
                >
                  {t.authTabSignUp}
                </button>
              </div>

              <form onSubmit={handleEmailSubmit} className="flex flex-col gap-2.5">
                {mode === 'signup' && (
                  <div>
                    <label className={`mb-1 block text-xs font-semibold ${subCls}`}>
                      {t.authDisplayNameLabel}
                    </label>
                    <input
                      type="text"
                      maxLength={80}
                      value={displayName}
                      onChange={(e) => setDisplayName(e.target.value)}
                      placeholder={t.authDisplayNamePlaceholder}
                      className={`min-h-[42px] w-full rounded-xl border px-3 text-sm focus:outline-none ${inputCls}`}
                    />
                  </div>
                )}

                <div>
                  <label className={`mb-1 block text-xs font-semibold ${subCls}`}>
                    {t.authEmailLabel}
                  </label>
                  <input
                    type="email"
                    required
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder={t.authEmailPlaceholder}
                    className={`min-h-[42px] w-full rounded-xl border px-3 text-sm focus:outline-none ${inputCls}`}
                  />
                </div>

                <div>
                  <div className="mb-1 flex items-center justify-between">
                    <label className={`text-xs font-semibold ${subCls}`}>
                      {t.authPasswordLabel}
                    </label>
                    {mode === 'signin' && (
                      <button
                        type="button"
                        disabled={busy}
                        onClick={handleForgotPassword}
                        className={`text-[11px] font-semibold underline underline-offset-2 ${
                          isDay ? 'text-slate-600' : 'text-neutral-300'
                        }`}
                      >
                        {t.authForgotPasswordBtn}
                      </button>
                    )}
                  </div>
                  <input
                    type="password"
                    required
                    minLength={6}
                    autoComplete={mode === 'signup' ? 'new-password' : 'current-password'}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder={t.authPasswordPlaceholder}
                    className={`min-h-[42px] w-full rounded-xl border px-3 text-sm focus:outline-none ${inputCls}`}
                  />
                </div>

                <button
                  type="submit"
                  disabled={busy}
                  className="mt-1 min-h-[44px] rounded-xl bg-[#22c55e] px-4 text-sm font-bold text-black transition active:bg-[#16a34a] disabled:opacity-60"
                >
                  {mode === 'signup' ? t.authSignUpSubmitBtn : t.authSignInSubmitBtn}
                </button>
              </form>
            </div>
          ) : !user.emailVerified ? (
            /* Signed in, awaiting email verification */
            <div className="flex flex-col gap-3.5">
              <div
                className={`rounded-xl border p-4 ${
                  isDay
                    ? 'border-amber-200 bg-amber-50/80 text-amber-950'
                    : 'border-amber-500/35 bg-amber-500/10 text-amber-100'
                }`}
              >
                <div className="flex items-center gap-2 text-sm font-bold">
                  <Mail className="h-4 w-4 shrink-0 text-amber-500" />
                  <span>{t.authVerifyTitle}</span>
                </div>
                <p className="mt-1.5 mb-0 text-xs leading-relaxed">
                  {t.authVerifyBody(user.email || '')}
                </p>
              </div>

              <button
                type="button"
                disabled={busy}
                onClick={handleCheckVerified}
                className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-[#22c55e] px-4 text-sm font-bold text-black transition active:bg-[#16a34a] disabled:opacity-60"
              >
                <RefreshCw className={`h-4 w-4 ${busy ? 'animate-spin' : ''}`} />
                {t.authVerifyCheckBtn}
              </button>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={busy}
                  onClick={handleResendVerification}
                  className={`inline-flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-xl border px-3 text-xs font-semibold ${btnMutedCls}`}
                >
                  {resendSent ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-[#22c55e]" />
                      {t.authVerifySentBadge}
                    </>
                  ) : (
                    t.authVerifyResendBtn
                  )}
                </button>

                <button
                  type="button"
                  disabled={busy}
                  onClick={handleSignOut}
                  className={`inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl border px-3.5 text-xs font-semibold ${btnMutedCls}`}
                >
                  <LogOut className="h-3.5 w-3.5" />
                  {t.authSignOutBtn}
                </button>
              </div>
            </div>
          ) : (
            /* Signed in & email verified */
            <div className="flex flex-col gap-3.5">
              <div className={`rounded-xl border p-3.5 ${dividerCls}`}>
                <div className="flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <div className={`text-[11px] font-medium ${subCls}`}>{t.authSignedInAs}</div>
                    <div className="truncate text-sm font-bold">{user.email}</div>
                    {accountInfo?.displayName && (
                      <div className={`truncate text-xs ${subCls}`}>{accountInfo.displayName}</div>
                    )}
                  </div>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={handleSignOut}
                    className={`inline-flex h-8 shrink-0 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-semibold ${btnMutedCls}`}
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    {t.authSignOutBtn}
                  </button>
                </div>

                <div className="mt-2.5">
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-bold ${
                      accountLicensed
                        ? isDay
                          ? 'bg-emerald-100 text-emerald-800'
                          : 'bg-[#22c55e]/15 text-[#22c55e]'
                        : licenseRequested
                        ? isDay
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-amber-500/15 text-amber-300'
                        : isDay
                        ? 'bg-slate-100 text-slate-700'
                        : 'bg-neutral-800 text-neutral-300'
                    }`}
                  >
                    <ShieldCheck className="h-3.5 w-3.5 shrink-0" />
                    {accountLicensed
                      ? t.authLicenseStatusApproved
                      : licenseRequested
                      ? t.authLicenseStatusRequested
                      : t.authLicenseStatusTrial(accessStatus.trialDaysRemaining)}
                  </span>
                </div>
              </div>

              {/* Cloud Sync section */}
              <div className={`flex items-center justify-between gap-3 rounded-xl border p-3.5 ${dividerCls}`}>
                <div className="flex min-w-0 items-start gap-2.5">
                  <Cloud className="mt-0.5 h-4 w-4 shrink-0 text-[#22c55e]" />
                  <p className={`m-0 text-xs leading-relaxed ${subCls}`}>{t.authCloudSyncReady}</p>
                </div>
                <button
                  type="button"
                  disabled={busy}
                  onClick={handleSyncNow}
                  className={`inline-flex h-8 shrink-0 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-semibold ${btnMutedCls}`}
                >
                  {syncedBadge ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-[#22c55e]" />
                      {t.authSyncedBadge}
                    </>
                  ) : (
                    <>
                      <RefreshCw className={`h-3.5 w-3.5 ${busy ? 'animate-spin' : ''}`} />
                      {t.authSyncNowBtn}
                    </>
                  )}
                </button>
              </div>

              {/* Request Free Account License */}
              {!accountLicensed && (
                <form
                  onSubmit={handleRequestLicense}
                  className={`flex flex-col gap-2.5 rounded-xl border p-3.5 ${dividerCls}`}
                >
                  <label className={`text-xs font-semibold ${subCls}`}>
                    {t.authRequestNoteLabel}
                  </label>
                  <input
                    type="text"
                    maxLength={160}
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder={t.authRequestNotePlaceholder}
                    className={`min-h-[40px] w-full rounded-xl border px-3 text-sm focus:outline-none ${inputCls}`}
                  />
                  <button
                    type="submit"
                    disabled={busy}
                    className="inline-flex min-h-[42px] items-center justify-center gap-2 rounded-xl bg-[#22c55e] px-4 text-xs font-bold text-black transition active:bg-[#16a34a] disabled:opacity-60"
                  >
                    <KeyRound className="h-3.5 w-3.5" />
                    {t.authRequestLicenseBtn}
                  </button>
                </form>
              )}

              {/* GDPR Delete Account */}
              <div className={`border-t pt-3 ${dividerCls}`}>
                {!confirmDelete ? (
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(true)}
                    className={`inline-flex min-h-[36px] w-full items-center justify-center gap-1.5 rounded-xl border text-xs font-semibold ${
                      isDay
                        ? 'border-red-200 bg-red-50/70 text-[#dc2626]'
                        : 'border-[#ff5a47]/35 bg-[#ff5a47]/10 text-[#ff7a6b]'
                    }`}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    {t.authDeleteAccountBtn}
                  </button>
                ) : (
                  <div
                    role="alert"
                    className={`flex flex-col gap-2.5 rounded-xl border p-3 ${
                      isDay
                        ? 'border-red-300 bg-red-50 text-red-900'
                        : 'border-[#ff5a47]/45 bg-[#ff5a47]/10 text-red-100'
                    }`}
                  >
                    <div className="flex items-start gap-2 text-xs leading-relaxed">
                      <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-[#ff5a47]" />
                      <span>{t.authDeleteConfirmText}</span>
                    </div>

                    {needsReauth && usesPasswordProvider && (
                      <input
                        type="password"
                        value={deletePassword}
                        onChange={(e) => setDeletePassword(e.target.value)}
                        placeholder={t.authDeletePasswordPlaceholder}
                        className={`min-h-[38px] w-full rounded-lg border px-2.5 text-xs focus:outline-none ${inputCls}`}
                      />
                    )}

                    <div className="flex items-center justify-end gap-2">
                      <button
                        type="button"
                        disabled={busy}
                        onClick={() => {
                          setConfirmDelete(false);
                          setNeedsReauth(false);
                          setDeletePassword('');
                        }}
                        className={`min-h-[34px] rounded-lg border px-3 text-xs font-semibold ${btnMutedCls}`}
                      >
                        {t.cancelBtn}
                      </button>
                      <button
                        type="button"
                        disabled={busy}
                        onClick={handleDeleteAccount}
                        className={`min-h-[34px] rounded-lg px-3 text-xs font-bold ${
                          isDay ? 'bg-[#dc2626] text-white' : 'bg-[#ff5a47] text-black'
                        }`}
                      >
                        {busy ? t.authDeletingBtn : t.authDeleteConfirmBtn}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
