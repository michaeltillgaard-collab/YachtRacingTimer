export type CertificateType = '' | 'DH' | 'ORC' | 'LYS' | 'Other';
export type SailConfigType = '' | 'spinnaker' | 'non-spinnaker';
export type AisOnboardType = '' | 'yes' | 'no';

export interface BoatProfile {
  boatName: string;
  sailNumber: string;
  boatClass: string;
  homePortClub: string;
  hullColor: string;
  certType: CertificateType;
  certNumber: string;
  sailConfig: SailConfigType;
  lengthMeters: string;
  draftMeters: string;
  vhfCallSign: string;
  mmsi: string;
  aisOnboard: AisOnboardType;
  updatedAt?: number;
}

const BOAT_PROFILE_KEY = 'racetimer.boatProfile';

export const EMPTY_BOAT_PROFILE: BoatProfile = {
  boatName: '',
  sailNumber: '',
  boatClass: '',
  homePortClub: '',
  hullColor: '',
  certType: '',
  certNumber: '',
  sailConfig: '',
  lengthMeters: '',
  draftMeters: '',
  vhfCallSign: '',
  mmsi: '',
  aisOnboard: '',
};

export function getBoatProfileStorageKey(uid?: string | null): string {
  return uid ? `${BOAT_PROFILE_KEY}.${uid}` : BOAT_PROFILE_KEY;
}

export function sanitizeBoatProfile(profile: Partial<BoatProfile>): BoatProfile {
  return {
    boatName: (typeof profile.boatName === 'string' ? profile.boatName : '').trim().slice(0, 60),
    sailNumber: (typeof profile.sailNumber === 'string' ? profile.sailNumber : '').trim().slice(0, 30),
    boatClass: (typeof profile.boatClass === 'string' ? profile.boatClass : '').trim().slice(0, 50),
    homePortClub: (typeof profile.homePortClub === 'string' ? profile.homePortClub : '').trim().slice(0, 100),
    hullColor: (typeof profile.hullColor === 'string' ? profile.hullColor : '').trim().slice(0, 50),
    certType:
      profile.certType === 'DH' ||
      profile.certType === 'ORC' ||
      profile.certType === 'LYS' ||
      profile.certType === 'Other'
        ? profile.certType
        : '',
    certNumber: (typeof profile.certNumber === 'string' ? profile.certNumber : '').trim().slice(0, 40),
    sailConfig:
      profile.sailConfig === 'spinnaker' || profile.sailConfig === 'non-spinnaker'
        ? profile.sailConfig
        : '',
    lengthMeters: (typeof profile.lengthMeters === 'string' ? profile.lengthMeters : '').trim().slice(0, 16),
    draftMeters: (typeof profile.draftMeters === 'string' ? profile.draftMeters : '').trim().slice(0, 16),
    vhfCallSign: (typeof profile.vhfCallSign === 'string' ? profile.vhfCallSign : '').trim().slice(0, 24),
    mmsi: (typeof profile.mmsi === 'string' ? profile.mmsi : '').trim().slice(0, 20),
    aisOnboard:
      profile.aisOnboard === 'yes' || profile.aisOnboard === 'no' ? profile.aisOnboard : '',
    updatedAt:
      typeof profile.updatedAt === 'number' && Number.isFinite(profile.updatedAt) && profile.updatedAt >= 0
        ? Math.round(profile.updatedAt)
        : undefined,
  };
}

function parseBoatProfileRaw(raw: string | null): BoatProfile {
  try {
    if (!raw) return { ...EMPTY_BOAT_PROFILE };
    const parsed = JSON.parse(raw) as Partial<BoatProfile>;
    if (!parsed || typeof parsed !== 'object') return { ...EMPTY_BOAT_PROFILE };
    return sanitizeBoatProfile(parsed);
  } catch {
    return { ...EMPTY_BOAT_PROFILE };
  }
}

