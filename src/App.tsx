import React, { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Clock,
  Compass,
  Flag,
  LifeBuoy,
  Lock,
  Maximize2,
  Minimize2,
  Moon,
  Navigation,
  RefreshCw,
  RotateCcw,
  Settings,
  Sun,
  UserCheck,
} from 'lucide-react';
import heroImg from './assets/images/yacht_racing_hero_1795955051910.jpg';
import { OfflineIndicator } from './components/OfflineIndicator';
import { PWAInstallButton } from './components/PWAInstallButton';
import type { RaceLogDraft, RaceLogEntry, RaceSyncStatus } from './components/RaceLogView';
import type { DisplayTheme, FinalCountdownAudio } from './components/SettingsModal';
import { StartLinePingBar } from './components/StartLinePingBar';
import { WindBadge } from './components/WindBadge';
import { formatWindSpeed, useLocalWind, type WindUnit } from './hooks/useLocalWind';
import { formatMobElapsed, useMobTracker } from './hooks/useMobTracker';
import { useRaceTracker } from './hooks/useRaceTracker';
import { useStartLinePing } from './hooks/useStartLinePing';
import { formatCompassLocalized, TRANSLATIONS, type Language } from './i18n/translations';
import {
  loadBoatProfile,
  saveBoatProfile,
  storeSyncedBoatProfile,
  type BoatProfile,
} from './services/boatProfile';
import {
  getInstantAccessStatus,
  type AccessStatus,
} from './services/licensingLocal';
import {
  SPOKEN_COUNTDOWN_TEST_PHRASE,
  SPOKEN_COUNTDOWN_WORDS,
  speakCountdownWord,
  stopSpeechCountdown,
  unlockSpeechSynthesis,
} from './services/speechCountdown';

const AdminLicenseModal = lazy(() =>
  import('./components/AdminLicenseModal').then((m) => ({ default: m.AdminLicenseModal }))
);
const AuthModal = lazy(() =>
  import('./components/AuthModal').then((m) => ({ default: m.AuthModal }))
);
const LicenseGate = lazy(() =>
  import('./components/LicenseGate').then((m) => ({ default: m.LicenseGate }))
);
const MobEmergencyModal = lazy(() =>
  import('./components/MobEmergencyModal').then((m) => ({ default: m.MobEmergencyModal }))
);
const RaceLogView = lazy(() =>
  import('./components/RaceLogView').then((m) => ({ default: m.RaceLogView }))
);
const SettingsModal = lazy(() =>
  import('./components/SettingsModal').then((m) => ({ default: m.SettingsModal }))
);
const StartGuideView = lazy(() =>
  import('./components/StartGuideView').then((m) => ({ default: m.StartGuideView }))
);
const TermsModal = lazy(() =>
  import('./components/TermsModal').then((m) => ({ default: m.TermsModal }))
);

type StartMode = 'fleet' | 'clock';
type SetupScreen = 'choose' | 'fleet-setup' | 'clock-setup' | 'race-log' | 'start-guide';
const SCREEN_ORDER: SetupScreen[] = [
  'choose',
  'fleet-setup',
  'clock-setup',
  'race-log',
  'start-guide',
];
type ClockError =
  | null
  | { type: 'fill-digits' }
  | { type: 'invalid-time' }
  | { type: 'time-passed'; clock: string };

const START_SHOWN_MS = 5000;
const BEEP_LAST_SEC = 5;
const HOLD_CANCEL_MS = 900;
const FLEET_PRESETS = [5, 4, 3] as const;

const STORE = {
  last: 'racetimer.last',
  target: 'racetimer.target',
  mode: 'racetimer.mode',
  fleetMin: 'racetimer.fleetMin',
  horn: 'racetimer.horn',
  finalCountdownAudio: 'racetimer.finalCountdownAudio',
  voiceCountdown: 'racetimer.voiceCountdown',
  flash: 'racetimer.flash',
  vibration: 'racetimer.vibration',
  wakeLock: 'racetimer.wakeLock',
  startLinePing: 'racetimer.startLinePing',
  raceTrack: 'racetimer.raceTrackEnabled',
  showSog: 'racetimer.showSog',
  showCog: 'racetimer.showCog',
  mob: 'racetimer.mobEnabled',
  windUnit: 'racetimer.windUnit',
  theme: 'racetimer.theme',
  lang: 'racetimer.lang',
  raceLog: 'racetimer.raceLog',
} as const;

const pad = (n: number) => String(n).padStart(2, '0');

