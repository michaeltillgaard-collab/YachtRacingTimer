import {
  createUserWithEmailAndPassword,
  deleteUser,
  EmailAuthProvider,
  onAuthStateChanged,
  reauthenticateWithCredential,
  reauthenticateWithPopup,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
  type User,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import type { RaceLogEntry } from '../components/RaceLogView';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { auth, googleProvider } from '../firebaseAuth';
import type { RaceTrackData, RaceTrackPoint } from '../hooks/useRaceTracker';
import {
  getBoatProfileStorageKey,
  hasBoatProfileData,
  sanitizeBoatProfile,
  type BoatProfile,
} from './boatProfile';
import { saveCachedAccount, type CachedAccountInfo } from './licensingLocal';

const PENDING_DELETES_PREFIX = 'racetimer.pendingRaceDeletes.';
const MAX_TRACK_POINTS = 2400;

function isOfflineError(err: unknown): boolean {
  if (!(err instanceof Error)) return false;
  const msg = err.message.toLowerCase();
  return (
    msg.includes('offline') ||
    msg.includes('unavailable') ||
    msg.includes('network') ||
    msg.includes('failed to get document')
  );
}

function sanitizeRaceId(id: string): string {
  const cleaned = id.replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 128);
  return cleaned || `race-${Date.now()}`;
}

function sanitizeTrackForCloud(track?: RaceTrackData | null): RaceTrackData | null {
  if (!track || !Array.isArray(track.points) || track.points.length < 2) {
    return null;
  }
  let pts = track.points;
  if (pts.length > MAX_TRACK_POINTS) {
    const step = Math.ceil(pts.length / MAX_TRACK_POINTS);
    const thinned: RaceTrackPoint[] = [];
    for (let i = 0; i < pts.length; i += step) {
      thinned.push(pts[i]);
    }
    if (thinned[thinned.length - 1] !== pts[pts.length - 1] && thinned.length < MAX_TRACK_POINTS) {
      thinned.push(pts[pts.length - 1]);
    }
    pts = thinned.slice(0, MAX_TRACK_POINTS);
  }
  if (pts.length < 2) return null;

  return {
    startedAt: Number(track.startedAt) || Date.now(),
    endedAt: Number(track.endedAt) || Date.now(),
    distanceNm: Number(track.distanceNm) || 0,
    maxSpeedKn:
      typeof track.maxSpeedKn === 'number' && Number.isFinite(track.maxSpeedKn)
        ? track.maxSpeedKn
        : null,
    avgSpeedKn:
      typeof track.avgSpeedKn === 'number' && Number.isFinite(track.avgSpeedKn)
        ? track.avgSpeedKn
        : null,
    points: pts.map((p) => ({
      lat: Number(p.lat) || 0,
      lon: Number(p.lon) || 0,
      t: Math.round(Number(p.t) || 0),
      spdKn: typeof p.spdKn === 'number' && Number.isFinite(p.spdKn) ? p.spdKn : null,
    })),
  };
}

function buildUpdatableRaceFields(entry: RaceLogEntry) {
  return {
    raceName: (entry.raceName || 'Race').trim().slice(0, 160) || 'Race',
    date: (entry.date || '').slice(0, 20),
    startTime: (entry.startTime || '').slice(0, 20),
    elapsedTime: (entry.elapsedTime || '').slice(0, 20),
    startMode: entry.startMode === 'fleet' ? ('fleet' as const) : ('clock' as const),
    boatClass: (entry.boatClass || '').slice(0, 80),
    windSummary: (entry.windSummary || '').slice(0, 120),
    result: (entry.result || '').slice(0, 60),
    notes: (entry.notes || '').slice(0, 4000),
    track: sanitizeTrackForCloud(entry.track),
    clientCreatedAt: Math.round(Number(entry.createdAt) || Date.now()),
    clientUpdatedAt: Math.round(Number(entry.updatedAt ?? entry.createdAt) || Date.now()),
  };
}

function loadPendingDeletes(uid: string): string[] {
  try {
    const raw = localStorage.getItem(`${PENDING_DELETES_PREFIX}${uid}`);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter((x): x is string => typeof x === 'string' && x.length > 0)
      : [];
  } catch {
    return [];
  }
}