export function loadBoatProfile(uid?: string | null): BoatProfile {
  try {
    if (!uid) {
      return parseBoatProfileRaw(localStorage.getItem(BOAT_PROFILE_KEY));
    }
    const userKey = getBoatProfileStorageKey(uid);
    const rawUser = localStorage.getItem(userKey);
    const userProfile = parseBoatProfileRaw(rawUser);
    if (hasBoatProfileData(userProfile) || rawUser !== null) {
      return userProfile;
    }
    const guestProfile = parseBoatProfileRaw(localStorage.getItem(BOAT_PROFILE_KEY));
    if (hasBoatProfileData(guestProfile)) {
      const migrated: BoatProfile = {
        ...guestProfile,
        updatedAt: guestProfile.updatedAt ?? Date.now(),
      };
      localStorage.setItem(userKey, JSON.stringify(migrated));
      localStorage.removeItem(BOAT_PROFILE_KEY);
      return migrated;
    }
    return userProfile;
  } catch {
    return { ...EMPTY_BOAT_PROFILE };
  }
}

export function storeSyncedBoatProfile(profile: BoatProfile, uid?: string | null): BoatProfile {
  const clean = sanitizeBoatProfile(profile);
  try {
    const key = getBoatProfileStorageKey(uid);
    const hasAny = hasBoatProfileData(clean);
    if (!hasAny && (!uid || clean.updatedAt === undefined)) {
      localStorage.removeItem(key);
    } else {
      localStorage.setItem(key, JSON.stringify(clean));
    }
  } catch {
    // Ignore storage errors
  }
  return clean;
}

export function saveBoatProfile(profile: BoatProfile, uid?: string | null): BoatProfile {
  const clean = sanitizeBoatProfile({ ...profile, updatedAt: Date.now() });
  return storeSyncedBoatProfile(clean, uid);
}

export function hasBoatProfileData(profile: BoatProfile): boolean {
  return Boolean(
    profile.boatName.trim() ||
      profile.sailNumber.trim() ||
      profile.boatClass.trim() ||
      profile.homePortClub.trim() ||
      profile.hullColor.trim() ||
      profile.certType ||
      profile.certNumber.trim() ||
      profile.sailConfig ||
      profile.lengthMeters.trim() ||
      profile.draftMeters.trim() ||
      profile.vhfCallSign.trim() ||
      profile.mmsi.trim() ||
      profile.aisOnboard
  );
}

/**
 * Formats a concise <= 80 char boat & handicap summary for Race Log entries
 * (respects Firestore's 80-char boatClass limit while carrying key race details).
 */
export function formatBoatLogSummary(
  profile: BoatProfile,
  labels: { spinnakerShort: string; nonSpinnakerShort: string }
): string {
  const name = profile.boatName.trim();
  const sail = profile.sailNumber.trim();
  const cls = profile.boatClass.trim();

  const identityParts: string[] = [];
  if (name && sail) {
    identityParts.push(`${name} (${sail})`);
  } else if (name) {
    identityParts.push(name);
  } else if (sail) {
    identityParts.push(sail);
  }
  if (cls) {
    identityParts.push(cls);
  }

  const certPart =
    profile.certType && profile.certNumber.trim()
      ? `${profile.certType} ${profile.certNumber.trim()}`
      : profile.certType || profile.certNumber.trim();
  if (certPart) {
    identityParts.push(certPart);
  }

  if (profile.sailConfig === 'spinnaker') {
    identityParts.push(labels.spinnakerShort);
  } else if (profile.sailConfig === 'non-spinnaker') {
    identityParts.push(labels.nonSpinnakerShort);
  }

  let joined = identityParts.join(' · ');
  if (joined.length <= 80) return joined;

  // Fallback without sail config / name if needed so class + sail + cert stay intact
  const compact: string[] = [];
  if (sail) compact.push(sail);
  else if (name) compact.push(name);
  if (cls) compact.push(cls);
  if (certPart) compact.push(certPart);
  joined = compact.join(' · ');
  return joined.slice(0, 80);
}