const formatClock = (d: Date) =>
  `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;

const formatTimer = (totalSec: number, withPlus: boolean) => {
  const h = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  const t = h > 0 ? `${pad(h)}:${pad(m)}:${pad(s)}` : `${pad(m)}:${pad(s)}`;
  return withPlus ? `+${t}` : t;
};

const saveStorage = (key: string, value: string | null) => {
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, value);
  } catch {
    // Ignore storage errors in restricted environments
  }
};

const loadStorage = (key: string): string | null => {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
};

const getRaceLogStorageKey = (uid: string | null): string =>
  uid ? `${STORE.raceLog}.${uid}` : STORE.raceLog;

const parseRaceLogJson = (raw: string | null): RaceLogEntry[] => {
  if (!raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as RaceLogEntry[]) : [];
  } catch {
    return [];
  }
};

const loadRaceLogForAccount = (uid: string | null): RaceLogEntry[] => {
  if (!uid) {
    return parseRaceLogJson(loadStorage(STORE.raceLog));
  }
  const userKey = getRaceLogStorageKey(uid);
  const userEntries = parseRaceLogJson(loadStorage(userKey));
  const guestEntries = parseRaceLogJson(loadStorage(STORE.raceLog));

  if (guestEntries.length === 0) {
    return userEntries;
  }

  // Move races logged before signing in into this user's private cache once
  const byId = new Map<string, RaceLogEntry>();
  for (const item of userEntries) byId.set(item.id, item);
  for (const item of guestEntries) {
    const existing = byId.get(item.id);
    if (!existing || (item.updatedAt ?? item.createdAt) > (existing.updatedAt ?? existing.createdAt)) {
      byId.set(item.id, item);
    }
  }
  const merged = Array.from(byId.values()).sort((a, b) =>
    a.date !== b.date ? b.date.localeCompare(a.date) : b.createdAt - a.createdAt
  );
  saveStorage(userKey, JSON.stringify(merged));
  saveStorage(STORE.raceLog, null);
  return merged;
};

function getDigitSizeClass(length: number): string {
  if (length <= 5) return 'text-[min(28vw,36vh)]';
  if (length === 6) return 'text-[min(24vw,35vh)]';
  if (length <= 8) return 'text-[min(18vw,34vh)]';
  return 'text-[min(16vw,32vh)]';
}

const YachtLogoMark: React.FC<{ className?: string; isDay?: boolean }> = ({
  className = 'h-7 w-7',
  isDay = false,
}) => (
  <svg viewBox="0 0 32 32" className={className} aria-hidden="true">
    <path d="M15.5 4L6.5 22h9V4z" fill="#ff5a47" />
    <path d="M17.5 9l8 13h-8V9z" fill={isDay ? '#0f172a' : '#f8fafc'} />
    <path d="M4 24h24l-3 4H7l-3-4z" fill="#ff5a47" />
  </svg>
);

/**
 * Isolated live clock so setup inputs never re-render while typing.
 */
const LiveClock: React.FC<{ isDay: boolean; compact?: boolean; label: string }> = ({
  isDay,
  compact,
  label,
}) => {
  const [clockText, setClockText] = useState(() => formatClock(new Date()));

  useEffect(() => {
    const update = () => setClockText(formatClock(new Date()));
    const id = setInterval(update, 250);
    return () => clearInterval(id);
  }, []);

  if (compact) {
    return (
      <div className="flex items-baseline gap-2.5">
        <span className={`text-xs font-medium ${isDay ? 'text-slate-500' : 'text-[#9a9a9a]'}`}>
          {label}
        </span>
        <span
          className={`font-mono text-2xl leading-none font-bold tabular-nums sm:text-3xl ${
            isDay ? 'text-[#dc2626]' : 'text-[#ff2a1f]'
          }`}
        >
          {clockText}
        </span>
      </div>
    );
  }

  return (
    <div className="flex items-baseline justify-center gap-2.5 sm:justify-start">
      <span className={`text-sm font-medium sm:text-[0.95rem] ${isDay ? 'text-slate-600' : 'text-[#9a9a9a]'}`}>
        {label}
      </span>
      <span
        className={`font-mono text-[min(8.5vw,7vh)] leading-none font-bold tabular-nums sm:text-3xl ${
          isDay ? 'text-[#dc2626]' : 'text-[#ff2a1f]'
        }`}
      >
        {clockText}
      </span>
    </div>
  );
};

export default function App() {
  const [hours, setHours] = useState('');
  const [minutes, setMinutes] = useState('');
  const [seconds, setSeconds] = useState('');
  const [error, setError] = useState<ClockError>(null);

  const [fleetMinutes, setFleetMinutes] = useState<number>(() => {
    const saved = Number(loadStorage(STORE.fleetMin));
    return saved === 3 || saved === 4 || saved === 5 ? saved : 5;
  });

  const [hornEnabled, setHornEnabled] = useState<boolean>(() => {
    return loadStorage(STORE.horn) !== '0';
  });

  const [finalCountdownAudio, setFinalCountdownAudio] = useState<FinalCountdownAudio>(() => {
    const saved = loadStorage(STORE.finalCountdownAudio);
    if (saved === 'beep' || saved === 'voice' || saved === 'off') return saved;
    return loadStorage(STORE.voiceCountdown) === '1' ? 'voice' : 'beep';
  });

  const [startFlashEnabled, setStartFlashEnabled] = useState<boolean>(() => {
    return loadStorage(STORE.flash) !== '0';
  });

  const [vibrationEnabled, setVibrationEnabled] = useState<boolean>(() => {
    return loadStorage(STORE.vibration) !== '0';
  });

  const [wakeLockEnabled, setWakeLockEnabled] = useState<boolean>(() => {
    return loadStorage(STORE.wakeLock) !== '0';
  });

  const [startLinePingEnabled, setStartLinePingEnabled] = useState<boolean>(() => {
    return loadStorage(STORE.startLinePing) !== '0';
  });

  const [raceTrackEnabled, setRaceTrackEnabled] = useState<boolean>(() => {
    return loadStorage(STORE.raceTrack) === '1';
  });

  const [showSogEnabled, setShowSogEnabled] = useState<boolean>(() => {
    const saved = loadStorage(STORE.showSog);
    if (saved !== null) return saved === '1';
    return loadStorage(STORE.raceTrack) === '1';
  });

  const [showCogEnabled, setShowCogEnabled] = useState<boolean>(() => {
    const saved = loadStorage(STORE.showCog);
    if (saved !== null) return saved === '1';
    return loadStorage(STORE.raceTrack) === '1';
  });

  const [mobEnabled, setMobEnabled] = useState<boolean>(() => {
    return loadStorage(STORE.mob) !== '0';
  });

  const [windUnit, setWindUnit] = useState<WindUnit>(() => {
    return loadStorage(STORE.windUnit) === 'kts' ? 'kts' : 'ms';
  });

  const [theme, setTheme] = useState<DisplayTheme>(() => {
    return loadStorage(STORE.theme) === 'day' ? 'day' : 'night';
  });

  const [lang, setLang] = useState<Language>(() => {
    const saved = loadStorage(STORE.lang);
    return saved === 'da' || saved === 'de' ? saved : 'en';
  });

  const t = TRANSLATIONS[lang];

  const [settingsOpen, setSettingsOpen] = useState(false);
  const [settingsInitialGuide, setSettingsInitialGuide] = useState(false);

  const openAppGuide = useCallback(() => {
    setSettingsInitialGuide(true);
    setSettingsOpen(true);
  }, []);

  const [activeMode, setActiveMode] = useState<StartMode>(() => {
    const savedMode = loadStorage(STORE.mode);
    return savedMode === 'fleet' ? 'fleet' : 'clock';
  });

  const [setupScreen, setSetupScreen] = useState<SetupScreen>('choose');
  const [navDirection, setNavDirection] = useState<'forward' | 'back' | null>(null);
  const [swipeBucket, setSwipeBucket] = useState<-3 | -2 | -1 | 0 | 1 | 2 | 3>(0);

  const [raceLogDraft, setRaceLogDraft] = useState<RaceLogDraft | null>(null);

  const activeRaceLogUidRef = useRef<string | null>(
    getInstantAccessStatus().account?.uid ?? null
  );

  const [raceLogEntries, setRaceLogEntries] = useState<RaceLogEntry[]>(() =>
    loadRaceLogForAccount(activeRaceLogUidRef.current)
  );
  const raceLogEntriesRef = useRef<RaceLogEntry[]>(raceLogEntries);
  raceLogEntriesRef.current = raceLogEntries;

  const [boatProfile, setBoatProfile] = useState<BoatProfile>(() =>
    loadBoatProfile(activeRaceLogUidRef.current)
  );
  const boatProfileRef = useRef<BoatProfile>(boatProfile);
  boatProfileRef.current = boatProfile;

  const [syncStatus, setSyncStatus] = useState<RaceSyncStatus>(() =>
    getInstantAccessStatus().account?.emailVerified ? 'offline' : 'local'
  );

  const [target, setTarget] = useState<number | null>(() => {
    const storedTarget = Number(loadStorage(STORE.target));
    if (storedTarget && storedTarget > Date.now() - 10 * 60 * 1000) {
      return storedTarget;
    }
    saveStorage(STORE.target, null);
    return null;
  });

  const [countdownNowMs, setCountdownNowMs] = useState(() => Date.now());
  const [wakeLockActive, setWakeLockActive] = useState(false);
  const [wakeLockSupported] = useState(() => 'wakeLock' in navigator);
  const [soundReady, setSoundReady] = useState(false);
  const [speechReady, setSpeechReady] = useState(false);
  const [fullscreenActive, setFullscreenActive] = useState(false);
  const [canFullscreen] = useState(
    () => typeof document !== 'undefined' && !!document.documentElement.requestFullscreen
  );
  const [holdingCancel, setHoldingCancel] = useState(false);
  const [heroLoaded, setHeroLoaded] = useState(true);

  const [accessStatus, setAccessStatus] = useState<AccessStatus>(() => getInstantAccessStatus());
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [adminModalOpen, setAdminModalOpen] = useState(false);
  const [termsOpen, setTermsOpen] = useState(false);

  const { wind, loading: windLoading, statusError: windError, refreshWind } = useLocalWind();
  const linePing = useStartLinePing(
    startLinePingEnabled && target !== null && target > countdownNowMs,
    wind?.directionDeg ?? null
  );
  const raceTracker = useRaceTracker(
    raceTrackEnabled,
    showSogEnabled || showCogEnabled,
    target,
    countdownNowMs
  );
  const mobTracker = useMobTracker();
  const [mobMinimized, setMobMinimized] = useState(false);

  const handleTriggerMob = useCallback(() => {
    if (mobTracker.isActive) {
      setMobMinimized(false);
      return;
    }
    setMobMinimized(false);
    mobTracker.triggerMob();
    if (
      vibrationEnabled &&
      typeof navigator !== 'undefined' &&
      typeof navigator.vibrate === 'function'
    ) {
      try {
        navigator.vibrate([120, 60, 120]);
      } catch {
        // Ignore vibration restrictions
      }
    }
  }, [mobTracker, vibrationEnabled]);

  const hourRef = useRef<HTMLInputElement>(null);
  const minuteRef = useRef<HTMLInputElement>(null);
  const secondRef = useRef<HTMLInputElement>(null);
  const freshFocusRef = useRef<number | null>(null);

  const audioCtxRef = useRef<AudioContext | null>(null);
  const scheduledRef = useRef<Set<string>>(new Set());
  const vibratedRef = useRef<Set<string>>(new Set());
  const spokenRef = useRef<Set<string>>(new Set());
  const activeNodesRef = useRef<OscillatorNode[]>([]);
  const wakeLockRef = useRef<WakeLockSentinel | null>(null);
  const holdTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastFleetTriggerRef = useRef<number>(0);
  const swipeRef = useRef<{
    startX: number;
    startY: number;
    startTime: number;
    locked: 'horizontal' | 'vertical' | null;
    canBack: boolean;
    canForward: boolean;
  } | null>(null);
  const suppressClickUntilRef = useRef<number>(0);

  const isDay = theme === 'day';
  const isFrontPage = target === null && setupScreen === 'choose';
  const isPreviewMode = accessStatus.mode === 'preview';
  const isUnverifiedPreview =
    isPreviewMode && Boolean(accessStatus.account && !accessStatus.account.emailVerified);

  // Restore last entered clock start time on mount
  useEffect(() => {
    const last = loadStorage(STORE.last);
    if (last) {
      const parts = last.split(':');
      if (parts[0]) setHours(parts[0]);
      if (parts[1]) setMinutes(parts[1]);
      if (parts[2]) setSeconds(parts[2]);
    }
  }, []);

  // Sync body background, document language, and theme-color meta with Night / Day mode
  useEffect(() => {
    document.documentElement.lang = lang;
    document.body.classList.toggle('bg-slate-50', isDay);
    document.body.classList.toggle('bg-black', !isDay);
    const metaTheme = document.querySelector('meta[name="theme-color"]');
    if (metaTheme) {
      metaTheme.setAttribute('content', isDay ? '#f8fafc' : '#080e12');
    }
  }, [isDay, lang]);

  const syncActiveRaceLogAccount = useCallback((uid: string | null) => {
    if (activeRaceLogUidRef.current === uid) return;
    activeRaceLogUidRef.current = uid;
    const nextEntries = loadRaceLogForAccount(uid);
    raceLogEntriesRef.current = nextEntries;
    setRaceLogEntries(nextEntries);
    const nextBoat = loadBoatProfile(uid);
    boatProfileRef.current = nextBoat;
    setBoatProfile(nextBoat);
  }, []);

  const syncCloudNow = useCallback(async () => {
    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      if (getInstantAccessStatus().account?.emailVerified) {
        setSyncStatus('offline');
      }
      return;
    }
    try {
      const {
        ensureAndFetchUserAccount,
        getCurrentAuthUser,
        syncBoatProfileWithCloud,
        syncRaceLogsWithCloud,
      } = await import('./services/userAccount');
      const currentUser = getCurrentAuthUser();
      if (!currentUser) {
        syncActiveRaceLogAccount(null);
        setSyncStatus('local');
        return;
      }
      syncActiveRaceLogAccount(currentUser.uid);
      const info = await ensureAndFetchUserAccount(currentUser);
      if (!info.emailVerified) {
        setSyncStatus('local');
        return;
      }
      setSyncStatus('syncing');
      const [mergedRaces, syncedBoat] = await Promise.all([
        syncRaceLogsWithCloud(currentUser.uid, raceLogEntriesRef.current),
        syncBoatProfileWithCloud(currentUser.uid, boatProfileRef.current),
      ]);
      if (activeRaceLogUidRef.current === currentUser.uid) {
        raceLogEntriesRef.current = mergedRaces;
        setRaceLogEntries(mergedRaces);
        const storedBoat = storeSyncedBoatProfile(syncedBoat, currentUser.uid);
        boatProfileRef.current = storedBoat;
        setBoatProfile(storedBoat);
      }
      saveStorage(getRaceLogStorageKey(currentUser.uid), JSON.stringify(mergedRaces));
      setSyncStatus('synced');
    } catch {
      if (getInstantAccessStatus().account?.emailVerified) {
        setSyncStatus('offline');
      }
    }
  }, [syncActiveRaceLogAccount]);

  const refreshLicenseStatus = useCallback(async () => {
    try {
      const cachedAcc = getInstantAccessStatus().account;
      if (cachedAcc && typeof navigator !== 'undefined' && navigator.onLine !== false) {
        const {
          ensureAndFetchUserAccount,
          getCurrentAuthUser,
        } = await import('./services/userAccount');
        const cur = getCurrentAuthUser();
        if (cur) {
          await ensureAndFetchUserAccount(cur);
        }
      }
      const { resolveAccessStatus } = await import('./services/licensing');
      const status = await resolveAccessStatus();
      setAccessStatus(status);
    } catch (error) {
      console.error('Failed to resolve access status:', error);
    }
  }, []);

  const handleAuthUpdated = useCallback(async () => {
    const instant = getInstantAccessStatus();
    setAccessStatus(instant);
    syncActiveRaceLogAccount(instant.account?.uid ?? null);
    await refreshLicenseStatus();
    await syncCloudNow();
  }, [refreshLicenseStatus, syncActiveRaceLogAccount, syncCloudNow]);

  const handleSaveRaceLogEntry = useCallback((entry: RaceLogEntry) => {
    const targetKey = getRaceLogStorageKey(activeRaceLogUidRef.current);
    setRaceLogEntries((prev) => {
      const exists = prev.some((item) => item.id === entry.id);
      const next = exists
        ? prev.map((item) => (item.id === entry.id ? entry : item))
        : [entry, ...prev];
      saveStorage(targetKey, JSON.stringify(next));
      return next;
    });

    const cachedAcc = getInstantAccessStatus().account;
    if (cachedAcc?.emailVerified) {
      setSyncStatus(
        typeof navigator !== 'undefined' && navigator.onLine === false ? 'offline' : 'syncing'
      );
      void import('./services/userAccount')
        .then(({ getCurrentAuthUser, upsertCloudRaceEntry }) => {
          const cur = getCurrentAuthUser();
          if (!cur || !cur.emailVerified) return;
          return upsertCloudRaceEntry(cur.uid, entry).then(() => setSyncStatus('synced'));
        })
        .catch(() => setSyncStatus('offline'));
    }
  }, []);

  const handleDeleteRaceLogEntry = useCallback((id: string) => {
    const targetKey = getRaceLogStorageKey(activeRaceLogUidRef.current);
    setRaceLogEntries((prev) => {
      const next = prev.filter((item) => item.id !== id);
      saveStorage(targetKey, JSON.stringify(next));
      return next;
    });

    const cachedAcc = getInstantAccessStatus().account;
    if (cachedAcc?.emailVerified) {
      setSyncStatus(
        typeof navigator !== 'undefined' && navigator.onLine === false ? 'offline' : 'syncing'
      );
      void import('./services/userAccount')
        .then(({ deleteCloudRaceEntry, getCurrentAuthUser }) => {
          const cur = getCurrentAuthUser();
          if (!cur || !cur.emailVerified) return;
          return deleteCloudRaceEntry(cur.uid, id).then(() => setSyncStatus('synced'));
        })
        .catch(() => setSyncStatus('offline'));
    }
  }, []);

  const handleSaveBoatProfile = useCallback((next: BoatProfile): BoatProfile => {
    const saved = saveBoatProfile(next, activeRaceLogUidRef.current);
    boatProfileRef.current = saved;
    setBoatProfile(saved);

    const cachedAcc = getInstantAccessStatus().account;
    if (cachedAcc?.emailVerified) {
      setSyncStatus(
        typeof navigator !== 'undefined' && navigator.onLine === false ? 'offline' : 'syncing'
      );
      void import('./services/userAccount')
        .then(({ getCurrentAuthUser, upsertCloudBoatProfile }) => {
          const cur = getCurrentAuthUser();
          if (!cur || !cur.emailVerified) return;
          return upsertCloudBoatProfile(cur.uid, saved).then(() => setSyncStatus('synced'));
        })
        .catch(() => setSyncStatus('offline'));
    }

    return saved;
  }, []);

  useEffect(() => {
    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      return;
    }
    let unsubAuth: (() => void) | undefined;
    const timer = window.setTimeout(() => {
      void refreshLicenseStatus();
      if (getInstantAccessStatus().account) {
        void import('./services/userAccount').then(
          ({ ensureAndFetchUserAccount, subscribeUserAuth }) => {
            unsubAuth = subscribeUserAuth(async (u) => {
              if (!u) {
                setAccessStatus(getInstantAccessStatus());
                syncActiveRaceLogAccount(null);
                setSyncStatus('local');
                return;
              }
              try {
                syncActiveRaceLogAccount(u.uid);
                await ensureAndFetchUserAccount(u);
                await refreshLicenseStatus();
                await syncCloudNow();
              } catch {
                // Keep offline cache on error
              }
            });
          }
        );
      }
    }, 600);

    const onOnline = () => {
      void refreshLicenseStatus();
      void syncCloudNow();
    };
    window.addEventListener('online', onOnline);

    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('online', onOnline);
      unsubAuth?.();
    };
  }, [refreshLicenseStatus, syncActiveRaceLogAccount, syncCloudNow]);

  const syncAudioStatus = useCallback(() => {
    const ctx = audioCtxRef.current;
    setSoundReady(!!ctx && ctx.state === 'running');
  }, []);

  const ensureAudioReady = useCallback(() => {
    if (unlockSpeechSynthesis()) {
      setSpeechReady(true);
    }
    try {
      if (!audioCtxRef.current) {
        const AC =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
        if (!AC) return null;
        const ctx = new AC();
        ctx.onstatechange = syncAudioStatus;
        audioCtxRef.current = ctx;
      }
      const ctx = audioCtxRef.current;
      if (ctx.state !== 'running') {
        ctx.resume().then(syncAudioStatus).catch(() => {});
      }
      syncAudioStatus();
      return ctx;
    } catch {
      syncAudioStatus();
      return null;
    }
  }, [syncAudioStatus]);

  const playBeep = useCallback((at: number, duration: number, freq: number, vol: number) => {
    const ctx = audioCtxRef.current;
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'square';
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0, at);
    gain.gain.linearRampToValueAtTime(vol, at + 0.005);
    gain.gain.setValueAtTime(vol, at + duration - 0.01);
    gain.gain.linearRampToValueAtTime(0, at + duration);
    osc.connect(gain).connect(ctx.destination);
    osc.start(at);
    osc.stop(at + duration + 0.02);
    activeNodesRef.current.push(osc);
    osc.onended = () => {
      activeNodesRef.current = activeNodesRef.current.filter((n) => n !== osc);
    };
  }, []);

  const stopAllAudio = useCallback(() => {
    activeNodesRef.current.forEach((osc) => {
      try {
        osc.stop();
      } catch {
        // Ignore already stopped oscillators
      }
    });
    activeNodesRef.current = [];
    scheduledRef.current.clear();
    vibratedRef.current.clear();
    spokenRef.current.clear();
    stopSpeechCountdown();
  }, []);

  const scheduleAudio = useCallback(
    (now: number, currentTarget: number, mode: StartMode) => {
      const ctx = audioCtxRef.current;
      const canPlayHornCues = hornEnabled && !!ctx && ctx.state === 'running';
      const canPlayBeepCountdown =
        finalCountdownAudio === 'beep' && !!ctx && ctx.state === 'running';
      const canSpeakCountdown = finalCountdownAudio === 'voice';
      const canVibrate =
        vibrationEnabled && typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function';
      if (!canPlayHornCues && !canPlayBeepCountdown && !canVibrate && !canSpeakCountdown) return;

      const latency =
        (canPlayHornCues || canPlayBeepCountdown) && ctx
          ? (ctx as AudioContext & { outputLatency?: number }).outputLatency || ctx.baseLatency || 0
          : 0;

      const cues: Array<{
        sec: number;
        duration: number;
        freq: number;
        vol: number;
        vibrate?: number | number[];
      }> = [];

      if (mode === 'fleet') {
        cues.push(
          { sec: 240, duration: 0.35, freq: 880, vol: 0.55, vibrate: 180 },
          { sec: 60, duration: 0.35, freq: 880, vol: 0.55, vibrate: 180 },
          { sec: 50, duration: 0.12, freq: 1000, vol: 0.4 },
          { sec: 40, duration: 0.12, freq: 1000, vol: 0.4 },
          { sec: 30, duration: 0.12, freq: 1000, vol: 0.45, vibrate: 80 },
          { sec: 20, duration: 0.12, freq: 1000, vol: 0.45 },
          { sec: 10, duration: 0.15, freq: 1000, vol: 0.5, vibrate: 100 }
        );
      } else {
        cues.push(
          { sec: 60, duration: 0.35, freq: 880, vol: 0.55, vibrate: 180 },
          { sec: 30, duration: 0.12, freq: 1000, vol: 0.45, vibrate: 80 },
          { sec: 10, duration: 0.15, freq: 1000, vol: 0.5, vibrate: 100 }
        );
      }

      for (let n = BEEP_LAST_SEC; n >= 1; n--) {
        cues.push({ sec: n, duration: 0.12, freq: 1000, vol: 0.5, vibrate: 60 });
      }
      cues.push({ sec: 0, duration: 1.0, freq: 1500, vol: 0.7, vibrate: [260, 80, 260] });

      for (const cue of cues) {
        const key = `${currentTarget}:${cue.sec}`;
        const dt = currentTarget - cue.sec * 1000 - now;
        const isFinalFiveCue = cue.sec >= 1 && cue.sec <= BEEP_LAST_SEC;
        const shouldPlayBeep = isFinalFiveCue ? canPlayBeepCountdown : canPlayHornCues;

        if (shouldPlayBeep && ctx && dt >= -80 && dt <= 400 && !scheduledRef.current.has(key)) {
          scheduledRef.current.add(key);
          const at = Math.max(ctx.currentTime, ctx.currentTime + dt / 1000 - latency);
          playBeep(at, cue.duration, cue.freq, cue.vol);
        }

        if (
          canSpeakCountdown &&
          cue.sec <= BEEP_LAST_SEC &&
          (cue.sec >= 1 || (!hornEnabled && cue.sec === 0)) &&
          dt >= -150 &&
          dt <= 120 &&
          !spokenRef.current.has(key)
        ) {
          spokenRef.current.add(key);
          const word = SPOKEN_COUNTDOWN_WORDS[lang][cue.sec];
          if (word) {
            speakCountdownWord(word, lang);
          }
        }

        if (
          canVibrate &&
          cue.vibrate &&
          dt >= -80 &&
          dt <= 75 &&
          !vibratedRef.current.has(key)
        ) {
          vibratedRef.current.add(key);
          try {
            navigator.vibrate(cue.vibrate);
          } catch {
            // Ignore vibration restrictions
          }
        }
      }
    },
    [finalCountdownAudio, hornEnabled, lang, playBeep, vibrationEnabled]
  );

  const releaseWakeLock = useCallback(async () => {
    if (wakeLockRef.current) {
      try {
        await wakeLockRef.current.release();
      } catch {
        // Ignore release errors
      }
      wakeLockRef.current = null;
    }
    setWakeLockActive(false);
  }, []);

  const requestWakeLock = useCallback(async () => {
    if (!wakeLockEnabled) {
      await releaseWakeLock();
      return;
    }
    if (!('wakeLock' in navigator)) {
      setWakeLockActive(false);
      return;
    }
    if (wakeLockRef.current) {
      setWakeLockActive(true);
      return;
    }
    try {
      const sentinel = await navigator.wakeLock.request('screen');
      wakeLockRef.current = sentinel;
      setWakeLockActive(true);
      sentinel.addEventListener('release', () => {
        wakeLockRef.current = null;
        setWakeLockActive(false);
      });
    } catch {
      wakeLockRef.current = null;
      setWakeLockActive(false);
    }
  }, [releaseWakeLock, wakeLockEnabled]);

  const syncFullscreen = useCallback(() => {
    const active =
      !!document.fullscreenElement ||
      window.matchMedia('(display-mode: fullscreen)').matches ||
      window.matchMedia('(display-mode: standalone)').matches;
    setFullscreenActive(active);
  }, []);

  const toggleFullscreen = useCallback(async () => {
    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
      } else if (document.documentElement.requestFullscreen) {
        await document.documentElement.requestFullscreen({ navigationUI: 'hide' });
      }
    } catch {
      // Fullscreen may be blocked outside user gesture or in iframe
    }
    syncFullscreen();
  }, [syncFullscreen]);

  const enterFullscreenIfPossible = useCallback(async () => {
    try {
      if (!document.fullscreenElement && document.documentElement.requestFullscreen) {
        await document.documentElement.requestFullscreen({ navigationUI: 'hide' });
      }
    } catch {
      // Ignore fullscreen denial
    }
    syncFullscreen();
  }, [syncFullscreen]);

  // Lifecycle listeners: wake lock, audio resume on tap, fullscreen change, context menu
  useEffect(() => {
    void requestWakeLock();
    syncFullscreen();

    const onPointerUp = () => {
      if (!audioCtxRef.current || audioCtxRef.current.state !== 'running') {
        ensureAudioReady();
      }
    };
    const onVisibilityChange = () => {
      if (document.visibilityState === 'visible') {
        void requestWakeLock();
        if (audioCtxRef.current && audioCtxRef.current.state !== 'running') {
          audioCtxRef.current.resume().then(syncAudioStatus).catch(() => {});
        }
      }
    };
    const onContextMenu = (e: MouseEvent) => e.preventDefault();

    document.addEventListener('pointerup', onPointerUp);
    document.addEventListener('visibilitychange', onVisibilityChange);
    document.addEventListener('fullscreenchange', syncFullscreen);
    document.addEventListener('contextmenu', onContextMenu);

    return () => {
      document.removeEventListener('pointerup', onPointerUp);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      document.removeEventListener('fullscreenchange', syncFullscreen);
      document.removeEventListener('contextmenu', onContextMenu);
      if (wakeLockRef.current) {
        wakeLockRef.current.release().catch(() => {});
      }
    };
  }, [ensureAudioReady, requestWakeLock, syncAudioStatus, syncFullscreen]);

  // High-frequency tick loop (50ms) ONLY while a countdown is active
  useEffect(() => {
    if (target === null) return;
    const id = setInterval(() => {
      const now = Date.now();
      setCountdownNowMs(now);
      scheduleAudio(now, target, activeMode);
    }, 50);
    return () => clearInterval(id);
  }, [activeMode, scheduleAudio, target]);

  const startFleetCountdown = useCallback(
    (mins: number) => {
      const now = Date.now();
      if (now - lastFleetTriggerRef.current < 300) return;
      lastFleetTriggerRef.current = now;

      if (isPreviewMode) {
        setAuthModalOpen(true);
        return;
      }

      ensureAudioReady();
      enterFullscreenIfPossible();
      requestWakeLock();

      const durationSec = mins * 60;
      const nextTarget = now + durationSec * 1000;

      stopAllAudio();
      scheduledRef.current.add(`${nextTarget}:${durationSec}`);

      saveStorage(STORE.mode, 'fleet');
      saveStorage(STORE.target, String(nextTarget));
      setActiveMode('fleet');
      setSetupScreen('fleet-setup');
      setError(null);
      setTarget(nextTarget);
      setCountdownNowMs(now);
    },
    [ensureAudioReady, enterFullscreenIfPossible, isPreviewMode, requestWakeLock, stopAllAudio]
  );

  const startClockCountdown = useCallback(() => {
    if (isPreviewMode) {
      setAuthModalOpen(true);
      return;
    }
    const paddedH = hours.length === 1 ? `0${hours}` : hours;
    const paddedM = minutes.length === 1 ? `0${minutes}` : minutes;
    const paddedS = seconds.length === 1 ? `0${seconds}` : seconds;
    if (paddedH !== hours) setHours(paddedH);
    if (paddedM !== minutes) setMinutes(paddedM);
    if (paddedS !== seconds) setSeconds(paddedS);

    const values = [paddedH.trim(), paddedM.trim(), paddedS.trim()];
    if (values.some((x) => !/^\d{2}$/.test(x))) {
      setError({ type: 'fill-digits' });
      return;
    }

    const [h, m, s] = values.map(Number);
    if (h > 23 || m > 59 || s > 59) {
      setError({ type: 'invalid-time' });
      return;
    }

    const d = new Date();
    d.setHours(h, m, s, 0);
    if (d.getTime() <= Date.now()) {
      setError({ type: 'time-passed', clock: formatClock(new Date()) });
      return;
    }

    ensureAudioReady();
    enterFullscreenIfPossible();
    requestWakeLock();

    const nextTarget = d.getTime();
    stopAllAudio();
    saveStorage(STORE.mode, 'clock');
    saveStorage(STORE.last, values.join(':'));
    saveStorage(STORE.target, String(nextTarget));
    setActiveMode('clock');
    setSetupScreen('clock-setup');
    setError(null);
    setTarget(nextTarget);
    setCountdownNowMs(Date.now());
  }, [
    ensureAudioReady,
    enterFullscreenIfPossible,
    hours,
    isPreviewMode,
    minutes,
    requestWakeLock,
    seconds,
    stopAllAudio,
  ]);

  const cancelCountdown = useCallback(() => {
    setTarget(null);
    saveStorage(STORE.target, null);
    raceTracker.clearTrack();
    stopAllAudio();
    setHoldingCancel(false);
    setSetupScreen(activeMode === 'fleet' ? 'fleet-setup' : 'clock-setup');
  }, [activeMode, raceTracker, stopAllAudio]);

  const handleApRestart = useCallback(() => {
    if (holdTimerRef.current) {
      clearTimeout(holdTimerRef.current);
      holdTimerRef.current = null;
    }
    if (
      vibrationEnabled &&
      typeof navigator !== 'undefined' &&
      typeof navigator.vibrate === 'function'
    ) {
      try {
        navigator.vibrate(45);
      } catch {
        // Ignore vibration restrictions
      }
    }
    cancelCountdown();
  }, [cancelCountdown, vibrationEnabled]);

  const navigateTo = useCallback((screen: SetupScreen, direction: 'forward' | 'back') => {
    setNavDirection(direction);
    setSwipeBucket(0);
    setSetupScreen(screen);
  }, []);

  const finishAndLogRace = useCallback(() => {
    if (target === null) return;
    const elapsedSec = Math.max(0, Math.floor((Date.now() - target) / 1000));
    const startClock = formatClock(new Date(target));
    const windText = wind
      ? `${formatWindSpeed(wind.speedMs, windUnit)} ${formatCompassLocalized(
          wind.directionDeg,
          lang
        )}${
          wind.gustsMs !== null
            ? ` (${t.gustLabel} ${formatWindSpeed(wind.gustsMs, windUnit)})`
            : ''
        }`
      : '';
    const recordedTrack = raceTracker.snapshotTrack();

    setRaceLogDraft({
      startMode: activeMode,
      startTime: startClock,
      elapsedTime: formatTimer(elapsedSec, false),
      windSummary: windText,
      track: recordedTrack,
    });
    setTarget(null);
    saveStorage(STORE.target, null);
    raceTracker.clearTrack();
    stopAllAudio();
    setHoldingCancel(false);
    navigateTo('race-log', 'forward');
  }, [activeMode, lang, navigateTo, raceTracker, stopAllAudio, t.gustLabel, target, wind, windUnit]);

  const applyQuickClockOffset = useCallback((mode: 'next-min' | 5 | 10) => {
    const d = new Date();
    if (mode === 'next-min') {
      d.setMinutes(d.getMinutes() + 1, 0, 0);
    } else {
      d.setMinutes(d.getMinutes() + mode, 0, 0);
    }
    setHours(pad(d.getHours()));
    setMinutes(pad(d.getMinutes()));
    setSeconds('00');
    setError(null);
  }, []);

  const chooseMode = (mode: StartMode) => {
    if (Date.now() < suppressClickUntilRef.current) return;
    ensureAudioReady();
    setError(null);
    setActiveMode(mode);
    saveStorage(STORE.mode, mode);
    navigateTo(mode === 'fleet' ? 'fleet-setup' : 'clock-setup', 'forward');
  };

  const handleScreenTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    if (target !== null || settingsOpen || e.touches.length !== 1) return;
    const targetEl = e.target as HTMLElement | null;
    if (targetEl?.closest('input, textarea, select, [data-no-swipe]')) return;

    const screenIdx = SCREEN_ORDER.indexOf(setupScreen);
    swipeRef.current = {
      startX: e.touches[0].clientX,
      startY: e.touches[0].clientY,
      startTime: Date.now(),
      locked: null,
      canBack: screenIdx > 0,
      canForward: screenIdx >= 0 && screenIdx < SCREEN_ORDER.length - 1,
    };
  };

  const handleScreenTouchMove = (e: React.TouchEvent<HTMLDivElement>) => {
    const state = swipeRef.current;
    if (!state || e.touches.length !== 1) return;

    const dx = e.touches[0].clientX - state.startX;
    const dy = e.touches[0].clientY - state.startY;

    if (state.locked === null) {
      if (Math.abs(dy) > 12 && Math.abs(dy) >= Math.abs(dx)) {
        state.locked = 'vertical';
        setSwipeBucket(0);
        return;
      }
      if (Math.abs(dx) > 14 && Math.abs(dx) > Math.abs(dy) * 1.25) {
        if ((dx > 0 && state.canBack) || (dx < 0 && state.canForward)) {
          state.locked = 'horizontal';
        } else {
          state.locked = 'vertical';
          setSwipeBucket(0);
          return;
        }
      } else {
        return;
      }
    }

    if (state.locked !== 'horizontal') return;

    if (dx > 0 && state.canBack) {
      const next: 1 | 2 | 3 = dx >= 72 ? 3 : dx >= 40 ? 2 : 1;
      setSwipeBucket(next);
    } else if (dx < 0 && state.canForward) {
      const adx = -dx;
      const next: -1 | -2 | -3 = adx >= 72 ? -3 : adx >= 40 ? -2 : -1;
      setSwipeBucket(next);
    } else {
      setSwipeBucket(0);
    }
  };

  const handleScreenTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    const state = swipeRef.current;
    swipeRef.current = null;
    setSwipeBucket(0);

    if (!state || state.locked !== 'horizontal' || e.changedTouches.length === 0) return;

    const dx = e.changedTouches[0].clientX - state.startX;
    const dy = e.changedTouches[0].clientY - state.startY;
    const elapsed = Date.now() - state.startTime;

    if (Math.abs(dx) <= Math.abs(dy) * 1.2) return;

    const passedThreshold = Math.abs(dx) >= 72 || (Math.abs(dx) >= 42 && elapsed < 260);
    if (!passedThreshold) return;

    suppressClickUntilRef.current = Date.now() + 260;

    const screenIdx = SCREEN_ORDER.indexOf(setupScreen);
    if (dx > 0 && state.canBack && screenIdx > 0) {
      navigateTo(SCREEN_ORDER[screenIdx - 1], 'back');
    } else if (dx < 0 && state.canForward && screenIdx >= 0 && screenIdx < SCREEN_ORDER.length - 1) {
      const nextScreen = SCREEN_ORDER[screenIdx + 1];
      if (nextScreen === 'fleet-setup' || nextScreen === 'clock-setup') {
        ensureAudioReady();
      }
      navigateTo(nextScreen, 'forward');
    }
  };

  const handleScreenTouchCancel = () => {
    swipeRef.current = null;
    setSwipeBucket(0);
  };

  const handleFieldFocus = (idx: 0 | 1 | 2, el: HTMLInputElement) => {
    freshFocusRef.current = idx;
    try {
      el.setSelectionRange(0, el.value.length);
    } catch {
      // Ignore selection range errors on unsupported inputs
    }
  };

  const handleFieldChange = (
    idx: 0 | 1 | 2,
    raw: string,
    prevVal: string,
    setter: React.Dispatch<React.SetStateAction<string>>,
    nextRef?: React.RefObject<HTMLInputElement | null>
  ) => {
    let clean = raw.replace(/\D/g, '');

    if (freshFocusRef.current === idx && prevVal.length === 2 && clean.length > 2) {
      if (clean.startsWith(prevVal)) {
        clean = clean.slice(prevVal.length);
      } else if (clean.endsWith(prevVal)) {
        clean = clean.slice(0, clean.length - prevVal.length);
      } else {
        clean = clean.slice(-1);
      }
    }

    freshFocusRef.current = null;
    clean = clean.slice(0, 2);
    setter(clean);
    setError(null);

    if (clean.length === 2) {
      if (idx < 2 && nextRef?.current) {
        nextRef.current.focus();
      } else {
        secondRef.current?.blur();
      }
    }
  };

  const handleFieldBlur = (
    rawVal: string,
    setter: React.Dispatch<React.SetStateAction<string>>
  ) => {
    freshFocusRef.current = null;
    const clean = rawVal.replace(/\D/g, '');
    if (clean.length === 1) setter(`0${clean}`);
  };

  const handleFieldKeyDown = (
    e: React.KeyboardEvent<HTMLInputElement>,
    val: string,
    prevRef?: React.RefObject<HTMLInputElement | null>
  ) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      startClockCountdown();
    } else if (e.key === 'Backspace' && val === '' && prevRef?.current) {
      prevRef.current.focus();
    }
  };

  const handleTestSound = () => {
    const ctx = ensureAudioReady();
    if (!ctx) return;
    (ctx.state === 'running' ? Promise.resolve() : ctx.resume())
      .then(() => {
        playBeep(ctx.currentTime + 0.05, 0.12, 1000, 0.5);
        playBeep(ctx.currentTime + 0.6, 1.0, 1500, 0.7);
      })
      .catch(() => {});
  };

  const handleTestFinalCountdown = () => {
    if (finalCountdownAudio === 'voice') {
      if (unlockSpeechSynthesis()) {
        setSpeechReady(true);
      }
      speakCountdownWord(SPOKEN_COUNTDOWN_TEST_PHRASE[lang], lang, true);
      return;
    }
    if (finalCountdownAudio === 'beep') {
      const ctx = ensureAudioReady();
      if (!ctx) return;
      (ctx.state === 'running' ? Promise.resolve() : ctx.resume())
        .then(() => {
          playBeep(ctx.currentTime + 0.05, 0.12, 1000, 0.5);
          playBeep(ctx.currentTime + 0.55, 0.12, 1000, 0.5);
        })
        .catch(() => {});
    }
  };

  const handleStopPointerDown = () => {
    setHoldingCancel(true);
    holdTimerRef.current = setTimeout(() => {
      setHoldingCancel(false);
      cancelCountdown();
    }, HOLD_CANCEL_MS);
  };

  const handleStopPointerClear = () => {
    if (holdTimerRef.current) {
      clearTimeout(holdTimerRef.current);
      holdTimerRef.current = null;
    }
    setHoldingCancel(false);
  };

  // Compute display state for countdown screen
  let displayText = '00:00';
  let timerPhase: 'countdown' | 'go' | 'after' = 'countdown';
  let remainingMs = 0;
  if (target !== null) {
    remainingMs = target - countdownNowMs;
    if (remainingMs > 0) {
      displayText = formatTimer(Math.ceil(remainingMs / 1000), false);
      timerPhase = 'countdown';
    } else if (-remainingMs < START_SHOWN_MS) {
      displayText = 'START!';
      timerPhase = 'go';
    } else {
      displayText = formatTimer(Math.floor(-remainingMs / 1000), true);
      timerPhase = 'after';
    }
  }

  const isFlashing = target !== null && timerPhase === 'go' && startFlashEnabled;
  const needsBeepAudio = hornEnabled || finalCountdownAudio === 'beep';
  const needsSpeechAudio = finalCountdownAudio === 'voice';
  const anyAudioEnabled = needsBeepAudio || needsSpeechAudio;
  const isAudioReady = (!needsBeepAudio || soundReady) && (!needsSpeechAudio || speechReady);

  // Theme tokens
  const bgPage = isFlashing
    ? 'flash-bg'
    : isDay
    ? 'bg-slate-50 text-slate-900'
    : isFrontPage
    ? 'bg-[#080e12] text-white'
    : 'bg-black text-[#ff2a1f]';
  const mutedText = isDay ? 'text-slate-600' : 'text-[#9a9a9a]';
  const warnText = isDay ? 'text-amber-600' : 'text-[#ffb020]';
  const iconBtnCls = isDay
    ? 'border-slate-300 bg-white text-slate-700 hover:text-slate-950 active:bg-slate-100'
    : 'border-neutral-800 bg-[#0d151b] text-[#9a9a9a] hover:text-white active:bg-neutral-900';
  const primaryFillBtn = isDay
    ? 'border-[#dc2626] bg-[#dc2626] text-white active:bg-[#b91c1c]'
    : 'border-[#ff5a47] bg-[#ff5a47] text-black active:bg-[#ff7a6b]';
  const primaryOutlineBtn = isDay
    ? 'border-slate-300 bg-white text-slate-900 hover:border-[#dc2626] active:bg-slate-100'
    : 'border-neutral-800 bg-[#0d151b] text-white hover:border-[#ff5a47] active:bg-[#131f27]';
  const inputCls = isDay
    ? 'border-[#dc2626] bg-white text-[#dc2626] caret-[#dc2626] focus:outline-slate-900'
    : 'border-[#ff2a1f] bg-black text-[#ff2a1f] caret-[#ff2a1f] focus:outline-white';

  if (accessStatus.mode === 'locked') {
    return (
      <>
        <Suspense
          fallback={
            <div
              className={`flex h-full w-full items-center justify-center ${
                isDay ? 'bg-slate-50 text-slate-900' : 'bg-black text-white'
              }`}
            />
          }
        >
          <LicenseGate
            account={accessStatus.account}
            onOpenAuth={() => setAuthModalOpen(true)}
            onOpenAdmin={() => setAdminModalOpen(true)}
            onOpenTerms={() => setTermsOpen(true)}
            theme={theme}
            onToggleTheme={() => {
              const next: DisplayTheme = isDay ? 'night' : 'day';
              setTheme(next);
              saveStorage(STORE.theme, next);
            }}
            lang={lang}
            onChangeLanguage={(next) => {
              setLang(next);
              saveStorage(STORE.lang, next);
            }}
            t={t}
          />
        </Suspense>
        {authModalOpen && (
          <Suspense fallback={null}>
            <AuthModal
              open
              onClose={() => setAuthModalOpen(false)}
              onAuthUpdated={handleAuthUpdated}
              onSyncNow={syncCloudNow}
              accessStatus={accessStatus}
              theme={theme}
              t={t}
            />
          </Suspense>
        )}
        {adminModalOpen && (
          <Suspense fallback={null}>
            <AdminLicenseModal
              open
              onClose={() => setAdminModalOpen(false)}
              onLicensePolicyChanged={() => {
                const instant = getInstantAccessStatus();
                setAccessStatus(instant);
                syncActiveRaceLogAccount(instant.account?.uid ?? null);
                void refreshLicenseStatus();
              }}
              theme={theme}
              t={t}
            />
          </Suspense>
        )}
        {termsOpen && (
          <Suspense fallback={null}>
            <TermsModal open onClose={() => setTermsOpen(false)} theme={theme} lang={lang} />
          </Suspense>
        )}
        <OfflineIndicator t={t} />
      </>
    );
  }

  return (
    <div className={`relative flex h-full w-full flex-col font-sans ${bgPage}`}>
      {/* Top Bar */}
      <header
        className={`z-10 flex shrink-0 items-center justify-between gap-1.5 border-b pt-[calc(env(safe-area-inset-top,0px)+6px)] pb-2 pl-[max(0.75rem,env(safe-area-inset-left,0px))] pr-[max(0.75rem,env(safe-area-inset-right,0px))] sm:gap-2 sm:pl-[max(1.5rem,env(safe-area-inset-left,0px))] sm:pr-[max(1.5rem,env(safe-area-inset-right,0px))] ${
          isDay
            ? 'border-slate-200 bg-white/95'
            : isFrontPage
            ? 'border-neutral-800/80 bg-[#0b1318]'
            : 'border-neutral-900 bg-black'
        }`}
      >
        {isFrontPage ? (
          /* Front page brand mark (logo only; title is shown in the hero below) */
          <div className="flex shrink-0 items-center">
            <YachtLogoMark className="h-7 w-7 shrink-0" isDay={isDay} />
          </div>
        ) : (
          /* Timer / Countdown status bar with far-left back/switch button */
          <div className="flex min-w-0 flex-1 items-center gap-1 text-[12px] sm:gap-2.5 sm:text-[13px]">
            {target === null && (
              <button
                type="button"
                onClick={() => navigateTo('choose', 'back')}
                aria-label={t.backToSelectionAria}
                title={t.backToSelectionTitle}
                className={`inline-flex min-h-[36px] min-w-[36px] shrink-0 items-center justify-center gap-1.5 rounded-lg border px-2 transition sm:px-2.5 ${iconBtnCls}`}
              >
                <ArrowLeft className="h-4 w-4" />
                <span className="hidden text-xs font-semibold sm:inline">{t.modesBack}</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                if (wakeLockEnabled) {
                  void requestWakeLock();
                }
              }}
              className={`inline-flex min-h-[36px] min-w-0 items-center gap-1.5 bg-transparent px-1 py-1 text-left whitespace-nowrap font-inherit ${
                !wakeLockEnabled || wakeLockActive ? mutedText : warnText
              }`}
            >
              <span
                className={`h-[9px] w-[9px] shrink-0 rounded-full ${
                  !wakeLockEnabled
                    ? 'bg-neutral-500'
                    : wakeLockActive
                    ? 'bg-[#18ff4d]'
                    : 'bg-[#ffb020]'
                }`}
              />
              <span className="sm:hidden">
                {!wakeLockEnabled
                  ? t.screenAutoShort
                  : !wakeLockSupported
                  ? t.noWakeLockShort
                  : wakeLockActive
                  ? t.screenOnShort
                  : t.screenOffShort}
              </span>
              <span className="hidden sm:inline">
                {!wakeLockEnabled
                  ? t.screenAuto
                  : !wakeLockSupported
                  ? t.noWakeLock
                  : wakeLockActive
                  ? t.screenOn
                  : t.screenOff}
              </span>
            </button>

            <button
              type="button"
              onClick={ensureAudioReady}
              className={`inline-flex min-h-[36px] min-w-0 items-center gap-1.5 bg-transparent px-1 py-1 text-left whitespace-nowrap font-inherit ${
                !anyAudioEnabled || isAudioReady ? mutedText : warnText
              }`}
            >
              <span
                className={`h-[9px] w-[9px] shrink-0 rounded-full ${
                  !anyAudioEnabled
                    ? 'bg-neutral-500'
                    : isAudioReady
                    ? 'bg-[#18ff4d]'
                    : 'bg-[#ffb020]'
                }`}
              />
              <span className="sm:hidden">
                {!anyAudioEnabled ? t.muted : isAudioReady ? t.soundReadyShort : t.soundTapShort}
              </span>
              <span className="hidden sm:inline">
                {!anyAudioEnabled ? t.muted : isAudioReady ? t.soundReady : t.soundTap}
              </span>
            </button>
          </div>
        )}

        <div className="ml-auto flex shrink-0 items-center gap-1.5">
          {(mobEnabled || mobTracker.isActive) && (
            <button
              type="button"
              onClick={handleTriggerMob}
              aria-label={t.mobBtnAria}
              title={t.mobTitle}
              className={`inline-flex min-h-[36px] shrink-0 items-center gap-1 rounded-lg border px-2 text-xs font-extrabold tracking-wider uppercase transition ${
                mobTracker.isActive
                  ? isDay
                    ? 'animate-pulse border-red-700 bg-red-600 text-white'
                    : 'animate-pulse border-[#ff453a] bg-[#ff2a1f] text-black'
                  : isDay
                  ? 'border-red-300 bg-red-50 text-red-700 hover:bg-red-100 active:bg-red-200'
                  : 'border-[#ff2a1f]/60 bg-[#ff2a1f]/15 text-[#ff5a47] hover:bg-[#ff2a1f]/25 active:bg-[#ff2a1f]/35'
              }`}
            >
              <LifeBuoy className="h-3.5 w-3.5 shrink-0" />
              <span>{t.mobBtnLabel}</span>
            </button>
          )}
          <PWAInstallButton t={t} isDay={isDay} btnCls={iconBtnCls} />

          <button
            type="button"
            onClick={() => {
              const next: DisplayTheme = isDay ? 'night' : 'day';
              setTheme(next);
              saveStorage(STORE.theme, next);
            }}
            aria-label={isDay ? t.switchToNight : t.switchToDay}
            title={isDay ? t.nightLabel : t.dayLabel}
            className={`inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-lg border px-2 transition ${iconBtnCls}`}
          >
            {isDay ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
          </button>

          {canFullscreen && (
            <button
              type="button"
              onClick={toggleFullscreen}
              aria-label={fullscreenActive ? t.exitFullscreen : t.enterFullscreen}
              title={fullscreenActive ? t.exitFullscreen : t.enterFullscreen}
              className={`inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-lg border px-2 transition ${iconBtnCls}`}
            >
              {fullscreenActive ? (
                <Minimize2 className="h-4 w-4" />
              ) : (
                <Maximize2 className="h-4 w-4" />
              )}
            </button>
          )}

          {target === null && (
            <button
              type="button"
              onClick={() => setAuthModalOpen(true)}
              aria-label={t.accountRowTitle}
              title={accessStatus.account ? accessStatus.account.email : t.accountSignInBtn}
              className={`relative inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-lg border px-2 transition ${
                authModalOpen
                  ? 'border-[#18ff4d] bg-[#18ff4d]/15 text-[#18ff4d]'
                  : iconBtnCls
              }`}
            >
              <UserCheck
                className={`h-4 w-4 ${
                  accessStatus.account?.emailVerified ? 'text-[#22c55e]' : ''
                }`}
              />
              {accessStatus.account && !accessStatus.account.emailVerified && (
                <span className="absolute top-1 right-1 h-1.5 w-1.5 rounded-full bg-amber-400" />
              )}
            </button>
          )}

          <button
            type="button"
            onClick={() => {
              ensureAudioReady();
              setSettingsInitialGuide(false);
              setSettingsOpen(true);
            }}
            aria-label={t.openSettings}
            title={t.openSettings}
            className={`inline-flex min-h-[36px] min-w-[36px] items-center justify-center rounded-lg border px-2 transition ${
              settingsOpen
                ? 'border-[#18ff4d] bg-[#18ff4d]/15 text-[#18ff4d]'
                : iconBtnCls
            }`}
          >
            <Settings className="h-4 w-4" />
          </button>
        </div>
      </header>

      {mobTracker.isActive && mobMinimized && (
        <button
          type="button"
          onClick={() => setMobMinimized(false)}
          className={`flex w-full shrink-0 items-center justify-between gap-2 border-b px-4 py-2 text-left text-xs font-bold transition ${
            isDay
              ? 'border-red-700 bg-red-600 text-white active:bg-red-700'
              : 'border-red-800 bg-[#ff2a1f] text-black active:bg-[#ff453a]'
          }`}
        >
          <span className="flex items-center gap-2 font-mono tabular-nums">
            <LifeBuoy className="h-4 w-4 shrink-0" />
            <span className="font-sans font-extrabold uppercase">{t.mobBtnLabel}</span>
            <span>·</span>
            <span>{formatMobElapsed(mobTracker.elapsedSec)}</span>
            {mobTracker.telemetry && (
              <>
                <span>·</span>
                <span>
                  {mobTracker.telemetry.distanceM >= 1000
                    ? `${(mobTracker.telemetry.distanceM / 1852).toFixed(2)} nm`
                    : `${mobTracker.telemetry.distanceM} m`}
                </span>
                <span>·</span>
                <span>{String(mobTracker.telemetry.bearingDeg).padStart(3, '0')}°</span>
              </>
            )}
          </span>
          <span className="shrink-0 text-[11px] underline underline-offset-2 opacity-90">
            {t.mobBannerRestoreHint}
          </span>
        </button>
      )}

      {/* Active Countdown Screen */}
      {target !== null ? (
        <main className="flex min-h-0 flex-1 flex-col justify-between pt-2 pb-[calc(12px+env(safe-area-inset-bottom,0px))] pl-[max(1rem,env(safe-area-inset-left,0px))] pr-[max(1rem,env(safe-area-inset-right,0px))] sm:pl-[max(1.5rem,env(safe-area-inset-left,0px))] sm:pr-[max(1.5rem,env(safe-area-inset-right,0px))]">
          <div className="flex min-h-0 flex-1 flex-col items-center overflow-y-auto py-1">
            <div className="my-auto flex flex-col items-center">
              <div className={`mb-2 text-center text-sm font-medium sm:text-base ${mutedText}`}>
                {activeMode === 'fleet'
                  ? t.fleetStartLabel(formatClock(new Date(target)))
                  : t.staggeredStartLabel(formatClock(new Date(target)))}
              </div>
              <div
                className={`text-center font-mono leading-none font-bold whitespace-nowrap tabular-nums ${
                  timerPhase === 'after' &&
                  raceTracker.isTelemetryActive &&
                  !raceTracker.trackError &&
                  (showSogEnabled || showCogEnabled)
                    ? 'text-[min(21vw,24vh)] sm:text-[min(17vw,26vh)]'
                    : getDigitSizeClass(displayText.length)
                } ${
                  timerPhase === 'go'
                    ? startFlashEnabled
                      ? 'flash-txt text-[#18ff4d]'
                      : isDay
                      ? 'text-[#16a34a]'
                      : 'text-[#18ff4d]'
                    : timerPhase === 'after'
                    ? isDay
                      ? 'text-[#16a34a]'
                      : 'text-[#18ff4d]'
                    : isDay
                    ? 'text-[#dc2626]'
                    : 'text-[#ff2a1f] [text-shadow:0_0_0.1em_rgba(255,42,31,0.55)]'
                }`}
              >
                {displayText}
              </div>
              {startLinePingEnabled && remainingMs > 0 && linePing.lineReady && (
                <div
                  className={`mt-2 text-center font-mono text-sm tabular-nums sm:text-base ${
                    linePing.telemetry?.isOcs ? `font-bold ${warnText}` : `font-medium ${mutedText}`
                  }`}
                >
                  {linePing.telemetry ? (
                    linePing.telemetry.isOcs ? (
                      <>
                        {t.lineOcsMeters(linePing.telemetry.distanceM)}
                        {linePing.telemetry.speedKn !== null
                          ? ` · ${linePing.telemetry.speedKn.toFixed(1)} kn`
                          : ''}
                      </>
                    ) : (
                      <>
                        {t.lineDistMeters(linePing.telemetry.distanceM)}
                        {linePing.telemetry.etaSec !== null ? ` · ~${linePing.telemetry.etaSec}s` : ''}
                        {linePing.telemetry.speedKn !== null
                          ? ` @ ${linePing.telemetry.speedKn.toFixed(1)} kn`
                          : ''}
                      </>
                    )
                  ) : linePing.lineLengthM !== null ? (
                    t.lineAcquiringGps(linePing.lineLengthM)
                  ) : null}
                </div>
              )}
              {raceTracker.isTelemetryActive &&
                timerPhase === 'after' &&
                !raceTracker.trackError &&
                (showSogEnabled || showCogEnabled) && (
                  <div
                    className={`mt-4 grid w-full gap-2.5 sm:gap-3 ${
                      showSogEnabled && showCogEnabled
                        ? 'max-w-sm grid-cols-2 sm:max-w-md'
                        : 'max-w-[13rem] grid-cols-1 sm:max-w-[15rem]'
                    }`}
                  >
                    {showSogEnabled && (
                      <div
                        className={`flex flex-col items-center justify-center rounded-2xl border px-3 py-2.5 sm:py-3 ${
                          isDay
                            ? 'border-slate-200 bg-white text-slate-900 shadow-xs'
                            : 'border-[#18ff4d]/25 bg-[#09120c] text-[#18ff4d]'
                        }`}
                      >
                        <span
                          className={`text-[11px] font-semibold tracking-widest uppercase ${
                            isDay ? 'text-slate-500' : 'text-[#7ab38a]'
                          }`}
                        >
                          SOG
                        </span>
                        <div className="mt-0.5 flex items-baseline gap-1 font-mono leading-none font-bold tabular-nums">
                          <span className="text-4xl sm:text-5xl">
                            {raceTracker.currentSpeedKn !== null
                              ? raceTracker.currentSpeedKn.toFixed(1)
                              : '—'}
                          </span>
                          <span
                            className={`text-xs font-semibold sm:text-sm ${
                              isDay ? 'text-emerald-700' : 'text-[#7ab38a]'
                            }`}
                          >
                            kn
                          </span>
                        </div>
                      </div>
                    )}

                    {showCogEnabled && (
                      <div
                        className={`flex flex-col items-center justify-center rounded-2xl border px-3 py-2.5 sm:py-3 ${
                          isDay
                            ? 'border-slate-200 bg-white text-slate-900 shadow-xs'
                            : 'border-[#18ff4d]/25 bg-[#09120c] text-[#18ff4d]'
                        }`}
                      >
                        <span
                          className={`text-[11px] font-semibold tracking-widest uppercase ${
                            isDay ? 'text-slate-500' : 'text-[#7ab38a]'
                          }`}
                        >
                          COG
                          {raceTracker.currentHeadingDeg !== null
                            ? ` · ${formatCompassLocalized(raceTracker.currentHeadingDeg, lang)}`
                            : ''}
                        </span>
                        <div className="mt-0.5 font-mono text-4xl leading-none font-bold tabular-nums sm:text-5xl">
                          {raceTracker.currentHeadingDeg !== null
                            ? `${String(raceTracker.currentHeadingDeg).padStart(3, '0')}°`
                            : '—'}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              {(raceTracker.isTrackingActive ||
                (raceTracker.isTelemetryActive &&
                  timerPhase === 'after' &&
                  raceTracker.trackError === 'denied')) && (
                <div
                  className={`mt-3 inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 font-mono text-xs tabular-nums sm:text-sm ${
                    raceTracker.trackError === 'denied'
                      ? isDay
                        ? 'border-amber-300 bg-amber-50 text-amber-800'
                        : 'border-amber-500/40 bg-amber-950/30 text-amber-300'
                      : isDay
                      ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
                      : 'border-[#18ff4d]/35 bg-[#18ff4d]/10 text-[#18ff4d]'
                  }`}
                >
                  <Navigation className="h-3.5 w-3.5 shrink-0" />
                  <span>
                    {raceTracker.trackError === 'denied'
                      ? t.trackingDeniedText
                      : `${t.trackingLiveText(raceTracker.distanceNm, raceTracker.pointCount)}${
                          (!showSogEnabled || timerPhase !== 'after') &&
                          raceTracker.currentSpeedKn !== null
                            ? ` · ${raceTracker.currentSpeedKn.toFixed(1)} kn`
                            : ''
                        }`}
                  </span>
                </div>
              )}
            </div>
          </div>

          <div className="mx-auto flex w-full max-w-3xl shrink-0 flex-col gap-2 sm:flex-row sm:items-stretch sm:gap-2.5">
            {activeMode === 'fleet' && remainingMs > 0 && (
              <div className="flex flex-1 gap-2 sm:gap-2.5">
                <button
                  type="button"
                  onPointerDown={() => startFleetCountdown(4)}
                  className={`inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-xl border-2 px-3 text-sm font-semibold sm:min-h-[48px] sm:text-[0.95rem] ${
                    isDay
                      ? 'border-amber-600 bg-white text-amber-700 active:bg-amber-50'
                      : 'border-[#ffb020]/70 bg-black text-[#ffb020] active:bg-[#2a1c05]'
                  }`}
                >
                  <RefreshCw className="h-4 w-4 shrink-0" />
                  <span>{t.sync4}</span>
                </button>
                <button
                  type="button"
                  onPointerDown={() => startFleetCountdown(1)}
                  className={`inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-xl border-2 px-3 text-sm font-semibold sm:min-h-[48px] sm:text-[0.95rem] ${
                    isDay
                      ? 'border-amber-600 bg-white text-amber-700 active:bg-amber-50'
                      : 'border-[#ffb020]/70 bg-black text-[#ffb020] active:bg-[#2a1c05]'
                  }`}
                >
                  <RefreshCw className="h-4 w-4 shrink-0" />
                  <span>{t.sync1}</span>
                </button>
              </div>
            )}

            {timerPhase === 'after' && (
              <button
                type="button"
                onClick={finishAndLogRace}
                className={`inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border-2 px-4 text-sm font-bold sm:flex-1 sm:text-[0.95rem] ${
                  isDay
                    ? 'border-[#16a34a] bg-[#16a34a] text-white active:bg-[#15803d]'
                    : 'border-[#18ff4d] bg-[#18ff4d] text-black active:bg-[#4ade80]'
                }`}
              >
                <BookOpen className="h-4 w-4 shrink-0" />
                <span>{t.finishAndLog}</span>
              </button>
            )}

            <button
              type="button"
              onClick={handleApRestart}
              className={`inline-flex min-h-[48px] items-center justify-center gap-1.5 rounded-xl border-2 px-4 text-sm font-semibold sm:min-h-[48px] sm:flex-1 sm:text-[0.95rem] ${
                isDay
                  ? 'border-[#dc2626]/75 bg-white text-[#dc2626] active:bg-red-50'
                  : 'border-[#ff5a47]/70 bg-black text-[#ff5a47] active:bg-[#2a0c08]'
              }`}
            >
              <RotateCcw className="h-4 w-4 shrink-0" />
              <span>{t.apRestartBtn}</span>
            </button>

            <button
              type="button"
              onPointerDown={handleStopPointerDown}
              onPointerUp={handleStopPointerClear}
              onPointerLeave={handleStopPointerClear}
              onPointerCancel={handleStopPointerClear}
              className={`relative min-h-[48px] overflow-hidden rounded-xl border-2 px-4 text-sm font-semibold sm:min-h-[48px] sm:flex-1 sm:text-[0.95rem] ${
                isDay
                  ? 'border-slate-400 bg-white text-slate-700'
                  : 'border-[#555] bg-black text-[#9a9a9a]'
              }`}
            >
              <span
                className={`pointer-events-none absolute inset-0 origin-left ${
                  isDay ? 'bg-slate-900/15' : 'bg-white/30'
                } ${
                  holdingCancel
                    ? 'scale-x-100 transition-transform duration-[900ms] ease-linear'
                    : 'scale-x-0 transition-none'
                }`}
              />
              <span className="relative z-10">{t.holdToCancel}</span>
            </button>
          </div>
        </main>
      ) : (
        <div
          key={setupScreen}
          onTouchStart={handleScreenTouchStart}
          onTouchMove={handleScreenTouchMove}
          onTouchEnd={handleScreenTouchEnd}
          onTouchCancel={handleScreenTouchCancel}
          className={`relative flex min-h-0 flex-1 flex-col transition-transform duration-150 ease-out ${
            swipeBucket === 3
              ? 'translate-x-12'
              : swipeBucket === 2
              ? 'translate-x-7'
              : swipeBucket === 1
              ? 'translate-x-3'
              : swipeBucket === -3
              ? '-translate-x-12'
              : swipeBucket === -2
              ? '-translate-x-7'
              : swipeBucket === -1
              ? '-translate-x-3'
              : navDirection === 'forward'
              ? 'animate-slide-right'
              : navDirection === 'back'
              ? 'animate-slide-left'
              : ''
          }`}
        >
          {swipeBucket > 0 && (
            <div
              aria-hidden="true"
              className={`pointer-events-none fixed top-1/2 left-2.5 z-40 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border shadow-lg transition ${
                swipeBucket === 3
                  ? isDay
                    ? 'border-[#dc2626] bg-[#dc2626] text-white'
                    : 'border-[#ff5a47] bg-[#ff5a47] text-black'
                  : isDay
                  ? 'border-slate-300 bg-white/95 text-slate-700'
                  : 'border-neutral-700 bg-[#0d151b]/95 text-neutral-200'
              }`}
            >
              <ChevronLeft className="h-5 w-5" />
            </div>
          )}
          {swipeBucket < 0 && (
            <div
              aria-hidden="true"
              className={`pointer-events-none fixed top-1/2 right-2.5 z-40 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border shadow-lg transition ${
                swipeBucket === -3
                  ? isDay
                    ? 'border-[#dc2626] bg-[#dc2626] text-white'
                    : 'border-[#ff5a47] bg-[#ff5a47] text-black'
                  : isDay
                  ? 'border-slate-300 bg-white/95 text-slate-700'
                  : 'border-neutral-700 bg-[#0d151b]/95 text-neutral-200'
              }`}
            >
              <ChevronRight className="h-5 w-5" />
            </div>
          )}

          {setupScreen === 'choose' ? (
        /* Screen 1: YachtRacing Timer Editorial Front Page */
        <main className="flex min-h-0 flex-1 flex-col overflow-y-auto pb-[calc(14px+env(safe-area-inset-bottom,0px))]">
          {/* Compact Hero Banner */}
          <section className="relative w-full shrink-0 overflow-hidden border-b border-neutral-800/80 bg-gradient-to-br from-[#0b1318] via-[#122027] to-[#080d11]">
            {heroLoaded && (
              <img
                src={heroImg}
                alt="Racing keelboats under full sail"
                decoding="async"
                referrerPolicy="no-referrer"
                onError={() => setHeroLoaded(false)}
                className="absolute inset-0 h-full w-full object-cover object-center opacity-75"
              />
            )}
            <div className="absolute inset-0 bg-gradient-to-r from-[#081014]/95 via-[#081014]/75 to-[#081014]/25" />

            <div className="relative z-10 mx-auto max-w-5xl py-3.5 pl-[max(1rem,env(safe-area-inset-left,0px))] pr-[max(1rem,env(safe-area-inset-right,0px))] sm:py-5 sm:pl-[max(1.5rem,env(safe-area-inset-left,0px))] sm:pr-[max(1.5rem,env(safe-area-inset-right,0px))]">
              <div className="flex items-center gap-2">
                <span className="h-[2px] w-4 bg-[#ff5a47]" aria-hidden="true" />
                <span className="text-[10px] font-semibold tracking-[0.2em] text-slate-300 uppercase sm:text-[11px]">
                  {t.heroEyebrow}
                </span>
              </div>

              <h1 className="mt-1.5 mb-0 text-2xl leading-[1.08] font-extrabold tracking-tight text-white text-balance sm:text-4xl">
                YachtRacing Timer<span className="text-[#ff5a47]">.</span>
              </h1>

              <p className="mt-1 mb-0 max-w-xl text-xs leading-relaxed text-slate-300 sm:text-sm">
                {t.heroSubtitle}
              </p>
            </div>
          </section>

          {/* Controls & Live Telemetry Section positioned directly under Hero */}
          <section className="mx-auto flex w-full max-w-5xl flex-1 flex-col justify-start gap-3 pt-2.5 pl-[max(1rem,env(safe-area-inset-left,0px))] pr-[max(1rem,env(safe-area-inset-right,0px))] sm:pt-4 sm:pl-[max(1.5rem,env(safe-area-inset-left,0px))] sm:pr-[max(1.5rem,env(safe-area-inset-right,0px))]">
            {/* Wind & Readiness Row */}
            <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
              <div className="flex flex-wrap items-center gap-3 text-xs">
                <button
                  type="button"
                  onClick={() => {
                    if (wakeLockEnabled) {
                      void requestWakeLock();
                    }
                  }}
                  className={`inline-flex min-h-[34px] items-center gap-1.5 bg-transparent px-1 py-1 whitespace-nowrap ${
                    !wakeLockEnabled || wakeLockActive ? mutedText : warnText
                  }`}
                >
                  <span
                    className={`h-2 w-2 rounded-full ${
                      !wakeLockEnabled
                        ? 'bg-neutral-500'
                        : wakeLockActive
                        ? 'bg-[#18ff4d]'
                        : 'bg-[#ffb020]'
                    }`}
                  />
                  <span>
                    {!wakeLockEnabled
                      ? t.screenAuto
                      : wakeLockActive
                      ? t.screenOnFront
                      : t.wakeLockOffFront}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={ensureAudioReady}
                  className={`inline-flex min-h-[34px] items-center gap-1.5 bg-transparent px-1 py-1 whitespace-nowrap ${
                    !anyAudioEnabled || isAudioReady ? mutedText : warnText
                  }`}
                >
                  <span
                    className={`h-2 w-2 rounded-full ${
                      !anyAudioEnabled
                        ? 'bg-neutral-500'
                        : isAudioReady
                        ? 'bg-[#18ff4d]'
                        : 'bg-[#ffb020]'
                    }`}
                  />
                  <span>
                    {!anyAudioEnabled ? t.muted : isAudioReady ? t.soundReady : t.soundTapFront}
                  </span>
                </button>
              </div>

              <div className="w-full md:w-auto md:min-w-[260px]">
                <WindBadge
                  wind={wind}
                  unit={windUnit}
                  loading={windLoading}
                  statusError={windError}
                  onRefresh={refreshWind}
                  isDay={isDay}
                  lang={lang}
                  t={t}
                />
              </div>
            </div>

            {/* Start Mode Selection + Race Log + Start Guide */}
            <div className="grid grid-cols-1 gap-2.5 md:grid-cols-2">
              <button
                type="button"
                onClick={() => chooseMode('fleet')}
                className={`flex min-h-[74px] items-center gap-4 rounded-2xl border px-4 py-3 text-left transition sm:min-h-[82px] sm:px-5 ${primaryOutlineBtn}`}
              >
                <div
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${
                    isDay
                      ? 'border-red-200 bg-red-50'
                      : 'border-[#ff5a47]/40 bg-[#ff5a47]/10'
                  }`}
                >
                  <Flag className={`h-5 w-5 ${isDay ? 'text-[#dc2626]' : 'text-[#ff5a47]'}`} />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-[1.08rem] font-bold leading-tight sm:text-[1.15rem]">
                    {t.fleetStartTitle(fleetMinutes)}
                  </div>
                  <div className={`mt-0.5 text-[0.84rem] leading-snug ${mutedText}`}>
                    {t.fleetStartDesc}
                  </div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => chooseMode('clock')}
                className={`flex min-h-[74px] items-center gap-4 rounded-2xl border px-4 py-3 text-left transition sm:min-h-[82px] sm:px-5 ${primaryOutlineBtn}`}
              >
                <div
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${
                    isDay
                      ? 'border-red-200 bg-red-50'
                      : 'border-[#ff5a47]/40 bg-[#ff5a47]/10'
                  }`}
                >
                  <Clock className={`h-5 w-5 ${isDay ? 'text-[#dc2626]' : 'text-[#ff5a47]'}`} />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-[1.08rem] font-bold leading-tight sm:text-[1.15rem]">
                    {t.staggeredStartTitle}
                  </div>
                  <div className={`mt-0.5 text-[0.84rem] leading-snug ${mutedText}`}>
                    {t.staggeredStartDesc}
                  </div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => {
                  if (Date.now() < suppressClickUntilRef.current) return;
                  navigateTo('race-log', 'forward');
                }}
                className={`flex min-h-[66px] items-center gap-4 rounded-2xl border px-4 py-2.5 text-left transition md:col-span-2 sm:min-h-[72px] sm:px-5 ${primaryOutlineBtn}`}
              >
                <div
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${
                    isDay
                      ? 'border-slate-200 bg-slate-100'
                      : 'border-neutral-700 bg-neutral-900'
                  }`}
                >
                  <BookOpen className={`h-5 w-5 ${isDay ? 'text-slate-700' : 'text-slate-200'}`} />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="text-[1.06rem] font-bold leading-tight sm:text-[1.12rem]">
                      {t.raceLogTitle}
                    </span>
                    <span className={`font-mono text-xs tabular-nums ${mutedText}`}>
                      {t.raceCount(raceLogEntries.length)}
                    </span>
                  </div>
                  <div className={`mt-0.5 text-[0.83rem] leading-snug ${mutedText}`}>
                    {t.raceLogDesc}
                  </div>
                </div>
              </button>

              <button
                type="button"
                onClick={() => {
                  if (Date.now() < suppressClickUntilRef.current) return;
                  navigateTo('start-guide', 'forward');
                }}
                className={`flex min-h-[66px] items-center gap-4 rounded-2xl border px-4 py-2.5 text-left transition md:col-span-2 sm:min-h-[72px] sm:px-5 ${primaryOutlineBtn}`}
              >
                <div
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${
                    isDay
                      ? 'border-slate-200 bg-slate-100'
                      : 'border-neutral-700 bg-neutral-900'
                  }`}
                >
                  <Compass className={`h-5 w-5 ${isDay ? 'text-slate-700' : 'text-slate-200'}`} />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-[1.06rem] font-bold leading-tight sm:text-[1.12rem]">
                    {t.startGuideTitle}
                  </div>
                  <div className={`mt-0.5 text-[0.83rem] leading-snug ${mutedText}`}>
                    {t.startGuideDesc}
                  </div>
                </div>
              </button>
            </div>

            {accessStatus?.mode === 'trial' ? (
              <div
                className={`mt-2 flex flex-wrap items-center justify-center gap-x-2 gap-y-1 rounded-xl border px-3 py-2 text-xs ${
                  isDay
                    ? 'border-amber-200 bg-amber-50/90 text-amber-900'
                    : 'border-amber-500/30 bg-amber-500/10 text-amber-200'
                }`}
              >
                <span className="font-medium">
                  {t.frontNoLicenseTrial(accessStatus.trialDaysRemaining)}
                </span>
                <button
                  type="button"
                  onClick={() => setAuthModalOpen(true)}
                  className={`font-semibold underline underline-offset-2 transition ${
                    isDay ? 'text-amber-950 hover:text-[#dc2626]' : 'text-white hover:text-[#ff5a47]'
                  }`}
                >
                  {t.enterLicenseBtn}
                </button>
              </div>
            ) : isPreviewMode ? (
              <div
                className={`mt-2 flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1.5 rounded-xl border px-3 py-2 text-xs ${
                  isDay
                    ? 'border-amber-200 bg-amber-50/90 text-amber-950'
                    : 'border-amber-500/30 bg-amber-500/10 text-amber-100'
                }`}
              >
                <Lock className="h-3.5 w-3.5 shrink-0 text-amber-500" />
                <span className="font-medium">
                  {isUnverifiedPreview && accessStatus.account
                    ? t.previewUnverifiedNotice(accessStatus.account.email)
                    : t.previewFrontNotice}
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={openAppGuide}
                    className={`font-semibold underline underline-offset-2 transition ${
                      isDay ? 'text-amber-800 hover:text-slate-900' : 'text-amber-200 hover:text-white'
                    }`}
                  >
                    {t.previewOpenGuideBtn}
                  </button>
                  <span aria-hidden="true" className="opacity-40">
                    ·
                  </span>
                  <button
                    type="button"
                    onClick={() => setAuthModalOpen(true)}
                    className={`font-semibold underline underline-offset-2 transition ${
                      isDay ? 'text-amber-950 hover:text-[#dc2626]' : 'text-white hover:text-[#22c55e]'
                    }`}
                  >
                    {isUnverifiedPreview ? t.previewManageAccountBtn : t.previewSignInActionBtn}
                  </button>
                </div>
              </div>
            ) : null}

            <footer
              className={`mt-3 flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-center text-[11px] tracking-wide ${
                isDay ? 'text-slate-400' : 'text-neutral-600'
              }`}
            >
              <span>© 2026 Yachtracing.dk</span>
              <span aria-hidden="true">·</span>
              <span>v{__APP_VERSION__}</span>
              <span aria-hidden="true">·</span>
              <button
                type="button"
                onClick={() => setTermsOpen(true)}
                className={`underline underline-offset-2 transition ${
                  isDay ? 'hover:text-slate-700' : 'hover:text-neutral-300'
                }`}
              >
                {t.legalFooterLink}
              </button>
            </footer>
          </section>
        </main>
      ) : setupScreen === 'race-log' ? (
        <Suspense fallback={<div className="flex-1" />}>
          <RaceLogView
            entries={raceLogEntries}
            onSaveEntry={handleSaveRaceLogEntry}
            onDeleteEntry={handleDeleteRaceLogEntry}
            boatProfile={boatProfile}
            onSaveBoatProfile={handleSaveBoatProfile}
            accountUid={accessStatus.account?.uid ?? null}
            readOnlyPreview={isPreviewMode}
            onRequireAuth={() => setAuthModalOpen(true)}
            onOpenGuide={openAppGuide}
            syncStatus={syncStatus}
            currentWind={wind}
            windUnit={windUnit}
            defaultStartMode={activeMode}
            defaultStartTime={
              hours && minutes && seconds ? `${hours}:${minutes}:${seconds}` : ''
            }
            draftEntry={raceLogDraft}
            onClearDraft={() => setRaceLogDraft(null)}
            isDay={isDay}
            lang={lang}
            t={t}
          />
        </Suspense>
      ) : setupScreen === 'start-guide' ? (
        <Suspense fallback={<div className="flex-1" />}>
          <StartGuideView onBackToTimer={() => navigateTo('choose', 'back')} isDay={isDay} t={t} />
        </Suspense>
      ) : setupScreen === 'fleet-setup' ? (
        /* Screen 2: Fleet Start (5-4-1-0 Committee Boat Signal) */
        <main className="flex min-h-0 w-full flex-1 flex-col overflow-y-auto pt-2 pb-[calc(14px+env(safe-area-inset-bottom,0px))] pl-[max(1rem,env(safe-area-inset-left,0px))] pr-[max(1rem,env(safe-area-inset-right,0px))] sm:pl-[max(1.5rem,env(safe-area-inset-left,0px))] sm:pr-[max(1.5rem,env(safe-area-inset-right,0px))]">
          <div className="mx-auto my-auto flex w-full max-w-3xl flex-col gap-3 py-1 sm:gap-2.5">
            <div className="flex flex-col items-center gap-2 sm:flex-row sm:items-center sm:justify-between">
              <LiveClock isDay={isDay} label={t.timeNow} />
              <div className="w-full sm:w-auto sm:min-w-[270px]">
                <WindBadge
                  wind={wind}
                  unit={windUnit}
                  loading={windLoading}
                  statusError={windError}
                  onRefresh={refreshWind}
                  isDay={isDay}
                  lang={lang}
                  t={t}
                />
              </div>
            </div>

            <div>
              <p className={`mb-1.5 text-center text-[0.9rem] ${mutedText}`}>
                {t.fleetCountdownLength}
              </p>
              <div className="flex gap-3">
                {FLEET_PRESETS.map((mins) => {
                  const selected = fleetMinutes === mins;
                  return (
                    <button
                      key={mins}
                      type="button"
                      onClick={() => {
                        setFleetMinutes(mins);
                        saveStorage(STORE.fleetMin, String(mins));
                      }}
                      className={`min-h-[48px] flex-1 rounded-[14px] border-2 font-mono text-[1.15rem] font-bold transition sm:min-h-[50px] sm:text-[1.2rem] ${
                        selected
                          ? isDay
                            ? 'border-[#dc2626] bg-red-50 text-[#dc2626]'
                            : 'border-[#ff2a1f] bg-[#ff2a1f]/20 text-[#ff2a1f]'
                          : isDay
                          ? 'border-slate-300 bg-white text-slate-600'
                          : 'border-[#444] bg-black text-[#9a9a9a]'
                      }`}
                    >
                      {mins}:00
                    </button>
                  );
                })}
              </div>
            </div>

            {isPreviewMode && (
              <div
                className={`flex flex-wrap items-center justify-between gap-2 rounded-xl border px-3.5 py-2 text-xs ${
                  isDay
                    ? 'border-amber-200 bg-amber-50 text-amber-950'
                    : 'border-amber-500/35 bg-amber-500/10 text-amber-100'
                }`}
              >
                <div className="flex min-w-0 flex-1 items-center gap-2">
                  <Lock className="h-3.5 w-3.5 shrink-0 text-amber-500" />
                  <span className="font-medium leading-snug">
                    {isUnverifiedPreview ? t.previewUnverifiedBanner : t.previewActionBanner}
                  </span>
                </div>
                <div className="flex shrink-0 items-center gap-1.5">
                  <button
                    type="button"
                    onClick={openAppGuide}
                    className={`min-h-[30px] shrink-0 rounded-lg border px-2.5 text-xs font-semibold transition ${
                      isDay
                        ? 'border-amber-300 bg-amber-100/70 text-amber-950 hover:border-amber-500'
                        : 'border-amber-400/30 bg-black/30 text-amber-100 hover:border-amber-300'
                    }`}
                  >
                    {t.previewOpenGuideBtn}
                  </button>
                  <button
                    type="button"
                    onClick={() => setAuthModalOpen(true)}
                    className={`min-h-[30px] shrink-0 rounded-lg border px-2.5 text-xs font-bold transition ${
                      isDay
                        ? 'border-amber-300 bg-white text-amber-950 hover:border-[#dc2626]'
                        : 'border-amber-400/40 bg-black/50 text-white hover:border-[#22c55e]'
                    }`}
                  >
                    {isUnverifiedPreview ? t.previewManageAccountBtn : t.previewSignInActionBtn}
                  </button>
                </div>
              </div>
            )}

            <button
              type="button"
              data-no-swipe="true"
              onPointerDown={() => startFleetCountdown(fleetMinutes)}
              onClick={() => startFleetCountdown(fleetMinutes)}
              className={`inline-flex min-h-[54px] items-center justify-center gap-2 rounded-[14px] border-2 px-[18px] text-[1.1rem] font-semibold sm:min-h-[52px] sm:text-[1.15rem] ${
                isPreviewMode
                  ? isDay
                    ? 'border-slate-300 bg-slate-200 text-slate-700 active:bg-slate-300'
                    : 'border-neutral-700 bg-neutral-900 text-neutral-200 active:bg-neutral-800'
                  : isDay
                  ? 'border-[#dc2626] bg-[#dc2626] text-white active:bg-[#b91c1c]'
                  : 'border-[#ff2a1f] bg-[#ff2a1f] text-black active:bg-[#ff6a60]'
              }`}
            >
              {isPreviewMode ? (
                <>
                  <Lock className="h-4 w-4 shrink-0" />
                  <span>{t.previewSignInToStart}</span>
                </>
              ) : (
                <span>{t.startFleetNow(fleetMinutes)}</span>
              )}
            </button>

            <p className={`m-0 text-center text-[0.82rem] leading-[1.35] ${mutedText}`}>
              {t.fleetHelperText}
            </p>

            {startLinePingEnabled && (
              <StartLinePingBar
                boatEnd={linePing.boatEnd}
                pinEnd={linePing.pinEnd}
                lineLengthM={linePing.lineLengthM}
                lineReady={linePing.lineReady}
                pinging={linePing.pinging}
                pingError={linePing.pingError}
                onPingBoat={isPreviewMode ? () => setAuthModalOpen(true) : linePing.pingBoat}
                onPingPin={isPreviewMode ? () => setAuthModalOpen(true) : linePing.pingPin}
                onClearLine={linePing.clearLine}
                isDay={isDay}
                t={t}
              />
            )}
          </div>
        </main>
      ) : (
        /* Screen 3: Staggered Start (Clock time hh:mm:ss) */
        <main className="flex min-h-0 w-full flex-1 flex-col overflow-y-auto pt-2 pb-[calc(14px+env(safe-area-inset-bottom,0px))] pl-[max(1rem,env(safe-area-inset-left,0px))] pr-[max(1rem,env(safe-area-inset-right,0px))] sm:pl-[max(1.5rem,env(safe-area-inset-left,0px))] sm:pr-[max(1.5rem,env(safe-area-inset-right,0px))]">
          <div className="mx-auto my-auto flex w-full max-w-3xl flex-col gap-2.5 py-1 sm:gap-2">
            <div className="flex flex-col items-center gap-2 sm:flex-row sm:items-center sm:justify-between">
              <LiveClock isDay={isDay} label={t.timeNow} />
              <div className="w-full sm:w-auto sm:min-w-[270px]">
                <WindBadge
                  wind={wind}
                  unit={windUnit}
                  loading={windLoading}
                  statusError={windError}
                  onRefresh={refreshWind}
                  isDay={isDay}
                  lang={lang}
                  t={t}
                />
              </div>
            </div>

            <p className={`mt-0.5 mb-0 text-center text-[0.9rem] ${mutedText}`}>
              {t.startTimeLabel}
            </p>

            <div
              className={`flex items-center justify-center gap-2 font-mono font-bold sm:gap-3 ${
                isDay ? 'text-[#dc2626]' : 'text-[#ff2a1f]'
              }`}
            >
              <input
                ref={hourRef}
                type="text"
                inputMode="numeric"
                pattern="[0-9]*"
                autoComplete="off"
                placeholder="--"
                aria-label={t.hourAria}
                value={hours}
                onFocus={(e) => handleFieldFocus(0, e.currentTarget)}
                onChange={(e) =>
                  handleFieldChange(0, e.target.value, hours, setHours, minuteRef)
                }
                onBlur={(e) => handleFieldBlur(e.currentTarget.value, setHours)}
                onKeyDown={(e) => handleFieldKeyDown(e, hours)}
                className={`w-[26vw] max-w-[165px] select-text rounded-xl border-2 py-[0.04em] text-center font-mono text-[min(13vw,16vh)] font-bold focus:outline-3 focus:outline-offset-2 sm:w-[22vw] sm:max-w-[180px] ${inputCls}`}
              />
              <span className="text-[min(9vw,12vh)]">:</span>
              <input
                ref={minuteRef}
                type="text"
                inputMode="numeric"
                pattern="[0-9]*"
                autoComplete="off"
                placeholder="--"
                aria-label={t.minuteAria}
                value={minutes}
                onFocus={(e) => handleFieldFocus(1, e.currentTarget)}
                onChange={(e) =>
                  handleFieldChange(1, e.target.value, minutes, setMinutes, secondRef)
                }
                onBlur={(e) => handleFieldBlur(e.currentTarget.value, setMinutes)}
                onKeyDown={(e) => handleFieldKeyDown(e, minutes, hourRef)}
                className={`w-[26vw] max-w-[165px] select-text rounded-xl border-2 py-[0.04em] text-center font-mono text-[min(13vw,16vh)] font-bold focus:outline-3 focus:outline-offset-2 sm:w-[22vw] sm:max-w-[180px] ${inputCls}`}
              />
              <span className="text-[min(9vw,12vh)]">:</span>
              <input
                ref={secondRef}
                type="text"
                inputMode="numeric"
                pattern="[0-9]*"
                autoComplete="off"
                placeholder="--"
                aria-label={t.secondAria}
                value={seconds}
                onFocus={(e) => handleFieldFocus(2, e.currentTarget)}
                onChange={(e) =>
                  handleFieldChange(2, e.target.value, seconds, setSeconds)
                }
                onBlur={(e) => handleFieldBlur(e.currentTarget.value, setSeconds)}
                onKeyDown={(e) => handleFieldKeyDown(e, seconds, minuteRef)}
                className={`w-[26vw] max-w-[165px] select-text rounded-xl border-2 py-[0.04em] text-center font-mono text-[min(13vw,16vh)] font-bold focus:outline-3 focus:outline-offset-2 sm:w-[22vw] sm:max-w-[180px] ${inputCls}`}
              />
            </div>

            <div className="flex items-center justify-center gap-2">
              <button
                type="button"
                onClick={() => applyQuickClockOffset('next-min')}
                className={`min-h-[38px] rounded-xl border px-3 font-mono text-xs font-semibold transition ${iconBtnCls}`}
              >
                {t.quickNextMin}
              </button>
              <button
                type="button"
                onClick={() => applyQuickClockOffset(5)}
                className={`min-h-[38px] rounded-xl border px-3 font-mono text-xs font-semibold transition ${iconBtnCls}`}
              >
                {t.quickPlus5}
              </button>
              <button
                type="button"
                onClick={() => applyQuickClockOffset(10)}
                className={`min-h-[38px] rounded-xl border px-3 font-mono text-xs font-semibold transition ${iconBtnCls}`}
              >
                {t.quickPlus10}
              </button>
            </div>

            <p
              role="alert"
              className={`m-0 min-h-[1.1em] text-center text-xs sm:text-sm ${
                isDay ? 'text-slate-900' : 'text-white'
              }`}
            >
              {error?.type === 'fill-digits'
                ? t.errFillDigits
                : error?.type === 'invalid-time'
                ? t.errInvalidTime
                : error?.type === 'time-passed'
                ? t.errTimePassed(error.clock)
                : ''}
            </p>

            {isPreviewMode && (
              <div
                className={`flex flex-wrap items-center justify-between gap-2 rounded-xl border px-3.5 py-2 text-xs ${
                  isDay
                    ? 'border-amber-200 bg-amber-50 text-amber-950'
                    : 'border-amber-500/35 bg-amber-500/10 text-amber-100'
                }`}
              >
                <div className="flex min-w-0 flex-1 items-center gap-2">
                  <Lock className="h-3.5 w-3.5 shrink-0 text-amber-500" />
                  <span className="font-medium leading-snug">
                    {isUnverifiedPreview ? t.previewUnverifiedBanner : t.previewActionBanner}
                  </span>
                </div>
                <div className="flex shrink-0 items-center gap-1.5">
                  <button
                    type="button"
                    onClick={openAppGuide}
                    className={`min-h-[30px] shrink-0 rounded-lg border px-2.5 text-xs font-semibold transition ${
                      isDay
                        ? 'border-amber-300 bg-amber-100/70 text-amber-950 hover:border-amber-500'
                        : 'border-amber-400/30 bg-black/30 text-amber-100 hover:border-amber-300'
                    }`}
                  >
                    {t.previewOpenGuideBtn}
                  </button>
                  <button
                    type="button"
                    onClick={() => setAuthModalOpen(true)}
                    className={`min-h-[30px] shrink-0 rounded-lg border px-2.5 text-xs font-bold transition ${
                      isDay
                        ? 'border-amber-300 bg-white text-amber-950 hover:border-[#dc2626]'
                        : 'border-amber-400/40 bg-black/50 text-white hover:border-[#22c55e]'
                    }`}
                  >
                    {isUnverifiedPreview ? t.previewManageAccountBtn : t.previewSignInActionBtn}
                  </button>
                </div>
              </div>
            )}

            <button
              type="button"
              onClick={startClockCountdown}
              className={`inline-flex min-h-[54px] items-center justify-center gap-2 rounded-[14px] border-2 px-[18px] text-[1.1rem] font-semibold sm:min-h-[52px] sm:text-[1.15rem] ${
                isPreviewMode
                  ? isDay
                    ? 'border-slate-300 bg-slate-200 text-slate-700 active:bg-slate-300'
                    : 'border-neutral-700 bg-neutral-900 text-neutral-200 active:bg-neutral-800'
                  : isDay
                  ? 'border-[#dc2626] bg-[#dc2626] text-white active:bg-[#b91c1c]'
                  : 'border-[#ff2a1f] bg-[#ff2a1f] text-black active:bg-[#ff6a60]'
              }`}
            >
              {isPreviewMode ? (
                <>
                  <Lock className="h-4 w-4 shrink-0" />
                  <span>{t.previewSignInToStart}</span>
                </>
              ) : (
                <span>{t.startCountdownBtn}</span>
              )}
            </button>

            {startLinePingEnabled && (
              <StartLinePingBar
                boatEnd={linePing.boatEnd}
                pinEnd={linePing.pinEnd}
                lineLengthM={linePing.lineLengthM}
                lineReady={linePing.lineReady}
                pinging={linePing.pinging}
                pingError={linePing.pingError}
                onPingBoat={isPreviewMode ? () => setAuthModalOpen(true) : linePing.pingBoat}
                onPingPin={isPreviewMode ? () => setAuthModalOpen(true) : linePing.pingPin}
                onClearLine={linePing.clearLine}
                isDay={isDay}
                t={t}
              />
            )}
          </div>
        </main>
          )}
        </div>
      )}

      {settingsOpen && (
        <Suspense fallback={null}>
          <SettingsModal
            open
            initialGuideOpen={settingsInitialGuide}
            onClose={() => {
              setSettingsOpen(false);
              setSettingsInitialGuide(false);
            }}
            fleetMinutes={fleetMinutes}
            onChangeFleetMinutes={(mins) => {
              setFleetMinutes(mins);
              saveStorage(STORE.fleetMin, String(mins));
            }}
            hornEnabled={hornEnabled}
            onToggleHorn={() => {
              const next = !hornEnabled;
              setHornEnabled(next);
              saveStorage(STORE.horn, next ? '1' : '0');
              if (!next) stopAllAudio();
            }}
            onTestSound={handleTestSound}
            finalCountdownAudio={finalCountdownAudio}
            onChangeFinalCountdownAudio={(mode) => {
              setFinalCountdownAudio(mode);
              saveStorage(STORE.finalCountdownAudio, mode);
              if (mode === 'voice') {
                if (unlockSpeechSynthesis()) {
                  setSpeechReady(true);
                }
              } else {
                stopSpeechCountdown();
                if (mode === 'beep') {
                  ensureAudioReady();
                }
              }
            }}
            onTestFinalCountdown={handleTestFinalCountdown}
            startFlashEnabled={startFlashEnabled}
            onToggleStartFlash={() => {
              const next = !startFlashEnabled;
              setStartFlashEnabled(next);
              saveStorage(STORE.flash, next ? '1' : '0');
            }}
            vibrationEnabled={vibrationEnabled}
            onToggleVibration={() => {
              const next = !vibrationEnabled;
              setVibrationEnabled(next);
              saveStorage(STORE.vibration, next ? '1' : '0');
              if (next && typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
                try {
                  navigator.vibrate(70);
                } catch {
                  // Ignore vibration restrictions
                }
              }
            }}
            wakeLockEnabled={wakeLockEnabled}
            onToggleWakeLock={() => {
              const next = !wakeLockEnabled;
              setWakeLockEnabled(next);
              saveStorage(STORE.wakeLock, next ? '1' : '0');
              if (!next) {
                void releaseWakeLock();
              }
            }}
            startLinePingEnabled={startLinePingEnabled}
            onToggleStartLinePing={() => {
              const next = !startLinePingEnabled;
              setStartLinePingEnabled(next);
              saveStorage(STORE.startLinePing, next ? '1' : '0');
            }}
            raceTrackEnabled={raceTrackEnabled}
            onToggleRaceTrack={() => {
              const next = !raceTrackEnabled;
              setRaceTrackEnabled(next);
              saveStorage(STORE.raceTrack, next ? '1' : '0');
            }}
            showSogEnabled={showSogEnabled}
            onToggleShowSog={() => {
              const next = !showSogEnabled;
              setShowSogEnabled(next);
              saveStorage(STORE.showSog, next ? '1' : '0');
            }}
            showCogEnabled={showCogEnabled}
            onToggleShowCog={() => {
              const next = !showCogEnabled;
              setShowCogEnabled(next);
              saveStorage(STORE.showCog, next ? '1' : '0');
            }}
            mobEnabled={mobEnabled}
            onToggleMob={() => {
              const next = !mobEnabled;
              setMobEnabled(next);
              saveStorage(STORE.mob, next ? '1' : '0');
            }}
            windUnit={windUnit}
            onChangeWindUnit={(unit) => {
              setWindUnit(unit);
              saveStorage(STORE.windUnit, unit);
            }}
            theme={theme}
            onChangeTheme={(next) => {
              setTheme(next);
              saveStorage(STORE.theme, next);
            }}
            lang={lang}
            onChangeLanguage={(next) => {
              setLang(next);
              saveStorage(STORE.lang, next);
            }}
            accessStatus={accessStatus}
            onOpenAccount={() => setAuthModalOpen(true)}
            onOpenAdmin={() => setAdminModalOpen(true)}
            onOpenTerms={() => setTermsOpen(true)}
            t={t}
          />
        </Suspense>
      )}

      {authModalOpen && (
        <Suspense fallback={null}>
          <AuthModal
            open
            onClose={() => setAuthModalOpen(false)}
            onAuthUpdated={handleAuthUpdated}
            onSyncNow={syncCloudNow}
            accessStatus={accessStatus}
            theme={theme}
            t={t}
          />
        </Suspense>
      )}

      {adminModalOpen && (
        <Suspense fallback={null}>
          <AdminLicenseModal
            open
            onClose={() => setAdminModalOpen(false)}
            onLicensePolicyChanged={() => {
              const instant = getInstantAccessStatus();
              setAccessStatus(instant);
              syncActiveRaceLogAccount(instant.account?.uid ?? null);
              void refreshLicenseStatus();
            }}
            theme={theme}
            t={t}
          />
        </Suspense>
      )}

      {termsOpen && (
        <Suspense fallback={null}>
          <TermsModal open onClose={() => setTermsOpen(false)} theme={theme} lang={lang} />
        </Suspense>
      )}

      {mobTracker.isActive && !mobMinimized && (
        <Suspense fallback={null}>
          <MobEmergencyModal
            open
            elapsedSec={mobTracker.elapsedSec}
            mobPoint={mobTracker.mobPoint}
            telemetry={mobTracker.telemetry}
            gpsError={mobTracker.gpsError}
            onMinimize={() => setMobMinimized(true)}
            onClearMob={() => {
              mobTracker.clearMob();
              setMobMinimized(false);
            }}
            isDay={isDay}
            lang={lang}
            t={t}
          />
        </Suspense>
      )}

      <OfflineIndicator t={t} />
    </div>
  );
}
