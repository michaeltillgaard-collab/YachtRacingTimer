export type CertificateType = '' | 'DH' | 'ORC' | 'LYS' | 'Other';
export type SailConfigType = '' | 'spinnaker' | 'non-spinnaker';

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
};

export function getBoatProfileStorageKey(uid?: string | null): string {
  return uid ? `${BOAT_PROFILE_KEY}.${uid}` : BOAT_PROFILE_KEY;
}

function parseBoatProfileRaw(raw: string | null): BoatProfile {
  try {
    if (!raw) return { ...EMPTY_BOAT_PROFILE };
    const parsed = JSON.parse(raw) as Partial<BoatProfile>;
    if (!parsed || typeof parsed !== 'object') return { ...EMPTY_BOAT_PROFILE };
    return {
      boatName: typeof parsed.boatName === 'string' ? parsed.boatName : '',
      sailNumber: typeof parsed.sailNumber === 'string' ? parsed.sailNumber : '',
      boatClass: typeof parsed.boatClass === 'string' ? parsed.boatClass : '',
      homePortClub: typeof parsed.homePortClub === 'string' ? parsed.homePortClub : '',
      hullColor: typeof parsed.hullColor === 'string' ? parsed.hullColor : '',
      certType:
        parsed.certType === 'DH' ||
        parsed.certType === 'ORC' ||
        parsed.certType === 'LYS' ||
        parsed.certType === 'Other'
          ? parsed.certType
          : '',
      certNumber: typeof parsed.certNumber === 'string' ? parsed.certNumber : '',
      sailConfig:
        parsed.sailConfig === 'spinnaker' || parsed.sailConfig === 'non-spinnaker'
          ? parsed.sailConfig
          : '',
      lengthMeters: typeof parsed.lengthMeters === 'string' ? parsed.lengthMeters : '',
      draftMeters: typeof parsed.draftMeters === 'string' ? parsed.draftMeters : '',
      vhfCallSign: typeof parsed.vhfCallSign === 'string' ? parsed.vhfCallSign : '',
      mmsi: typeof parsed.mmsi === 'string' ? parsed.mmsi : '',
      updatedAt: typeof parsed.updatedAt === 'number' ? parsed.updatedAt : undefined,
    };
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
    const userProfile = parseBoatProfileRaw(localStorage.getItem(userKey));
    if (hasBoatProfileData(userProfile)) {
      return userProfile;
    }
    const guestProfile = parseBoatProfileRaw(localStorage.getItem(BOAT_PROFILE_KEY));
    if (hasBoatProfileData(guestProfile)) {
      localStorage.setItem(userKey, JSON.stringify(guestProfile));
      localStorage.removeItem(BOAT_PROFILE_KEY);
      return guestProfile;
    }
    return userProfile;
  } catch {
    return { ...EMPTY_BOAT_PROFILE };
  }
}

export function saveBoatProfile(profile: BoatProfile, uid?: string | null): BoatProfile {
  const clean: BoatProfile = {
    boatName: profile.boatName.trim().slice(0, 60),
    sailNumber: profile.sailNumber.trim().slice(0, 30),
    boatClass: profile.boatClass.trim().slice(0, 50),
    homePortClub: profile.homePortClub.trim().slice(0, 100),
    hullColor: profile.hullColor.trim().slice(0, 50),
    certType: profile.certType,
    certNumber: profile.certNumber.trim().slice(0, 40),
    sailConfig: profile.sailConfig,
    lengthMeters: profile.lengthMeters.trim().slice(0, 16),
    draftMeters: profile.draftMeters.trim().slice(0, 16),
    vhfCallSign: profile.vhfCallSign.trim().slice(0, 24),
    mmsi: profile.mmsi.trim().slice(0, 20),
    updatedAt: Date.now(),
  };
  try {
    const key = getBoatProfileStorageKey(uid);
    const hasAny = hasBoatProfileData(clean);
    if (!hasAny) {
      localStorage.removeItem(key);
    } else {
      localStorage.setItem(key, JSON.stringify(clean));
    }
  } catch {
    // Ignore storage errors
  }
  return clean;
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
      profile.mmsi.trim()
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
