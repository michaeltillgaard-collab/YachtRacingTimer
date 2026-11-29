export type Language = 'en' | 'da' | 'de';

export interface Translations {
  // Header & status
  tagline: string;
  modesBack: string;
  backToSelectionAria: string;
  backToSelectionTitle: string;
  noWakeLock: string;
  noWakeLockShort: string;
  screenOn: string;
  screenOnShort: string;
  screenOff: string;
  screenOffShort: string;
  screenOnFront: string;
  wakeLockOffFront: string;
  muted: string;
  soundReady: string;
  soundReadyShort: string;
  soundTap: string;
  soundTapShort: string;
  soundTapFront: string;
  switchToDay: string;
  switchToNight: string;
  enterFullscreen: string;
  exitFullscreen: string;
  openSettings: string;

  // Front Page
  heroEyebrow: string;
  heroSubtitle: string;
  fleetStartTitle: (mins: number) => string;
  fleetStartDesc: string;
  staggeredStartTitle: string;
  staggeredStartDesc: string;
  raceLogTitle: string;
  raceLogDesc: string;
  raceCount: (n: number) => string;
  startGuideTitle: string;
  startGuideDesc: string;

  // Fleet & Clock Setup
  timeNow: string;
  fleetCountdownLength: string;
  startFleetNow: (mins: number) => string;
  fleetHelperText: string;
  startTimeLabel: string;
  hourAria: string;
  minuteAria: string;
  secondAria: string;
  startCountdownBtn: string;
  quickNextMin: string;
  quickPlus5: string;
  quickPlus10: string;
  errFillDigits: string;
  errInvalidTime: string;
  errTimePassed: (clock: string) => string;

  // Active Countdown
  fleetStartLabel: (clock: string) => string;
  staggeredStartLabel: (clock: string) => string;
  sync4: string;
  sync1: string;
  finishAndLog: string;
  holdToCancel: string;

  // Wind
  gustLabel: string;
  fetchingWind: string;
  tapForWind: string;
  refreshWindAria: string;
  gpsUnsupported: string;
  windUnavailable: string;
  offlineLabel: string;
  allowLocation: string;
  locationUnavailable: string;

  // PWA & Offline
  installApp: string;
  installIOS: string;
  installIOSTitle: string;
  installIOSStep1Before: string;
  installIOSStep1Bold: string;
  installIOSStep1After: string;
  installIOSStep2Before: string;
  installIOSStep2Bold: string;
  close: string;
  offlineBanner: string;

  // Settings & App Guide
  settingsSubtitle: string;
  appGuideHeaderTitle: string;
  appGuideHeaderSubtitle: string;
  backToSetup: string;
  closeSettingsAria: string;
  fleetStartWarningLabel: string;
  fleetStartWarningDesc: string;
  minUnit: string;
  hornLabel: string;
  hornDesc: string;
  testBtn: string;
  toggleHornAria: string;
  flashAtStartLabel: string;
  flashAtStartDesc: string;
  toggleFlashAria: string;
  vibrationLabel: string;
  vibrationDesc: string;
  toggleVibrationAria: string;
  startLinePingLabel: string;
  startLinePingDesc: string;
  toggleStartLinePingAria: string;
  windUnitLabel: string;
  windUnitDesc: string;
  displayLabel: string;
  displayDesc: string;
  nightLabel: string;
  dayLabel: string;
  languageLabel: string;
  languageDesc: string;
  appGuideRowTitle: string;
  appGuideRowDesc: string;
  openGuideBtn: string;
  doneBtn: string;
  appGuideSteps: Array<{ num: string; title: string; body: string }>;

  // Race Log
  raceLogSubtitleEmpty: string;
  raceLogCountLogged: (n: number) => string;
  exportCsv: string;
  newRaceBtn: string;
  newRaceEntry: string;
  editRaceEntry: string;
  closeRaceFormAria: string;
  raceNameLabel: string;
  raceNamePlaceholder: string;
  raceNameRequiredErr: string;
  dateLabel: string;
  startTimeOptLabel: string;
  startTimeOptPlaceholder: string;
  startModeLabel: string;
  fleetModeBtn: string;
  staggeredModeBtn: string;
  boatClassLabel: string;
  boatClassPlaceholder: string;
  windCondLabel: string;
  useLiveWind: string;
  windCondPlaceholder: string;
  resultLabel: string;
  resultPlaceholder: string;
  elapsedTimeLabel: string;
  elapsedTimePlaceholder: string;
  notesLabel: string;
  notesPlaceholder: string;
  cancelBtn: string;
  saveChangesBtn: string;
  saveRaceBtn: string;
  searchPlaceholder: string;
  noRacesLogged: string;
  noMatchingRaces: string;
  editAriaPrefix: string;
  deleteAriaPrefix: string;
  shareAriaPrefix: string;
  shareCopiedLabel: string;
  shareResultLabel: string;
  shareElapsedLabel: string;
  shareBoatLabel: string;
  shareStartLabel: string;
  shareWindLabel: string;
  shareNotesLabel: string;
  csvHeaders: string[];

  // Start Guide
  sgTitle: string;
  sgSubtitle: string;
  sgBackToTimer: string;
  sgTimelineAria: string;
  sgSteps: Array<{
    time: string;
    title: string;
    description: string;
    sound: string;
    flag: 'class-up' | 'prep-up' | 'prep-down' | 'class-down';
  }>;
  sgNoticeLead: string;
  sgNoticeBody: string;
  sgPrepTitle: string;
  sgPrepSubtitle: string;
  sgPrepCards: Array<{
    id: 'p' | 'i' | 'z' | 'u' | 'black';
    title: string;
    rule: string;
    body: string;
    wide?: boolean;
  }>;
  sgRecallsTitle: string;
  sgRecallCards: Array<{
    id: 'x' | 'first-sub' | 'ap';
    title: string;
    signal: string;
    body: string;
  }>;
  sgRowTitle: string;
  sgRowSubtitle: string;
  sgRowRules: Array<{ rule: string; body: string }>;
  sgWeatherTitle: string;
  sgWeatherLead: string;
  sgWeatherBody: string;

  // GPS Start Line Ping
  startLineGpsLabel: string;
  lineReadyMeters: (meters: number) => string;
  lineNotPinned: string;
  pingBoatBtn: string;
  pingPinBtn: string;
  clearLineAria: string;
  lineTooShort: string;
  lineDistMeters: (meters: number) => string;
  lineOcsMeters: (meters: number) => string;
  lineAcquiringGps: (meters: number) => string;

  // License Gate & Trial
  licenseTrialBanner: (days: number) => string;
  licenseChecking: string;
  licenseExpiredTitle: string;
  licenseExpiredDesc: string;
  licenseOfflineFirstRunTitle: string;
  licenseOfflineFirstRunDesc: string;
  licenseCodeLabel: string;
  licenseCodePlaceholder: string;
  licenseActivateBtn: string;
  licenseActivatingBtn: string;
  licenseRetryBtn: string;
  licenseOfflineErr: string;
  licenseInvalidCodeErr: string;
  licenseSuccessMsg: string;
  licenseRowTitle: string;
  licenseTrialStatus: (days: number) => string;
  licenseActiveStatus: (hint: string | null) => string;
  licenseExpiredStatus: string;
  licenseEnterCodeBtn: string;
  licenseAdminBtn: string;

  // License Admin Modal
  adminTitle: string;
  adminSubtitle: string;
  adminSetupTitle: string;
  adminSetupDesc: string;
  adminSetupPasscodeLabel: string;
  adminSetupConfirmLabel: string;
  adminSetupSubmitBtn: string;
  adminSetupMismatchErr: string;
  adminSetupTooShortErr: string;
  adminLoginTitle: string;
  adminLoginDesc: string;
  adminPasscodePlaceholder: string;
  adminLoginBtn: string;
  adminEnvBadge: string;
  adminSignOutBtn: string;
  adminStatTrials: string;
  adminStatLicensed: string;
  adminStatCodes: string;
  adminNewCodeHeading: string;
  adminLabelPlaceholder: string;
  adminDuration365: string;
  adminDuration30: string;
  adminDurationLifetime: string;
  adminUses1: string;
  adminUses5: string;
  adminUsesUnlimited: string;
  adminGenerateBtn: string;
  adminNoCodes: string;
  adminCopyBtn: string;
  adminCopiedBtn: string;
  adminRevokeBtn: string;
  adminRestoreBtn: string;
  adminDeleteBtn: string;
  adminRevokedBadge: string;
  adminUsesLabel: (used: number, max: number) => string;
  adminLifetimeLabel: string;
  adminDaysLabel: (days: number) => string;
}

