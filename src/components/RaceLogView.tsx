import React, { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  BarChart3,
  Check,
  Cloud,
  Download,
  Lock,
  Navigation,
  Pencil,
  Plus,
  Sailboat,
  Share2,
  Trash2,
  Wind,
  X,
} from 'lucide-react';
import { formatWindSpeed, type WindReading, type WindUnit } from '../hooks/useLocalWind';
import type { RaceTrackData } from '../hooks/useRaceTracker';
import { formatCompassLocalized, type Language, type Translations } from '../i18n/translations';
import {
  formatBoatLogSummary,
  type BoatProfile,
} from '../services/boatProfile';
import { MyBoatPanel } from './MyBoatPanel';

const TrackViewerModal = lazy(() =>
  import('./TrackViewerModal').then((m) => ({ default: m.TrackViewerModal }))
);

export interface RaceLogEntry {
  id: string;
  raceName: string;
  date: string;
  startTime: string;
  elapsedTime?: string;
  startMode: 'fleet' | 'clock';
  boatClass: string;
  windSummary: string;
  result: string;
  notes: string;
  track?: RaceTrackData;
  createdAt: number;
  updatedAt?: number;
}

export interface RaceLogDraft {
  startMode: 'fleet' | 'clock';
  startTime: string;
  elapsedTime: string;
  windSummary: string;
  track?: RaceTrackData;
}

export type RaceSyncStatus = 'local' | 'syncing' | 'synced' | 'offline';

interface RaceLogViewProps {
  entries: RaceLogEntry[];
  onSaveEntry: (entry: RaceLogEntry) => void;
  onDeleteEntry: (id: string) => void;
  boatProfile: BoatProfile;
  onSaveBoatProfile: (next: BoatProfile) => BoatProfile;
  accountUid?: string | null;
  readOnlyPreview?: boolean;
  onRequireAuth?: () => void;
  onOpenGuide?: () => void;
  syncStatus?: RaceSyncStatus;
  currentWind: WindReading | null;
  windUnit: WindUnit;
  defaultStartMode: 'fleet' | 'clock';
  defaultStartTime: string;
  draftEntry?: RaceLogDraft | null;
  onClearDraft?: () => void;
  isDay: boolean;
  lang: Language;
  t: Translations;
}

const todayISO = () => {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
};

function parsePlacementRank(raw: string): number | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  if (/^(?:dnf|dns|dsq|ocs|ret|bfd|ufd|dnc)\b/i.test(trimmed)) return null;
  const match =
    /^(?:#|nr\.?\s*|plads\s*|place\s*|platz\s*)?(\d{1,3})(?:\s*(?:\.|st|nd|rd|th|\b))/i.exec(
      trimmed
    );
  if (!match) return null;
  const num = Number(match[1]);
  if (!Number.isInteger(num) || num < 1 || num > 500) return null;
  return num;
}

function formatOrdinalRank(rank: number, lang: Language): string {
  if (lang === 'en') {
    const mod100 = rank % 100;
    if (mod100 >= 11 && mod100 <= 13) return `${rank}th`;
    switch (rank % 10) {
      case 1:
        return `${rank}st`;
      case 2:
        return `${rank}nd`;
      case 3:
        return `${rank}rd`;
      default:
        return `${rank}th`;
    }
  }
  return `${rank}.`;
}