function savePendingDeletes(uid: string, ids: string[]): void {
  try {
    const key = `${PENDING_DELETES_PREFIX}${uid}`;
    if (ids.length === 0) {
      localStorage.removeItem(key);
    } else {
      localStorage.setItem(key, JSON.stringify(Array.from(new Set(ids))));
    }
  } catch {
    // Ignore storage errors
  }
}

function addPendingDelete(uid: string, raceId: string): void {
  const safeId = sanitizeRaceId(raceId);
  const current = loadPendingDeletes(uid);
  if (!current.includes(safeId)) {
    savePendingDeletes(uid, [...current, safeId]);
  }
}

function removePendingDelete(uid: string, raceId: string): void {
  const safeId = sanitizeRaceId(raceId);
  const current = loadPendingDeletes(uid);
  if (current.includes(safeId)) {
    savePendingDeletes(
      uid,
      current.filter((id) => id !== safeId)
    );
  }
}

export function getCurrentAuthUser(): User | null {
  return auth.currentUser;
}

export function subscribeUserAuth(callback: (user: User | null) => void): () => void {
  return onAuthStateChanged(auth, callback);
}

export async function signInUserWithGoogle(): Promise<User> {
  const result = await signInWithPopup(auth, googleProvider);
  return result.user;
}

export async function registerUserWithEmail(
  email: string,
  password: string,
  displayName?: string
): Promise<User> {
  const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
  const cleanName = displayName?.trim().slice(0, 80);
  if (cleanName) {
    try {
      await updateProfile(cred.user, { displayName: cleanName });
    } catch {
      // Non-critical profile name update
    }
  }
  await sendEmailVerification(cred.user);
  return cred.user;
}

export async function signInUserWithEmail(email: string, password: string): Promise<User> {
  const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
  if (cred.user.emailVerified) {
    await cred.user.getIdToken(true);
  }
  return cred.user;
}

export async function resendUserVerificationEmail(): Promise<void> {
  const user = auth.currentUser;
  if (!user) throw new Error('Not signed in');
  await sendEmailVerification(user);
}

export async function reloadCurrentAuthUser(): Promise<User | null> {
  const user = auth.currentUser;
  if (!user) return null;
  await user.reload();
  if (user.emailVerified) {
    await user.getIdToken(true);
  }
  return auth.currentUser;
}

export async function sendUserPasswordReset(email: string): Promise<void> {
  await sendPasswordResetEmail(auth, email.trim());
}

export async function signOutCurrentUser(): Promise<void> {
  await signOut(auth);
  saveCachedAccount(null);
}

const inflightUserEnsure = new Map<string, Promise<CachedAccountInfo>>();

export function ensureAndFetchUserAccount(user: User): Promise<CachedAccountInfo> {
  const existingPromise = inflightUserEnsure.get(user.uid);
  if (existingPromise) {
    return existingPromise;
  }

  const run = ensureAndFetchUserAccountInternal(user).finally(() => {
    if (inflightUserEnsure.get(user.uid) === run) {
      inflightUserEnsure.delete(user.uid);
    }
  });
  inflightUserEnsure.set(user.uid, run);
  return run;
}