export const TRANSLATIONS: Record<Language, Translations> = {
  en: {
    tagline: 'Start with confidence',
    modesBack: 'Modes',
    backToSelectionAria: 'Back to mode selection',
    backToSelectionTitle: 'Back / Change start mode',
    noWakeLock: 'No wake lock',
    noWakeLockShort: 'No lock',
    screenOn: 'Screen stays on',
    screenOnShort: 'Awake',
    screenOff: 'Screen may turn off',
    screenOffShort: 'Screen',
    screenOnFront: 'Screen on',
    wakeLockOffFront: 'Wake lock off',
    muted: 'Muted',
    soundReady: 'Sound ready',
    soundReadyShort: 'Sound',
    soundTap: 'Sound: tap',
    soundTapShort: 'Tap',
    soundTapFront: 'Tap for sound',
    switchToDay: 'Switch to Day mode',
    switchToNight: 'Switch to Night mode',
    enterFullscreen: 'Enter fullscreen',
    exitFullscreen: 'Exit fullscreen',
    openSettings: 'Open settings',

    heroEyebrow: 'Your moment starts here',
    heroSubtitle: 'Eyes on the water. Confidence on the line.',
    fleetStartTitle: (mins) => `Fleet Start (${mins} min signal)`,
    fleetStartDesc: 'All boats start together on committee boat signal',
    staggeredStartTitle: 'Staggered Start (Clock time)',
    staggeredStartDesc: 'Pursuit / individual start at fixed hh:mm:ss',
    raceLogTitle: 'Race Log',
    raceLogDesc: 'Log race details, wind conditions, results & notes',
    raceCount: (n) => (n === 0 ? '0 races' : `${n} ${n === 1 ? 'race' : 'races'}`),
    startGuideTitle: 'Start Guide',
    startGuideDesc: 'Rule 26 start signals, flags & RRS starting rules',

    timeNow: 'Time now',
    fleetCountdownLength: 'Fleet countdown length',
    startFleetNow: (mins) => `START ${mins}:00 NOW`,
    fleetHelperText:
      'Triggers immediately on touch. Signals at 4:00, 1:00, every 10s in final minute, last 5s & start gun.',
    startTimeLabel: 'Start time (hh:mm:ss)',
    hourAria: 'Hour',
    minuteAria: 'Minute',
    secondAria: 'Second',
    startCountdownBtn: 'Start countdown',
    quickNextMin: 'Next :00',
    quickPlus5: '+5 min',
    quickPlus10: '+10 min',
    errFillDigits: 'Fill in hours, minutes and seconds (two digits each).',
    errInvalidTime: 'Invalid time.',
    errTimePassed: (clock) => `That time has already passed – it is now ${clock}.`,

    fleetStartLabel: (clock) => `Fleet start · ${clock}`,
    staggeredStartLabel: (clock) => `Start · ${clock}`,
    sync4: 'Sync 4:00',
    sync1: 'Sync 1:00',
    finishAndLog: 'Finish & Log',
    holdToCancel: 'Hold to cancel',

    gustLabel: 'gust',
    fetchingWind: 'Fetching local wind…',
    tapForWind: 'Tap for local wind',
    refreshWindAria: 'Refresh local wind speed',
    gpsUnsupported: 'GPS unsupported',
    windUnavailable: 'Wind unavailable',
    offlineLabel: 'Offline',
    allowLocation: 'Tap to allow location',
    locationUnavailable: 'Location unavailable',

    installApp: 'Install App',
    installIOS: 'Install iOS',
    installIOSTitle: 'Install on iPhone / iPad',
    installIOSStep1Before: '1. Tap the ',
    installIOSStep1Bold: 'Share',
    installIOSStep1After: " button in Safari's toolbar.",
    installIOSStep2Before: '2. Scroll down and tap ',
    installIOSStep2Bold: 'Add to Home Screen',
    close: 'Close',
    offlineBanner: 'Offline Mode — Ready for race use',

    settingsSubtitle: 'Timer, sound, wind & display setup',
    appGuideHeaderTitle: 'App Guide',
    appGuideHeaderSubtitle: 'How to use timers, sync & race tools',
    backToSetup: 'Back to setup',
    closeSettingsAria: 'Close settings',
    fleetStartWarningLabel: 'Fleet start warning',
    fleetStartWarningDesc: 'Countdown length for committee boat start.',
    minUnit: 'min',
    hornLabel: 'Horn',
    hornDesc: 'Audio signals at 4:00, 1:00, final 10s & start gun.',
    testBtn: 'Test',
    toggleHornAria: 'Toggle horn sound',
    flashAtStartLabel: 'Flash at start',
    flashAtStartDesc: 'Flash green START! for the 5-second start window.',
    toggleFlashAria: 'Toggle flash at start',
    vibrationLabel: 'Vibration',
    vibrationDesc: 'Tactile pulse at 4:00, 1:00, final 5s & start.',
    toggleVibrationAria: 'Toggle vibration',
    startLinePingLabel: 'Start line (GPS ping)',
    startLinePingDesc: 'Ping boat & pin end to show distance and ETA to line.',
    toggleStartLinePingAria: 'Toggle GPS start line ping',
    windUnitLabel: 'Wind speed unit',
    windUnitDesc: 'Local wind measured at your current position.',
    displayLabel: 'Display',
    displayDesc: 'Night OLED black or high-contrast Day mode.',
    nightLabel: 'Night',
    dayLabel: 'Day',
    languageLabel: 'Language',
    languageDesc: 'Choose interface language.',
    appGuideRowTitle: 'App guide',
    appGuideRowDesc: 'Short walkthrough of timers, live sync & tools.',
    openGuideBtn: 'Open guide',
    doneBtn: 'Done',
    appGuideSteps: [
      {
        num: '01.',
        title: 'Fleet Start & Live Sync',
        body: 'Choose 5:00, 4:00, or 3:00 and tap START NOW on the warning signal. If you started slightly late, tap Sync 4:00 or Sync 1:00 during the countdown to snap cleanly to the next flag signal.',
      },
      {
        num: '02.',
        title: 'Staggered Start (Clock time)',
        body: 'For pursuit or staggered starts, enter your assigned hh:mm:ss start time (or use Next :00, +5 min, +10 min) and tap Start countdown. The timer counts down accurately to your boat’s exact clock time.',
      },
      {
        num: '03.',
        title: 'Sound, Vibration, Screen Lock & Wind',
        body: 'Before the sequence, check the top status bar: tap Sound if it is amber (or press Test above) to unlock audio, and tap Screen to keep the display awake. Vibration cues and live GPS wind can be configured above.',
      },
      {
        num: '04.',
        title: 'Start Line Ping (GPS)',
        body: 'Enable Start line (GPS ping) in Settings above to show the line bar on setup screens. Sail past each end and tap Ping Boat and Ping Pin; during the countdown the timer displays distance in meters, estimated ETA to the line, or OCS +m if early. Tap × to clear.',
      },
      {
        num: '05.',
        title: 'Start Window, Finish & Log & Cancel',
        body: 'At 00:00 the horn sounds and the screen flashes green START! for 5 seconds, then counts upward (+00:05...) as elapsed race time. Tap Finish & Log after crossing the finish to save the race directly, or press and hold Hold to cancel (~1s) to stop.',
      },
      {
        num: '06.',
        title: 'Race Log, Start Guide & Swipe Navigation',
        body: 'Swipe sideways between screens (locked during active countdown). Log results, share entries, or export CSV in Race Log, review Rule 26 flags in Start Guide, and install the app to your home screen for offline use on the water.',
      },
    ],

    raceLogSubtitleEmpty: 'Record race details, wind conditions, start times & tactics',
    raceLogCountLogged: (n) => `${n} ${n === 1 ? 'race' : 'races'} logged`,
    exportCsv: 'Export CSV',
    newRaceBtn: 'New Race',
    newRaceEntry: 'New Race Entry',
    editRaceEntry: 'Edit Race Entry',
    closeRaceFormAria: 'Close race form',
    raceNameLabel: 'Regatta / Race name *',
    raceNamePlaceholder: 'e.g. Wednesday Club Race #4',
    raceNameRequiredErr: 'Please enter a regatta or race name.',
    dateLabel: 'Date',
    startTimeOptLabel: 'Start time (optional)',
    startTimeOptPlaceholder: 'e.g. 18:15:00',
    startModeLabel: 'Start mode',
    fleetModeBtn: 'Fleet Start',
    staggeredModeBtn: 'Staggered',
    boatClassLabel: 'Boat / Class (optional)',
    boatClassPlaceholder: 'e.g. J/70, X-35, H-Boat',
    windCondLabel: 'Wind conditions',
    useLiveWind: 'Use live wind',
    windCondPlaceholder: 'e.g. 6.5 m/s NW (gust 8.2)',
    resultLabel: 'Result / Position',
    resultPlaceholder: 'e.g. 3 / 16',
    elapsedTimeLabel: 'Elapsed time',
    elapsedTimePlaceholder: 'e.g. 42:18',
    notesLabel: 'Course & tactical notes',
    notesPlaceholder: 'Favored end of line, current, sail choice, start execution...',
    cancelBtn: 'Cancel',
    saveChangesBtn: 'Save Changes',
    saveRaceBtn: 'Save Race',
    searchPlaceholder: 'Search race name, boat, wind, or notes...',
    noRacesLogged: 'No races logged yet. Fill in the form above after your race.',
    noMatchingRaces: 'No matching races found.',
    editAriaPrefix: 'Edit',
    deleteAriaPrefix: 'Delete',
    shareAriaPrefix: 'Share',
    shareCopiedLabel: 'Copied',
    shareResultLabel: 'Result',
    shareElapsedLabel: 'Elapsed',
    shareBoatLabel: 'Boat / Class',
    shareStartLabel: 'Start',
    shareWindLabel: 'Wind',
    shareNotesLabel: 'Notes',
    csvHeaders: [
      'Date',
      'Race Name',
      'Start Mode',
      'Start Time',
      'Elapsed Time',
      'Boat / Class',
      'Wind',
      'Result',
      'Notes',
    ],

    sgTitle: 'Know the signals. Find your focus.',
    sgSubtitle: 'The standard five-minute start, at a glance.',
    sgBackToTimer: 'Back to timer',
    sgTimelineAria: 'Rule 26 5-minute start sequence',
    sgSteps: [
      {
        time: '05:00',
        title: 'Warning',
        description:
          'The class flag is raised with one sound. Start your five-minute countdown.',
        sound: 'One sound',
        flag: 'class-up',
      },
      {
        time: '04:00',
        title: 'Preparatory',
        description:
          'The preparatory flag is raised with one sound. The P flag is shown here as an example.',
        sound: 'One sound',
        flag: 'prep-up',
      },
      {
        time: '01:00',
        title: 'One minute',
        description:
          'The preparatory flag is lowered with one long sound. One minute to the start.',
        sound: 'One long sound',
        flag: 'prep-down',
      },
      {
        time: '00:00',
        title: 'Start',
        description:
          'The class flag is lowered with one sound. Your race is underway.',
        sound: 'One sound',
        flag: 'class-down',
      },
    ],
    sgNoticeLead: 'Follow the flags, not just the sound.',
    sgNoticeBody:
      'Under World Sailing Rule 26, times are taken from the visual signals. Class flags vary, and preparatory flags may be P, I, Z, Z with I, U, or black. Always check the notice of race and sailing instructions.',
    sgPrepTitle: 'Preparatory Signals & Starting Penalties (RRS 26 & 30)',
    sgPrepSubtitle:
      'The preparatory flag displayed at 4:00 defines the penalty if your boat is On Course Side (OCS) before the starting signal.',
    sgPrepCards: [
      {
        id: 'p',
        title: 'P Flag',
        rule: 'Rule 29.1',
        body: 'Standard start. If OCS at the start, return completely to the pre-start side of the line before starting.',
      },
      {
        id: 'i',
        title: 'I Flag',
        rule: 'Rule 30.1',
        body: 'Round-an-end rule. If any part of your boat is OCS during the final minute, you must sail around either end of the line to the pre-start side.',
      },
      {
        id: 'z',
        title: 'Z Flag',
        rule: 'Rule 30.2',
        body: '20% scoring penalty if inside the triangle formed by the line ends and the first mark during the final minute—even if the race is restarted.',
      },
      {
        id: 'u',
        title: 'U Flag',
        rule: 'Rule 30.3',
        body: 'Disqualification (UFD) without a hearing if in the triangle during the last minute. Cleared if the race is postponed or restarted.',
      },
      {
        id: 'black',
        title: 'Black Flag',
        rule: 'Rule 30.4',
        body: 'Disqualification (BFD) without a hearing if in the triangle during the final minute. If there is a general recall or abandonment after start, you may not sail in the restarted race.',
        wide: true,
      },
    ],
    sgRecallsTitle: 'Recalls & Postponements (RRS 27.3 & 29)',
    sgRecallCards: [
      {
        id: 'x',
        title: 'Individual Recall',
        signal: 'Code Flag X · One sound at start',
        body: 'One or more boats are OCS. Flag stays up until all OCS boats have cleared the line (or 4 minutes after start). Remember: Rule 29.1 requires you to keep clear while returning.',
      },
      {
        id: 'first-sub',
        title: 'General Recall',
        signal: 'First Substitute · Two sounds',
        body: 'Too many boats OCS or unidentified. The entire start is recalled. The new warning signal is made 1 minute after First Substitute is lowered (one sound).',
      },
      {
        id: 'ap',
        title: 'Postponement (AP)',
        signal: 'Answering Pennant · Two sounds',
        body: 'Races not started are postponed. When AP is lowered with one sound, the next warning signal follows 1 minute later—get ready to start your timer.',
      },
    ],
    sgRowTitle: 'Right of Way on the Starting Line (RRS Part 2)',
    sgRowSubtitle:
      'Before the starting signal, boats are racing from the preparatory signal (4:00) and standard Part 2 right-of-way rules apply.',
    sgRowRules: [
      {
        rule: 'Rule 10 · Opposite Tacks',
        body: 'A port-tack boat must keep clear of a starboard-tack boat.',
      },
      {
        rule: 'Rule 11 · Same Tack Overlap',
        body: 'A windward boat must keep clear of a leeward boat. Hold your lane from below and watch for luffs before the gun.',
      },
      {
        rule: 'Rule 12 · Clear Astern',
        body: 'When not overlapped on the same tack, the boat clear astern must keep clear of the boat clear ahead.',
      },
      {
        rule: 'Rule 14 · Avoiding Contact',
        body: 'All boats, including a right-of-way boat, must avoid contact if reasonably possible.',
      },
      {
        rule: 'Rules 15 & 16 · Room',
        body: 'When acquiring right of way or changing course, give the keep-clear boat room to keep clear.',
      },
      {
        rule: 'Rule 18.1 · No Mark-Room',
        body: 'Rule 18 (mark-room) does not apply at a starting mark surrounded by navigable water until boats pass it. Boats barging above the committee boat have no right to room.',
      },
    ],
    sgWeatherTitle: 'Live Wind & Weather Source',
    sgWeatherLead: 'Open-Meteo (api.open-meteo.com).',
    sgWeatherBody:
      'Local wind speed, gusts, and direction at 10 m height are fetched for your GPS position and automatically use the best regional model available (such as DMI HARMONIE in Denmark, DWD ICON in Europe, or ECMWF), refreshing every 5 minutes.',

    startLineGpsLabel: 'Start line (GPS)',
    lineReadyMeters: (meters) => `Line ready · ${meters} m`,
    lineNotPinned: 'Optional',
    pingBoatBtn: 'Ping Boat',
    pingPinBtn: 'Ping Pin',
    clearLineAria: 'Clear pinged start line',
    lineTooShort: 'Points too close',
    lineDistMeters: (meters) => `${meters} m to line`,
    lineOcsMeters: (meters) => `OCS +${meters} m`,
    lineAcquiringGps: (meters) => `Line ${meters} m · Acquiring GPS…`,

    licenseTrialBanner: (days) =>
      `Free trial: ${days} ${days === 1 ? 'day' : 'days'} left · Enter license code`,
    licenseChecking: 'Checking access…',
    licenseExpiredTitle: '30-Day Free Trial Ended',
    licenseExpiredDesc:
      'Your free 30-day trial on this device has expired. Enter a license code to unlock YachtRacing Timer.',
    licenseOfflineFirstRunTitle: 'Connection Needed First Time',
    licenseOfflineFirstRunDesc:
      'Connect briefly to the internet to start your 30-day free trial or verify a license code. Once verified, the app works offline on the water.',
    licenseCodeLabel: 'License code',
    licenseCodePlaceholder: 'YR-XXXX-XXXX',
    licenseActivateBtn: 'Activate license',
    licenseActivatingBtn: 'Activating…',
    licenseRetryBtn: 'Check status again',
    licenseOfflineErr: 'No connection to the license server right now. Please try again online.',
    licenseInvalidCodeErr: 'Invalid, expired, or already used license code.',
    licenseSuccessMsg: 'License activated!',
    licenseRowTitle: 'License & access',
    licenseTrialStatus: (days) =>
      `Free trial · ${days} ${days === 1 ? 'day' : 'days'} left`,
    licenseActiveStatus: (hint) =>
      hint ? `Active license · ${hint}` : 'Active license',
    licenseExpiredStatus: 'Trial ended · License required',
    licenseEnterCodeBtn: 'Enter code',
    licenseAdminBtn: 'Admin',

    adminTitle: 'License Admin',
    adminSubtitle: 'Issue, inspect & revoke access codes',
    adminSetupTitle: 'Set Admin Passcode',
    adminSetupDesc:
      'No admin passcode is set yet. Choose a passcode (min. 8 characters) to lock license administration.',
    adminSetupPasscodeLabel: 'New admin passcode',
    adminSetupConfirmLabel: 'Confirm passcode',
    adminSetupSubmitBtn: 'Save passcode & unlock',
    adminSetupMismatchErr: 'Passcodes do not match.',
    adminSetupTooShortErr: 'Passcode must be at least 8 characters.',
    adminLoginTitle: 'Admin Sign In',
    adminLoginDesc: 'Enter the admin passcode to manage license codes.',
    adminPasscodePlaceholder: 'Admin passcode',
    adminLoginBtn: 'Sign in',
    adminEnvBadge: 'Protected via ADMIN_PASSCODE secret',
    adminSignOutBtn: 'Lock',
    adminStatTrials: 'Active trials',
    adminStatLicensed: 'Licensed',
    adminStatCodes: 'Codes',
    adminNewCodeHeading: 'Generate new license code',
    adminLabelPlaceholder: 'Note / boat / skipper (optional)',
    adminDuration365: '1 year (365d)',
    adminDuration30: '30 days',
    adminDurationLifetime: 'Lifetime',
    adminUses1: '1 device',
    adminUses5: '5 devices',
    adminUsesUnlimited: 'Unlimited',
    adminGenerateBtn: 'Generate code',
    adminNoCodes: 'No license codes created yet.',
    adminCopyBtn: 'Copy',
    adminCopiedBtn: 'Copied',
    adminRevokeBtn: 'Revoke',
    adminRestoreBtn: 'Restore',
    adminDeleteBtn: 'Delete',
    adminRevokedBadge: 'Revoked',
    adminUsesLabel: (used, max) => (max === 0 ? `${used} / ∞` : `${used} / ${max}`),
    adminLifetimeLabel: 'Lifetime',
    adminDaysLabel: (days) => `${days}d`,
  },

  da: {
    tagline: 'Start med selvtillid',
    modesBack: 'Menu',
    backToSelectionAria: 'Tilbage til startvalg',
    backToSelectionTitle: 'Tilbage / Skift starttype',
    noWakeLock: 'Ingen skærmlås',
    noWakeLockShort: 'Ingen lås',
    screenOn: 'Skærm forbliver tændt',
    screenOnShort: 'Tændt',
    screenOff: 'Skærm kan slukke',
    screenOffShort: 'Skærm',
    screenOnFront: 'Skærm tændt',
    wakeLockOffFront: 'Skærmlås fra',
    muted: 'Lydløs',
    soundReady: 'Lyd klar',
    soundReadyShort: 'Lyd',
    soundTap: 'Lyd: tryk',
    soundTapShort: 'Tryk',
    soundTapFront: 'Tryk for lyd',
    switchToDay: 'Skift til dagvisning',
    switchToNight: 'Skift til natvisning',
    enterFullscreen: 'Fuld skærm',
    exitFullscreen: 'Afslut fuld skærm',
    openSettings: 'Åbn indstillinger',

    heroEyebrow: 'Dit øjeblik starter her',
    heroSubtitle: 'Øjnene på vandet. Ro på startlinjen.',
    fleetStartTitle: (mins) => `Fællesstart (${mins} min signal)`,
    fleetStartDesc: 'Alle både starter samlet på dommerbådens signal',
    staggeredStartTitle: 'Forskudt start (Klokkeslæt)',
    staggeredStartDesc: 'Jagtstart / individuel start på fast tt:mm:ss',
    raceLogTitle: 'Race Log',
    raceLogDesc: 'Log sejladsdata, vindforhold, resultater og noter',
    raceCount: (n) => (n === 0 ? '0 sejladser' : `${n} ${n === 1 ? 'sejlads' : 'sejladser'}`),
    startGuideTitle: 'Start Guide',
    startGuideDesc: 'Regel 26 startsignaler, flag & RRS-startregler',

    timeNow: 'Klokken nu',
    fleetCountdownLength: 'Længde på nedtælling',
    startFleetNow: (mins) => `START ${mins}:00 NU`,
    fleetHelperText:
      'Starter straks ved berøring. Signaler ved 4:00, 1:00, hvert 10. sek. i sidste minut, sidste 5 sek. & startskud.',
    startTimeLabel: 'Starttidspunkt (tt:mm:ss)',
    hourAria: 'Timer',
    minuteAria: 'Minutter',
    secondAria: 'Sekunder',
    startCountdownBtn: 'Start nedtælling',
    quickNextMin: 'Næste :00',
    quickPlus5: '+5 min',
    quickPlus10: '+10 min',
    errFillDigits: 'Udfyld timer, minutter og sekunder (to cifre i hvert felt).',
    errInvalidTime: 'Ugyldigt klokkeslæt.',
    errTimePassed: (clock) => `Det tidspunkt er allerede passeret – klokken er nu ${clock}.`,

    fleetStartLabel: (clock) => `Fællesstart · ${clock}`,
    staggeredStartLabel: (clock) => `Start · ${clock}`,
    sync4: 'Synk 4:00',
    sync1: 'Synk 1:00',
    finishAndLog: 'Mål & Log',
    holdToCancel: 'Hold for at annullere',

    gustLabel: 'stød',
    fetchingWind: 'Henter lokal vind…',
    tapForWind: 'Tryk for lokal vind',
    refreshWindAria: 'Opdater lokal vindhastighed',
    gpsUnsupported: 'GPS ikke understøttet',
    windUnavailable: 'Vind utilgængelig',
    offlineLabel: 'Offline',
    allowLocation: 'Tryk for at tillade placering',
    locationUnavailable: 'Placering utilgængelig',

    installApp: 'Installer app',
    installIOS: 'Installer iOS',
    installIOSTitle: 'Installer på iPhone / iPad',
    installIOSStep1Before: '1. Tryk på ',
    installIOSStep1Bold: 'Del',
    installIOSStep1After: '-knappen i Safaris værktøjslinje.',
    installIOSStep2Before: '2. Rul ned og tryk på ',
    installIOSStep2Bold: 'Føj til hjemmeskærm',
    close: 'Luk',
    offlineBanner: 'Offline-tilstand — Klar til kapsejlads',

    settingsSubtitle: 'Opsætning af timer, lyd, vind & visning',
    appGuideHeaderTitle: 'App Guide',
    appGuideHeaderSubtitle: 'Sådan bruger du timere, synk & værktøjer',
    backToSetup: 'Tilbage til opsætning',
    closeSettingsAria: 'Luk indstillinger',
    fleetStartWarningLabel: 'Varsel ved fællesstart',
    fleetStartWarningDesc: 'Nedtællingslængde til dommerbådens startprocedure.',
    minUnit: 'min',
    hornLabel: 'Lydhorn',
    hornDesc: 'Lydsignaler ved 4:00, 1:00, sidste 10 sek. & start.',
    testBtn: 'Test',
    toggleHornAria: 'Slå lydhorn til eller fra',
    flashAtStartLabel: 'Blink ved start',
    flashAtStartDesc: 'Blink grønt START! i de første 5 sekunder efter start.',
    toggleFlashAria: 'Slå blink ved start til eller fra',
    vibrationLabel: 'Vibration',
    vibrationDesc: 'Taktil vibration ved 4:00, 1:00, sidste 5 sek. & start.',
    toggleVibrationAria: 'Slå vibration til eller fra',
    startLinePingLabel: 'Startlinje (GPS-ping)',
    startLinePingDesc: 'Ping båd og læmærke for afstand og tid til linjen.',
    toggleStartLinePingAria: 'Slå GPS-startlinje til eller fra',
    windUnitLabel: 'Vindenhed',
    windUnitDesc: 'Lokal vind målt på din aktuelle position.',
    displayLabel: 'Visning',
    displayDesc: 'Nat (OLED sort) eller høj-kontrast dagvisning.',
    nightLabel: 'Nat',
    dayLabel: 'Dag',
    languageLabel: 'Sprog',
    languageDesc: 'Vælg appens sprog.',
    appGuideRowTitle: 'Brugervejledning',
    appGuideRowDesc: 'Kort gennemgang af timere, live synk & funktioner.',
    openGuideBtn: 'Åbn guide',
    doneBtn: 'Færdig',
    appGuideSteps: [
      {
        num: '01.',
        title: 'Fællesstart & Live Synk',
        body: 'Vælg 5:00, 4:00 eller 3:00 og tryk START NU ved varselssignalet. Kom du lidt sent i gang, så tryk Synk 4:00 eller Synk 1:00 under nedtællingen for at ramme næste flagsignal præcist.',
      },
      {
        num: '02.',
        title: 'Forskudt start (Klokkeslæt)',
        body: 'Ved jagtstart eller forskudte starter indtaster du dit faste starttidspunkt (tt:mm:ss) eller bruger Næste :00, +5 min eller +10 min og trykker Start nedtælling. Timeren tæller præcist ned til din båds klokkeslæt.',
      },
      {
        num: '03.',
        title: 'Lyd, Vibration, Skærmlås & Vind',
        body: 'Tjek statuslinjen øverst før start: Tryk på Lyd, hvis prikken er gul (eller brug Test herover), for at aktivere telefonens lyd, og tryk på Skærm for at holde displayet vågent. Vibration og lokal GPS-vind indstilles herover.',
      },
      {
        num: '04.',
        title: 'Startlinje via GPS-ping',
        body: 'Slå Startlinje (GPS-ping) til i Indstillinger for at vise linjeværktøjet før start. Sejl forbi hver ende og tryk Ping Båd og Ping Læmærke; under nedtællingen vises afstand i meter, beregnet tid til linjen (ETA) eller OCS +m ved tyvstart. Tryk × for at rydde.',
      },
      {
        num: '05.',
        title: 'Startvindue, Mål & Log & Annullering',
        body: 'Ved 00:00 lyder startsignalet, skærmen blinker grønt START! i 5 sekunder og tæller derefter op (+00:05...) som sejltid. Tryk Mål & Log efter målgang for at gemme sejladsen direkte, eller hold Hold for at annullere nede (~1 sek.) for at stoppe.',
      },
      {
        num: '06.',
        title: 'Race Log, Start Guide & Swipe',
        body: 'Swipe sidelæns mellem skærmene (låst under aktiv nedtælling). Gem og del sejladser eller eksportér CSV i Race Log, slå RRS Regel 26-flag op i Start Guide, og installer appen på hjemmeskærmen til stabil brug offline på vandet.',
      },
    ],

    raceLogSubtitleEmpty: 'Gem detaljer om kapsejlads, vindforhold, starttider & taktik',
    raceLogCountLogged: (n) => `${n} ${n === 1 ? 'sejlads' : 'sejladser'} logget`,
    exportCsv: 'Eksportér CSV',
    newRaceBtn: 'Ny sejlads',
    newRaceEntry: 'Ny sejlads',
    editRaceEntry: 'Rediger sejlads',
    closeRaceFormAria: 'Luk formular',
    raceNameLabel: 'Stævne / Sejladsnavn *',
    raceNamePlaceholder: 'f.eks. Onsdagssejlads #4',
    raceNameRequiredErr: 'Indtast venligst et stævne- eller sejladsnavn.',
    dateLabel: 'Dato',
    startTimeOptLabel: 'Starttid (valgfri)',
    startTimeOptPlaceholder: 'f.eks. 18:15:00',
    startModeLabel: 'Starttype',
    fleetModeBtn: 'Fællesstart',
    staggeredModeBtn: 'Forskudt',
    boatClassLabel: 'Båd / Klasse (valgfri)',
    boatClassPlaceholder: 'f.eks. J/70, X-35, H-båd',
    windCondLabel: 'Vindforhold',
    useLiveWind: 'Brug aktuel vind',
    windCondPlaceholder: 'f.eks. 6,5 m/s NV (stød 8,2)',
    resultLabel: 'Resultat / Placering',
    resultPlaceholder: 'f.eks. 3 / 16',
    elapsedTimeLabel: 'Sejltid',
    elapsedTimePlaceholder: 'f.eks. 42:18',
    notesLabel: 'Bane & taktiske noter',
    notesPlaceholder: 'Fordelagtig ende af linjen, strøm, sejlvalg, startafvikling...',
    cancelBtn: 'Annuller',
    saveChangesBtn: 'Gem ændringer',
    saveRaceBtn: 'Gem sejlads',
    searchPlaceholder: 'Søg efter sejlads, båd, vind eller noter...',
    noRacesLogged: 'Ingen sejladser logget endnu. Udfyld formularen efter sejladsen.',
    noMatchingRaces: 'Ingen matchende sejladser fundet.',
    editAriaPrefix: 'Rediger',
    deleteAriaPrefix: 'Slet',
    shareAriaPrefix: 'Del',
    shareCopiedLabel: 'Kopieret',
    shareResultLabel: 'Resultat',
    shareElapsedLabel: 'Sejltid',
    shareBoatLabel: 'Båd / Klasse',
    shareStartLabel: 'Start',
    shareWindLabel: 'Vind',
    shareNotesLabel: 'Noter',
    csvHeaders: [
      'Dato',
      'Sejlads',
      'Starttype',
      'Starttid',
      'Sejltid',
      'Båd / Klasse',
      'Vind',
      'Resultat',
      'Noter',
    ],

    sgTitle: 'Kend signalerne. Hold fokus.',
    sgSubtitle: 'Den klassiske 5-minutters startprocedure i overblik.',
    sgBackToTimer: 'Tilbage til timer',
    sgTimelineAria: 'Regel 26 5-minutters startsekvens',
    sgSteps: [
      {
        time: '05:00',
        title: 'Varsel',
        description:
          'Klasseflaget sættes med ét lydsignal. Start din 5-minutters nedtælling.',
        sound: 'Ét lydsignal',
        flag: 'class-up',
      },
      {
        time: '04:00',
        title: 'Klarsignal',
        description:
          'Klarsignalflaget sættes med ét lydsignal. P-flaget er vist her som eksempel.',
        sound: 'Ét lydsignal',
        flag: 'prep-up',
      },
      {
        time: '01:00',
        title: 'Ét minut',
        description:
          'Klarsignalflaget hales ned med ét langt lydsignal. Ét minut til start.',
        sound: 'Ét langt lydsignal',
        flag: 'prep-down',
      },
      {
        time: '00:00',
        title: 'Start',
        description:
          'Klasseflaget hales ned med ét lydsignal. Sejladsen er i gang.',
        sound: 'Ét lydsignal',
        flag: 'class-down',
      },
    ],
    sgNoticeLead: 'Følg flagene, ikke kun lyden.',
    sgNoticeBody:
      'Ifølge World Sailing Regel 26 tages tiderne fra de visuelle flagsignaler. Klasseflag varierer, og klarsignalflag kan være P, I, Z, Z med I, U eller sort flag. Tjek altid indbydelse og sejladsbestemmelser.',
    sgPrepTitle: 'Klarsignalflag & Startstraffe (RRS 26 & 30)',
    sgPrepSubtitle:
      'Det klarsignalflag, der vises ved 4:00, afgør straffen, hvis din båd er over startlinjen (OCS) før startsignalet.',
    sgPrepCards: [
      {
        id: 'p',
        title: 'P-flag',
        rule: 'Regel 29.1',
        body: 'Standardstart. Hvis du er OCS ved start, skal du sejle helt tilbage til præ-startsiden af linjen før du starter.',
      },
      {
        id: 'i',
        title: 'I-flag',
        rule: 'Regel 30.1',
        body: 'Rund-en-ende-reglen. Er nogen del af båden OCS i det sidste minut, skal du sejle uden om en af startlinjens ender for at starte rigtigt.',
      },
      {
        id: 'z',
        title: 'Z-flag',
        rule: 'Regel 30.2',
        body: '20% pointstraf hvis du er inde i trekanten mellem linjens ender og første mærke i det sidste minut – også selvom sejladsen startes om.',
      },
      {
        id: 'u',
        title: 'U-flag',
        rule: 'Regel 30.3',
        body: 'Diskvalifikation (UFD) uden høring ved ophold i trekanten i det sidste minut. Bortfalder hvis sejladsen udsættes eller startes om.',
      },
      {
        id: 'black',
        title: 'Sort flag',
        rule: 'Regel 30.4',
        body: 'Diskvalifikation (BFD) uden høring ved ophold i trekanten i det sidste minut. Ved generel tilbagekaldelse eller afbrydelse efter start må du ikke deltage i omstarten.',
        wide: true,
      },
    ],
    sgRecallsTitle: 'Tilbagekaldelser & Udsættelse (RRS 27.3 & 29)',
    sgRecallCards: [
      {
        id: 'x',
        title: 'Individuel tilbagekaldelse',
        signal: 'Signalflag X · Ét lydsignal ved start',
        body: 'En eller flere både er OCS. Flaget bliver oppe, indtil alle OCS-både har klaret linjen (eller 4 min efter start). Husk: Regel 29.1 kræver, at du holder klar, mens du vender tilbage.',
      },
      {
        id: 'first-sub',
        title: 'Generel tilbagekaldelse',
        signal: '1. lighedstegn · To lydsignaler',
        body: 'For mange både OCS eller uidentificerede. Hele starten kaldes tilbage. Nyt varselssignal gives 1 minut efter at 1. lighedstegn hales ned (ét lydsignal).',
      },
      {
        id: 'ap',
        title: 'Udsættelse (AP)',
        signal: 'Svarstander AP · To lydsignaler',
        body: 'Ikke-startede sejladser er udsat. Når AP hales ned med ét lydsignal, følger næste varselssignal 1 minut senere – vær klar med timeren.',
      },
    ],
    sgRowTitle: 'Vigepligt ved startlinjen (RRS Del 2)',
    sgRowSubtitle:
      'Før startsignalet kap-sejler bådene fra klarsignalet (4:00), og de almindelige vigepligtsregler i Del 2 gælder.',
    sgRowRules: [
      {
        rule: 'Regel 10 · Modsatte halser',
        body: 'En båd for bagbords halser skal holde klar af en båd for styrbords halser.',
      },
      {
        rule: 'Regel 11 · Samme halse, overlap',
        body: 'En luv båd skal holde klar af en læ båd. Forsvar din plads fra læ og vær opmærksom på oplufning før skuddet.',
      },
      {
        rule: 'Regel 12 · Klart agten for',
        body: 'Når der ikke er overlap på samme halse, skal båden klart agten for holde klar af båden klart foran.',
      },
      {
        rule: 'Regel 14 · Undgå berøring',
        body: 'Alle både – også en båd med retten til vejen – skal undgå berøring, hvis det er rimeligt muligt.',
      },
      {
        rule: 'Regel 15 & 16 · Plads',
        body: 'Når en båd opnår ret til vejen eller ændrer kurs, skal den give den vigepligtige båd plads til at holde klar.',
      },
      {
        rule: 'Regel 18.1 · Ingen mærkeplads',
        body: 'Regel 18 (mærkeplads) gælder ikke ved et startmærke omgivet af sejlbart farvand, før bådene har passeret det. Både der "barger" over dommerbåden har ingen ret til plads.',
      },
    ],
    sgWeatherTitle: 'Vind & Vejrdatakilde',
    sgWeatherLead: 'Open-Meteo (api.open-meteo.com).',
    sgWeatherBody:
      'Lokal vindhastighed, vindstød og vindretning i 10 meters højde hentes ud fra din GPS-position via den bedst egnede regionale vejrmodel (f.eks. DMI HARMONIE i Danmark, DWD ICON i Europa eller ECMWF) og opdateres automatisk hvert 5. minut.',

    startLineGpsLabel: 'Startlinje (GPS)',
    lineReadyMeters: (meters) => `Linje klar · ${meters} m`,
    lineNotPinned: 'Valgfri',
    pingBoatBtn: 'Ping Båd',
    pingPinBtn: 'Ping Læmærke',
    clearLineAria: 'Ryd pinget startlinje',
    lineTooShort: 'Punkter for tæt på hinanden',
    lineDistMeters: (meters) => `${meters} m til linje`,
    lineOcsMeters: (meters) => `OCS +${meters} m`,
    lineAcquiringGps: (meters) => `Linje ${meters} m · Søger GPS…`,

    licenseTrialBanner: (days) =>
      `Gratis prøveperiode: ${days} ${days === 1 ? 'dag' : 'dage'} tilbage · Indtast licenskode`,
    licenseChecking: 'Tjekker adgang…',
    licenseExpiredTitle: '30 dages prøveperiode er udløbet',
    licenseExpiredDesc:
      'Din gratis prøveperiode på 30 dage er slut på denne enhed. Indtast en licenskode for at bruge YachtRacing Timer videre.',
    licenseOfflineFirstRunTitle: 'Kræver forbindelse første gang',
    licenseOfflineFirstRunDesc:
      'Opret kortvarig internetforbindelse for at starte din 30 dages prøveperiode eller aktivere en licenskode. Derefter virker appen offline på vandet.',
    licenseCodeLabel: 'Licenskode',
    licenseCodePlaceholder: 'YR-XXXX-XXXX',
    licenseActivateBtn: 'Aktivér licens',
    licenseActivatingBtn: 'Aktiverer…',
    licenseRetryBtn: 'Tjek status igen',
    licenseOfflineErr: 'Ingen forbindelse til licensserveren lige nu. Prøv igen med net.',
    licenseInvalidCodeErr: 'Ugyldig, spærret eller opbrugt licenskode.',
    licenseSuccessMsg: 'Licens aktiveret!',
    licenseRowTitle: 'Licens & adgang',
    licenseTrialStatus: (days) =>
      `Prøveperiode · ${days} ${days === 1 ? 'dag' : 'dage'} tilbage`,
    licenseActiveStatus: (hint) => (hint ? `Aktiv licens · ${hint}` : 'Aktiv licens'),
    licenseExpiredStatus: 'Prøveperiode udløbet',
    licenseEnterCodeBtn: 'Indtast kode',
    licenseAdminBtn: 'Admin',

    adminTitle: 'Licensadministration',
    adminSubtitle: 'Opret, kopiér og spær licenskoder',
    adminSetupTitle: 'Opret admin-adgangskode',
    adminSetupDesc:
      'Der er endnu ikke sat en admin-kode. Vælg en adgangskode (min. 8 tegn) for at sikre licensadministrationen.',
    adminSetupPasscodeLabel: 'Ny admin-adgangskode',
    adminSetupConfirmLabel: 'Bekræft adgangskode',
    adminSetupSubmitBtn: 'Gem kode & lås op',
    adminSetupMismatchErr: 'Adgangskoderne er ikke ens.',
    adminSetupTooShortErr: 'Adgangskoden skal være mindst 8 tegn.',
    adminLoginTitle: 'Admin-login',
    adminLoginDesc: 'Indtast admin-adgangskoden for at administrere licenskoder.',
    adminPasscodePlaceholder: 'Admin-adgangskode',
    adminLoginBtn: 'Log ind',
    adminEnvBadge: 'Sikret via ADMIN_PASSCODE-secret',
    adminSignOutBtn: 'Lås',
    adminStatTrials: 'Aktive prøver',
    adminStatLicensed: 'Licenserede',
    adminStatCodes: 'Koder',
    adminNewCodeHeading: 'Opret ny licenskode',
    adminLabelPlaceholder: 'Note / båd / navn (valgfri)',
    adminDuration365: '1 år (365 dage)',
    adminDuration30: '30 dage',
    adminDurationLifetime: 'Ubegrænset',
    adminUses1: '1 enhed',
    adminUses5: '5 enheder',
    adminUsesUnlimited: 'Ubegrænset',
    adminGenerateBtn: 'Opret kode',
    adminNoCodes: 'Ingen licenskoder oprettet endnu.',
    adminCopyBtn: 'Kopiér',
    adminCopiedBtn: 'Kopieret',
    adminRevokeBtn: 'Spær',
    adminRestoreBtn: 'Genaktivér',
    adminDeleteBtn: 'Slet',
    adminRevokedBadge: 'Spærret',
    adminUsesLabel: (used, max) => (max === 0 ? `${used} / ∞` : `${used} / ${max}`),
    adminLifetimeLabel: 'Ubegrænset',
    adminDaysLabel: (days) => `${days} d`,
  },

  de: {
    tagline: 'Mit Sicherheit starten',
    modesBack: 'Menü',
    backToSelectionAria: 'Zurück zur Startauswahl',
    backToSelectionTitle: 'Zurück / Startmodus wechseln',
    noWakeLock: 'Keine Displaysperre',
    noWakeLockShort: 'Kein Lock',
    screenOn: 'Display bleibt an',
    screenOnShort: 'Wach',
    screenOff: 'Display kann ausgehen',
    screenOffShort: 'Display',
    screenOnFront: 'Display an',
    wakeLockOffFront: 'Sperre aus',
    muted: 'Stumm',
    soundReady: 'Ton bereit',
    soundReadyShort: 'Ton',
    soundTap: 'Ton: tippen',
    soundTapShort: 'Tippen',
    soundTapFront: 'Für Ton tippen',
    switchToDay: 'Zum Tagmodus wechseln',
    switchToNight: 'Zum Nachtmodus wechseln',
    enterFullscreen: 'Vollbild aktivieren',
    exitFullscreen: 'Vollbild beenden',
    openSettings: 'Einstellungen öffnen',

    heroEyebrow: 'Dein Moment beginnt hier',
    heroSubtitle: 'Blick aufs Wasser. Ruhe an der Startlinie.',
    fleetStartTitle: (mins) => `Flottenstart (${mins}-Min-Signal)`,
    fleetStartDesc: 'Alle Boote starten gemeinsam auf Signal des Startschiffs',
    staggeredStartTitle: 'Versetzter Start (Uhrzeit)',
    staggeredStartDesc: 'Verfolgungs- / Einzelstart zu fester hh:mm:ss-Zeit',
    raceLogTitle: 'Regattalog',
    raceLogDesc: 'Wettfahrtdaten, Wind, Ergebnisse & Notizen erfassen',
    raceCount: (n) => (n === 0 ? '0 Läufe' : `${n} ${n === 1 ? 'Lauf' : 'Läufe'}`),
    startGuideTitle: 'Start Guide',
    startGuideDesc: 'Regel-26-Startsignale, Flaggen & WR-Startregeln',

    timeNow: 'Uhrzeit',
    fleetCountdownLength: 'Länge des Countdowns',
    startFleetNow: (mins) => `${mins}:00 JETZT STARTEN`,
    fleetHelperText:
      'Startet sofort bei Berührung. Signale bei 4:00, 1:00, alle 10s in der letzten Minute, letzte 5s & Startsignal.',
    startTimeLabel: 'Startzeit (hh:mm:ss)',
    hourAria: 'Stunden',
    minuteAria: 'Minuten',
    secondAria: 'Sekunden',
    startCountdownBtn: 'Countdown starten',
    quickNextMin: 'Nächste :00',
    quickPlus5: '+5 Min',
    quickPlus10: '+10 Min',
    errFillDigits: 'Bitte Stunden, Minuten und Sekunden zweistellig eingeben.',
    errInvalidTime: 'Ungültige Uhrzeit.',
    errTimePassed: (clock) => `Diese Zeit ist bereits vorbei – es ist jetzt ${clock}.`,

    fleetStartLabel: (clock) => `Flottenstart · ${clock}`,
    staggeredStartLabel: (clock) => `Start · ${clock}`,
    sync4: 'Sync 4:00',
    sync1: 'Sync 1:00',
    finishAndLog: 'Ziel & Log',
    holdToCancel: 'Zum Abbrechen halten',

    gustLabel: 'Böen',
    fetchingWind: 'Lokalwind wird geladen…',
    tapForWind: 'Für Lokalwind tippen',
    refreshWindAria: 'Lokalen Wind aktualisieren',
    gpsUnsupported: 'GPS nicht unterstützt',
    windUnavailable: 'Wind nicht verfügbar',
    offlineLabel: 'Offline',
    allowLocation: 'Tippen für Standortfreigabe',
    locationUnavailable: 'Standort nicht verfügbar',

    installApp: 'App installieren',
    installIOS: 'iOS installieren',
    installIOSTitle: 'Auf iPhone / iPad installieren',
    installIOSStep1Before: '1. Tippe in Safari auf das ',
    installIOSStep1Bold: 'Teilen',
    installIOSStep1After: '-Symbol.',
    installIOSStep2Before: '2. Scrolle nach unten und tippe auf ',
    installIOSStep2Bold: 'Zum Home-Bildschirm',
    close: 'Schließen',
    offlineBanner: 'Offline-Modus — Bereit für die Regatta',

    settingsSubtitle: 'Timer, Ton, Wind & Darstellung',
    appGuideHeaderTitle: 'App-Anleitung',
    appGuideHeaderSubtitle: 'So nutzt du Timer, Sync & Regattatools',
    backToSetup: 'Zurück zu den Einstellungen',
    closeSettingsAria: 'Einstellungen schließen',
    fleetStartWarningLabel: 'Ankündigung Flottenstart',
    fleetStartWarningDesc: 'Countdown-Dauer für den Start vom Startschiff.',
    minUnit: 'Min',
    hornLabel: 'Signalhorn',
    hornDesc: 'Tonsignale bei 4:00, 1:00, letzten 10s & Start.',
    testBtn: 'Test',
    toggleHornAria: 'Signalhorn umschalten',
    flashAtStartLabel: 'Blinken beim Start',
    flashAtStartDesc: 'Grünes START!-Blinken für 5 Sekunden ab Startsignal.',
    toggleFlashAria: 'Blinken beim Start umschalten',
    vibrationLabel: 'Vibration',
    vibrationDesc: 'Haptisches Signal bei 4:00, 1:00, letzten 5s & Start.',
    toggleVibrationAria: 'Vibration umschalten',
    startLinePingLabel: 'Startlinie (GPS-Ping)',
    startLinePingDesc: 'Schiff & Tonne pingen für Abstand und Zeit zur Linie.',
    toggleStartLinePingAria: 'GPS-Startlinie umschalten',
    windUnitLabel: 'Windeinheit',
    windUnitDesc: 'Lokaler Wind an deiner aktuellen Position.',
    displayLabel: 'Darstellung',
    displayDesc: 'Nacht (OLED-Schwarz) oder kontrastreicher Tagmodus.',
    nightLabel: 'Nacht',
    dayLabel: 'Tag',
    languageLabel: 'Sprache',
    languageDesc: 'Sprache der App wählen.',
    appGuideRowTitle: 'App-Anleitung',
    appGuideRowDesc: 'Kurzer Überblick über Timer, Live-Sync & Tools.',
    openGuideBtn: 'Öffnen',
    doneBtn: 'Fertig',
    appGuideSteps: [
      {
        num: '01.',
        title: 'Flottenstart & Live-Sync',
        body: 'Wähle 5:00, 4:00 oder 3:00 und tippe beim Ankündigungssignal auf JETZT STARTEN. Bist du ein paar Sekunden zu spät, tippe im Countdown auf Sync 4:00 oder Sync 1:00, um exakt auf das nächste Flaggensignal zu springen.',
      },
      {
        num: '02.',
        title: 'Versetzter Start (Uhrzeit)',
        body: 'Für Verfolgungs- oder Känguru-Starts gibst du deine feste Startzeit (hh:mm:ss) ein oder nutzt Nächste :00, +5 Min bzw. +10 Min und tippst auf Countdown starten. Der Timer zählt sekundengenau bis zu deiner Startuhrzeit.',
      },
      {
        num: '03.',
        title: 'Ton, Vibration, Displaysperre & Wind',
        body: 'Prüfe vor dem Start die obere Statusleiste: Tippe auf Ton, wenn der Punkt gelb ist (oder nutze Test oben), um Audio freizuschalten, und auf Display, damit der Bildschirm aktiv bleibt. Vibration und GPS-Lokalwind lassen sich oben einstellen.',
      },
      {
        num: '04.',
        title: 'Startlinie per GPS-Ping',
        body: 'Aktiviere Startlinie (GPS-Ping) in den Einstellungen, um die Linienleiste vor dem Start einzublenden. Fahre beide Enden ab und tippe auf Ping Schiff und Ping Tonne; im Countdown erscheinen Abstand in Metern, geschätzte Zeit bis zur Linie (ETA) oder OCS +m. Mit × löschst du die Linie.',
      },
      {
        num: '05.',
        title: 'Startfenster, Ziel & Log & Abbruch',
        body: 'Bei 00:00 ertönt das Startsignal, der Bildschirm blinkt 5 Sekunden grün (START!) und zählt danach aufwärts (+00:05...) als Laufzeit. Tippe im Ziel auf Ziel & Log, um den Lauf direkt zu speichern, oder halte Zum Abbrechen halten ca. 1 Sekunde gedrückt.',
      },
      {
        num: '06.',
        title: 'Regattalog, Start Guide & Wischen',
        body: 'Wische seitlich zwischen den Ansichten (während aktivem Countdown gesperrt). Speichere und teile Läufe oder exportiere CSV im Regattalog, schlage Regel-26-Flaggen im Start Guide nach und installiere die App für den Offline-Einsatz.',
      },
    ],

    raceLogSubtitleEmpty: 'Wettfahrtdaten, Windbedingungen, Startzeiten & Taktik notieren',
    raceLogCountLogged: (n) => `${n} ${n === 1 ? 'Lauf' : 'Läufe'} gespeichert`,
    exportCsv: 'CSV-Export',
    newRaceBtn: 'Neuer Lauf',
    newRaceEntry: 'Neuer Wettfahrt-Eintrag',
    editRaceEntry: 'Eintrag bearbeiten',
    closeRaceFormAria: 'Formular schließen',
    raceNameLabel: 'Regatta / Laufname *',
    raceNamePlaceholder: 'z. B. Mittwochsregatta #4',
    raceNameRequiredErr: 'Bitte einen Regatta- oder Laufnamen eingeben.',
    dateLabel: 'Datum',
    startTimeOptLabel: 'Startzeit (optional)',
    startTimeOptPlaceholder: 'z. B. 18:15:00',
    startModeLabel: 'Startmodus',
    fleetModeBtn: 'Flottenstart',
    staggeredModeBtn: 'Versetzt',
    boatClassLabel: 'Boot / Klasse (optional)',
    boatClassPlaceholder: 'z. B. J/70, X-35, H-Boot',
    windCondLabel: 'Windbedingungen',
    useLiveWind: 'Aktuellen Wind übernehmen',
    windCondPlaceholder: 'z. B. 6,5 m/s NW (Böen 8,2)',
    resultLabel: 'Ergebnis / Platzierung',
    resultPlaceholder: 'z. B. 3 / 16',
    elapsedTimeLabel: 'Laufzeit',
    elapsedTimePlaceholder: 'z. B. 42:18',
    notesLabel: 'Kurs & taktische Notizen',
    notesPlaceholder: 'Bevorzugte Seite der Linie, Strömung, Segelwahl, Startausführung...',
    cancelBtn: 'Abbrechen',
    saveChangesBtn: 'Änderungen speichern',
    saveRaceBtn: 'Lauf speichern',
    searchPlaceholder: 'Nach Lauf, Boot, Wind oder Notizen suchen...',
    noRacesLogged: 'Noch keine Läufe gespeichert. Nach dem Lauf oben eintragen.',
    noMatchingRaces: 'Keine passenden Läufe gefunden.',
    editAriaPrefix: 'Bearbeiten',
    deleteAriaPrefix: 'Löschen',
    shareAriaPrefix: 'Teilen',
    shareCopiedLabel: 'Kopiert',
    shareResultLabel: 'Ergebnis',
    shareElapsedLabel: 'Laufzeit',
    shareBoatLabel: 'Boot / Klasse',
    shareStartLabel: 'Start',
    shareWindLabel: 'Wind',
    shareNotesLabel: 'Notizen',
    csvHeaders: [
      'Datum',
      'Wettfahrt',
      'Startmodus',
      'Startzeit',
      'Laufzeit',
      'Boot / Klasse',
      'Wind',
      'Ergebnis',
      'Notizen',
    ],

    sgTitle: 'Signale kennen. Fokus behalten.',
    sgSubtitle: 'Die klassische 5-Minuten-Startsequenz auf einen Blick.',
    sgBackToTimer: 'Zurück zum Timer',
    sgTimelineAria: 'Regel 26 5-Minuten-Startsequenz',
    sgSteps: [
      {
        time: '05:00',
        title: 'Ankündigung',
        description:
          'Die Klassenflagge wird mit einem Schallsignal gesetzt. Starte deinen 5-Minuten-Countdown.',
        sound: 'Ein Schallsignal',
        flag: 'class-up',
      },
      {
        time: '04:00',
        title: 'Vorbereitung',
        description:
          'Die Vorbereitungsflagge wird mit einem Schallsignal gesetzt. Hier beispielhaft Flagge P.',
        sound: 'Ein Schallsignal',
        flag: 'prep-up',
      },
      {
        time: '01:00',
        title: 'Eine Minute',
        description:
          'Die Vorbereitungsflagge wird mit einem langen Schallsignal niedergeholt. Noch eine Minute bis zum Start.',
        sound: 'Ein langes Signal',
        flag: 'prep-down',
      },
      {
        time: '00:00',
        title: 'Start',
        description:
          'Die Klassenflagge wird mit einem Schallsignal niedergeholt. Die Wettfahrt läuft.',
        sound: 'Ein Schallsignal',
        flag: 'class-down',
      },
    ],
    sgNoticeLead: 'Folge den Flaggen, nicht nur dem Ton.',
    sgNoticeBody:
      'Nach World Sailing Regel 26 zählt immer das optische Flaggensignal. Klassenflaggen variieren, und als Vorbereitungsflagge können P, I, Z, Z mit I, U oder Schwarz gesetzt werden. Prüfe stets Ausschreibung und Segelanweisungen.',
    sgPrepTitle: 'Vorbereitungssignale & Startstrafen (WR 26 & 30)',
    sgPrepSubtitle:
      'Die bei 4:00 gesetzte Vorbereitungsflagge bestimmt die Strafe bei Frühstart (OCS) vor dem Startsignal.',
    sgPrepCards: [
      {
        id: 'p',
        title: 'Flagge P',
        rule: 'Regel 29.1',
        body: 'Standardstart. Bei Frühstart (OCS) vollständig auf die Vorstartseite der Linie zurückkehren und neu starten.',
      },
      {
        id: 'i',
        title: 'Flagge I',
        rule: 'Regel 30.1',
        body: 'Um-ein-Ende-Regel. Befindet sich in der letzten Minute ein Teil des Bootes auf der Bahnseite, muss ein Ende der Startlinie umrundet werden.',
      },
      {
        id: 'z',
        title: 'Flagge Z',
        rule: 'Regel 30.2',
        body: '20%-Wertungsstrafe bei Aufenthalt im Dreieck aus Linienenden und erster Bahnmarke in der letzten Minute – auch bei Neustart.',
      },
      {
        id: 'u',
        title: 'Flagge U',
        rule: 'Regel 30.3',
        body: 'Disqualifikation (UFD) ohne Anhörung im Dreieck während der letzten Minute. Entfällt bei Startverschiebung oder Neustart.',
      },
      {
        id: 'black',
        title: 'Schwarze Flagge',
        rule: 'Regel 30.4',
        body: 'Disqualifikation (BFD) ohne Anhörung im Dreieck während der letzten Minute. Nach allgemeinem Rückruf oder Abbruch nach dem Start darfst du nicht neu starten.',
        wide: true,
      },
    ],
    sgRecallsTitle: 'Rückrufe & Startverschiebung (WR 27.3 & 29)',
    sgRecallCards: [
      {
        id: 'x',
        title: 'Einzelrückruf',
        signal: 'Signalflagge X · Ein Ton beim Start',
        body: 'Ein oder mehrere Boote sind OCS. Die Flagge bleibt oben, bis alle OCS-Boote die Linie gekreuzt haben (max. 4 Min). Regel 29.1: Beim Zurückkehren freihalten!',
      },
      {
        id: 'first-sub',
        title: 'Allgemeiner Rückruf',
        signal: 'Erster Hilfsstander · Zwei Töne',
        body: 'Zu viele Boote OCS oder nicht eindeutig erkennbar. Der gesamte Start wird zurückgerufen. Das neue Ankündigungssignal folgt 1 Minute nach dem Niederholen (ein Ton).',
      },
      {
        id: 'ap',
        title: 'Startverschiebung (AP)',
        signal: 'Antwortwimpel AP · Zwei Töne',
        body: 'Noch nicht gestartete Wettfahrten sind verschoben. 1 Minute nach dem Niederholen von AP (ein Ton) folgt das neue Ankündigungssignal.',
      },
    ],
    sgRowTitle: 'Vorfahrtregeln an der Startlinie (WR Teil 2)',
    sgRowSubtitle:
      'Ab dem Vorbereitungssignal (4:00) gelten die normalen Ausweichregeln aus Teil 2 der Wettfahrtregeln.',
    sgRowRules: [
      {
        rule: 'Regel 10 · Entgegengesetzter Bug',
        body: 'Ein Boot mit Wind von Backbord muss sich von einem Boot mit Wind von Steuerbord freihalten.',
      },
      {
        rule: 'Regel 11 · Gleicher Bug, Überlappung',
        body: 'Ein Luvboot muss sich von einem Leeboot freihalten. Verteidige deine Lücke von Lee und achte auf Anluven vor dem Schuss.',
      },
      {
        rule: 'Regel 12 · Klar achteraus',
        body: 'Ohne Überlappung auf gleichem Bug muss sich das klar achteraus liegende Boot vom klar voraus liegenden Boot freihalten.',
      },
      {
        rule: 'Regel 14 · Berührung vermeiden',
        body: 'Jedes Boot – auch das wegeberechtigte – muss eine Berührung vermeiden, wenn dies zumutbar möglich ist.',
      },
      {
        rule: 'Regeln 15 & 16 · Raum geben',
        body: 'Beim Erlangen von Wegerecht oder bei Kursänderungen muss dem ausweichpflichtigen Boot Raum zum Freihalten gegeben werden.',
      },
      {
        rule: 'Regel 18.1 · Kein Bahnmarkenraum',
        body: 'Regel 18 (Bahnmarkenraum) gilt nicht an einer von schiffbarem Wasser umgebenen Startmarke, bis die Boote sie passiert haben. Luv-Drängler am Startschiff haben keinen Anspruch auf Raum.',
      },
    ],
    sgWeatherTitle: 'Wind- & Wetterdatenquelle',
    sgWeatherLead: 'Open-Meteo (api.open-meteo.com).',
    sgWeatherBody:
      'Lokale Windgeschwindigkeit, Böen und Windrichtung in 10 m Höhe werden per GPS-Position über das jeweils beste Regionalmodell (z. B. DWD ICON in Europa, DMI HARMONIE in Dänemark oder ECMWF) abgerufen und alle 5 Minuten aktualisiert.',

    startLineGpsLabel: 'Startlinie (GPS)',
    lineReadyMeters: (meters) => `Linie bereit · ${meters} m`,
    lineNotPinned: 'Optional',
    pingBoatBtn: 'Ping Schiff',
    pingPinBtn: 'Ping Tonne',
    clearLineAria: 'Startlinie löschen',
    lineTooShort: 'Punkte zu nah beieinander',
    lineDistMeters: (meters) => `${meters} m zur Linie`,
    lineOcsMeters: (meters) => `OCS +${meters} m`,
    lineAcquiringGps: (meters) => `Linie ${meters} m · GPS wird gesucht…`,

    licenseTrialBanner: (days) =>
      `Testphase: noch ${days} ${days === 1 ? 'Tag' : 'Tage'} · Lizenzcode eingeben`,
    licenseChecking: 'Zugriff wird geprüft…',
    licenseExpiredTitle: '30-Tage-Testphase abgelaufen',
    licenseExpiredDesc:
      'Deine kostenlose 30-Tage-Testphase auf diesem Gerät ist abgelaufen. Gib einen Lizenzcode ein, um YachtRacing Timer weiter zu nutzen.',
    licenseOfflineFirstRunTitle: 'Verbindung beim ersten Start nötig',
    licenseOfflineFirstRunDesc:
      'Stelle kurz eine Internetverbindung her, um deine 30-Tage-Testphase zu starten oder einen Code zu aktivieren. Danach funktioniert die App offline auf dem Wasser.',
    licenseCodeLabel: 'Lizenzcode',
    licenseCodePlaceholder: 'YR-XXXX-XXXX',
    licenseActivateBtn: 'Lizenz aktivieren',
    licenseActivatingBtn: 'Wird aktiviert…',
    licenseRetryBtn: 'Status erneut prüfen',
    licenseOfflineErr: 'Keine Verbindung zum Lizenzserver. Bitte online erneut versuchen.',
    licenseInvalidCodeErr: 'Ungültiger, gesperrter oder aufgebrauchter Lizenzcode.',
    licenseSuccessMsg: 'Lizenz aktiviert!',
    licenseRowTitle: 'Lizenz & Zugang',
    licenseTrialStatus: (days) =>
      `Testphase · noch ${days} ${days === 1 ? 'Tag' : 'Tage'}`,
    licenseActiveStatus: (hint) =>
      hint ? `Aktive Lizenz · ${hint}` : 'Aktive Lizenz',
    licenseExpiredStatus: 'Testphase abgelaufen',
    licenseEnterCodeBtn: 'Code eingeben',
    licenseAdminBtn: 'Admin',

    adminTitle: 'Lizenzverwaltung',
    adminSubtitle: 'Lizenzcodes erstellen, kopieren & sperren',
    adminSetupTitle: 'Admin-Passcode festlegen',
    adminSetupDesc:
      'Es ist noch kein Admin-Passcode festgelegt. Wähle einen Passcode (mind. 8 Zeichen), um die Lizenzverwaltung zu schützen.',
    adminSetupPasscodeLabel: 'Neuer Admin-Passcode',
    adminSetupConfirmLabel: 'Passcode bestätigen',
    adminSetupSubmitBtn: 'Speichern & entsperren',
    adminSetupMismatchErr: 'Die Passcodes stimmen nicht überein.',
    adminSetupTooShortErr: 'Der Passcode muss mindestens 8 Zeichen lang sein.',
    adminLoginTitle: 'Admin-Anmeldung',
    adminLoginDesc: 'Admin-Passcode eingeben, um Lizenzcodes zu verwalten.',
    adminPasscodePlaceholder: 'Admin-Passcode',
    adminLoginBtn: 'Anmelden',
    adminEnvBadge: 'Geschützt über ADMIN_PASSCODE',
    adminSignOutBtn: 'Sperren',
    adminStatTrials: 'Aktive Tests',
    adminStatLicensed: 'Lizenziert',
    adminStatCodes: 'Codes',
    adminNewCodeHeading: 'Neuen Lizenzcode erstellen',
    adminLabelPlaceholder: 'Notiz / Boot / Name (optional)',
    adminDuration365: '1 Jahr (365 Tage)',
    adminDuration30: '30 Tage',
    adminDurationLifetime: 'Unbegrenzt',
    adminUses1: '1 Gerät',
    adminUses5: '5 Geräte',
    adminUsesUnlimited: 'Unbegrenzt',
    adminGenerateBtn: 'Code erstellen',
    adminNoCodes: 'Noch keine Lizenzcodes erstellt.',
    adminCopyBtn: 'Kopieren',
    adminCopiedBtn: 'Kopiert',
    adminRevokeBtn: 'Sperren',
    adminRestoreBtn: 'Freigeben',
    adminDeleteBtn: 'Löschen',
    adminRevokedBadge: 'Gesperrt',
    adminUsesLabel: (used, max) => (max === 0 ? `${used} / ∞` : `${used} / ${max}`),
    adminLifetimeLabel: 'Unbegrenzt',
    adminDaysLabel: (days) => `${days} T`,
  },
};

const COMPASS_DIRS: Record<Language, string[]> = {
  en: ['N', 'NNE', 'NE', 'ENE', 'E', 'ESE', 'SE', 'SSE', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'],
  da: ['N', 'NNØ', 'NØ', 'ØNØ', 'Ø', 'ØSØ', 'SØ', 'SSØ', 'S', 'SSV', 'SV', 'VSV', 'V', 'VNV', 'NV', 'NNV'],
  de: ['N', 'NNO', 'NO', 'ONO', 'O', 'OSO', 'SO', 'SSO', 'S', 'SSW', 'SW', 'WSW', 'W', 'WNW', 'NW', 'NNW'],
};

export function formatCompassLocalized(deg: number, lang: Language): string {
  const dirs = COMPASS_DIRS[lang];
  return dirs[Math.round((((deg % 360) + 360) % 360) / 22.5) % 16];
}