export const RaceLogView: React.FC<RaceLogViewProps> = ({
  entries,
  onSaveEntry,
  onDeleteEntry,
  boatProfile,
  onSaveBoatProfile,
  accountUid = null,
  readOnlyPreview = false,
  onRequireAuth,
  onOpenGuide,
  syncStatus = 'local',
  currentWind,
  windUnit,
  defaultStartMode,
  defaultStartTime,
  draftEntry = null,
  onClearDraft,
  isDay,
  lang,
  t,
}) => {
  const [activeTab, setActiveTab] = useState<'races' | 'boat'>('races');
  const prevAccountUidRef = useRef<string | null>(accountUid);

  const boatAutoSummary = useMemo(
    () =>
      formatBoatLogSummary(boatProfile, {
        spinnakerShort: t.myBoatSailConfigSpinShort,
        nonSpinnakerShort: t.myBoatSailConfigNoSpinShort,
      }),
    [boatProfile, t.myBoatSailConfigSpinShort, t.myBoatSailConfigNoSpinShort]
  );
  const prevBoatSummaryRef = useRef<string>(boatAutoSummary);

  const [formOpen, setFormOpen] = useState(entries.length === 0 || !!draftEntry);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [selectedSeason, setSelectedSeason] = useState<'latest' | 'all' | string>('latest');

  const [raceName, setRaceName] = useState('');
  const [date, setDate] = useState(todayISO);
  const [startTime, setStartTime] = useState(defaultStartTime);
  const [elapsedTime, setElapsedTime] = useState('');
  const [startMode, setStartMode] = useState<'fleet' | 'clock'>(defaultStartMode);
  const [boatClass, setBoatClass] = useState(() => boatAutoSummary);
  const [windSummary, setWindSummary] = useState('');
  const [result, setResult] = useState('');
  const [notes, setNotes] = useState('');
  const [trackData, setTrackData] = useState<RaceTrackData | undefined>(undefined);
  const [viewingTrackEntry, setViewingTrackEntry] = useState<RaceLogEntry | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [formError, setFormError] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const currentWindText = useMemo(() => {
    if (!currentWind) return '';
    const base = `${formatWindSpeed(currentWind.speedMs, windUnit)} ${formatCompassLocalized(
      currentWind.directionDeg,
      lang
    )}`;
    if (currentWind.gustsMs !== null) {
      return `${base} (${t.gustLabel} ${formatWindSpeed(currentWind.gustsMs, windUnit)})`;
    }
    return base;
  }, [currentWind, windUnit, lang, t.gustLabel]);

  useEffect(() => {
    if (!draftEntry) return;
    setActiveTab('races');
    setEditingId(null);
    setRaceName('');
    setDate(todayISO());
    setStartTime(draftEntry.startTime);
    setElapsedTime(draftEntry.elapsedTime);
    setStartMode(draftEntry.startMode);
    setBoatClass(boatAutoSummary);
    setWindSummary(draftEntry.windSummary || currentWindText);
    setResult('');
    setNotes('');
    setTrackData(draftEntry.track);
    setFormError('');
    setFormOpen(true);
  }, [draftEntry, currentWindText, boatAutoSummary]);

  const resetForm = () => {
    setEditingId(null);
    setRaceName('');
    setDate(todayISO());
    setStartTime(defaultStartTime);
    setElapsedTime('');
    setStartMode(defaultStartMode);
    setBoatClass(boatAutoSummary);
    setWindSummary(currentWindText);
    setResult('');
    setNotes('');
    setTrackData(undefined);
    setFormError('');
    onClearDraft?.();
  };

  useEffect(() => {
    const accountChanged = prevAccountUidRef.current !== accountUid;
    const summaryChanged = prevBoatSummaryRef.current !== boatAutoSummary;
    prevAccountUidRef.current = accountUid;
    prevBoatSummaryRef.current = boatAutoSummary;
    if (!editingId && !draftEntry) {
      if (accountChanged) {
        setBoatClass(boatAutoSummary);
      } else if (summaryChanged && !boatClass.trim() && boatAutoSummary) {
        setBoatClass(boatAutoSummary);
      }
    }
  }, [accountUid, boatAutoSummary, boatClass, editingId, draftEntry]);

  const handleSaveBoatProfile = (next: BoatProfile): BoatProfile => {
    const saved = onSaveBoatProfile(next);
    if (!editingId && !boatClass.trim()) {
      const nextSummary = formatBoatLogSummary(saved, {
        spinnakerShort: t.myBoatSailConfigSpinShort,
        nonSpinnakerShort: t.myBoatSailConfigNoSpinShort,
      });
      if (nextSummary) setBoatClass(nextSummary);
    }
    return saved;
  };

  const openNewForm = () => {
    setConfirmDeleteId(null);
    resetForm();
    setFormOpen(true);
  };

  const openEditForm = (entry: RaceLogEntry) => {
    setConfirmDeleteId(null);
    setEditingId(entry.id);
    setRaceName(entry.raceName);
    setDate(entry.date);
    setStartTime(entry.startTime);
    setElapsedTime(entry.elapsedTime ?? '');
    setStartMode(entry.startMode);
    setBoatClass(entry.boatClass);
    setWindSummary(entry.windSummary);
    setResult(entry.result);
    setNotes(entry.notes);
    setTrackData(entry.track);
    setFormError('');
    setFormOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (readOnlyPreview) {
      onRequireAuth?.();
      return;
    }
    const trimmedName = raceName.trim();
    if (!trimmedName) {
      setFormError(t.raceNameRequiredErr);
      return;
    }

    const existingTrack = editingId
      ? entries.find((item) => item.id === editingId)?.track
      : undefined;

    const now = Date.now();
    const entry: RaceLogEntry = {
      id: editingId || `${now}-${Math.random().toString(36).slice(2, 7)}`,
      raceName: trimmedName,
      date: date || todayISO(),
      startTime: startTime.trim(),
      elapsedTime: elapsedTime.trim(),
      startMode,
      boatClass: boatClass.trim().slice(0, 80),
      windSummary: windSummary.trim(),
      result: result.trim(),
      notes: notes.trim(),
      track: trackData ?? existingTrack,
      createdAt: editingId
        ? entries.find((item) => item.id === editingId)?.createdAt ?? now
        : now,
      updatedAt: now,
    };

    onSaveEntry(entry);
    setFormOpen(false);
    resetForm();
  };

  const availableSeasons = useMemo(() => {
    const years = new Set<string>();
    for (const entry of entries) {
      const match = /^(\d{4})/.exec(entry.date.trim());
      if (match) years.add(match[1]);
    }
    return Array.from(years).sort((a, b) => b.localeCompare(a));
  }, [entries]);

  const effectiveSeason = useMemo(() => {
    if (selectedSeason === 'all') {
      return availableSeasons.length <= 1 ? (availableSeasons[0] ?? 'all') : 'all';
    }
    if (selectedSeason === 'latest') {
      return availableSeasons[0] ?? 'all';
    }
    if (availableSeasons.includes(selectedSeason)) {
      return selectedSeason;
    }
    return availableSeasons[0] ?? 'all';
  }, [selectedSeason, availableSeasons]);

  const seasonStats = useMemo(() => {
    const seasonEntries =
      effectiveSeason === 'all'
        ? entries
        : entries.filter((entry) => entry.date.trim().startsWith(effectiveSeason));

    let gpsCount = 0;
    let totalDistanceNm = 0;
    let topSpeedKn: number | null = null;
    let resultsCount = 0;
    const ranks: number[] = [];

    for (const entry of seasonEntries) {
      if (entry.track && entry.track.points.length >= 2) {
        gpsCount += 1;
        if (Number.isFinite(entry.track.distanceNm) && entry.track.distanceNm > 0) {
          totalDistanceNm += entry.track.distanceNm;
        }
        if (
          typeof entry.track.maxSpeedKn === 'number' &&
          Number.isFinite(entry.track.maxSpeedKn) &&
          entry.track.maxSpeedKn > 0
        ) {
          topSpeedKn =
            topSpeedKn === null ? entry.track.maxSpeedKn : Math.max(topSpeedKn, entry.track.maxSpeedKn);
        }
      }

      if (entry.result.trim()) {
        resultsCount += 1;
        const parsedRank = parsePlacementRank(entry.result);
        if (parsedRank !== null) {
          ranks.push(parsedRank);
        }
      }
    }

    const bestRank = ranks.length > 0 ? Math.min(...ranks) : null;
    const podiumCount = ranks.filter((r) => r <= 3).length;
    const avgRank =
      ranks.length > 0 ? ranks.reduce((sum, r) => sum + r, 0) / ranks.length : null;

    return {
      raceCount: seasonEntries.length,
      gpsCount,
      totalDistanceNm,
      topSpeedKn,
      resultsCount,
      rankedCount: ranks.length,
      bestRank,
      podiumCount,
      avgRank,
    };
  }, [entries, effectiveSeason]);

  const filteredEntries = useMemo(() => {
    const q = query.trim().toLowerCase();
    const sorted = [...entries].sort((a, b) => {
      if (a.date !== b.date) return b.date.localeCompare(a.date);
      return b.createdAt - a.createdAt;
    });
    if (!q) return sorted;
    return sorted.filter(
      (item) =>
        item.raceName.toLowerCase().includes(q) ||
        item.boatClass.toLowerCase().includes(q) ||
        item.windSummary.toLowerCase().includes(q) ||
        item.result.toLowerCase().includes(q) ||
        item.notes.toLowerCase().includes(q)
    );
  }, [entries, query]);

  const handleExportCSV = () => {
    if (entries.length === 0) return;
    const escape = (val: string) => `"${val.replace(/"/g, '""')}"`;
    const rows = entries.map((r) =>
      [
        r.date,
        r.raceName,
        r.startMode === 'fleet' ? t.fleetModeBtn : t.staggeredModeBtn,
        r.startTime,
        r.elapsedTime || '',
        r.boatClass,
        r.windSummary,
        r.result,
        r.notes,
      ]
        .map(escape)
        .join(',')
    );
    const csv = [t.csvHeaders.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `yachtracing-log-${todayISO()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const formatShareText = (entry: RaceLogEntry) => {
    const lines = [`${entry.raceName} · ${entry.date}`];
    if (entry.result) lines.push(`${t.shareResultLabel}: ${entry.result}`);
    if (entry.elapsedTime) lines.push(`${t.shareElapsedLabel}: ${entry.elapsedTime}`);
    if (entry.boatClass) lines.push(`${t.shareBoatLabel}: ${entry.boatClass}`);
    const modeText = entry.startMode === 'fleet' ? t.fleetModeBtn : t.staggeredModeBtn;
    lines.push(
      `${t.shareStartLabel}: ${entry.startTime ? `${modeText} (${entry.startTime})` : modeText}`
    );
    if (entry.windSummary) lines.push(`${t.shareWindLabel}: ${entry.windSummary}`);
    if (entry.notes) lines.push(`${t.shareNotesLabel}: ${entry.notes}`);
    lines.push('', 'YachtRacing Timer');
    return lines.join('\n');
  };

  const handleShareEntry = async (entry: RaceLogEntry) => {
    const shareText = formatShareText(entry);

    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({
          title: entry.raceName,
          text: shareText,
        });
        return;
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') {
          return;
        }
      }
    }

    try {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        await navigator.clipboard.writeText(shareText);
        setCopiedId(entry.id);
        if (copyTimerRef.current !== null) {
          window.clearTimeout(copyTimerRef.current);
        }
        copyTimerRef.current = window.setTimeout(() => {
          setCopiedId(null);
          copyTimerRef.current = null;
        }, 2000);
      }
    } catch {
      // Ignore clipboard permission errors
    }
  };

  const cardCls = isDay
    ? 'border-slate-200 bg-white text-slate-900'
    : 'border-neutral-800 bg-[#0d151b] text-white';
  const inputCls = isDay
    ? 'border-slate-300 bg-white text-slate-900 placeholder:text-slate-400 focus:border-[#dc2626]'
    : 'border-neutral-700 bg-black text-white placeholder:text-neutral-500 focus:border-[#ff5a47]';
  const mutedCls = isDay ? 'text-slate-600' : 'text-[#9a9a9a]';
  const primaryBtnCls = isDay
    ? 'border-[#dc2626] bg-[#dc2626] text-white active:bg-[#b91c1c]'
    : 'border-[#ff5a47] bg-[#ff5a47] text-black active:bg-[#ff7a6b]';
  const mutedBtnCls = isDay
    ? 'border-slate-300 bg-white text-slate-700 active:bg-slate-100'
    : 'border-neutral-700 bg-black text-neutral-300 active:bg-neutral-900';

  return (
    <main className="flex min-h-0 w-full flex-1 flex-col overflow-y-auto pt-3 pb-[calc(20px+env(safe-area-inset-bottom,0px))] pl-[max(1rem,env(safe-area-inset-left,0px))] pr-[max(1rem,env(safe-area-inset-right,0px))] sm:pl-[max(1.5rem,env(safe-area-inset-left,0px))] sm:pr-[max(1.5rem,env(safe-area-inset-right,0px))]">
      <div className="mx-auto flex w-full max-w-4xl flex-col">
        {/* Header row */}
        <div className="flex flex-wrap items-center justify-between gap-3 pb-3">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="m-0 text-xl font-bold tracking-tight sm:text-2xl">{t.raceLogTitle}</h1>
              {syncStatus !== 'local' && (
                <span
                  className={`inline-flex items-center gap-1 rounded-md border px-2 py-0.5 text-[11px] font-semibold ${
                    syncStatus === 'synced'
                      ? isDay
                        ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                        : 'border-[#22c55e]/35 bg-[#22c55e]/10 text-[#22c55e]'
                      : syncStatus === 'syncing'
                      ? isDay
                        ? 'border-amber-200 bg-amber-50 text-amber-800'
                        : 'border-amber-500/35 bg-amber-500/10 text-amber-300'
                      : isDay
                      ? 'border-slate-200 bg-slate-100 text-slate-600'
                      : 'border-neutral-700 bg-neutral-900 text-neutral-400'
                  }`}
                >
                  <Cloud className="h-3 w-3" />
                  {syncStatus === 'synced'
                    ? t.syncStatusSynced
                    : syncStatus === 'syncing'
                    ? t.syncStatusSyncing
                    : t.syncStatusOffline}
                </span>
              )}
            </div>
            <p className={`m-0 mt-0.5 text-xs ${mutedCls}`}>
              {entries.length === 0
                ? t.raceLogSubtitleEmpty
                : t.raceLogCountLogged(entries.length)}
            </p>
          </div>

          <div className="flex items-center gap-2">
            {activeTab === 'races' && entries.length > 0 && (
              <button
                type="button"
                onClick={handleExportCSV}
                className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${mutedBtnCls}`}
              >
                <Download className="h-3.5 w-3.5" />
                {t.exportCsv}
              </button>
            )}

            {activeTab === 'races' && !formOpen && (
              <button
                type="button"
                onClick={openNewForm}
                className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border px-3.5 py-1.5 text-xs font-bold transition ${primaryBtnCls}`}
              >
                <Plus className="h-4 w-4" />
                {t.newRaceBtn}
              </button>
            )}
          </div>
        </div>

        {/* Sub-navigation: Races | My Boat */}
        <div
          className={`mb-4 grid grid-cols-2 gap-1 rounded-xl border p-1 ${
            isDay ? 'border-slate-200 bg-slate-100' : 'border-neutral-800 bg-[#0d151b]'
          }`}
        >
          <button
            type="button"
            onClick={() => setActiveTab('races')}
            className={`inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-lg px-3 text-xs font-semibold transition sm:text-sm ${
              activeTab === 'races'
                ? isDay
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'bg-[#19232b] text-white'
                : mutedCls
            }`}
          >
            <span>{t.raceLogTabRaces}</span>
            <span
              className={`rounded-md px-1.5 py-0.5 font-mono text-[11px] tabular-nums ${
                isDay ? 'bg-slate-100 text-slate-600' : 'bg-black/50 text-neutral-400'
              }`}
            >
              {entries.length}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('boat')}
            className={`inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-lg px-3 text-xs font-semibold transition sm:text-sm ${
              activeTab === 'boat'
                ? isDay
                  ? 'bg-white text-slate-900 shadow-sm'
                  : 'bg-[#19232b] text-white'
                : mutedCls
            }`}
          >
            <Sailboat
              className={`h-3.5 w-3.5 shrink-0 ${
                activeTab === 'boat'
                  ? isDay
                    ? 'text-[#dc2626]'
                    : 'text-[#ff5a47]'
                  : ''
              }`}
            />
            <span className="truncate">
              {t.myBoatTabTitle}
              {boatProfile.boatName.trim()
                ? ` · ${boatProfile.boatName.trim()}`
                : boatProfile.sailNumber.trim()
                ? ` · ${boatProfile.sailNumber.trim()}`
                : ''}
            </span>
          </button>
        </div>

        {readOnlyPreview && (
          <div
            className={`mb-4 flex flex-wrap items-center justify-between gap-2.5 rounded-xl border px-3.5 py-2.5 text-xs ${
              isDay
                ? 'border-amber-200 bg-amber-50 text-amber-950'
                : 'border-amber-500/35 bg-amber-500/10 text-amber-100'
            }`}
          >
            <div className="flex min-w-0 flex-1 items-center gap-2">
              <Lock className="h-3.5 w-3.5 shrink-0 text-amber-500" />
              <span className="font-medium leading-snug">
                {accountUid ? t.previewUnverifiedBanner : t.previewActionBanner}
              </span>
            </div>
            <div className="flex shrink-0 items-center gap-1.5">
              {onOpenGuide && (
                <button
                  type="button"
                  onClick={onOpenGuide}
                  className={`min-h-[32px] shrink-0 rounded-lg border px-2.5 text-xs font-semibold transition ${
                    isDay
                      ? 'border-amber-300 bg-amber-100/70 text-amber-950 hover:border-amber-500'
                      : 'border-amber-400/30 bg-black/30 text-amber-100 hover:border-amber-300'
                  }`}
                >
                  {t.previewOpenGuideBtn}
                </button>
              )}
              <button
                type="button"
                onClick={() => onRequireAuth?.()}
                className={`min-h-[32px] shrink-0 rounded-lg border px-3 text-xs font-bold transition ${
                  isDay
                    ? 'border-amber-300 bg-white text-amber-950 hover:border-[#dc2626]'
                    : 'border-amber-400/40 bg-black/50 text-white hover:border-[#22c55e]'
                }`}
              >
                {accountUid ? t.previewManageAccountBtn : t.previewSignInActionBtn}
              </button>
            </div>
          </div>
        )}

        {activeTab === 'boat' ? (
          <MyBoatPanel
            key={accountUid ?? 'guest'}
            profile={boatProfile}
            onSaveProfile={handleSaveBoatProfile}
            readOnlyPreview={readOnlyPreview}
            onRequireAuth={onRequireAuth}
            isDay={isDay}
            lang={lang}
            t={t}
          />
        ) : (
          <>
        {/* Compact Season Summary */}
        {entries.length > 0 && (
          <section className={`mb-4 rounded-2xl border p-3.5 sm:p-4 ${cardCls}`}>
            <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <BarChart3
                  className={`h-3.5 w-3.5 shrink-0 ${
                    isDay ? 'text-[#dc2626]' : 'text-[#ff5a47]'
                  }`}
                />
                <h2 className="m-0 text-xs font-bold uppercase tracking-wider">
                  {t.seasonStatsTitle}
                </h2>
              </div>

              {availableSeasons.length > 1 ? (
                <div
                  className={`flex flex-wrap items-center gap-1 rounded-lg border p-0.5 ${
                    isDay ? 'border-slate-200 bg-slate-100' : 'border-neutral-800 bg-black'
                  }`}
                >
                  {availableSeasons.map((yr) => {
                    const active = effectiveSeason === yr;
                    return (
                      <button
                        key={yr}
                        type="button"
                        onClick={() => setSelectedSeason(yr)}
                        className={`rounded-md px-2 py-1 font-mono text-[11px] font-bold tabular-nums transition ${
                          active
                            ? isDay
                              ? 'bg-[#dc2626] text-white'
                              : 'bg-[#ff5a47] text-black'
                            : mutedCls
                        }`}
                      >
                        {yr}
                      </button>
                    );
                  })}
                  <button
                    type="button"
                    onClick={() => setSelectedSeason('all')}
                    className={`rounded-md px-2 py-1 text-[11px] font-semibold transition ${
                      effectiveSeason === 'all'
                        ? isDay
                          ? 'bg-[#dc2626] text-white'
                          : 'bg-[#ff5a47] text-black'
                        : mutedCls
                    }`}
                  >
                    {t.seasonAllLabel}
                  </button>
                </div>
              ) : availableSeasons.length === 1 ? (
                <span
                  className={`rounded-md border px-2 py-0.5 font-mono text-[11px] font-semibold tabular-nums ${
                    isDay
                      ? 'border-slate-200 bg-slate-50 text-slate-700'
                      : 'border-neutral-800 bg-black text-neutral-300'
                  }`}
                >
                  {availableSeasons[0]}
                </span>
              ) : null}
            </div>

            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {/* Races */}
              <div
                className={`rounded-xl border px-3 py-2 ${
                  isDay ? 'border-slate-200 bg-slate-50/90' : 'border-neutral-800 bg-black/50'
                }`}
              >
                <div className={`text-[11px] font-medium ${mutedCls}`}>{t.statsRacesLabel}</div>
                <div className="mt-0.5 font-mono text-lg font-bold leading-tight tabular-nums">
                  {seasonStats.raceCount}
                </div>
                <div className={`mt-0.5 truncate text-[11px] ${mutedCls}`}>
                  {seasonStats.gpsCount > 0
                    ? t.statsGpsTrackedSub(seasonStats.gpsCount)
                    : t.statsNoGpsSub}
                </div>
              </div>

              {/* Total Distance */}
              <div
                className={`rounded-xl border px-3 py-2 ${
                  isDay ? 'border-slate-200 bg-slate-50/90' : 'border-neutral-800 bg-black/50'
                }`}
              >
                <div className={`text-[11px] font-medium ${mutedCls}`}>{t.statsDistanceLabel}</div>
                <div
                  className={`mt-0.5 font-mono text-lg font-bold leading-tight tabular-nums ${
                    seasonStats.totalDistanceNm > 0
                      ? isDay
                        ? 'text-emerald-700'
                        : 'text-[#18ff4d]'
                      : ''
                  }`}
                >
                  {seasonStats.totalDistanceNm >= 10
                    ? seasonStats.totalDistanceNm.toFixed(1)
                    : seasonStats.totalDistanceNm.toFixed(2)}{' '}
                  nm
                </div>
                <div className={`mt-0.5 truncate text-[11px] ${mutedCls}`}>
                  {seasonStats.gpsCount > 0
                    ? t.statsGpsTrackedSub(seasonStats.gpsCount)
                    : t.statsNoGpsSub}
                </div>
              </div>

              {/* Top Speed */}
              <div
                className={`rounded-xl border px-3 py-2 ${
                  isDay ? 'border-slate-200 bg-slate-50/90' : 'border-neutral-800 bg-black/50'
                }`}
              >
                <div className={`text-[11px] font-medium ${mutedCls}`}>{t.statsTopSpeedLabel}</div>
                <div className="mt-0.5 font-mono text-lg font-bold leading-tight tabular-nums">
                  {seasonStats.topSpeedKn !== null ? `${seasonStats.topSpeedKn.toFixed(1)} kn` : '—'}
                </div>
                <div className={`mt-0.5 truncate text-[11px] ${mutedCls}`}>
                  {seasonStats.topSpeedKn !== null ? 'GPS max' : t.statsNoGpsSub}
                </div>
              </div>

              {/* Placements */}
              <div
                className={`rounded-xl border px-3 py-2 ${
                  isDay ? 'border-slate-200 bg-slate-50/90' : 'border-neutral-800 bg-black/50'
                }`}
              >
                <div className={`text-[11px] font-medium ${mutedCls}`}>{t.statsPlacementsLabel}</div>
                <div
                  className={`mt-0.5 font-mono text-lg font-bold leading-tight tabular-nums ${
                    seasonStats.bestRank !== null
                      ? isDay
                        ? 'text-[#dc2626]'
                        : 'text-[#ff5a47]'
                      : ''
                  }`}
                >
                  {seasonStats.bestRank !== null
                    ? t.statsBestRankValue(formatOrdinalRank(seasonStats.bestRank, lang))
                    : seasonStats.resultsCount > 0
                    ? t.statsLoggedResultsSub(seasonStats.resultsCount)
                    : '—'}
                </div>
                <div className={`mt-0.5 truncate text-[11px] ${mutedCls}`}>
                  {seasonStats.bestRank !== null && seasonStats.avgRank !== null
                    ? t.statsPodiumsAvgSub(
                        seasonStats.podiumCount,
                        lang === 'en'
                          ? seasonStats.avgRank.toFixed(1)
                          : seasonStats.avgRank.toFixed(1).replace('.', ','),
                        seasonStats.rankedCount
                      )
                    : seasonStats.resultsCount > 0
                    ? t.statsLoggedResultsSub(seasonStats.resultsCount)
                    : t.statsNoResultsSub}
                </div>
              </div>
            </div>
          </section>
        )}

        {/* Add / Edit Race Form */}
        {formOpen && (
          <form
            onSubmit={handleSubmit}
            className={`mb-4 rounded-2xl border p-4 sm:p-5 ${cardCls}`}
          >
            <div className="mb-3 flex items-center justify-between">
              <h2 className="m-0 text-base font-bold">
                {editingId ? t.editRaceEntry : t.newRaceEntry}
              </h2>
              <button
                type="button"
                onClick={() => {
                  setFormOpen(false);
                  resetForm();
                }}
                aria-label={t.closeRaceFormAria}
                className={`inline-flex h-8 w-8 items-center justify-center rounded-lg border ${mutedBtnCls}`}
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className={`mb-1 block text-xs font-medium ${mutedCls}`}>
                  {t.raceNameLabel}
                </label>
                <input
                  type="text"
                  value={raceName}
                  onChange={(e) => {
                    setRaceName(e.target.value);
                    setFormError('');
                  }}
                  placeholder={t.raceNamePlaceholder}
                  className={`w-full rounded-xl border px-3 py-2.5 text-sm focus:outline-none ${inputCls}`}
                />
              </div>

              <div>
                <label className={`mb-1 block text-xs font-medium ${mutedCls}`}>{t.dateLabel}</label>
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className={`w-full rounded-xl border px-3 py-2.5 text-sm font-mono focus:outline-none ${inputCls}`}
                />
              </div>

              <div>
                <label className={`mb-1 block text-xs font-medium ${mutedCls}`}>
                  {t.startTimeOptLabel}
                </label>
                <input
                  type="text"
                  value={startTime}
                  onChange={(e) => setStartTime(e.target.value)}
                  placeholder={t.startTimeOptPlaceholder}
                  className={`w-full rounded-xl border px-3 py-2.5 text-sm font-mono focus:outline-none ${inputCls}`}
                />
              </div>

              <div>
                <label className={`mb-1 block text-xs font-medium ${mutedCls}`}>
                  {t.startModeLabel}
                </label>
                <div
                  className={`grid grid-cols-2 gap-1 rounded-xl border p-1 ${
                    isDay ? 'border-slate-300 bg-slate-100' : 'border-neutral-700 bg-black'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setStartMode('fleet')}
                    className={`rounded-lg py-2 text-xs font-semibold transition ${
                      startMode === 'fleet'
                        ? isDay
                          ? 'bg-[#dc2626] text-white'
                          : 'bg-[#ff5a47] text-black'
                        : mutedCls
                    }`}
                  >
                    {t.fleetModeBtn}
                  </button>
                  <button
                    type="button"
                    onClick={() => setStartMode('clock')}
                    className={`rounded-lg py-2 text-xs font-semibold transition ${
                      startMode === 'clock'
                        ? isDay
                          ? 'bg-[#dc2626] text-white'
                          : 'bg-[#ff5a47] text-black'
                        : mutedCls
                    }`}
                  >
                    {t.staggeredModeBtn}
                  </button>
                </div>
              </div>

              <div>
                <div className="mb-1 flex items-center justify-between gap-2">
                  <label className={`text-xs font-medium ${mutedCls}`}>{t.boatClassLabel}</label>
                  {boatAutoSummary ? (
                    boatClass.trim() === boatAutoSummary ? (
                      <span
                        className={`text-[11px] font-semibold ${
                          isDay ? 'text-emerald-700' : 'text-[#22c55e]'
                        }`}
                      >
                        {t.myBoatAutoFilledHint}
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setBoatClass(boatAutoSummary)}
                        className={`inline-flex items-center gap-1 text-[11px] font-semibold ${
                          isDay ? 'text-[#dc2626]' : 'text-[#ff5a47]'
                        }`}
                      >
                        <Sailboat className="h-3 w-3" />
                        {t.myBoatInsertBtn}
                      </button>
                    )
                  ) : (
                    <button
                      type="button"
                      onClick={() => setActiveTab('boat')}
                      className={`text-[11px] font-semibold underline underline-offset-2 ${
                        isDay ? 'text-slate-500 hover:text-[#dc2626]' : 'text-neutral-400 hover:text-[#ff5a47]'
                      }`}
                    >
                      {t.myBoatSetupLink}
                    </button>
                  )}
                </div>
                <input
                  type="text"
                  value={boatClass}
                  onChange={(e) => setBoatClass(e.target.value)}
                  placeholder={t.boatClassPlaceholder}
                  maxLength={80}
                  className={`w-full rounded-xl border px-3 py-2.5 text-sm focus:outline-none ${inputCls}`}
                />
              </div>

              <div>
                <div className="mb-1 flex items-center justify-between gap-2">
                  <label className={`text-xs font-medium ${mutedCls}`}>{t.windCondLabel}</label>
                  {currentWindText && (
                    <button
                      type="button"
                      onClick={() => setWindSummary(currentWindText)}
                      className={`inline-flex items-center gap-1 text-[11px] font-semibold ${
                        isDay ? 'text-[#dc2626]' : 'text-[#ff5a47]'
                      }`}
                    >
                      <Wind className="h-3 w-3" />
                      {t.useLiveWind}
                    </button>
                  )}
                </div>
                <input
                  type="text"
                  value={windSummary}
                  onChange={(e) => setWindSummary(e.target.value)}
                  placeholder={t.windCondPlaceholder}
                  className={`w-full rounded-xl border px-3 py-2.5 text-sm focus:outline-none ${inputCls}`}
                />
              </div>

              <div>
                <label className={`mb-1 block text-xs font-medium ${mutedCls}`}>
                  {t.resultLabel}
                </label>
                <input
                  type="text"
                  value={result}
                  onChange={(e) => setResult(e.target.value)}
                  placeholder={t.resultPlaceholder}
                  className={`w-full rounded-xl border px-3 py-2.5 text-sm focus:outline-none ${inputCls}`}
                />
              </div>

              <div>
                <label className={`mb-1 block text-xs font-medium ${mutedCls}`}>
                  {t.elapsedTimeLabel}
                </label>
                <input
                  type="text"
                  value={elapsedTime}
                  onChange={(e) => setElapsedTime(e.target.value)}
                  placeholder={t.elapsedTimePlaceholder}
                  className={`w-full rounded-xl border px-3 py-2.5 font-mono text-sm focus:outline-none ${inputCls}`}
                />
              </div>

              <div className="sm:col-span-2">
                <label className={`mb-1 block text-xs font-medium ${mutedCls}`}>
                  {t.notesLabel}
                </label>
                <textarea
                  rows={3}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder={t.notesPlaceholder}
                  className={`w-full rounded-xl border px-3 py-2.5 text-sm focus:outline-none ${inputCls}`}
                />
              </div>
            </div>

            {trackData && trackData.points.length >= 2 && (
              <div
                className={`mt-3 flex items-center gap-2 rounded-xl border px-3 py-2 text-xs font-medium ${
                  isDay
                    ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                    : 'border-[#18ff4d]/30 bg-[#18ff4d]/10 text-[#18ff4d]'
                }`}
              >
                <Navigation className="h-3.5 w-3.5 shrink-0" />
                <span>{t.trackAttachedNote(trackData.distanceNm, trackData.maxSpeedKn)}</span>
              </div>
            )}

            {formError && (
              <p role="alert" className="mt-2 mb-0 text-xs font-medium text-[#ff5a47]">
                {formError}
              </p>
            )}

            <div className="mt-4 flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  setFormOpen(false);
                  resetForm();
                }}
                className={`min-h-[44px] rounded-xl border px-4 text-sm font-semibold ${mutedBtnCls}`}
              >
                {t.cancelBtn}
              </button>
              <button
                type="submit"
                className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border px-5 text-sm font-bold transition ${
                  readOnlyPreview
                    ? isDay
                      ? 'border-slate-300 bg-slate-200 text-slate-700 active:bg-slate-300'
                      : 'border-neutral-700 bg-neutral-900 text-neutral-200 active:bg-neutral-800'
                    : primaryBtnCls
                }`}
              >
                {readOnlyPreview ? (
                  <>
                    <Lock className="h-4 w-4 shrink-0" />
                    <span>{t.previewSignInToSave}</span>
                  </>
                ) : (
                  <span>{editingId ? t.saveChangesBtn : t.saveRaceBtn}</span>
                )}
              </button>
            </div>
          </form>
        )}

        {/* Search filter when entries exist */}
        {entries.length > 2 && (
          <div className="mb-3">
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t.searchPlaceholder}
              className={`w-full rounded-xl border px-3.5 py-2.5 text-sm focus:outline-none ${inputCls}`}
            />
          </div>
        )}

        {/* Race Entries List */}
        {filteredEntries.length === 0 ? (
          <div
            className={`rounded-2xl border p-6 text-center text-sm ${cardCls} ${mutedCls}`}
          >
            {entries.length === 0 ? t.noRacesLogged : t.noMatchingRaces}
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {filteredEntries.map((entry) => {
              const hasTrack = !!(entry.track && entry.track.points.length >= 2);
              const isConfirmingDelete = confirmDeleteId === entry.id;

              return (
                <article key={entry.id} className={`rounded-2xl border p-4 ${cardCls}`}>
                  {/* Top row: Race name + result on left, compact action icons on right */}
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                        <h3 className="m-0 text-base font-bold leading-snug break-words">
                          {entry.raceName}
                        </h3>
                        {entry.result && (
                          <span
                            className={`inline-flex shrink-0 items-center rounded-md border px-2 py-0.5 font-mono text-xs font-bold ${
                              isDay
                                ? 'border-red-200 bg-red-50 text-[#dc2626]'
                                : 'border-[#ff5a47]/30 bg-[#ff5a47]/10 text-[#ff5a47]'
                            }`}
                          >
                            {entry.result}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleShareEntry(entry)}
                        aria-label={
                          copiedId === entry.id
                            ? `${t.shareCopiedLabel}: ${entry.raceName}`
                            : `${t.shareAriaPrefix} ${entry.raceName}`
                        }
                        title={copiedId === entry.id ? t.shareCopiedLabel : t.shareAriaPrefix}
                        className={`inline-flex h-9 items-center justify-center gap-1 rounded-lg border px-2.5 text-xs font-semibold transition ${
                          copiedId === entry.id
                            ? isDay
                              ? 'border-emerald-600 bg-emerald-50 text-emerald-700'
                              : 'border-[#18ff4d]/50 bg-[#18ff4d]/10 text-[#18ff4d]'
                            : mutedBtnCls
                        }`}
                      >
                        {copiedId === entry.id ? (
                          <>
                            <Check className="h-3.5 w-3.5" />
                            <span>{t.shareCopiedLabel}</span>
                          </>
                        ) : (
                          <Share2 className="h-3.5 w-3.5" />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => openEditForm(entry)}
                        aria-label={`${t.editAriaPrefix} ${entry.raceName}`}
                        title={t.editAriaPrefix}
                        className={`inline-flex h-9 w-9 items-center justify-center rounded-lg border transition ${mutedBtnCls}`}
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setConfirmDeleteId((prev) => (prev === entry.id ? null : entry.id))
                        }
                        aria-label={`${t.deleteAriaPrefix} ${entry.raceName}`}
                        title={t.deleteAriaPrefix}
                        className={`inline-flex h-9 w-9 items-center justify-center rounded-lg border transition ${
                          isConfirmingDelete
                            ? isDay
                              ? 'border-[#dc2626] bg-red-50 text-[#dc2626]'
                              : 'border-[#ff5a47] bg-[#ff5a47]/15 text-[#ff5a47]'
                            : mutedBtnCls
                        }`}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Full-width race metadata row */}
                  <div
                    className={`mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs leading-relaxed ${mutedCls}`}
                  >
                    <span className="font-mono whitespace-nowrap tabular-nums">{entry.date}</span>
                    {entry.startTime && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono whitespace-nowrap tabular-nums">
                          {entry.startTime}
                        </span>
                      </>
                    )}
                    {entry.elapsedTime && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono whitespace-nowrap tabular-nums">
                          {t.shareElapsedLabel} {entry.elapsedTime}
                        </span>
                      </>
                    )}
                    <span aria-hidden="true">·</span>
                    <span className="whitespace-nowrap">
                      {entry.startMode === 'fleet' ? t.fleetModeBtn : t.staggeredModeBtn}
                    </span>
                    {entry.boatClass && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="whitespace-nowrap">{entry.boatClass}</span>
                      </>
                    )}
                    {entry.windSummary && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>{entry.windSummary}</span>
                      </>
                    )}
                  </div>

                  {/* Dedicated GPS Track strip with stats + View track button */}
                  {hasTrack && entry.track && (
                    <div
                      className={`mt-3 flex flex-wrap items-center justify-between gap-2.5 rounded-xl border px-3 py-2 ${
                        isDay
                          ? 'border-emerald-200 bg-emerald-50/70'
                          : 'border-[#18ff4d]/25 bg-[#18ff4d]/[0.06]'
                      }`}
                    >
                      <div
                        className={`flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs ${mutedCls}`}
                      >
                        <Navigation
                          className={`h-3.5 w-3.5 shrink-0 ${
                            isDay ? 'text-emerald-700' : 'text-[#18ff4d]'
                          }`}
                        />
                        <span
                          className={`font-mono font-semibold whitespace-nowrap tabular-nums ${
                            isDay ? 'text-emerald-800' : 'text-[#18ff4d]'
                          }`}
                        >
                          {entry.track.distanceNm.toFixed(2)} nm
                        </span>
                        {entry.track.avgSpeedKn !== null && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="font-mono whitespace-nowrap tabular-nums">
                              {t.trackAvgSpeedLabel} {entry.track.avgSpeedKn.toFixed(1)} kn
                            </span>
                          </>
                        )}
                        {entry.track.maxSpeedKn !== null && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="font-mono whitespace-nowrap tabular-nums">
                              {t.trackMaxSpeedLabel} {entry.track.maxSpeedKn.toFixed(1)} kn
                            </span>
                          </>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() => setViewingTrackEntry(entry)}
                        className={`inline-flex min-h-[34px] items-center justify-center gap-1.5 rounded-lg border px-3 text-xs font-semibold whitespace-nowrap transition ${
                          isDay
                            ? 'border-emerald-600/40 bg-white text-emerald-700 active:bg-emerald-100'
                            : 'border-[#18ff4d]/45 bg-black/60 text-[#18ff4d] active:bg-[#18ff4d]/20'
                        }`}
                      >
                        <Navigation className="h-3.5 w-3.5 shrink-0" />
                        <span>{t.viewTrackBtn}</span>
                      </button>
                    </div>
                  )}

                  {/* Notes */}
                  {entry.notes && (
                    <p
                      className={`mt-3 mb-0 border-t pt-2.5 text-sm leading-relaxed whitespace-pre-wrap ${
                        isDay
                          ? 'border-slate-200 text-slate-700'
                          : 'border-neutral-800 text-neutral-300'
                      }`}
                    >
                      {entry.notes}
                    </p>
                  )}

                  {/* Inline delete confirmation warning */}
                  {isConfirmingDelete && (
                    <div
                      role="alert"
                      className={`mt-3 flex flex-wrap items-center justify-between gap-2.5 rounded-xl border px-3 py-2.5 ${
                        isDay
                          ? 'border-red-300 bg-red-50 text-red-900'
                          : 'border-[#ff5a47]/45 bg-[#ff5a47]/10 text-red-100'
                      }`}
                    >
                      <div className="flex items-center gap-2 text-xs font-semibold">
                        <AlertTriangle
                          className={`h-4 w-4 shrink-0 ${
                            isDay ? 'text-[#dc2626]' : 'text-[#ff5a47]'
                          }`}
                        />
                        <span>{t.confirmDeleteRaceText}</span>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteId(null)}
                          className={`min-h-[34px] rounded-lg border px-3 text-xs font-semibold transition ${mutedBtnCls}`}
                        >
                          {t.cancelBtn}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            if (readOnlyPreview) {
                              onRequireAuth?.();
                              return;
                            }
                            setConfirmDeleteId(null);
                            onDeleteEntry(entry.id);
                          }}
                          className={`min-h-[34px] rounded-lg border px-3 text-xs font-bold transition ${
                            isDay
                              ? 'border-[#dc2626] bg-[#dc2626] text-white active:bg-[#b91c1c]'
                              : 'border-[#ff5a47] bg-[#ff5a47] text-black active:bg-[#ff7a6b]'
                          }`}
                        >
                          {t.confirmDeleteRaceBtn}
                        </button>
                      </div>
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        )}
          </>
        )}
      </div>

      {viewingTrackEntry !== null && (
        <Suspense fallback={null}>
          <TrackViewerModal
            open
            onClose={() => setViewingTrackEntry(null)}
            raceName={viewingTrackEntry.raceName || ''}
            date={viewingTrackEntry.date || ''}
            elapsedTime={viewingTrackEntry.elapsedTime}
            track={viewingTrackEntry.track ?? null}
            isDay={isDay}
            t={t}
          />
        </Suspense>
      )}
    </main>
  );
};
