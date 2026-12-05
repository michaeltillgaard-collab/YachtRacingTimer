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
  screenAuto: string;
  screenAutoShort: string;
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
  apRestartBtn: string;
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
  installBrowserTitle: string;
  installBrowserStep1: string;
  installBrowserStep2: string;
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
  finalCountdownAudioLabel: string;
  finalCountdownAudioDesc: string;
  finalCountdownBeepOpt: string;
  finalCountdownVoiceOpt: string;
  finalCountdownOffOpt: string;
  flashAtStartLabel: string;
  flashAtStartDesc: string;
  toggleFlashAria: string;
  vibrationLabel: string;
  vibrationDesc: string;
  toggleVibrationAria: string;
  wakeLockLabel: string;
  wakeLockDesc: string;
  toggleWakeLockAria: string;
  startLinePingLabel: string;
  startLinePingDesc: string;
  toggleStartLinePingAria: string;
  raceTrackLabel: string;
  raceTrackDesc: string;
  toggleRaceTrackAria: string;
  showSogLabel: string;
  showSogDesc: string;
  toggleShowSogAria: string;
  showCogLabel: string;
  showCogDesc: string;
  toggleShowCogAria: string;
  mobSettingLabel: string;
  mobSettingDesc: string;
  toggleMobAria: string;
  mobBtnLabel: string;
  mobBtnAria: string;
  mobTitle: string;
  mobSubtitle: string;
  mobAcquiringGps: string;
  mobGpsDenied: string;
  mobGpsUnavailable: string;
  mobBearingLabel: string;
  mobDistanceLabel: string;
  mobElapsedLabel: string;
  mobSogLabel: string;
  mobCoordsLabel: string;
  mobCopyCoordsBtn: string;
  mobCopiedCoordsBtn: string;
  mobMinimizeBtn: string;
  mobClearBtn: string;
  mobClearConfirmBtn: string;
  mobBannerRestoreHint: string;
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
  legalRowTitle: string;
  legalRowDesc: string;
  openLegalBtn: string;
  legalFooterLink: string;
  accountRowTitle: string;
  accountSignedOutDesc: string;
  accountSignedInVerifiedDesc: (email: string) => string;
  accountUnverifiedDesc: (email: string) => string;
  accountManageBtn: string;
  accountSignInBtn: string;
  doneBtn: string;
  appGuideSteps: Array<{
    num: string;
    title: string;
    body: string;
    images?: Array<{ src: string; caption: string }>;
  }>;
  appGuideScopeTitle: string;
  appGuideScopeBullets: string[];
  appGuideReadTermsBtn: string;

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
  confirmDeleteRaceText: string;
  confirmDeleteRaceBtn: string;
  shareAriaPrefix: string;
  shareCopiedLabel: string;
  shareResultLabel: string;
  shareElapsedLabel: string;
  shareBoatLabel: string;
  shareStartLabel: string;
  shareWindLabel: string;
  shareNotesLabel: string;
  csvHeaders: string[];
  trackingLiveText: (nm: number, pts: number) => string;
  trackingDeniedText: string;
  viewTrackBtn: string;
  exportGpxBtn: string;
  openAreaInMapsBtn: string;
  trackViewPlotTab: string;
  trackViewSeaMapTab: string;
  openSeaMapLoading: string;
  openSeaMapOfflineHint: string;
  trackPointsLabel: (n: number) => string;
  trackDistanceLabel: string;
  trackAvgSpeedLabel: string;
  trackMaxSpeedLabel: string;
  trackStartLegend: string;
  trackFinishLegend: string;
  trackGpxHint: string;
  trackAttachedNote: (nm: number, maxKn: number | null) => string;
  syncStatusSyncing: string;
  syncStatusSynced: string;
  syncStatusOffline: string;
  syncStatusLocalOnly: string;
  raceLogTabRaces: string;
  seasonStatsTitle: string;
  seasonAllLabel: string;
  statsRacesLabel: string;
  statsDistanceLabel: string;
  statsTopSpeedLabel: string;
  statsPlacementsLabel: string;
  statsGpsTrackedSub: (n: number) => string;
  statsNoGpsSub: string;
  statsBestRankValue: (rank: string) => string;
  statsPodiumsAvgSub: (podiums: number, avg: string, count: number) => string;
  statsLoggedResultsSub: (count: number) => string;
  statsNoResultsSub: string;
  myBoatTabTitle: string;
  myBoatSubtitle: string;
  myBoatSectionIdTitle: string;
  myBoatNameLabel: string;
  myBoatNamePlaceholder: string;
  myBoatSailNoLabel: string;
  myBoatSailNoPlaceholder: string;
  myBoatClassLabel: string;
  myBoatClassPlaceholder: string;
  myBoatPortClubLabel: string;
  myBoatPortClubPlaceholder: string;
  myBoatHullColorLabel: string;
  myBoatHullColorPlaceholder: string;
  myBoatSectionCertTitle: string;
  myBoatSectionCertDesc: string;
  myBoatCertTypeLabel: string;
  myBoatCertNone: string;
  myBoatCertOther: string;
  myBoatCertNoLabel: string;
  myBoatCertNoPlaceholder: string;
  myBoatSailConfigLabel: string;
  myBoatSailConfigUnset: string;
  myBoatSailConfigSpin: string;
  myBoatSailConfigNoSpin: string;
  myBoatSailConfigSpinShort: string;
  myBoatSailConfigNoSpinShort: string;
  myBoatLengthLabel: string;
  myBoatLengthPlaceholder: string;
  myBoatDraftLabel: string;
  myBoatDraftPlaceholder: string;
  myBoatVhfLabel: string;
  myBoatVhfPlaceholder: string;
  myBoatMmsiLabel: string;
  myBoatMmsiPlaceholder: string;
  myBoatAisLabel: string;
  myBoatAisUnset: string;
  myBoatAisYes: string;
  myBoatAisNo: string;
  myBoatAutoFillPreviewLabel: string;
  myBoatAutoFillEmpty: string;
  myBoatSaveBtn: string;
  myBoatSavedBadge: string;
  myBoatCopyBtn: string;
  myBoatCopiedBtn: string;
  myBoatClearBtn: string;
  myBoatClearConfirmBtn: string;
  myBoatAutoFilledHint: string;
  myBoatInsertBtn: string;
  myBoatSetupLink: string;
  myBoatSafetyCardBtn: string;
  myBoatSafetyCardTitle: string;
  myBoatSafetyCardSubtitle: string;
  myBoatSafetyCardShareBtn: string;
  myBoatSafetyCardSharedNote: string;
  myBoatSafetyCardCloseAria: string;
  myBoatSafetyCardUnnamedBoat: string;
  myBoatSafetyCardIdentitySection: string;
  myBoatSafetyCardCertSection: string;
  myBoatSafetyCardRadioSection: string;
  myBoatSafetyCardUpdatedLabel: string;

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

  // Access & Admin
  licenseGateTitle: string;
  licenseGateTrialExpiredSubtitle: string;
  licenseOfflineHint: string;
  licenseFreeInfoPrefix: string;
  openAdminBtn: string;
  licenseSettingsTitle: string;
  accountLicenseActiveText: (email: string) => string;
  licenseTrialText: (days: number) => string;
  frontNoLicenseTrial: (days: number) => string;
  licenseOpenModeText: string;
  enterLicenseBtn: string;
  licenseSignInWithAccountBtn: string;
  licenseManageAccountBtn: string;
  licenseAccountSignedInNote: (email: string) => string;
  licenseRequestPromptHint: string;
  previewFrontNotice: string;
  previewUnverifiedNotice: (email: string) => string;
  previewActionBanner: string;
  previewUnverifiedBanner: string;
  previewSignInActionBtn: string;
  previewManageAccountBtn: string;
  previewSettingsText: string;
  previewSignInToStart: string;
  previewSignInToSave: string;
  previewOpenGuideBtn: string;
  adminModalTitle: string;
  adminModalSubtitle: string;
  adminGoogleDesc: string;
  adminGoogleLoginBtn: string;
  adminSignedInAs: (email: string) => string;
  adminNotAuthorized: (email: string) => string;
  adminAuthDomainErr: string;
  adminLogoutBtn: string;
  adminErrGeneric: string;
  adminPermissionErr: string;
  adminRequireLicenseLabel: string;
  adminRequireLicenseDesc: string;
  adminTrialDaysLabel: string;
  adminTrialDaysDesc: string;
  adminSavePolicyBtn: string;
  adminSavedBadge: string;
  adminTestLockBtn: string;
  adminResetTrialBtn: string;
  adminRefreshBtn: string;
  adminTabUsers: string;
  adminPendingCountLabel: (n: number) => string;
  adminNoUsers: string;
  adminUserBadgeApproved: string;
  adminUserBadgeRequested: string;
  adminUserBadgeTrial: string;
  adminUserBadgeAdmin: string;
  adminApproveUserBtn: string;
  adminRevokeUserBtn: string;
  adminGrantAdminBtn: string;
  adminGrantAdminConfirmBtn: string;
  adminRevokeAdminBtn: string;
  adminRevokeAdminConfirmBtn: string;

  // Auth & Account Modal
  authModalTitle: string;
  authModalSubtitle: string;
  authTabSignIn: string;
  authTabSignUp: string;
  authGoogleBtn: string;
  authOrEmailDivider: string;
  authDisplayNameLabel: string;
  authDisplayNamePlaceholder: string;
  authEmailLabel: string;
  authEmailPlaceholder: string;
  authPasswordLabel: string;
  authPasswordPlaceholder: string;
  authForgotPasswordBtn: string;
  authResetSentMsg: string;
  authSignInSubmitBtn: string;
  authSignUpSubmitBtn: string;
  authVerifyTitle: string;
  authVerifyBody: (email: string) => string;
  authVerifyCheckBtn: string;
  authVerifyResendBtn: string;
  authVerifySentBadge: string;
  authStillUnverifiedErr: string;
  authSignedInAs: string;
  authCloudSyncReady: string;
  authSyncNowBtn: string;
  authSyncedBadge: string;
  authSignOutBtn: string;
  authLicenseStatusApproved: string;
  authLicenseStatusRequested: string;
  authLicenseStatusTrial: (days: number) => string;
  authRequestNoteLabel: string;
  authRequestNotePlaceholder: string;
  authRequestLicenseBtn: string;
  authRequestSentMsg: string;
  authDeleteAccountBtn: string;
  authDeleteConfirmText: string;
  authDeletePasswordPlaceholder: string;
  authDeleteConfirmBtn: string;
  authDeletingBtn: string;
  authErrInvalidEmail: string;
  authErrInvalidCreds: string;
  authErrEmailInUse: string;
  authErrWeakPassword: string;
  authErrPopupBlocked: string;
  authErrTooManyRequests: string;
  authErrRequiresRecentLogin: string;
  authErrDiffCred: string;
  authErrOpNotAllowed: string;
  authErrGeneric: string;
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
    screenAuto: 'Screen auto-lock',
    screenAutoShort: 'Auto-lock',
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
    apRestartBtn: 'AP / Restart',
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
    installBrowserTitle: 'Install YachtRacing Timer',
    installBrowserStep1:
      '1. Open the app directly in Chrome, Edge, or Safari (outside a preview frame).',
    installBrowserStep2:
      '2. Tap the browser menu (⋮) or the install icon in the address bar and choose Install app / Add to Home screen.',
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
    hornDesc: 'Audio signals at 4:00, 1:00, every 10s in final min & start gun.',
    testBtn: 'Test',
    toggleHornAria: 'Toggle horn sound',
    finalCountdownAudioLabel: 'Final 5s countdown (5–1)',
    finalCountdownAudioDesc: 'Choose beep, spoken voice (no overlap), or off for the last 5 seconds.',
    finalCountdownBeepOpt: 'Beep',
    finalCountdownVoiceOpt: 'Voice',
    finalCountdownOffOpt: 'Off',
    flashAtStartLabel: 'Flash at start',
    flashAtStartDesc: 'Flash green START! for the 5-second start window.',
    toggleFlashAria: 'Toggle flash at start',
    vibrationLabel: 'Vibration',
    vibrationDesc: 'Tactile pulse at 4:00, 1:00, final 5s & start.',
    toggleVibrationAria: 'Toggle vibration',
    wakeLockLabel: 'Keep screen awake',
    wakeLockDesc: 'Prevent the display from sleeping during countdowns.',
    toggleWakeLockAria: 'Toggle keep screen awake',
    startLinePingLabel: 'Start line (GPS ping)',
    startLinePingDesc: 'Ping boat & pin end to show distance and ETA to line.',
    toggleStartLinePingAria: 'Toggle GPS start line ping',
    raceTrackLabel: 'Track race route (GPS)',
    raceTrackDesc: 'Record route & speed automatically after 00:00 and save to Race Log.',
    toggleRaceTrackAria: 'Toggle race GPS tracking',
    showSogLabel: 'Live SOG after start (GPS)',
    showSogDesc: 'Show speed over ground (kn) in large digits after 00:00.',
    toggleShowSogAria: 'Toggle live SOG display',
    showCogLabel: 'Live COG after start (GPS)',
    showCogDesc: 'Show course over ground (°) in large digits after 00:00.',
    toggleShowCogAria: 'Toggle live COG display',
    mobSettingLabel: 'MOB button (Man Overboard)',
    mobSettingDesc: 'Show dedicated emergency button in top bar to lock GPS and navigate back.',
    toggleMobAria: 'Toggle MOB emergency button',
    mobBtnLabel: 'MOB',
    mobBtnAria: 'Man Overboard emergency marker',
    mobTitle: 'MOB — Man Overboard',
    mobSubtitle: 'Locked GPS position & return navigation',
    mobAcquiringGps: 'Locking GPS position...',
    mobGpsDenied: 'Location permission denied. Enable GPS to track distance & bearing.',
    mobGpsUnavailable: 'GPS unavailable on this device.',
    mobBearingLabel: 'Bearing to MOB',
    mobDistanceLabel: 'Distance',
    mobElapsedLabel: 'Elapsed time',
    mobSogLabel: 'Boat SOG',
    mobCoordsLabel: 'Locked MOB position',
    mobCopyCoordsBtn: 'Copy position',
    mobCopiedCoordsBtn: 'Copied',
    mobMinimizeBtn: 'Minimize',
    mobClearBtn: 'Clear MOB',
    mobClearConfirmBtn: 'Confirm clear MOB',
    mobBannerRestoreHint: 'Tap to open',
    windUnitLabel: 'Wind speed unit',
    windUnitDesc: 'Local wind measured at your current position.',
    displayLabel: 'Display',
    displayDesc: 'Night OLED black or high-contrast Day mode.',
    nightLabel: 'Night',
    dayLabel: 'Day',
    languageLabel: 'Language',
    languageDesc: 'Choose interface language.',
    appGuideRowTitle: 'App guide',
    appGuideRowDesc: 'Walkthrough of timers, GPS tracking, Race Log & tools.',
    openGuideBtn: 'Open guide',
    legalRowTitle: 'Terms, Data & Privacy',
    legalRowDesc: 'Local storage, account, GPS/weather data, liability & terms.',
    openLegalBtn: 'Open',
    legalFooterLink: 'Terms & Data',
    accountRowTitle: 'Account & Cloud Sync',
    accountSignedOutDesc: 'Sign in with Google or email to sync Race Log & request access.',
    accountSignedInVerifiedDesc: (email) => `Signed in: ${email}`,
    accountUnverifiedDesc: (email) => `Verify email: ${email}`,
    accountManageBtn: 'Account',
    accountSignInBtn: 'Sign in',
    doneBtn: 'Done',
    appGuideSteps: [
      {
        num: '01.',
        title: 'Fleet Start, Live Sync & AP / Restart',
        body: 'Choose 5:00, 4:00, or 3:00 and tap START NOW on the warning signal. Tap Sync 4:00 or Sync 1:00 during the countdown to snap to the next flag signal, or tap AP / Restart on a postponement or general recall to reset straight back to the ready start screen.',
        images: [
          {
            src: './assets/aistudio/Screenshot_Fleet1_07c28e22.jpg',
            caption: 'Setup (5:00 / 4:00 / 3:00)',
          },
          {
            src: './assets/aistudio/Screenshot_Fleet2_87147ace.jpg',
            caption: 'Active countdown with Sync & AP',
          },
        ],
      },
      {
        num: '02.',
        title: 'Staggered Start (Clock time)',
        body: 'For pursuit or staggered starts, enter your assigned hh:mm:ss start time (or use Next :00, +5 min, +10 min) and tap Start countdown. The timer counts down accurately to your boat’s exact clock time.',
        images: [
          {
            src: './assets/aistudio/Screenshot_Staggered1_d14e0126.jpg',
            caption: 'Set start time (hh:mm:ss)',
          },
          {
            src: './assets/aistudio/Screenshot_Staggered2_6780ef86.jpg',
            caption: 'Countdown to clock time',
          },
        ],
      },
      {
        num: '03.',
        title: 'Sound, Vibration, Screen Lock & Wind',
        body: 'Before the sequence, check the top status bar: tap Sound if it is amber (or press Test above) to unlock audio, and tap Screen to keep the display awake. You can turn Keep screen awake off above to save battery, and choose Horn signals, Beep vs. Voice for the final 5 seconds, Vibration cues, Night/Day display, and live GPS wind (m/s or kts).',
      },
      {
        num: '04.',
        title: 'Start Line Ping (GPS)',
        body: 'Enable Start line (GPS ping) in Settings above to show the line bar on setup screens. Sail past each end and tap Ping Boat and Ping Pin; during the countdown the timer displays distance in meters, estimated ETA to the line, or OCS +m if early. Tap × to clear.',
      },
      {
        num: '05.',
        title: 'Start Window, Live SOG/COG & Finish & Log',
        body: 'At 00:00 the horn sounds, the screen flashes green START! for 5 seconds, and then counts upward (+00:05...) as elapsed race time. Enable Live SOG and Live COG separately in Settings to display large speed (kn) and course (°) digits after the start, and enable Track race route (GPS) to record distance (nm) until Finish & Log (or reset on AP / Restart).',
      },
      {
        num: '06.',
        title: 'Race Log, Season Summary, My Boat & Safety Card',
        body: 'View your Season summary (races, total nm, top speed, and placements per year) at the top of Race Log. Under My Boat you can save boat name, sail number, class, VHF/MMSI, AIS onboard, and optional DH/ORC measurement details to auto-fill new races or open a Race & Safety Card ready to show or share at check-in. Tap View track on logged races for an offline plot, OpenSeaMap chart, or .gpx / CSV export.',
      },
      {
        num: '07.',
        title: 'Start Guide, Swipe & Install App',
        body: 'Swipe sideways between screens (locked during active countdown) and look up RRS Rule 26 flags and right-of-way rules in Start Guide. Tap the Install icon in the top bar next to the Sun/Moon button to add the app to your home screen for reliable offline use on the water.',
      },
      {
        num: '08.',
        title: 'Account, Cloud Sync & Free Access',
        body: 'New users get a 30-day free trial. Sign in with Google or verified email under Settings → Account to sync your My Boat profile, Race Log & GPS tracks across devices and request free continued access directly in the app — approved manually by the administrator (or email support@yachtracing.dk).',
      },
      {
        num: '09.',
        title: 'MOB Emergency Button (Man Overboard)',
        body: 'Tap MOB in the top bar (can be toggled on/off in Settings) to immediately lock the GPS position, start an elapsed rescue timer, and display live bearing (°), distance back to the point, and VHF-ready coordinates.',
      },
    ],
    appGuideScopeTitle: 'What this app is — and is not',
    appGuideScopeBullets: [
      'Not a navigation app or official chart: Live SOG/COG, GPS tracks, and OpenSeaMap are unofficial aids and never replace official nautical charts or boat instruments.',
      'MOB is not certified safety equipment: A cockpit supplement only; never replaces VHF/DSC Ch 16, plotter MOB, AIS SART, or EPIRB/PLB.',
      'No proof against OCS or official timing: GPS Start Line measures to your phone (not the bow) with typical GPS variance; the race committee’s signals and clock always govern.',
      'Start Guide & Wind are references only: Simplified RRS overview and Open-Meteo model weather — not official Sailing Instructions or masthead readings.',
      'My Boat & Safety Card: Self-entered certificates and radio details are not verified for validity by the app.',
    ],
    appGuideReadTermsBtn: 'Read full Terms, Data & Liability →',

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
    confirmDeleteRaceText: 'Permanently delete this race entry?',
    confirmDeleteRaceBtn: 'Delete permanently',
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
    trackingLiveText: (nm, pts) => `GPS track · ${nm.toFixed(2)} nm · ${pts} pts`,
    trackingDeniedText: 'GPS tracking blocked',
    viewTrackBtn: 'View track',
    exportGpxBtn: 'Export GPX',
    openAreaInMapsBtn: 'OpenSeaMap',
    trackViewPlotTab: 'Track',
    trackViewSeaMapTab: 'OpenSeaMap',
    openSeaMapLoading: 'Loading OpenSeaMap chart…',
    openSeaMapOfflineHint: 'Offline — switch to Track for the offline plot.',
    trackPointsLabel: (n) => `${n} GPS points`,
    trackDistanceLabel: 'Distance',
    trackAvgSpeedLabel: 'Avg speed',
    trackMaxSpeedLabel: 'Max speed',
    trackStartLegend: 'Start',
    trackFinishLegend: 'Finish',
    trackGpxHint:
      'Export the .gpx file to view your exact sailed route in Google My Maps, Google Earth, Navionics, or Strava.',
    trackAttachedNote: (nm, maxKn) =>
      `GPS track recorded: ${nm.toFixed(2)} nm${maxKn !== null ? ` · max ${maxKn.toFixed(1)} kn` : ''}`,
    syncStatusSyncing: 'Syncing…',
    syncStatusSynced: 'Cloud synced',
    syncStatusOffline: 'Saved offline',
    syncStatusLocalOnly: 'Local only',
    raceLogTabRaces: 'Races',
    seasonStatsTitle: 'Season summary',
    seasonAllLabel: 'All',
    statsRacesLabel: 'Races',
    statsDistanceLabel: 'Distance',
    statsTopSpeedLabel: 'Top speed',
    statsPlacementsLabel: 'Placements',
    statsGpsTrackedSub: (n) => (n === 1 ? '1 w/ GPS track' : `${n} w/ GPS tracks`),
    statsNoGpsSub: 'No GPS track',
    statsBestRankValue: (rank) => `Best ${rank}`,
    statsPodiumsAvgSub: (podiums, avg, count) =>
      podiums > 0
        ? `${podiums} podium${podiums === 1 ? '' : 's'} · avg ${avg}`
        : `${count} ranked · avg ${avg}`,
    statsLoggedResultsSub: (count) => `${count} logged`,
    statsNoResultsSub: 'No results',
    myBoatTabTitle: 'My Boat',
    myBoatSubtitle: 'Optional boat & certificate details — automatically added to new Race Log entries.',
    myBoatSectionIdTitle: '1. Identification & Basic Details',
    myBoatNameLabel: 'Boat name',
    myBoatNamePlaceholder: 'e.g. Freja',
    myBoatSailNoLabel: 'Sail number',
    myBoatSailNoPlaceholder: 'e.g. DEN 412',
    myBoatClassLabel: 'Boat type / Class',
    myBoatClassPlaceholder: 'e.g. X-332, Folkboat, H-Boat, J/70',
    myBoatPortClubLabel: 'Home port & sailing club',
    myBoatPortClubPlaceholder: 'e.g. Sønderborg · Sønderborg Yacht Club',
    myBoatHullColorLabel: 'Hull color',
    myBoatHullColorPlaceholder: 'e.g. White w/ red waterline',
    myBoatSectionCertTitle: '2. Measurement Certificate & Handicap (optional)',
    myBoatSectionCertDesc: 'For mixed-fleet handicap racing (DH, ORC, etc.) and harbor/race registration.',
    myBoatCertTypeLabel: 'Certificate type',
    myBoatCertNone: 'None / One-Design',
    myBoatCertOther: 'Other',
    myBoatCertNoLabel: 'DH / ORC certificate no.',
    myBoatCertNoPlaceholder: 'e.g. DEN-1234',
    myBoatSailConfigLabel: 'Sail configuration',
    myBoatSailConfigUnset: 'Not specified',
    myBoatSailConfigSpin: 'With spinnaker / gennaker',
    myBoatSailConfigNoSpin: 'Without spinnaker',
    myBoatSailConfigSpinShort: 'Spinnaker',
    myBoatSailConfigNoSpinShort: 'No spinnaker',
    myBoatLengthLabel: 'Length (m)',
    myBoatLengthPlaceholder: 'e.g. 10.06',
    myBoatDraftLabel: 'Draft (m)',
    myBoatDraftPlaceholder: 'e.g. 1.95',
    myBoatVhfLabel: 'VHF call sign',
    myBoatVhfPlaceholder: 'e.g. OX2345',
    myBoatMmsiLabel: 'MMSI number',
    myBoatMmsiPlaceholder: 'e.g. 219012345',
    myBoatAisLabel: 'AIS onboard',
    myBoatAisUnset: 'Not specified',
    myBoatAisYes: 'Yes',
    myBoatAisNo: 'No',
    myBoatAutoFillPreviewLabel: 'Auto-inserted into new races:',
    myBoatAutoFillEmpty: 'Fill in any fields above to auto-populate Race Log entries.',
    myBoatSaveBtn: 'Save Boat Data',
    myBoatSavedBadge: 'Saved',
    myBoatCopyBtn: 'Copy Boat Info',
    myBoatCopiedBtn: 'Copied',
    myBoatClearBtn: 'Clear',
    myBoatClearConfirmBtn: 'Confirm clear',
    myBoatAutoFilledHint: 'From My Boat',
    myBoatInsertBtn: 'Use My Boat',
    myBoatSetupLink: 'Set up My Boat →',
    myBoatSafetyCardBtn: 'Race & Safety Card',
    myBoatSafetyCardTitle: 'Race & Safety Card',
    myBoatSafetyCardSubtitle: 'Ready for race office check-in & safety inspection',
    myBoatSafetyCardShareBtn: 'Share',
    myBoatSafetyCardSharedNote: 'Yachtracing.dk',
    myBoatSafetyCardCloseAria: 'Close race & safety card',
    myBoatSafetyCardUnnamedBoat: 'Unnamed Boat',
    myBoatSafetyCardIdentitySection: 'Vessel Identification',
    myBoatSafetyCardCertSection: 'Measurement & Rig',
    myBoatSafetyCardRadioSection: 'VHF & Safety Electronics',
    myBoatSafetyCardUpdatedLabel: 'Updated',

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

    licenseGateTitle: 'Access Required',
    licenseGateTrialExpiredSubtitle:
      'Your 30-day free trial has ended. Sign in with Google or a verified email to request free access.',
    licenseOfflineHint: 'Once your account is approved, the app works offline on the water.',
    licenseFreeInfoPrefix: 'Access is free — request it via your account below or email',
    openAdminBtn: 'Admin Manager',
    licenseSettingsTitle: 'Access & Admin',
    accountLicenseActiveText: (email) => `Approved via account (${email})`,
    licenseTrialText: (days) =>
      `Free trial: ${days} ${days === 1 ? 'day' : 'days'} remaining`,
    frontNoLicenseTrial: (days) =>
      `Free trial · ${days} ${days === 1 ? 'day' : 'days'} left`,
    licenseOpenModeText: 'Open mode (approval check disabled)',
    enterLicenseBtn: 'Request access',
    licenseSignInWithAccountBtn: 'Sign in with Google or Email',
    licenseManageAccountBtn: 'Manage account / Request access',
    licenseAccountSignedInNote: (email) => `Signed in as ${email}`,
    licenseRequestPromptHint: 'Tap below to submit an access request for approval.',
    previewFrontNotice: 'Preview mode · Sign in to start timers & save races (30-day free trial)',
    previewUnverifiedNotice: (email) => `Verify ${email} to unlock timers & Race Log`,
    previewActionBanner: 'Preview only — sign in with an account to use this feature.',
    previewUnverifiedBanner: 'Email not verified yet — verify your account to unlock actions.',
    previewSignInActionBtn: 'Sign in',
    previewManageAccountBtn: 'Verify',
    previewSettingsText: 'Preview mode (sign in required to start timers & save logs)',
    previewSignInToStart: 'Sign in to start',
    previewSignInToSave: 'Sign in to save',
    previewOpenGuideBtn: 'See App Guide',
    adminModalTitle: 'Admin Manager',
    adminModalSubtitle: 'Access control, free trial & user approvals',
    adminGoogleDesc:
      'Sign in with the administrator Google account to manage the 30-day trial and approve user access.',
    adminGoogleLoginBtn: 'Sign in with Google',
    adminSignedInAs: (email) => `Signed in as ${email}`,
    adminNotAuthorized: (email) =>
      `The account ${email} does not have administrator access.`,
    adminAuthDomainErr:
      'This domain is not yet authorized in Firebase Auth. Add this domain under Firebase Console → Authentication → Settings → Authorized domains.',
    adminLogoutBtn: 'Sign out',
    adminErrGeneric: 'Sign-in failed or was canceled. Please try again.',
    adminPermissionErr:
      'Firestore rejected this action (Missing or insufficient permissions). Open Firebase Console → Firestore Database → Rules, paste the contents of firestore.rules, and click Publish.',
    adminRequireLicenseLabel: 'Require approval after trial',
    adminRequireLicenseDesc: 'Lock the app once the 30-day free trial expires.',
    adminTrialDaysLabel: 'Free trial length (days)',
    adminTrialDaysDesc: 'Days new users can use the app before requiring account approval.',
    adminSavePolicyBtn: 'Save',
    adminSavedBadge: 'Saved',
    adminTestLockBtn: 'Test expired trial',
    adminResetTrialBtn: 'Reset local trial (30d)',
    adminRefreshBtn: 'Refresh',
    adminTabUsers: 'Users',
    adminPendingCountLabel: (n) => `${n} pending`,
    adminNoUsers: 'No verified user accounts registered yet.',
    adminUserBadgeApproved: 'Approved',
    adminUserBadgeRequested: 'Requested',
    adminUserBadgeTrial: 'Trial',
    adminUserBadgeAdmin: 'Admin',
    adminApproveUserBtn: 'Approve free access',
    adminRevokeUserBtn: 'Revoke',
    adminGrantAdminBtn: 'Make admin',
    adminGrantAdminConfirmBtn: 'Confirm admin',
    adminRevokeAdminBtn: 'Remove admin',
    adminRevokeAdminConfirmBtn: 'Confirm remove',

    authModalTitle: 'Account & Sync',
    authModalSubtitle: 'Sync Race Log & manage your free access',
    authTabSignIn: 'Sign in',
    authTabSignUp: 'Create account',
    authGoogleBtn: 'Continue with Google',
    authOrEmailDivider: 'or with email & password',
    authDisplayNameLabel: 'Name / Boat (optional)',
    authDisplayNamePlaceholder: 'e.g. Jens · J/70 DEN 123',
    authEmailLabel: 'Email address',
    authEmailPlaceholder: 'sailor@example.com',
    authPasswordLabel: 'Password (min. 6 chars)',
    authPasswordPlaceholder: '••••••••',
    authForgotPasswordBtn: 'Forgot password?',
    authResetSentMsg: 'Password reset link sent to your email address.',
    authSignInSubmitBtn: 'Sign in with Email',
    authSignUpSubmitBtn: 'Create account',
    authVerifyTitle: 'Verify your email address',
    authVerifyBody: (email) =>
      `We sent a verification link to ${email}. Click the link in your inbox (or spam folder), then tap the button below.`,
    authVerifyCheckBtn: 'I verified — Refresh',
    authVerifyResendBtn: 'Resend email',
    authVerifySentBadge: 'Sent!',
    authStillUnverifiedErr: 'Email is not verified yet. Open the link in your inbox and try again.',
    authSignedInAs: 'Signed in as',
    authCloudSyncReady: 'Race Log & GPS tracks sync automatically when online.',
    authSyncNowBtn: 'Sync now',
    authSyncedBadge: 'Synced',
    authSignOutBtn: 'Sign out',
    authLicenseStatusApproved: 'Free access approved',
    authLicenseStatusRequested: 'Free access requested — awaiting approval',
    authLicenseStatusTrial: (days) =>
      `Trial active (${days} ${days === 1 ? 'day' : 'days'} left)`,
    authRequestNoteLabel: 'Boat / Club note (optional)',
    authRequestNotePlaceholder: 'e.g. Boat name or sailing club',
    authRequestLicenseBtn: 'Request free access',
    authRequestSentMsg: 'Access request saved! The admin can now approve your account.',
    authDeleteAccountBtn: 'Delete account & cloud data',
    authDeleteConfirmText:
      'Permanently delete your account and all cloud-synced Race Log & My Boat data? Local data on this device remains.',
    authDeletePasswordPlaceholder: 'Confirm password',
    authDeleteConfirmBtn: 'Yes, delete account',
    authDeletingBtn: 'Deleting…',
    authErrInvalidEmail: 'Please enter a valid email address.',
    authErrInvalidCreds: 'Incorrect email or password.',
    authErrEmailInUse: 'An account with this email already exists. Try signing in instead.',
    authErrWeakPassword: 'Password must be at least 6 characters.',
    authErrPopupBlocked: 'Sign-in popup was blocked. Allow popups for this site and try again.',
    authErrTooManyRequests: 'Too many attempts. Please wait a moment and try again.',
    authErrRequiresRecentLogin: 'For security, enter your password or re-authenticate with Google to delete your account.',
    authErrDiffCred: 'An account already exists with this email using email & password. Sign in with email instead.',
    authErrOpNotAllowed: 'This sign-in method is not enabled in Firebase Authentication.',
    authErrGeneric: 'Authentication failed. Please check your connection and try again.',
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
    screenAuto: 'Skærmlås fra',
    screenAutoShort: 'Auto-sluk',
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
    apRestartBtn: 'AP / Omstart',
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
    installBrowserTitle: 'Installer YachtRacing Timer',
    installBrowserStep1:
      '1. Åbn appen direkte i Chrome, Edge eller Safari (uden for et preview-vindue).',
    installBrowserStep2:
      '2. Tryk på browsermenuen (⋮) eller installationsikonet i adresselinjen, og vælg Installer app / Føj til startskærm.',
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
    hornDesc: 'Lydsignaler ved 4:00, 1:00, hvert 10. sek. i sidste min & startskud.',
    testBtn: 'Test',
    toggleHornAria: 'Slå lydhorn til eller fra',
    finalCountdownAudioLabel: 'Nedtælling (5–1)',
    finalCountdownAudioDesc: 'Vælg enten lyd (bip), stemme eller fra for de sidste 5 sekunder.',
    finalCountdownBeepOpt: 'Lyd',
    finalCountdownVoiceOpt: 'Stemme',
    finalCountdownOffOpt: 'Fra',
    flashAtStartLabel: 'Blink ved start',
    flashAtStartDesc: 'Blink grønt START! i de første 5 sekunder efter start.',
    toggleFlashAria: 'Slå blink ved start til eller fra',
    vibrationLabel: 'Vibration',
    vibrationDesc: 'Taktil vibration ved 4:00, 1:00, sidste 5 sek. & start.',
    toggleVibrationAria: 'Slå vibration til eller fra',
    wakeLockLabel: 'Hold skærmen tændt',
    wakeLockDesc: 'Forhindr at skærmen slukker automatisk under nedtælling.',
    toggleWakeLockAria: 'Slå hold skærmen tændt til eller fra',
    startLinePingLabel: 'Startlinje (GPS-ping)',
    startLinePingDesc: 'Ping båd og læmærke for afstand og tid til linjen.',
    toggleStartLinePingAria: 'Slå GPS-startlinje til eller fra',
    raceTrackLabel: 'GPS-sporing efter start',
    raceTrackDesc: 'Registrer sejlrute & fart automatisk efter 00:00 og gem i Race Log.',
    toggleRaceTrackAria: 'Slå GPS-sporing efter start til eller fra',
    showSogLabel: 'Live SOG efter start (GPS)',
    showSogDesc: 'Vis aktuel fart over grund (kn) med store tal efter 00:00.',
    toggleShowSogAria: 'Slå live SOG-visning til eller fra',
    showCogLabel: 'Live COG efter start (GPS)',
    showCogDesc: 'Vis aktuel kurs over grund (°) med store tal efter 00:00.',
    toggleShowCogAria: 'Slå live COG-visning til eller fra',
    mobSettingLabel: 'MOB-knap (Mand over bord)',
    mobSettingDesc: 'Vis dedikeret nødknap øverst til at låse GPS-position og vise pejling & afstand tilbage.',
    toggleMobAria: 'Slå MOB-nødknap til eller fra',
    mobBtnLabel: 'MOB',
    mobBtnAria: 'Mand over bord-nødknap',
    mobTitle: 'MOB — Mand over bord',
    mobSubtitle: 'Låst GPS-position & navigation tilbage',
    mobAcquiringGps: 'Låser GPS-position...',
    mobGpsDenied: 'GPS-tilladelse afvist. Tillad placering for at vise pejling & afstand.',
    mobGpsUnavailable: 'GPS ikke tilgængelig på denne enhed.',
    mobBearingLabel: 'Pejling til MOB',
    mobDistanceLabel: 'Afstand',
    mobElapsedLabel: 'Forløbet tid',
    mobSogLabel: 'Bådens SOG',
    mobCoordsLabel: 'Låst MOB-position',
    mobCopyCoordsBtn: 'Kopiér position',
    mobCopiedCoordsBtn: 'Kopieret',
    mobMinimizeBtn: 'Minimer',
    mobClearBtn: 'Afslut MOB',
    mobClearConfirmBtn: 'Bekræft afslutning',
    mobBannerRestoreHint: 'Tryk for at åbne',
    windUnitLabel: 'Vindenhed',
    windUnitDesc: 'Lokal vind målt på din aktuelle position.',
    displayLabel: 'Visning',
    displayDesc: 'Nat (OLED sort) eller høj-kontrast dagvisning.',
    nightLabel: 'Nat',
    dayLabel: 'Dag',
    languageLabel: 'Sprog',
    languageDesc: 'Vælg appens sprog.',
    appGuideRowTitle: 'Brugervejledning',
    appGuideRowDesc: 'Gennemgang af timere, GPS-sporing, Race Log & værktøjer.',
    openGuideBtn: 'Åbn guide',
    legalRowTitle: 'Vilkår, Data & Ansvar',
    legalRowDesc: 'Lokal lagring, konto, GPS/vejrdata, ansvarsfraskrivelse & vilkår.',
    openLegalBtn: 'Åbn',
    legalFooterLink: 'Vilkår & Data',
    accountRowTitle: 'Konto & Cloud-synkronisering',
    accountSignedOutDesc: 'Log ind med Google eller e-mail for at synkronisere Race Log & adgang.',
    accountSignedInVerifiedDesc: (email) => `Logget ind: ${email}`,
    accountUnverifiedDesc: (email) => `Bekræft e-mail: ${email}`,
    accountManageBtn: 'Konto',
    accountSignInBtn: 'Log ind',
    doneBtn: 'Færdig',
    appGuideSteps: [
      {
        num: '01.',
        title: 'Fællesstart, Live Synk & AP / Omstart',
        body: 'Vælg 5:00, 4:00 eller 3:00 og tryk START NU ved varselssignalet. Tryk Synk 4:00 eller Synk 1:00 under nedtællingen for at ramme næste flagsignal præcist, eller tryk AP / Omstart ved udsættelse eller almindelig tilbagekaldelse for straks at stille uret klar igen.',
        images: [
          {
            src: './assets/aistudio/Screenshot_Fleet1_07c28e22.jpg',
            caption: 'Opsætning (5:00 / 4:00 / 3:00)',
          },
          {
            src: './assets/aistudio/Screenshot_Fleet2_87147ace.jpg',
            caption: 'Aktiv nedtælling med Synk & AP',
          },
        ],
      },
      {
        num: '02.',
        title: 'Forskudt start (Klokkeslæt)',
        body: 'Ved jagtstart eller forskudte starter indtaster du dit faste starttidspunkt (tt:mm:ss) eller bruger Næste :00, +5 min eller +10 min og trykker Start nedtælling. Timeren tæller præcist ned til din båds klokkeslæt.',
        images: [
          {
            src: './assets/aistudio/Screenshot_Staggered1_d14e0126.jpg',
            caption: 'Indstil starttid (tt:mm:ss)',
          },
          {
            src: './assets/aistudio/Screenshot_Staggered2_6780ef86.jpg',
            caption: 'Nedtælling til klokkeslæt',
          },
        ],
      },
      {
        num: '03.',
        title: 'Lyd, Vibration, Skærmlås & Vind',
        body: 'Tjek statuslinjen øverst før start: Tryk på Lyd, hvis prikken er gul (eller brug Test herover), for at aktivere telefonens lyd, og tryk på Skærm for at holde displayet vågent. Under Indstillinger kan du også slå Hold skærmen tændt fra for at spare strøm samt styre Lydhorn, vælge mellem Lyd eller Stemme for de sidste 5 sekunder, Vibration, Nat/Dag-visning og lokal GPS-vind (m/s eller kn).',
      },
      {
        num: '04.',
        title: 'Startlinje via GPS-ping',
        body: 'Slå Startlinje (GPS-ping) til i Indstillinger for at vise linjeværktøjet før start. Sejl forbi hver ende og tryk Ping Båd og Ping Læmærke; under nedtællingen vises afstand i meter, beregnet tid til linjen (ETA) eller OCS +m ved tyvstart. Tryk × for at rydde.',
      },
      {
        num: '05.',
        title: 'Startvindue, Live SOG/COG & Mål & Log',
        body: 'Ved 00:00 lyder startsignalet, skærmen blinker grønt START! i 5 sekunder og tæller derefter op (+00:05...) som sejltid. Slå Live SOG (kn) og Live COG (°) til hver for sig i Indstillinger for store cockpit-tal efter start, og slå GPS-sporing efter start til for at gemme distance og rute frem til Mål & Log (nulstilles ved AP / Omstart).',
      },
      {
        num: '06.',
        title: 'Race Log, Sæsonstatistik, Min båd & Sikkerhedsseddel',
        body: 'Øverst i Race Log får du en kompakt Sæsonstatistik med antal sejladser, total distance (nm), topfart og placeringer pr. år. Under Min båd kan du gemme bådnavn, sejlnummer, klasse, VHF/MMSI, AIS ombord samt valgfrie DH/ORC-måledata og åbne en samlet Stævne-/Sikkerhedsseddel klar til fremvisning eller deling ved stævnekontor. Tryk Se rute for offline banetegning, OpenSeaMap-søkort eller .gpx/CSV-eksport.',
      },
      {
        num: '07.',
        title: 'Start Guide, Swipe & Installation',
        body: 'Swipe sidelæns mellem skærmene (låst under aktiv nedtælling) og slå RRS Regel 26-flag og vigeregler op i Start Guide. Tryk på installations-ikonet øverst ved siden af sol/måne-ikonet for at installere appen på hjemmeskærmen til stabil brug offline på vandet.',
      },
      {
        num: '08.',
        title: 'Konto, Cloud-synkronisering & Gratis adgang',
        body: 'Nye brugere får 30 dages gratis prøveperiode. Log ind med Google eller bekræftet e-mail under Indstillinger → Konto for at synkronisere Min båd, Race Log & GPS-ruter på tværs af enheder og anmode om gratis fortsat adgang direkte i appen (godkendes manuelt i Admin-styring, eller skriv til support@yachtracing.dk).',
      },
      {
        num: '09.',
        title: 'MOB-nødknap (Mand over bord)',
        body: 'Tryk på MOB i topbjælken (kan slås til/fra i Indstillinger) for øjeblikkeligt at låse GPS-positionen, starte tidtagning og vise live pejling (°), afstand tilbage til punktet samt VHF-klare koordinater.',
      },
    ],
    appGuideScopeTitle: 'Hvad appen er – og ikke er',
    appGuideScopeBullets: [
      'Ikke en navigationsapp eller godkendt søkort: Live SOG/COG, GPS-ruter og OpenSeaMap er kun støtteværktøjer og erstatter aldrig officielle søkort eller bådens instrumenter.',
      'MOB er ikke godkendt nødudstyr: Kun et supplerende cockpit-hjælpemiddel; erstatter aldrig VHF/DSC kanal 16, fast plotter-MOB, AIS SART eller EPIRB/PLB.',
      'Ikke bevis mod tyvstart (OCS) eller officiel racetid: Startlinje-GPS måler til telefonen (ikke stævnen) med almindelig GPS-usikkerhed; dommerbåden afgør altid start og tid.',
      'Start Guide & Vind er kun opslag: Forenklet Regel 26-huskeseddel og modelvejrdata (Open-Meteo) – ikke officielle sejladsbestemmelser eller mastetop-målinger.',
      'Min båd & Sikkerhedsseddel: Indtastede målebrevs- og radiodata kontrolleres ikke for gyldighed af appen.',
    ],
    appGuideReadTermsBtn: 'Læs fulde Vilkår, Data & Ansvar →',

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
    confirmDeleteRaceText: 'Slet denne sejlads permanent? Kan ikke fortrydes.',
    confirmDeleteRaceBtn: 'Slet permanent',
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
    trackingLiveText: (nm, pts) => `GPS-spor · ${nm.toFixed(2)} nm · ${pts} pkt`,
    trackingDeniedText: 'GPS-sporing blokeret',
    viewTrackBtn: 'Se rute',
    exportGpxBtn: 'Eksportér GPX',
    openAreaInMapsBtn: 'OpenSeaMap',
    trackViewPlotTab: 'Rute',
    trackViewSeaMapTab: 'OpenSeaMap',
    openSeaMapLoading: 'Indlæser OpenSeaMap-søkort…',
    openSeaMapOfflineHint: 'Offline — skift til Rute for offline-visning.',
    trackPointsLabel: (n) => `${n} GPS-punkter`,
    trackDistanceLabel: 'Distance',
    trackAvgSpeedLabel: 'Snitfart',
    trackMaxSpeedLabel: 'Topfart',
    trackStartLegend: 'Start',
    trackFinishLegend: 'Mål',
    trackGpxHint:
      'Eksportér .gpx-filen for at se din præcise sejlrute i Google My Maps, Google Earth, Navionics eller Strava.',
    trackAttachedNote: (nm, maxKn) =>
      `GPS-rute optaget: ${nm.toFixed(2)} nm${maxKn !== null ? ` · topfart ${maxKn.toFixed(1)} kn` : ''}`,
    syncStatusSyncing: 'Synkroniserer…',
    syncStatusSynced: 'Cloud-synkroniseret',
    syncStatusOffline: 'Gemt offline',
    syncStatusLocalOnly: 'Kun lokal',
    raceLogTabRaces: 'Sejladser',
    seasonStatsTitle: 'Sæsonstatistik',
    seasonAllLabel: 'Alle',
    statsRacesLabel: 'Sejladser',
    statsDistanceLabel: 'Distance',
    statsTopSpeedLabel: 'Topfart',
    statsPlacementsLabel: 'Placeringer',
    statsGpsTrackedSub: (n) => (n === 1 ? '1 m. GPS-spor' : `${n} m. GPS-spor`),
    statsNoGpsSub: 'Uden GPS-spor',
    statsBestRankValue: (rank) => `Bedste ${rank}`,
    statsPodiumsAvgSub: (podiums, avg, count) =>
      podiums > 0
        ? `${podiums} podie${podiums === 1 ? '' : 'r'} · snit ${avg}`
        : `${count} res. · snit ${avg}`,
    statsLoggedResultsSub: (count) => `${count} registreret`,
    statsNoResultsSub: 'Ingen angivet',
    myBoatTabTitle: 'Min båd',
    myBoatSubtitle: 'Valgfrie båd- og målebrevsdata – lægges automatisk ind i nye Race Log-opslag.',
    myBoatSectionIdTitle: '1. Identifikation & grunddata',
    myBoatNameLabel: 'Bådnavn',
    myBoatNamePlaceholder: 'f.eks. Freja',
    myBoatSailNoLabel: 'Sejlnummer',
    myBoatSailNoPlaceholder: 'f.eks. DEN 412',
    myBoatClassLabel: 'Bådtype / Klasse',
    myBoatClassPlaceholder: 'f.eks. X-332, Folkebåd, H-båd, J/70',
    myBoatPortClubLabel: 'Hjemhavn & sejlklub',
    myBoatPortClubPlaceholder: 'f.eks. Sønderborg · Sønderborg Sejlklub',
    myBoatHullColorLabel: 'Skrogfarve',
    myBoatHullColorPlaceholder: 'f.eks. Hvid med rød vandlinje',
    myBoatSectionCertTitle: '2. Målebrev & handicap (valgfri)',
    myBoatSectionCertDesc: 'Hvis I ikke sejler entype (f.eks. DH eller ORC), samt til løbsopdeling og havneanløb.',
    myBoatCertTypeLabel: 'Målebrevstype',
    myBoatCertNone: 'Intet / Entype',
    myBoatCertOther: 'Andet',
    myBoatCertNoLabel: 'DH- eller ORC-nummer',
    myBoatCertNoPlaceholder: 'f.eks. DEN-1234',
    myBoatSailConfigLabel: 'Sejlføring',
    myBoatSailConfigUnset: 'Ikke angivet',
    myBoatSailConfigSpin: 'Med spiler / gennaker',
    myBoatSailConfigNoSpin: 'Uden spiler',
    myBoatSailConfigSpinShort: 'Med spiler',
    myBoatSailConfigNoSpinShort: 'Uden spiler',
    myBoatLengthLabel: 'Længde (m)',
    myBoatLengthPlaceholder: 'f.eks. 10,06',
    myBoatDraftLabel: 'Dybgang (m)',
    myBoatDraftPlaceholder: 'f.eks. 1,95',
    myBoatVhfLabel: 'VHF-kaldenavn',
    myBoatVhfPlaceholder: 'f.eks. OX2345',
    myBoatMmsiLabel: 'MMSI-nummer',
    myBoatMmsiPlaceholder: 'f.eks. 219012345',
    myBoatAisLabel: 'AIS ombord',
    myBoatAisUnset: 'Ikke angivet',
    myBoatAisYes: 'Ja',
    myBoatAisNo: 'Nej',
    myBoatAutoFillPreviewLabel: 'Indsættes automatisk i nye sejladser:',
    myBoatAutoFillEmpty: 'Udfyld de felter du ønsker — alt er frivilligt.',
    myBoatSaveBtn: 'Gem båddata',
    myBoatSavedBadge: 'Gemt',
    myBoatCopyBtn: 'Kopiér båddata',
    myBoatCopiedBtn: 'Kopieret',
    myBoatClearBtn: 'Ryd',
    myBoatClearConfirmBtn: 'Bekræft rydning',
    myBoatAutoFilledHint: 'Fra Min båd',
    myBoatInsertBtn: 'Indsæt Min båd',
    myBoatSetupLink: 'Udfyld Min båd →',
    myBoatSafetyCardBtn: 'Stævne-/Sikkerhedsseddel',
    myBoatSafetyCardTitle: 'Stævne- & Sikkerhedsseddel',
    myBoatSafetyCardSubtitle: 'Klar til fremvisning ved stævnekontor eller sikkerhedstjek',
    myBoatSafetyCardShareBtn: 'Del',
    myBoatSafetyCardSharedNote: 'Yachtracing.dk',
    myBoatSafetyCardCloseAria: 'Luk stævne- og sikkerhedsseddel',
    myBoatSafetyCardUnnamedBoat: 'Unavngiven båd',
    myBoatSafetyCardIdentitySection: 'Fartøjsidentifikation',
    myBoatSafetyCardCertSection: 'Målebrev & rig',
    myBoatSafetyCardRadioSection: 'VHF & sikkerhedsudstyr',
    myBoatSafetyCardUpdatedLabel: 'Opdateret',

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

    licenseGateTitle: 'Adgang påkrævet',
    licenseGateTrialExpiredSubtitle:
      'Din 30 dages gratis prøveperiode er udløbet. Log ind med Google eller bekræftet e-mail for at anmode om gratis adgang.',
    licenseOfflineHint: 'Når din konto er godkendt, virker appen offline på vandet.',
    licenseFreeInfoPrefix: 'Adgang er gratis — anmod via din konto nedenfor eller skriv til',
    openAdminBtn: 'Admin / Adgangsstyring',
    licenseSettingsTitle: 'Adgang & Admin',
    accountLicenseActiveText: (email) => `Godkendt via konto (${email})`,
    licenseTrialText: (days) =>
      `Prøveperiode: ${days} ${days === 1 ? 'dag' : 'dage'} tilbage`,
    frontNoLicenseTrial: (days) =>
      `Gratis prøveperiode · ${days} ${days === 1 ? 'dag' : 'dage'} tilbage`,
    licenseOpenModeText: 'Åben tilstand (godkendelseskrav slået fra)',
    enterLicenseBtn: 'Anmod om adgang',
    licenseSignInWithAccountBtn: 'Log ind med Google eller e-mail',
    licenseManageAccountBtn: 'Administrér konto / Anmod om adgang',
    licenseAccountSignedInNote: (email) => `Logget ind som ${email}`,
    licenseRequestPromptHint: 'Tryk nedenfor for at sende din adgangsanmodning til godkendelse.',
    previewFrontNotice:
      'Forhåndsvisning · Log ind for at bruge timere og gemme løb (30 dages gratis prøve)',
    previewUnverifiedNotice: (email) => `Bekræft ${email} for at låse op for timere og Race Log`,
    previewActionBanner:
      'Kun forhåndsvisning — log ind med en konto for at bruge denne funktion.',
    previewUnverifiedBanner:
      'E-mail er ikke bekræftet endnu — bekræft din konto for at låse handlinger op.',
    previewSignInActionBtn: 'Log ind',
    previewManageAccountBtn: 'Bekræft',
    previewSettingsText: 'Forhåndsvisning (login kræves for at bruge timere og gemme)',
    previewSignInToStart: 'Log ind for at starte',
    previewSignInToSave: 'Log ind for at gemme',
    previewOpenGuideBtn: 'Se App Guide',
    adminModalTitle: 'Admin Manager',
    adminModalSubtitle: 'Adgangsstyring, prøveperiode & godkendelser',
    adminGoogleDesc:
      'Log ind med din administrator Google-konto for at styre den 30 dages prøveperiode og godkende brugere.',
    adminGoogleLoginBtn: 'Log ind med Google',
    adminSignedInAs: (email) => `Logget ind som ${email}`,
    adminNotAuthorized: (email) =>
      `Kontoen ${email} har ikke administratoradgang.`,
    adminAuthDomainErr:
      'Dette domæne er endnu ikke godkendt i Firebase Auth. Tilføj domænet under Firebase Console → Authentication → Settings → Authorized domains.',
    adminLogoutBtn: 'Log ud',
    adminErrGeneric: 'Login mislykkedes eller blev annulleret. Prøv igen.',
    adminPermissionErr:
      'Firestore afviste handlingen (manglende tilladelser). Åbn Firebase Console → Firestore Database → Rules, indsæt reglerne fra firestore.rules, og husk at trykke Publish.',
    adminRequireLicenseLabel: 'Kræv godkendelse efter prøveperiode',
    adminRequireLicenseDesc: 'Lås appen, når de gratis prøvedage udløber.',
    adminTrialDaysLabel: 'Gratis prøveperiode (dage)',
    adminTrialDaysDesc: 'Antal dage nye brugere kan bruge appen før kontogodkendelse.',
    adminSavePolicyBtn: 'Gem',
    adminSavedBadge: 'Gemt',
    adminTestLockBtn: 'Test udløbet prøveperiode',
    adminResetTrialBtn: 'Nulstil lokal prøveperiode (30d)',
    adminRefreshBtn: 'Opdatér',
    adminTabUsers: 'Brugere',
    adminPendingCountLabel: (n) => `${n} afventer`,
    adminNoUsers: 'Ingen bekræftede brugerkonti registreret endnu.',
    adminUserBadgeApproved: 'Godkendt',
    adminUserBadgeRequested: 'Anmodet',
    adminUserBadgeTrial: 'Prøve',
    adminUserBadgeAdmin: 'Admin',
    adminApproveUserBtn: 'Godkend gratis adgang',
    adminRevokeUserBtn: 'Tilbagekald',
    adminGrantAdminBtn: 'Gør til admin',
    adminGrantAdminConfirmBtn: 'Bekræft admin',
    adminRevokeAdminBtn: 'Fjern admin',
    adminRevokeAdminConfirmBtn: 'Bekræft fjern',

    authModalTitle: 'Konto & Synkronisering',
    authModalSubtitle: 'Synkronisér Race Log & administrér gratis adgang',
    authTabSignIn: 'Log ind',
    authTabSignUp: 'Opret konto',
    authGoogleBtn: 'Fortsæt med Google',
    authOrEmailDivider: 'eller med e-mail & adgangskode',
    authDisplayNameLabel: 'Navn / Båd (valgfri)',
    authDisplayNamePlaceholder: 'f.eks. Jens · J/70 DEN 123',
    authEmailLabel: 'E-mailadresse',
    authEmailPlaceholder: 'sejler@eksempel.dk',
    authPasswordLabel: 'Adgangskode (min. 6 tegn)',
    authPasswordPlaceholder: '••••••••',
    authForgotPasswordBtn: 'Glemt adgangskode?',
    authResetSentMsg: 'Link til nulstilling af adgangskode er sendt til din e-mail.',
    authSignInSubmitBtn: 'Log ind med e-mail',
    authSignUpSubmitBtn: 'Opret konto',
    authVerifyTitle: 'Bekræft din e-mailadresse',
    authVerifyBody: (email) =>
      `Vi har sendt et bekræftelseslink til ${email}. Klik på linket i din indbakke (tjek evt. spam), og tryk på knappen nedenfor.`,
    authVerifyCheckBtn: 'Jeg har bekræftet — Opdatér',
    authVerifyResendBtn: 'Send mail igen',
    authVerifySentBadge: 'Sendt!',
    authStillUnverifiedErr: 'E-mailen er endnu ikke bekræftet. Åbn linket i din mail og prøv igen.',
    authSignedInAs: 'Logget ind som',
    authCloudSyncReady: 'Race Log & GPS-ruter synkroniseres automatisk, når du er online.',
    authSyncNowBtn: 'Synkronisér nu',
    authSyncedBadge: 'Synkroniseret',
    authSignOutBtn: 'Log ud',
    authLicenseStatusApproved: 'Gratis adgang godkendt',
    authLicenseStatusRequested: 'Gratis adgang anmodet — afventer godkendelse',
    authLicenseStatusTrial: (days) =>
      `Prøveperiode aktiv (${days} ${days === 1 ? 'dag' : 'dage'} tilbage)`,
    authRequestNoteLabel: 'Båd / Sejlklub (valgfri)',
    authRequestNotePlaceholder: 'f.eks. Bådnavn eller sejlklub',
    authRequestLicenseBtn: 'Anmod om gratis adgang',
    authRequestSentMsg: 'Anmodning gemt! Administratoren kan nu godkende din konto.',
    authDeleteAccountBtn: 'Slet konto & cloud-data',
    authDeleteConfirmText:
      'Vil du slette din konto og alle cloud-synkroniserede Race Log- og Min båd-data permanent? Lokale data på denne enhed forbliver.',
    authDeletePasswordPlaceholder: 'Bekræft adgangskode',
    authDeleteConfirmBtn: 'Ja, slet konto',
    authDeletingBtn: 'Sletter…',
    authErrInvalidEmail: 'Indtast venligst en gyldig e-mailadresse.',
    authErrInvalidCreds: 'Forkert e-mail eller adgangskode.',
    authErrEmailInUse: 'Der findes allerede en konto med denne e-mail. Prøv at logge ind i stedet.',
    authErrWeakPassword: 'Adgangskoden skal være på mindst 6 tegn.',
    authErrPopupBlocked: 'Login-vinduet blev blokeret. Tillad popups for siden og prøv igen.',
    authErrTooManyRequests: 'For mange forsøg. Vent et øjeblik og prøv igen.',
    authErrRequiresRecentLogin: 'Af sikkerhedshensyn skal du indtaste din adgangskode eller logge ind med Google igen for at slette kontoen.',
    authErrDiffCred: 'Der findes allerede en konto med denne e-mail via e-mail & adgangskode. Log ind med e-mail i stedet.',
    authErrOpNotAllowed: 'Denne login-metode er ikke aktiveret under Firebase Authentication.',
    authErrGeneric: 'Login mislykkedes. Tjek forbindelsen og prøv igen.',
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
    screenAuto: 'Display-Sperre aus',
    screenAutoShort: 'Auto-Aus',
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
    apRestartBtn: 'AP / Neustart',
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
    installBrowserTitle: 'YachtRacing Timer installieren',
    installBrowserStep1:
      '1. Öffne die App direkt in Chrome, Edge oder Safari (außerhalb eines Vorschau-Frames).',
    installBrowserStep2:
      '2. Tippe auf das Browser-Menü (⋮) oder das Installationssymbol in der Adressleiste und wähle App installieren / Zum Startbildschirm hinzufügen.',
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
    hornDesc: 'Tonsignale bei 4:00, 1:00, alle 10s in der letzten Min. & Start.',
    testBtn: 'Test',
    toggleHornAria: 'Signalhorn umschalten',
    finalCountdownAudioLabel: 'Countdown (5–1)',
    finalCountdownAudioDesc: 'Ton (Piep), Stimme oder Aus für die letzten 5 Sekunden wählen.',
    finalCountdownBeepOpt: 'Ton',
    finalCountdownVoiceOpt: 'Stimme',
    finalCountdownOffOpt: 'Aus',
    flashAtStartLabel: 'Blinken beim Start',
    flashAtStartDesc: 'Grünes START!-Blinken für 5 Sekunden ab Startsignal.',
    toggleFlashAria: 'Blinken beim Start umschalten',
    vibrationLabel: 'Vibration',
    vibrationDesc: 'Haptisches Signal bei 4:00, 1:00, letzten 5s & Start.',
    toggleVibrationAria: 'Vibration umschalten',
    wakeLockLabel: 'Display aktiv halten',
    wakeLockDesc: 'Verhindert automatisches Ausschalten während des Countdowns.',
    toggleWakeLockAria: 'Display aktiv halten umschalten',
    startLinePingLabel: 'Startlinie (GPS-Ping)',
    startLinePingDesc: 'Schiff & Tonne pingen für Abstand und Zeit zur Linie.',
    toggleStartLinePingAria: 'GPS-Startlinie umschalten',
    raceTrackLabel: 'Regatta-GPS-Tracking',
    raceTrackDesc: 'Route & Speed ab 00:00 automatisch aufzeichnen und im Log speichern.',
    toggleRaceTrackAria: 'Regatta-GPS-Tracking umschalten',
    showSogLabel: 'Live-SOG nach Start (GPS)',
    showSogDesc: 'Fahrt über Grund (kn) ab 00:00 mit großen Zahlen anzeigen.',
    toggleShowSogAria: 'Live-SOG-Anzeige umschalten',
    showCogLabel: 'Live-COG nach Start (GPS)',
    showCogDesc: 'Kurs über Grund (°) ab 00:00 mit großen Zahlen anzeigen.',
    toggleShowCogAria: 'Live-COG-Anzeige umschalten',
    mobSettingLabel: 'MOB-Taste (Mann über Bord)',
    mobSettingDesc: 'Notfalltaste oben anzeigen, um GPS zu sperren und Peilung, Distanz & Zeit zu zeigen.',
    toggleMobAria: 'MOB-Notfalltaste umschalten',
    mobBtnLabel: 'MOB',
    mobBtnAria: 'Mann-über-Bord-Notfalltaste',
    mobTitle: 'MOB — Mann über Bord',
    mobSubtitle: 'Gesperrte GPS-Position & Rückkehr-Navigation',
    mobAcquiringGps: 'GPS-Position wird gesperrt...',
    mobGpsDenied: 'Standortzugriff verweigert. GPS für Peilung & Distanz erlauben.',
    mobGpsUnavailable: 'GPS auf diesem Gerät nicht verfügbar.',
    mobBearingLabel: 'Peilung zu MOB',
    mobDistanceLabel: 'Distanz',
    mobElapsedLabel: 'Verstrichene Zeit',
    mobSogLabel: 'Boots-SOG',
    mobCoordsLabel: 'Gesperrte MOB-Position',
    mobCopyCoordsBtn: 'Position kopieren',
    mobCopiedCoordsBtn: 'Kopiert',
    mobMinimizeBtn: 'Minimieren',
    mobClearBtn: 'MOB beenden',
    mobClearConfirmBtn: 'Beenden bestätigen',
    mobBannerRestoreHint: 'Zum Öffnen tippen',
    windUnitLabel: 'Windeinheit',
    windUnitDesc: 'Lokaler Wind an deiner aktuellen Position.',
    displayLabel: 'Darstellung',
    displayDesc: 'Nacht (OLED-Schwarz) oder kontrastreicher Tagmodus.',
    nightLabel: 'Nacht',
    dayLabel: 'Tag',
    languageLabel: 'Sprache',
    languageDesc: 'Sprache der App wählen.',
    appGuideRowTitle: 'App-Anleitung',
    appGuideRowDesc: 'Überblick über Timer, GPS-Tracking, Regattalog & Tools.',
    openGuideBtn: 'Öffnen',
    legalRowTitle: 'Bedingungen, Datenschutz & Haftung',
    legalRowDesc: 'Lokale Daten, Konto, GPS/Wetterdaten, Haftung & Bedingungen.',
    openLegalBtn: 'Öffnen',
    legalFooterLink: 'Bedingungen & Daten',
    accountRowTitle: 'Konto & Cloud-Sync',
    accountSignedOutDesc: 'Mit Google oder E-Mail anmelden für Log-Sync & Zugang.',
    accountSignedInVerifiedDesc: (email) => `Angemeldet: ${email}`,
    accountUnverifiedDesc: (email) => `E-Mail bestätigen: ${email}`,
    accountManageBtn: 'Konto',
    accountSignInBtn: 'Anmelden',
    doneBtn: 'Fertig',
    appGuideSteps: [
      {
        num: '01.',
        title: 'Flottenstart, Live-Sync & AP / Neustart',
        body: 'Wähle 5:00, 4:00 oder 3:00 und tippe beim Ankündigungssignal auf JETZT STARTEN. Tippe im Countdown auf Sync 4:00 oder Sync 1:00 für das nächste Flaggensignal – oder auf AP / Neustart bei Startverschiebung oder allgemeinem Rückruf, um sofort wieder startklar zu sein.',
        images: [
          {
            src: './assets/aistudio/Screenshot_Fleet1_07c28e22.jpg',
            caption: 'Setup (5:00 / 4:00 / 3:00)',
          },
          {
            src: './assets/aistudio/Screenshot_Fleet2_87147ace.jpg',
            caption: 'Aktiver Countdown mit Sync & AP',
          },
        ],
      },
      {
        num: '02.',
        title: 'Versetzter Start (Uhrzeit)',
        body: 'Für Verfolgungs- oder Känguru-Starts gibst du deine feste Startzeit (hh:mm:ss) ein oder nutzt Nächste :00, +5 Min bzw. +10 Min und tippst auf Countdown starten. Der Timer zählt sekundengenau bis zu deiner Startuhrzeit.',
        images: [
          {
            src: './assets/aistudio/Screenshot_Staggered1_d14e0126.jpg',
            caption: 'Startzeit eingeben (hh:mm:ss)',
          },
          {
            src: './assets/aistudio/Screenshot_Staggered2_6780ef86.jpg',
            caption: 'Countdown zur Startzeit',
          },
        ],
      },
      {
        num: '03.',
        title: 'Ton, Vibration, Displaysperre & Wind',
        body: 'Prüfe vor dem Start die obere Statusleiste: Tippe auf Ton, wenn der Punkt gelb ist (oder nutze Test oben), um Audio freizuschalten, und auf Display, damit der Bildschirm aktiv bleibt. Oben kannst du zudem Display aktiv halten ausschalten, um Akku zu sparen, sowie Signalhorn, Ton oder Stimme für die letzten 5 Sekunden, Vibration, Nacht-/Tagmodus und GPS-Lokalwind (m/s oder kts) einstellen.',
      },
      {
        num: '04.',
        title: 'Startlinie per GPS-Ping',
        body: 'Aktiviere Startlinie (GPS-Ping) in den Einstellungen, um die Linienleiste vor dem Start einzublenden. Fahre beide Enden ab und tippe auf Ping Schiff und Ping Tonne; im Countdown erscheinen Abstand in Metern, geschätzte Zeit bis zur Linie (ETA) oder OCS +m. Mit × löschst du die Linie.',
      },
      {
        num: '05.',
        title: 'Startfenster, Live-SOG/COG & Ziel & Log',
        body: 'Bei 00:00 ertönt das Startsignal, der Bildschirm blinkt 5 Sekunden grün (START!) und zählt danach aufwärts (+00:05...) als Laufzeit. Live-SOG (kn) und Live-COG (°) lassen sich in den Einstellungen getrennt für große Cockpit-Zahlen nach dem Start aktivieren; mit Regatta-GPS-Tracking speicherst du Distanz & Route bis Ziel & Log (bei AP / Neustart zurückgesetzt).',
      },
      {
        num: '06.',
        title: 'Regattalog, Saisonstatistik, Mein Boot & Karte',
        body: 'Oben im Regattalog fasst die Saisonstatistik deine Wettfahrten, Gesamtdistanz (nm), Max-Speed und Platzierungen pro Jahr zusammen. Unter Mein Boot speicherst du Bootsname, Segelnummer, Klasse, VHF/MMSI, AIS an Bord und optionale DH-/ORC-Messbriefdaten und öffnest eine kompakte Regatta- & Sicherheitskarte zum Vorzeigen oder Teilen. Tippe auf Track ansehen für Offline-Grafik, OpenSeaMap-Seekarte oder .gpx-/CSV-Export.',
      },
      {
        num: '07.',
        title: 'Start Guide, Wischen & App installieren',
        body: 'Wische seitlich zwischen den Ansichten (im aktiven Countdown gesperrt) und schlage Regel-26-Flaggen sowie Wegerecht im Start Guide nach. Tippe auf das Installations-Symbol oben neben Sonne/Mond, um die App für zuverlässige Offline-Nutzung auf dem Startbildschirm zu installieren.',
      },
      {
        num: '08.',
        title: 'Konto, Cloud-Sync & Kostenloser Zugang',
        body: 'Neue Nutzer erhalten 30 Tage Testphase. Melde dich unter Einstellungen → Konto mit Google oder bestätigter E-Mail an, um Mein Boot, Regattalog & GPS-Tracks geräteübergreifend zu synchronisieren und direkt kostenlosen Zugang anzufragen — die Freigabe erfolgt manuell im Admin-Manager (oder per E-Mail an support@yachtracing.dk).',
      },
      {
        num: '09.',
        title: 'MOB-Notfalltaste (Mann über Bord)',
        body: 'Tippe oben auf MOB (in den Einstellungen ein-/ausschaltbar), um sofort die GPS-Position zu sperren, die Rettungszeit zu starten und live Peilung (°), Distanz zum Punkt sowie UKW-taugliche Koordinaten anzuzeigen.',
      },
    ],
    appGuideScopeTitle: 'Was diese App ist – und was nicht',
    appGuideScopeBullets: [
      'Keine Navigations-App & keine amtliche Seekarte: Live-SOG/COG, GPS-Tracks und OpenSeaMap sind inoffizielle Hilfsmittel und ersetzen weder Seekarten noch Bordinstrumente.',
      'MOB ist keine zertifizierte Sicherheitsausrüstung: Nur eine Cockpit-Hilfe; ersetzt niemals UKW/DSC Kanal 16, Plotter-MOB, AIS SART oder EPIRB/PLB.',
      'Kein Beleg gegen Frühstart (OCS) oder offizielle Zeit: Die GPS-Startlinie misst zum Handy (nicht zum Bug) mit üblicher GPS-Toleranz; maßgeblich ist immer die Wettfahrtleitung.',
      'Start Guide & Wind sind nur Richtwerte: Vereinfachte Regel-26-Übersicht und Modellwetterdaten (Open-Meteo) – keine offiziellen Segelanweisungen oder Masttopp-Messungen.',
      'Mein Boot & Sicherheitskarte: Selbst eingetragene Messbrief- und Funkdaten werden von der App nicht auf Gültigkeit geprüft.',
    ],
    appGuideReadTermsBtn: 'Vollständige Bedingungen & Haftung lesen →',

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
    confirmDeleteRaceText: 'Diesen Eintrag endgültig löschen?',
    confirmDeleteRaceBtn: 'Endgültig löschen',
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
    trackingLiveText: (nm, pts) => `GPS-Track · ${nm.toFixed(2)} nm · ${pts} Pkt`,
    trackingDeniedText: 'GPS-Tracking blockiert',
    viewTrackBtn: 'Track ansehen',
    exportGpxBtn: 'GPX exportieren',
    openAreaInMapsBtn: 'OpenSeaMap',
    trackViewPlotTab: 'Track',
    trackViewSeaMapTab: 'OpenSeaMap',
    openSeaMapLoading: 'Lade OpenSeaMap-Seekarte…',
    openSeaMapOfflineHint: 'Offline — wechsle zu Track für die Offline-Grafik.',
    trackPointsLabel: (n) => `${n} GPS-Punkte`,
    trackDistanceLabel: 'Distanz',
    trackAvgSpeedLabel: 'Ø Speed',
    trackMaxSpeedLabel: 'Max Speed',
    trackStartLegend: 'Start',
    trackFinishLegend: 'Ziel',
    trackGpxHint:
      'Exportiere die .gpx-Datei, um deine gesegelte Route in Google My Maps, Google Earth, Navionics oder Strava anzusehen.',
    trackAttachedNote: (nm, maxKn) =>
      `GPS-Track erfasst: ${nm.toFixed(2)} nm${maxKn !== null ? ` · Max ${maxKn.toFixed(1)} kn` : ''}`,
    syncStatusSyncing: 'Synchronisiert…',
    syncStatusSynced: 'Cloud synchronisiert',
    syncStatusOffline: 'Offline gespeichert',
    syncStatusLocalOnly: 'Nur lokal',
    raceLogTabRaces: 'Läufe',
    seasonStatsTitle: 'Saisonstatistik',
    seasonAllLabel: 'Alle',
    statsRacesLabel: 'Läufe',
    statsDistanceLabel: 'Distanz',
    statsTopSpeedLabel: 'Max Speed',
    statsPlacementsLabel: 'Platzierungen',
    statsGpsTrackedSub: (n) => (n === 1 ? '1 mit GPS-Track' : `${n} mit GPS-Track`),
    statsNoGpsSub: 'Ohne GPS-Track',
    statsBestRankValue: (rank) => `Beste ${rank}`,
    statsPodiumsAvgSub: (podiums, avg, count) =>
      podiums > 0
        ? `${podiums} Podium${podiums === 1 ? '' : 'spl.'} · Ø ${avg}`
        : `${count} gew. · Ø ${avg}`,
    statsLoggedResultsSub: (count) => `${count} erfasst`,
    statsNoResultsSub: 'Keine Angabe',
    myBoatTabTitle: 'Mein Boot',
    myBoatSubtitle: 'Optionale Boots- & Messbriefdaten – werden automatisch in neue Log-Einträge übernommen.',
    myBoatSectionIdTitle: '1. Identifikation & Basisdaten',
    myBoatNameLabel: 'Bootsname',
    myBoatNamePlaceholder: 'z. B. Freja',
    myBoatSailNoLabel: 'Segelnummer',
    myBoatSailNoPlaceholder: 'z. B. DEN 412',
    myBoatClassLabel: 'Bootstyp / Klasse',
    myBoatClassPlaceholder: 'z. B. X-332, Folkeboot, H-Boot, J/70',
    myBoatPortClubLabel: 'Heimathafen & Segelclub',
    myBoatPortClubPlaceholder: 'z. B. Sonderburg · Segelclub',
    myBoatHullColorLabel: 'Rumpffarbe',
    myBoatHullColorPlaceholder: 'z. B. Weiß mit rotem Wasserpass',
    myBoatSectionCertTitle: '2. Messbrief & Handicap (optional)',
    myBoatSectionCertDesc: 'Für Yardstick/ORC/DH-Regatten sowie Gruppeneinteilung und Hafenansteuerung.',
    myBoatCertTypeLabel: 'Messbrieftyp',
    myBoatCertNone: 'Keiner / Einheitsklasse',
    myBoatCertOther: 'Sonstiges',
    myBoatCertNoLabel: 'DH- oder ORC-Nummer',
    myBoatCertNoPlaceholder: 'z. B. DEN-1234',
    myBoatSailConfigLabel: 'Segelführung',
    myBoatSailConfigUnset: 'Nicht angegeben',
    myBoatSailConfigSpin: 'Mit Spinnaker / Gennaker',
    myBoatSailConfigNoSpin: 'Ohne Spinnaker',
    myBoatSailConfigSpinShort: 'Mit Spi',
    myBoatSailConfigNoSpinShort: 'Ohne Spi',
    myBoatLengthLabel: 'Länge (m)',
    myBoatLengthPlaceholder: 'z. B. 10,06',
    myBoatDraftLabel: 'Tiefgang (m)',
    myBoatDraftPlaceholder: 'z. B. 1,95',
    myBoatVhfLabel: 'UKW-Rufzeichen',
    myBoatVhfPlaceholder: 'z. B. OX2345',
    myBoatMmsiLabel: 'MMSI-Nummer',
    myBoatMmsiPlaceholder: 'z. B. 219012345',
    myBoatAisLabel: 'AIS an Bord',
    myBoatAisUnset: 'Keine Angabe',
    myBoatAisYes: 'Ja',
    myBoatAisNo: 'Nein',
    myBoatAutoFillPreviewLabel: 'Automatisch in neuen Läufen:',
    myBoatAutoFillEmpty: 'Alle Angaben sind freiwillig.',
    myBoatSaveBtn: 'Bootsdaten speichern',
    myBoatSavedBadge: 'Gespeichert',
    myBoatCopyBtn: 'Bootsdaten kopieren',
    myBoatCopiedBtn: 'Kopiert',
    myBoatClearBtn: 'Leeren',
    myBoatClearConfirmBtn: 'Wirklich leeren',
    myBoatAutoFilledHint: 'Aus Mein Boot',
    myBoatInsertBtn: 'Mein Boot einfügen',
    myBoatSetupLink: 'Mein Boot einrichten →',
    myBoatSafetyCardBtn: 'Regatta-/Sicherheitskarte',
    myBoatSafetyCardTitle: 'Regatta- & Sicherheitskarte',
    myBoatSafetyCardSubtitle: 'Bereit für Regattabüro & Sicherheitskontrolle',
    myBoatSafetyCardShareBtn: 'Teilen',
    myBoatSafetyCardSharedNote: 'Yachtracing.dk',
    myBoatSafetyCardCloseAria: 'Regatta- und Sicherheitskarte schließen',
    myBoatSafetyCardUnnamedBoat: 'Unbenanntes Boot',
    myBoatSafetyCardIdentitySection: 'Schiffsidentifikation',
    myBoatSafetyCardCertSection: 'Messbrief & Takelung',
    myBoatSafetyCardRadioSection: 'UKW & Sicherheitsausrüstung',
    myBoatSafetyCardUpdatedLabel: 'Aktualisiert',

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

    licenseGateTitle: 'Zugang erforderlich',
    licenseGateTrialExpiredSubtitle:
      'Deine 30-tägige Testphase ist abgelaufen. Melde dich mit Google oder bestätigter E-Mail an, um kostenlosen Zugang anzufragen.',
    licenseOfflineHint: 'Nach der Freigabe funktioniert die App offline auf dem Wasser.',
    licenseFreeInfoPrefix: 'Der Zugang ist kostenlos — über dein Konto anfordern oder per E-Mail an',
    openAdminBtn: 'Admin-Verwaltung',
    licenseSettingsTitle: 'Zugang & Admin',
    accountLicenseActiveText: (email) => `Über Konto freigeschaltet (${email})`,
    licenseTrialText: (days) =>
      `Testphase: noch ${days} ${days === 1 ? 'Tag' : 'Tage'}`,
    frontNoLicenseTrial: (days) =>
      `Testphase · noch ${days} ${days === 1 ? 'Tag' : 'Tage'}`,
    licenseOpenModeText: 'Offener Modus (Freigabeprüfung aus)',
    enterLicenseBtn: 'Zugang anfordern',
    licenseSignInWithAccountBtn: 'Mit Google oder E-Mail anmelden',
    licenseManageAccountBtn: 'Konto verwalten / Zugang anfordern',
    licenseAccountSignedInNote: (email) => `Angemeldet als ${email}`,
    licenseRequestPromptHint: 'Tippe unten, um eine Freigabeanfrage zu senden.',
    previewFrontNotice: 'Vorschau · Zum Starten & Speichern anmelden (30 Tage kostenlos testen)',
    previewUnverifiedNotice: (email) => `Bestätige ${email}, um Timer & Race Log freizuschalten`,
    previewActionBanner:
      'Nur Vorschau — melde dich mit einem Konto an, um diese Funktion zu nutzen.',
    previewUnverifiedBanner:
      'E-Mail noch nicht bestätigt — bestätige dein Konto zum Freischalten.',
    previewSignInActionBtn: 'Anmelden',
    previewManageAccountBtn: 'Bestätigen',
    previewSettingsText: 'Vorschaumodus (Anmeldung für Timer & Speichern nötig)',
    previewSignInToStart: 'Zum Starten anmelden',
    previewSignInToSave: 'Zum Speichern anmelden',
    previewOpenGuideBtn: 'App-Anleitung',
    adminModalTitle: 'Admin-Verwaltung',
    adminModalSubtitle: 'Zugangskontrolle, Testphase & Freigaben',
    adminGoogleDesc:
      'Melde dich mit dem Administrator-Google-Konto an, um die 30-tägige Testphase zu steuern und Nutzer freizugeben.',
    adminGoogleLoginBtn: 'Mit Google anmelden',
    adminSignedInAs: (email) => `Angemeldet als ${email}`,
    adminNotAuthorized: (email) =>
      `Das Konto ${email} besitzt keine Administratorrechte.`,
    adminAuthDomainErr:
      'Diese Domain ist noch nicht in Firebase Auth freigeschaltet. Füge sie in der Firebase Console unter Authentication → Settings → Authorized domains hinzu.',
    adminLogoutBtn: 'Abmelden',
    adminErrGeneric: 'Anmeldung fehlgeschlagen oder abgebrochen. Bitte erneut versuchen.',
    adminPermissionErr:
      'Firestore hat diese Aktion abgelehnt (fehlende Berechtigungen). Öffne Firebase Console → Firestore Database → Rules, füge die Regeln aus firestore.rules ein und klicke auf Publish.',
    adminRequireLicenseLabel: 'Freigabe nach Testphase verlangen',
    adminRequireLicenseDesc: 'App sperren, sobald die kostenlose Testphase abläuft.',
    adminTrialDaysLabel: 'Kostenlose Testphase (Tage)',
    adminTrialDaysDesc: 'Tage, die neue Nutzer die App vor der Kontofreigabe nutzen können.',
    adminSavePolicyBtn: 'Speichern',
    adminSavedBadge: 'Gespeichert',
    adminTestLockBtn: 'Abgelaufene Testphase testen',
    adminResetTrialBtn: 'Lokale Testphase zurücksetzen (30T)',
    adminRefreshBtn: 'Aktualisieren',
    adminTabUsers: 'Nutzer',
    adminPendingCountLabel: (n) => `${n} ausstehend`,
    adminNoUsers: 'Noch keine bestätigten Nutzerkonten registriert.',
    adminUserBadgeApproved: 'Freigegeben',
    adminUserBadgeRequested: 'Angefragt',
    adminUserBadgeTrial: 'Test',
    adminUserBadgeAdmin: 'Admin',
    adminApproveUserBtn: 'Kostenlosen Zugang freigeben',
    adminRevokeUserBtn: 'Entziehen',
    adminGrantAdminBtn: 'Zum Admin',
    adminGrantAdminConfirmBtn: 'Admin bestätigen',
    adminRevokeAdminBtn: 'Admin entziehen',
    adminRevokeAdminConfirmBtn: 'Entziehen bestätigen',

    authModalTitle: 'Konto & Synchronisierung',
    authModalSubtitle: 'Regattalog synchronisieren & Zugang verwalten',
    authTabSignIn: 'Anmelden',
    authTabSignUp: 'Konto erstellen',
    authGoogleBtn: 'Mit Google fortfahren',
    authOrEmailDivider: 'oder mit E-Mail & Passwort',
    authDisplayNameLabel: 'Name / Boot (optional)',
    authDisplayNamePlaceholder: 'z. B. Jens · J/70 GER 123',
    authEmailLabel: 'E-Mail-Adresse',
    authEmailPlaceholder: 'segler@beispiel.de',
    authPasswordLabel: 'Passwort (mind. 6 Zeichen)',
    authPasswordPlaceholder: '••••••••',
    authForgotPasswordBtn: 'Passwort vergessen?',
    authResetSentMsg: 'Link zum Zurücksetzen des Passworts wurde per E-Mail gesendet.',
    authSignInSubmitBtn: 'Mit E-Mail anmelden',
    authSignUpSubmitBtn: 'Konto erstellen',
    authVerifyTitle: 'E-Mail-Adresse bestätigen',
    authVerifyBody: (email) =>
      `Wir haben einen Bestätigungslink an ${email} gesendet. Klicke auf den Link im Postfach (oder Spam-Ordner) und tippe dann unten.`,
    authVerifyCheckBtn: 'Bestätigt — Aktualisieren',
    authVerifyResendBtn: 'E-Mail erneut senden',
    authVerifySentBadge: 'Gesendet!',
    authStillUnverifiedErr: 'E-Mail noch nicht bestätigt. Öffne den Link in deinem Postfach und versuche es erneut.',
    authSignedInAs: 'Angemeldet als',
    authCloudSyncReady: 'Regattalog & GPS-Tracks werden online automatisch synchronisiert.',
    authSyncNowBtn: 'Jetzt syncen',
    authSyncedBadge: 'Synchronisiert',
    authSignOutBtn: 'Abmelden',
    authLicenseStatusApproved: 'Kostenloser Zugang freigegeben',
    authLicenseStatusRequested: 'Kostenloser Zugang angefragt — wartet auf Freigabe',
    authLicenseStatusTrial: (days) =>
      `Testphase aktiv (noch ${days} ${days === 1 ? 'Tag' : 'Tage'})`,
    authRequestNoteLabel: 'Boot / Verein (optional)',
    authRequestNotePlaceholder: 'z. B. Bootsname oder Segelclub',
    authRequestLicenseBtn: 'Kostenlosen Zugang anfordern',
    authRequestSentMsg: 'Anfrage gespeichert! Der Administrator kann dein Konto nun freischalten.',
    authDeleteAccountBtn: 'Konto & Cloud-Daten löschen',
    authDeleteConfirmText:
      'Konto und alle in der Cloud gespeicherten Regattalog- & Mein-Boot-Daten dauerhaft löschen? Lokale Daten auf diesem Gerät bleiben erhalten.',
    authDeletePasswordPlaceholder: 'Passwort bestätigen',
    authDeleteConfirmBtn: 'Ja, Konto löschen',
    authDeletingBtn: 'Wird gelöscht…',
    authErrInvalidEmail: 'Bitte gib eine gültige E-Mail-Adresse ein.',
    authErrInvalidCreds: 'Ungültige E-Mail oder falsches Passwort.',
    authErrEmailInUse: 'Mit dieser E-Mail existiert bereits ein Konto. Bitte melde dich an.',
    authErrWeakPassword: 'Das Passwort muss mindestens 6 Zeichen lang sein.',
    authErrPopupBlocked: 'Anmeldefenster wurde blockiert. Bitte Popups erlauben und erneut versuchen.',
    authErrTooManyRequests: 'Zu viele Versuche. Bitte kurz warten und erneut versuchen.',
    authErrRequiresRecentLogin: 'Bitte gib aus Sicherheitsgründen dein Passwort ein oder melde dich erneut mit Google an.',
    authErrDiffCred: 'Mit dieser E-Mail existiert bereits ein Konto per E-Mail & Passwort. Bitte mit E-Mail anmelden.',
    authErrOpNotAllowed: 'Diese Anmeldemethode ist in Firebase Authentication nicht aktiviert.',
    authErrGeneric: 'Anmeldung fehlgeschlagen. Verbindung prüfen und erneut versuchen.',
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