async function ensureAndFetchUserAccountInternal(user: User): Promise<CachedAccountInfo> {
  const baseEmail = (user.email || '').trim().slice(0, 200);
  const baseName = (user.displayName || '').trim().slice(0, 80);

  if (!user.emailVerified) {
    const unverified: CachedAccountInfo = {
      uid: user.uid,
      email: baseEmail,
      emailVerified: false,
      displayName: baseName,
      note: '',
      licenseApproved: false,
      licenseRequested: false,
      trialStartedAtMs: null,
    };
    saveCachedAccount(unverified);
    return unverified;
  }

  const path = `users/${user.uid}`;
  const ref = doc(db, 'users', user.uid);

  let snap;
  try {
    snap = await getDoc(ref);
  } catch (error) {
    if (isOfflineError(error)) {
      const offlineSnapshot: CachedAccountInfo = {
        uid: user.uid,
        email: baseEmail,
        emailVerified: true,
        displayName: baseName,
        note: '',
        licenseApproved: false,
        licenseRequested: false,
        trialStartedAtMs: null,
      };
      return offlineSnapshot;
    }
    handleFirestoreError(error, OperationType.GET, path, user);
  }

  if (!snap.exists()) {
    try {
      await setDoc(ref, {
        uid: user.uid,
        email: baseEmail,
        displayName: baseName,
        note: '',
        trialStartedAt: serverTimestamp(),
        licenseApproved: false,
        licenseRequested: false,
        licenseRequestedAt: null,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      snap = await getDoc(ref);
    } catch (error) {
      // If another tab/listener created the user doc concurrently, fall back to reading it
      let recoveredSnap = null;
      try {
        const check = await getDoc(ref);
        if (check.exists()) {
          recoveredSnap = check;
        }
      } catch {
        // Ignore secondary read failure and report original error
      }
      if (recoveredSnap) {
        snap = recoveredSnap;
      } else {
        handleFirestoreError(error, OperationType.CREATE, path, user);
      }
    }
  } else {
    const existing = snap.data();
    const needsSync =
      (baseEmail && existing.email !== baseEmail) ||
      (baseName && existing.displayName !== baseName);
    if (needsSync) {
      try {
        await updateDoc(ref, {
          email: baseEmail || existing.email,
          displayName: baseName || existing.displayName || '',
          updatedAt: serverTimestamp(),
        });
        snap = await getDoc(ref);
      } catch {
        // Keep fetched profile even if minor profile sync fails
      }
    }
  }

  const d = snap.data() || {};
  const info: CachedAccountInfo = {
    uid: user.uid,
    email: typeof d.email === 'string' ? d.email : baseEmail,
    emailVerified: true,
    displayName: typeof d.displayName === 'string' ? d.displayName : baseName,
    note: typeof d.note === 'string' ? d.note : '',
    licenseApproved: d.licenseApproved === true,
    licenseRequested: d.licenseRequested === true,
    trialStartedAtMs: d.trialStartedAt instanceof Timestamp ? d.trialStartedAt.toMillis() : null,
  };
  saveCachedAccount(info);
  return info;
}

export async function requestFreeAccountLicense(
  user: User,
  note: string
): Promise<CachedAccountInfo> {
  if (!user.emailVerified) {
    throw new Error('EMAIL_NOT_VERIFIED');
  }
  const path = `users/${user.uid}`;
  const ref = doc(db, 'users', user.uid);
  const cleanNote = note.trim().slice(0, 160);

  try {
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      await ensureAndFetchUserAccount(user);
    }
    await updateDoc(ref, {
      note: cleanNote,
      licenseRequested: true,
      licenseRequestedAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path, user);
  }

  return ensureAndFetchUserAccount(user);
}

export async function reauthenticateCurrentUser(password?: string): Promise<void> {
  const user = auth.currentUser;
  if (!user) throw new Error('Not signed in');
  const usesPassword = user.providerData.some((p) => p.providerId === 'password');
  if (usesPassword && password && user.email) {
    const cred = EmailAuthProvider.credential(user.email, password);
    await reauthenticateWithCredential(user, cred);
    return;
  }
  await reauthenticateWithPopup(user, googleProvider);
}

export async function deleteCurrentUserAccount(): Promise<void> {
  const user = auth.currentUser;
  if (!user) throw new Error('Not signed in');

  if (user.emailVerified) {
    const racesPath = `users/${user.uid}/races`;
    try {
      const raceSnaps = await getDocs(
        query(collection(db, 'users', user.uid, 'races'), where('ownerUid', '==', user.uid))
      );
      if (!raceSnaps.empty) {
        const docs = raceSnaps.docs;
        for (let i = 0; i < docs.length; i += 400) {
          const batch = writeBatch(db);
          docs.slice(i, i + 400).forEach((d) => batch.delete(d.ref));
          await batch.commit();
        }
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, racesPath, user);
    }
    const boatPath = `users/${user.uid}/boat/profile`;
    try {
      const boatRef = doc(db, 'users', user.uid, 'boat', 'profile');
      const boatSnap = await getDoc(boatRef);
      if (boatSnap.exists()) {
        await deleteDoc(boatRef);
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, boatPath, user);
    }
  }

  const userPath = `users/${user.uid}`;
  try {
    const userSnap = await getDoc(doc(db, 'users', user.uid));
    if (userSnap.exists()) {
      await deleteDoc(doc(db, 'users', user.uid));
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, userPath, user);
  }

  const deletedUid = user.uid;
  await deleteUser(user);
  savePendingDeletes(deletedUid, []);
  try {
    localStorage.removeItem(getBoatProfileStorageKey(deletedUid));
  } catch {
    // Ignore storage errors
  }
  saveCachedAccount(null);
}

export async function upsertCloudRaceEntry(uid: string, entry: RaceLogEntry): Promise<void> {
  const user = auth.currentUser;
  if (!user || user.uid !== uid || !user.emailVerified) return;

  const safeId = sanitizeRaceId(entry.id);
  const path = `users/${uid}/races/${safeId}`;
  const ref = doc(db, 'users', uid, 'races', safeId);
  const fields = buildUpdatableRaceFields(entry);

  try {
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      await setDoc(ref, {
        id: safeId,
        ownerUid: uid,
        ...fields,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(ref, {
        ...fields,
        updatedAt: serverTimestamp(),
      });
    }
    removePendingDelete(uid, safeId);
  } catch (error) {
    if (isOfflineError(error)) return;
    handleFirestoreError(error, OperationType.WRITE, path, user);
  }
}

export async function deleteCloudRaceEntry(uid: string, raceId: string): Promise<void> {
  const safeId = sanitizeRaceId(raceId);
  addPendingDelete(uid, safeId);

  const user = auth.currentUser;
  if (!user || user.uid !== uid || !user.emailVerified) return;

  const path = `users/${uid}/races/${safeId}`;
  const ref = doc(db, 'users', uid, 'races', safeId);

  try {
    const snap = await getDoc(ref);
    if (snap.exists()) {
      await deleteDoc(ref);
    }
    removePendingDelete(uid, safeId);
  } catch (error) {
    if (isOfflineError(error)) return;
    handleFirestoreError(error, OperationType.DELETE, path, user);
  }
}

function docToRaceEntry(docData: Record<string, unknown>, fallbackId: string): RaceLogEntry {
  const id = typeof docData.id === 'string' ? docData.id : fallbackId;
  const createdAt =
    typeof docData.clientCreatedAt === 'number'
      ? docData.clientCreatedAt
      : docData.createdAt instanceof Timestamp
      ? docData.createdAt.toMillis()
      : Date.now();
  const updatedAt =
    typeof docData.clientUpdatedAt === 'number'
      ? docData.clientUpdatedAt
      : docData.updatedAt instanceof Timestamp
      ? docData.updatedAt.toMillis()
      : createdAt;

  let track: RaceTrackData | undefined;
  const rawTrack = docData.track as Partial<RaceTrackData> | null | undefined;
  if (rawTrack && Array.isArray(rawTrack.points) && rawTrack.points.length >= 2) {
    track = {
      startedAt: Number(rawTrack.startedAt) || createdAt,
      endedAt: Number(rawTrack.endedAt) || createdAt,
      distanceNm: Number(rawTrack.distanceNm) || 0,
      maxSpeedKn: typeof rawTrack.maxSpeedKn === 'number' ? rawTrack.maxSpeedKn : null,
      avgSpeedKn: typeof rawTrack.avgSpeedKn === 'number' ? rawTrack.avgSpeedKn : null,
      points: rawTrack.points.map((p) => ({
        lat: Number(p.lat) || 0,
        lon: Number(p.lon) || 0,
        t: Number(p.t) || 0,
        spdKn: typeof p.spdKn === 'number' ? p.spdKn : null,
      })),
    };
  }

  return {
    id,
    raceName: typeof docData.raceName === 'string' ? docData.raceName : 'Race',
    date: typeof docData.date === 'string' ? docData.date : '',
    startTime: typeof docData.startTime === 'string' ? docData.startTime : '',
    elapsedTime: typeof docData.elapsedTime === 'string' ? docData.elapsedTime : '',
    startMode: docData.startMode === 'fleet' ? 'fleet' : 'clock',
    boatClass: typeof docData.boatClass === 'string' ? docData.boatClass : '',
    windSummary: typeof docData.windSummary === 'string' ? docData.windSummary : '',
    result: typeof docData.result === 'string' ? docData.result : '',
    notes: typeof docData.notes === 'string' ? docData.notes : '',
    track,
    createdAt,
    updatedAt,
  };
}

export async function syncRaceLogsWithCloud(
  uid: string,
  localEntries: RaceLogEntry[]
): Promise<RaceLogEntry[]> {
  const user = auth.currentUser;
  if (!user || user.uid !== uid || !user.emailVerified) {
    return localEntries;
  }

  const racesColPath = `users/${uid}/races`;
  let snap;
  try {
    snap = await getDocs(
      query(collection(db, 'users', uid, 'races'), where('ownerUid', '==', uid))
    );
  } catch (error) {
    if (isOfflineError(error)) {
      return localEntries;
    }
    handleFirestoreError(error, OperationType.LIST, racesColPath, user);
  }

  const cloudMap = new Map<string, { entry: RaceLogEntry; updatedAt: number }>();
  snap.docs.forEach((d) => {
    const parsed = docToRaceEntry(d.data() as Record<string, unknown>, d.id);
    cloudMap.set(d.id, {
      entry: parsed,
      updatedAt: parsed.updatedAt ?? parsed.createdAt,
    });
  });

  // Flush pending local deletes
  const pendingDeletes = loadPendingDeletes(uid);
  const pendingDeleteSet = new Set<string>(pendingDeletes);
  if (pendingDeletes.length > 0) {
    const remainingDeletes: string[] = [];
    for (const delId of pendingDeletes) {
      if (cloudMap.has(delId)) {
        try {
          await deleteDoc(doc(db, 'users', uid, 'races', delId));
          cloudMap.delete(delId);
        } catch {
          remainingDeletes.push(delId);
        }
      }
    }
    savePendingDeletes(uid, remainingDeletes);
  }

  const localMap = new Map<string, RaceLogEntry>();
  for (const item of localEntries) {
    const safeId = sanitizeRaceId(item.id);
    if (!pendingDeleteSet.has(safeId)) {
      localMap.set(safeId, { ...item, id: safeId });
    }
  }

  const merged: RaceLogEntry[] = [];
  const allIds = new Set<string>([...localMap.keys(), ...cloudMap.keys()]);

  for (const id of allIds) {
    const local = localMap.get(id);
    const cloud = cloudMap.get(id);

    if (local && !cloud) {
      merged.push(local);
      await upsertCloudRaceEntry(uid, local);
    } else if (!local && cloud) {
      merged.push(cloud.entry);
    } else if (local && cloud) {
      const localUpdated = local.updatedAt ?? local.createdAt;
      if (localUpdated > cloud.updatedAt) {
        merged.push(local);
        await upsertCloudRaceEntry(uid, local);
      } else if (cloud.updatedAt > localUpdated) {
        merged.push(cloud.entry);
      } else {
        merged.push(local);
      }
    }
  }

  merged.sort((a, b) => {
    if (a.date !== b.date) return b.date.localeCompare(a.date);
    return b.createdAt - a.createdAt;
  });

  return merged;
}

function buildUpdatableBoatFields(profile: BoatProfile) {
  const clean = sanitizeBoatProfile(profile);
  return {
    boatName: clean.boatName,
    sailNumber: clean.sailNumber,
    boatClass: clean.boatClass,
    homePortClub: clean.homePortClub,
    hullColor: clean.hullColor,
    certType: clean.certType,
    certNumber: clean.certNumber,
    sailConfig: clean.sailConfig,
    lengthMeters: clean.lengthMeters,
    draftMeters: clean.draftMeters,
    vhfCallSign: clean.vhfCallSign,
    mmsi: clean.mmsi,
    aisOnboard: clean.aisOnboard,
    clientUpdatedAt: Math.max(0, Math.round(clean.updatedAt ?? Date.now())),
  };
}

function docToBoatProfile(docData: Record<string, unknown>): BoatProfile {
  const updatedAt =
    typeof docData.clientUpdatedAt === 'number' && Number.isFinite(docData.clientUpdatedAt)
      ? docData.clientUpdatedAt
      : docData.updatedAt instanceof Timestamp
      ? docData.updatedAt.toMillis()
      : Date.now();

  return sanitizeBoatProfile({
    boatName: typeof docData.boatName === 'string' ? docData.boatName : '',
    sailNumber: typeof docData.sailNumber === 'string' ? docData.sailNumber : '',
    boatClass: typeof docData.boatClass === 'string' ? docData.boatClass : '',
    homePortClub: typeof docData.homePortClub === 'string' ? docData.homePortClub : '',
    hullColor: typeof docData.hullColor === 'string' ? docData.hullColor : '',
    certType: typeof docData.certType === 'string' ? (docData.certType as BoatProfile['certType']) : '',
    certNumber: typeof docData.certNumber === 'string' ? docData.certNumber : '',
    sailConfig:
      typeof docData.sailConfig === 'string' ? (docData.sailConfig as BoatProfile['sailConfig']) : '',
    lengthMeters: typeof docData.lengthMeters === 'string' ? docData.lengthMeters : '',
    draftMeters: typeof docData.draftMeters === 'string' ? docData.draftMeters : '',
    vhfCallSign: typeof docData.vhfCallSign === 'string' ? docData.vhfCallSign : '',
    mmsi: typeof docData.mmsi === 'string' ? docData.mmsi : '',
    aisOnboard:
      typeof docData.aisOnboard === 'string'
        ? (docData.aisOnboard as BoatProfile['aisOnboard'])
        : '',
    updatedAt,
  });
}

export async function upsertCloudBoatProfile(uid: string, profile: BoatProfile): Promise<void> {
  const user = auth.currentUser;
  if (!user || user.uid !== uid || !user.emailVerified) return;

  const path = `users/${uid}/boat/profile`;
  const ref = doc(db, 'users', uid, 'boat', 'profile');
  const fields = buildUpdatableBoatFields(profile);

  try {
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      await setDoc(ref, {
        ownerUid: uid,
        ...fields,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      await updateDoc(ref, {
        ...fields,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    if (isOfflineError(error)) return;
    handleFirestoreError(error, OperationType.WRITE, path, user);
  }
}

export async function syncBoatProfileWithCloud(
  uid: string,
  localProfile: BoatProfile
): Promise<BoatProfile> {
  const user = auth.currentUser;
  if (!user || user.uid !== uid || !user.emailVerified) {
    return localProfile;
  }

  const path = `users/${uid}/boat/profile`;
  const ref = doc(db, 'users', uid, 'boat', 'profile');
  let snap;
  try {
    snap = await getDoc(ref);
  } catch (error) {
    if (isOfflineError(error)) {
      return localProfile;
    }
    handleFirestoreError(error, OperationType.GET, path, user);
  }

  if (!snap.exists()) {
    if (hasBoatProfileData(localProfile)) {
      const normalized = sanitizeBoatProfile({
        ...localProfile,
        updatedAt: localProfile.updatedAt ?? Date.now(),
      });
      await upsertCloudBoatProfile(uid, normalized);
      return normalized;
    }
    return localProfile;
  }

  const cloudProfile = docToBoatProfile(snap.data() as Record<string, unknown>);
  const localUpdated =
    typeof localProfile.updatedAt === 'number' && Number.isFinite(localProfile.updatedAt)
      ? localProfile.updatedAt
      : 0;
  const cloudUpdated =
    typeof cloudProfile.updatedAt === 'number' && Number.isFinite(cloudProfile.updatedAt)
      ? cloudProfile.updatedAt
      : 0;

  if (localUpdated > cloudUpdated) {
    await upsertCloudBoatProfile(uid, localProfile);
    return localProfile;
  }

  return cloudProfile;
}
