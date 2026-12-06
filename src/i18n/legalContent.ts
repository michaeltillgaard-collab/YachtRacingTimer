import type { Language } from './translations';

export interface LegalSection {
  num: string;
  title: string;
  paragraphs: string[];
  showContactLink?: boolean;
}

export interface LegalDocument {
  title: string;
  lastUpdated: string;
  closeLabel: string;
  sections: LegalSection[];
}

export const LEGAL_CONTENT: Record<Language, LegalDocument> = {
  da: {
    title: 'Vilkår, Data & Ansvar',
    lastUpdated: 'Sidst opdateret: 4. december 2026',
    closeLabel: 'Luk',
    sections: [
      {
        num: '1.',
        title: 'Om YachtRacing Timer',
        paragraphs: [
          'YachtRacing Timer er en digital tjeneste (webapp/PWA), der hjælper sejlere med at registrere starttider, håndtere tidsintervaller under kapsejlads, pinge startlinjer, følge fart/kurs (SOG/COG) efter start, markere en midlertidig MOB-position samt logge sejladser, båddata og GPS-ruter. Tjenesten stilles til rådighed af Yachtracing.dk (kontaktoplysninger fremgår af afsnit 10).',
          'Ved at installere, tilgå eller bruge YachtRacing Timer accepterer du disse vilkår og betingelser. Hvis du ikke accepterer vilkårene, skal du undlade at bruge tjenesten.',
        ],
      },
      {
        num: '2.',
        title: 'Brug af tjenesten & Adgang',
        paragraphs: [
          '2.1 Prøveperiode og adgang: Nye brugere tilbydes som udgangspunkt en gratis prøveperiode (f.eks. 30 dage), hvorefter adgangen kræver en bekræftet brugerkonto (Google eller e-mail), der er godkendt af administratoren. Adgang stilles gratis til rådighed efter anmodning i appen eller pr. e-mail og gives uden garanti for oppetid eller fortsat adgang.',
          '2.2 Tilladt brug: Tjenesten må kun bruges til lovlige formål og i overensstemmelse med dens tilsigtede anvendelse (tidsregistrering og logning under sejlads). Du må ikke forsøge at omgå adgangskontroller, reverse-engineere appen eller skade tjenestens infrastruktur eller andre brugeres adgang.',
          '2.3 Teknisk tilgængelighed: Tjenesten leveres "som den er" og "som tilgængelig". Der garanteres ikke uafbrudt drift, og funktioner kan ændres, suspenderes eller fjernes uden forudgående varsel, herunder ved misbrug eller tekniske/driftsmæssige hensyn.',
        ],
      },
      {
        num: '3.',
        title: 'Brugerindhold & Backup',
        paragraphs: [
          '3.1 Dit indhold: Du bevarer rettighederne til de data, du selv indtaster eller registrerer i appen (f.eks. Race Log, resultater, vindforhold, noter og optagede sejlruter).',
          '3.2 Egen backup: Da appen fungerer offline-først og gemmer dine data lokalt på din enhed, er du selv ansvarlig for løbende at tage backup af vigtige data – f.eks. via appens eksportfunktioner til CSV og GPX.',
          '3.3 Ansvar for indhold: Du må ikke registrere eller dele indhold, der krænker tredjeparts rettigheder, herunder privatlivets fred, eller som er ulovligt eller stødende. Du er selv ansvarlig for rigtigheden af de oplysninger, du indtaster.',
        ],
      },
      {
        num: '4.',
        title: 'Data, Privatliv & Tredjeparter (GDPR)',
        paragraphs: [
          '4.1 Lokal lagring i browseren (localStorage): Appen kan bruges helt uden brugerkonto i prøveperioden. Som udgangspunkt gemmes følgende data lokalt på din enhed: timer-, lyd-, skærm-, SOG/COG- og MOB-indstillinger, valgfrie båd-, radiodata (VHF/MMSI/AIS) og målebrevsdata ("Min båd"), Race Log-opslag, pingede startlinjekoordinater, en eventuelt aktiv låst MOB-position, optagede GPS-sejlruter og hastigheder, cachede vinddata samt starttidspunkt for prøveperiode og lokal kontostatus.',
          '4.2 Brugerkonto, e-mailbekræftelse & Cloud-synkronisering (Google Firebase): Hvis du logger ind med Google eller e-mail og adgangskode (med obligatorisk e-mailbekræftelse), behandles din e-mailadresse, dit valgfrie navn/bådnavn, din prøveperiodes starttidspunkt og godkendelsesstatus i Google Firebase Authentication og Cloud Firestore (/users/{uid}). Når din e-mail er bekræftet, synkroniseres dine Race Log-opslag og tilknyttede GPS-ruter (/users/{uid}/races/{raceId}) samt din bådprofil under Min båd (/users/{uid}/boat/profile) automatisk på tværs af dine enheder, så snart der er internetforbindelse. Dataene er strengt begrænset til din egen konto (samt administratorens adgang til at godkende gratis adgangsanmodninger).',
          '4.3 Vejrdata (Open-Meteo): Hvis lokal vindvisning er aktiv, sender appen dine afrundede GPS-koordinater (4 decimaler) til Open-Meteo (api.open-meteo.com) uden bruger-ID for at hente aktuelle model-vinddata. Brug af vejrdata er underlagt Open-Meteos tilgængelighed og vilkår.',
          '4.4 Søkort (OpenSeaMap), eksport & sletning af konto: Når du ser en rute i OpenSeaMap-visningen eller åbner linket til OpenSeaMap, henter din browser søkort- og sømærkefliser fra OpenStreetMap (tile.openstreetmap.org) og OpenSeaMap (tiles.openseamap.org / map.openseamap.org) uden bruger-ID, underlagt deres respektive vilkår. Eksport til GPX/CSV og visning/deling af Stævne-/Sikkerhedsseddel sker lokalt på din enhed. Du kan til enhver tid slette din konto og alle cloud-synkroniserede Race Log-, båd- og GPS-data direkte i appen under Indstillinger → Konto → Slet konto & cloud-data.',
          '4.5 Ingen reklamecookies eller sporing: YachtRacing Timer bruger ingen reklamecookies, tracking-pixels eller adfærdsanalyse.',
        ],
      },
      {
        num: '5.',
        title: 'Intellektuelle ejendomsrettigheder',
        paragraphs: [
          '5.1 Rettigheder til tjenesten: Al ret til YachtRacing Timer, herunder kildekode, design, grafik, ikoner, varemærker og dokumentation, tilhører Yachtracing.dk eller dets licensgivere.',
          '5.2 Softwarebeskyttelse: Appen og dens kildekode er beskyttet efter dansk ophavsretslov, herunder som edb-program. Kopiering, distribution eller ændring af appens kode uden udtrykkelig tilladelse er ikke tilladt.',
          '5.3 Brugerlicens: Du får en begrænset, ikke-eksklusiv, tilbagekaldelig og ikke-overdragelig ret til at bruge appen til dens tilsigtede formål.',
        ],
      },
      {
        num: '6.',
        title: 'Ansvarsbegrænsning & Tab af data',
        paragraphs: [
          '6.1 Begrænsning: Så vidt det er tilladt efter dansk ret, herunder ufravigelige forbrugerbeskyttelsesregler, er Yachtracing.dk ikke ansvarlig for direkte eller indirekte tab, følgeskader, driftstab, mistede resultater eller tab af data, som opstår i forbindelse med brugen af eller manglende adgang til tjenesten.',
          '6.2 Tab af data: Da dine sejladser, indstillinger og GPS-ruter udelukkende lagres lokalt i browseren/appens lager, fraskrives ethvert ansvar for tab af data som følge af browseropdateringer, rydning af webdata/cache, enhedsfejl, batterisvigt, afinstallation eller manglende backup.',
          '6.3 Ufravigelige regler: Intet i disse vilkår begrænser ansvar, som ikke kan fraskrives efter ufravigelig dansk lovgivning, herunder ansvar for forsætlige eller groft uagtsomme handlinger.',
        ],
      },
      {
        num: '7.',
        title: 'Ansvarsfraskrivelse – Ikke navigation, sikkerhedsudstyr eller officiel tid',
        paragraphs: [
          '7.1 Ingen garanti for sejladsresultater eller regelopslag: YachtRacing Timer er alene et uofficielt hjælpemiddel til tidsregistrering og logning. Appen yder ingen garanti for sejladsresultater, officielle racetider eller overensstemmelse med World Sailing RRS. Start Guide er udelukkende en forenklet huskeseddel og erstatter aldrig officielle kapsejladsregler, søvejsregler (COLREGs), indbydelse (NoR) eller sejladsbestemmelser (SI). Endelig tidstagning, startsignaler og resultatfastsættelse påhviler altid racekomitéen og dommerbåden.',
          '7.2 Ikke navigationsinstrument, søkort eller redningsudstyr: Tidspræcision afhænger af enhedens ur, browser og strømstyring. GPS-funktioner (herunder Startlinje-ping, som måler til telefonen i cockpittet og ikke til bådens stævn, beregnet afstand/ETA, OCS-advarsel, Live SOG/COG, OpenSeaMap-visning, GPS-rutesporing og MOB-funktionen) afhænger af enhedens GPS-chip, signalforhold og batteri og kan være behæftet med væsentlig usikkerhed. Appen er IKKE en navigationsapp og må aldrig erstatte officielle søkort, bådens instrumenter eller dommerbådens skøn om tyvstart (OCS). MOB-knappen er kun et supplerende cockpit-hjælpemiddel og er ikke certificeret rednings- eller nødudstyr (erstatter aldrig plotter-MOB, VHF/DSC kanal 16, AIS SART eller EPIRB/PLB). Lokal vindvisning er vejrprognose-/modeldata (Open-Meteo) og ikke lokal mastetop-måling. Appen kontrollerer heller ikke gyldigheden af brugerindtastede målebreve, radiodata eller sikkerhedsudstyr under Min båd / Stævne-/Sikkerhedsseddel.',
          '7.3 Brug på eget ansvar: Anvendelse af appen under sejlads sker på eget ansvar. Skipper og besætning er selv ansvarlige for sikker sejlads, behørigt udkig, overholdelse af søvejsregler og at undgå distraktion på vandet.',
        ],
      },
      {
        num: '8.',
        title: 'Ændringer i vilkår og betingelser',
        paragraphs: [
          'Vi forbeholder os retten til at opdatere og ændre disse vilkår. Væsentlige ændringer vil blive meddelt i appen med rimeligt varsel, inden de træder i kraft. Fortsætter du med at bruge tjenesten efter ikrafttrædelsen, anses du for at have accepteret de opdaterede vilkår. Hvis du ikke kan acceptere ændringerne, skal du ophøre med at bruge tjenesten.',
        ],
      },
      {
        num: '9.',
        title: 'Gældende lov & Tvister',
        paragraphs: [
          '9.1 Gældende ret: Disse vilkår er underlagt dansk ret uden hensyn til internationale lovvalgsregler.',
          '9.2 Værneting: Eventuelle tvister skal søges løst i mindelighed. Opnås enighed ikke, indbringes sagen for de danske domstole med Retten i Sønderborg som første instans, medmindre ufravigelige forbrugerregler giver forbrugeren ret til at anlægge sag ved sit eget hjemting.',
          '9.3 Forbrugerklage: Hvis du er forbruger, kan du desuden indbringe en klage for Center for Klageløsning / Forbrugerklagenævnet (Nævnenes Hus) eller den relevante nationale forbrugerklageinstans i dit bopælsland, hvis betingelserne herfor er opfyldt.',
        ],
      },
      {
        num: '10.',
        title: 'Kontakt & Sprogversioner',
        paragraphs: [
          'Har du spørgsmål til disse vilkår, dine lokale data eller ønsker du gratis adgang, kan du kontakte udbyderen direkte eller finde yderligere oplysninger på www.yachtracing.dk. Ved eventuel fortolkningstvivl mellem den danske, engelske og tyske udgave af disse vilkår har den danske udgave forrang.',
        ],
        showContactLink: true,
      },
    ],
  },

  en: {
    title: 'Terms, Data & Privacy',
    lastUpdated: 'Last updated: December 4, 2026',
    closeLabel: 'Close',
    sections: [
      {
        num: '1.',
        title: 'About YachtRacing Timer',
        paragraphs: [
          'YachtRacing Timer is a digital service (web app / PWA) designed to help sailors time race starts, manage countdown intervals, ping start lines, monitor post-start SOG/COG, mark a temporary MOB position, and log races, boat details, and GPS tracks. The service is provided by Yachtracing.dk (see contact details in Section 10).',
          'By installing, accessing, or using YachtRacing Timer, you agree to these terms. If you do not agree, please discontinue use of the service.',
        ],
      },
      {
        num: '2.',
        title: 'Use of the Service & Access',
        paragraphs: [
          '2.1 Free Trial & Access: New users generally receive a free trial period (e.g., 30 days), after which continued access requires a verified user account (Google or email) approved by the administrator. Access is granted free of charge upon in-app request or email inquiry without any guarantee of uptime or continued availability.',
          '2.2 Permitted Use: You may use the app solely for lawful purposes consistent with sailing race timing and logging. You must not attempt to bypass access controls, reverse-engineer the app, or interfere with the service infrastructure.',
          '2.3 Availability: The service is provided "as is" and "as available". Uninterrupted operation is not guaranteed, and features may be modified or removed without prior notice where reasonably justified by technical, operational, or abuse-prevention reasons.',
        ],
      },
      {
        num: '3.',
        title: 'User Content & Backups',
        paragraphs: [
          '3.1 Ownership: You retain full rights to any content you enter or record in the app (such as Race Log entries, results, wind notes, and sailed GPS tracks).',
          '3.2 Backups: Because YachtRacing Timer operates offline-first and stores your data locally on your device, you are solely responsible for backing up important records, for example by exporting CSV and GPX files.',
          '3.3 Content Responsibility: You must not record content that infringes third-party rights or is unlawful or offensive, and you are responsible for the accuracy of your entries.',
        ],
      },
      {
        num: '4.',
        title: 'Data, Privacy & Third Parties (GDPR)',
        paragraphs: [
          '4.1 Local Browser Storage (localStorage): The app can be used without an account during the free trial. By default, the following data is stored locally on your device: timer, audio, screen, SOG/COG, and MOB preferences, optional boat, radio (VHF/MMSI/AIS), and certificate profile ("My Boat"), Race Log entries, start-line GPS pings, any active locked MOB position, recorded race GPS tracks/speeds, cached local wind readings, trial start timestamp, and local account cache.',
          '4.2 User Account, Email Verification & Cloud Sync (Google Firebase): If you sign in with Google or email and password (with mandatory email verification), your email address, optional boat/sailor name, trial start timestamp, and approval status are stored in Google Firebase Authentication and Cloud Firestore (/users/{uid}). Once verified, your Race Log entries and attached GPS tracks (/users/{uid}/races/{raceId}) as well as your My Boat profile (/users/{uid}/boat/profile) sync automatically across your devices whenever online. Access is restricted strictly to your authenticated account (plus admin approval of free access requests).',
          '4.3 Weather Data (Open-Meteo): When local wind telemetry is active, the app sends your rounded GPS coordinates (4 decimal places) without any user identifier to Open-Meteo (api.open-meteo.com) to fetch current model wind conditions.',
          '4.4 Nautical Charts (OpenSeaMap), Exports & Account Deletion: When viewing a track in the OpenSeaMap tab or opening the OpenSeaMap link, your browser requests chart and seamark tiles from OpenStreetMap (tile.openstreetmap.org) and OpenSeaMap (tiles.openseamap.org / map.openseamap.org) without any user identifier, subject to their respective terms. CSV/GPX exports and the Race & Safety Card run locally on your device. You can permanently delete your account and all cloud-synced Race Log, boat, and GPS records anytime inside Settings → Account → Delete account & cloud data.',
          '4.5 No Advertising Cookies or Tracking: YachtRacing Timer uses zero ad cookies, tracking pixels, or behavioral analytics.',
        ],
      },
      {
        num: '5.',
        title: 'Intellectual Property',
        paragraphs: [
          '5.1 Ownership: All rights in YachtRacing Timer, including source code, UI design, graphics, trademarks, and documentation, belong to Yachtracing.dk or its licensors.',
          '5.2 Software Protection: The app and its source code are protected under Danish copyright law as computer software. Unauthorized copying, distribution, or modification is prohibited.',
          '5.3 User License: You are granted a limited, non-exclusive, revocable, non-transferable license to use the app for its intended purpose.',
        ],
      },
      {
        num: '6.',
        title: 'Limitation of Liability & Loss of Data',
        paragraphs: [
          '6.1 Limitation: To the fullest extent permitted by Danish law and mandatory consumer protection rules, Yachtracing.dk is not liable for direct or indirect losses, consequential damages, loss of profits, lost race results, or loss of data arising from your use of or inability to use the service.',
          '6.2 Data Loss: Because race logs, settings, and GPS tracks are stored locally in browser/device storage, all liability for data loss caused by browser updates, clearing site data/cache, device failure, battery loss, app removal, or lack of backups is expressly disclaimed.',
          '6.3 Mandatory Law: Nothing in these terms limits liability that cannot be excluded under mandatory Danish law, including liability for intent or gross negligence.',
        ],
      },
      {
        num: '7.',
        title: 'Disclaimer — Not Navigation, Safety Equipment, or Official Timing',
        paragraphs: [
          '7.1 No Official Timing or Rules Guarantee: YachtRacing Timer is an unofficial timing and logging aid. It provides no guarantee of race results, official elapsed times, or compliance with World Sailing RRS. Start Guide is only a simplified quick-reference and never replaces official racing rules, COLREGs, Notice of Race, or Sailing Instructions. Official timing, signals, and scoring always rest solely with the race committee.',
          '7.2 Not a Navigation App, Chart, or Certified Safety Equipment: Countdown precision depends on device clock stability, browser performance, and power-saving modes. GPS features (Start Line Ping, which measures to the phone in the cockpit rather than the bow, distance/ETA, OCS warnings, Live SOG/COG, OpenSeaMap chart tiles, route tracking, and the MOB button) depend on device GPS hardware, reception, and battery and carry inherent inaccuracy. This app is NOT a navigation app and must never replace official nautical charts, boat instruments, or the race committee’s OCS call. The MOB button is strictly a supplemental cockpit aid and is not certified lifesaving or distress equipment (never replaces a dedicated chartplotter MOB, VHF/DSC Ch 16, AIS SART, or EPIRB/PLB). Local wind relies on Open-Meteo weather model data rather than masthead sensors, and the app does not verify the validity of certificates, radio details, or safety gear entered under My Boat / Race & Safety Card.',
          '7.3 Use at Your Own Risk: Using the app on the water is entirely at your own risk. Skipper and crew remain solely responsible for vessel safety, proper lookout, COLREGs compliance, and avoiding distraction.',
        ],
      },
      {
        num: '8.',
        title: 'Changes to These Terms',
        paragraphs: [
          'We reserve the right to update these terms. Material changes will be communicated inside the app with reasonable notice before taking effect. Continued use after changes take effect constitutes acceptance; if you do not agree, stop using the service.',
        ],
      },
      {
        num: '9.',
        title: 'Governing Law & Disputes',
        paragraphs: [
          '9.1 Governing Law: These terms are governed by the laws of Denmark, excluding conflict-of-law rules.',
          '9.2 Jurisdiction: Disputes should first be sought resolved amicably. Failing agreement, disputes shall be brought before the Danish courts with the Court of Sønderborg (Retten i Sønderborg) as court of first instance, unless mandatory consumer laws grant you the right to sue in your home jurisdiction.',
          '9.3 Consumer Complaints: Consumers may also submit complaints to the Danish Center for Klageløsning / Consumer Complaints Board or the competent national consumer authority where eligible.',
        ],
      },
      {
        num: '10.',
        title: 'Contact & Language Precedence',
        paragraphs: [
          'For questions about these terms, your local data, or to request free access, please contact the publisher directly or visit www.yachtracing.dk for further information. In the event of any discrepancy between the Danish, English, and German versions, the Danish version prevails.',
        ],
        showContactLink: true,
      },
    ],
  },

  de: {
    title: 'Bedingungen, Datenschutz & Haftung',
    lastUpdated: 'Stand: 4. Dezember 2026',
    closeLabel: 'Schließen',
    sections: [
      {
        num: '1.',
        title: 'Über YachtRacing Timer',
        paragraphs: [
          'YachtRacing Timer ist ein digitaler Dienst (Web-App / PWA) zur Unterstützung von Seglern bei Startzeit-Countdowns, Zeitintervallen, Startlinien-Pings, SOG/COG-Anzeige nach dem Start, temporärer MOB-Positionsmarkierung sowie dem Protokollieren von Wettfahrten, Bootsdaten und GPS-Tracks. Anbieter ist Yachtracing.dk (Kontaktdaten in Abschnitt 10).',
          'Mit Installation, Aufruf oder Nutzung von YachtRacing Timer akzeptierst du diese Bedingungen. Wenn du nicht einverstanden bist, nutze den Dienst bitte nicht.',
        ],
      },
      {
        num: '2.',
        title: 'Nutzung des Dienstes & Zugang',
        paragraphs: [
          '2.1 Testphase & Zugang: Neue Nutzer erhalten grundsätzlich eine kostenlose Testphase (z. B. 30 Tage); danach erfordert der weitere Zugang ein bestätigtes Benutzerkonto (Google oder E-Mail), das vom Administrator freigegeben wurde. Der Zugang wird auf Anfrage in der App oder per E-Mail kostenlos gewährt – ohne Garantie für Verfügbarkeit oder dauerhaften Betrieb.',
          '2.2 Zulässige Nutzung: Der Dienst darf nur zu rechtmäßigen Zwecken für Zeitnahme und Logbuchführung beim Segeln genutzt werden. Das Umgehen von Zugangskontrollen, Reverse Engineering oder Stören der Infrastruktur ist untersagt.',
          '2.3 Verfügbarkeit: Der Dienst wird „wie besehen“ und „wie verfügbar“ bereitgestellt. Ein unterbrechungsfreier Betrieb wird nicht garantiert; Funktionen können aus technischen, betrieblichen Gründen oder bei Missbrauch ohne Vorankündigung geändert oder entfernt werden.',
        ],
      },
      {
        num: '3.',
        title: 'Nutzerinhalte & Backups',
        paragraphs: [
          '3.1 Deine Inhalte: Du behältst sämtliche Rechte an den von dir eingegebenen oder aufgezeichneten Daten (z. B. Regattalog, Ergebnisse, Windnotizen und gesegelte GPS-Tracks).',
          '3.2 Eigene Datensicherung: Da die App offline-fähig ist und Daten lokal auf deinem Gerät speichert, bist du selbst für regelmäßige Backups verantwortlich (z. B. über CSV- und GPX-Export).',
          '3.3 Verantwortung: Du darfst keine rechtswidrigen, beleidigenden oder Rechte Dritter verletzenden Inhalte erfassen und trägst die Verantwortung für die Richtigkeit deiner Angaben.',
        ],
      },
      {
        num: '4.',
        title: 'Daten, Datenschutz & Drittanbieter (DSGVO)',
        paragraphs: [
          '4.1 Lokale Speicherung (localStorage): Die App lässt sich während der Testphase ohne Benutzerkonto nutzen. Standardmäßig werden lokal auf deinem Gerät gespeichert: Timer-, Ton-, Display-, SOG/COG- und MOB-Einstellungen, optionale Boots-, Funk- (VHF/MMSI/AIS) und Messbriefdaten („Mein Boot“), Regattalog-Einträge, Startlinien-Pings, eine ggf. aktive gesperrte MOB-Position, aufgezeichnete GPS-Tracks/Geschwindigkeiten, zwischengespeicherte Windwerte, Beginn der Testphase sowie lokaler Kontostatus.',
          '4.2 Benutzerkonto, E-Mail-Bestätigung & Cloud-Sync (Google Firebase): Wenn du dich mit Google oder E-Mail & Passwort (mit verpflichtender E-Mail-Bestätigung) anmeldest, werden deine E-Mail-Adresse, optionaler Name/Bootsname, Beginn der Testphase und Freigabestatus in Google Firebase Authentication und Cloud Firestore (/users/{uid}) gespeichert. Nach Bestätigung werden dein Regattalog samt verknüpften GPS-Tracks (/users/{uid}/races/{raceId}) sowie dein Mein-Boot-Profil (/users/{uid}/boat/profile) automatisch geräteübergreifend synchronisiert, sobald eine Verbindung besteht. Der Zugriff ist streng auf dein Konto beschränkt (sowie auf die Admin-Freigabe kostenloser Zugangsanfragen).',
          '4.3 Wetterdaten (Open-Meteo): Bei aktiver Lokalwind-Anzeige sendet die App auf 4 Nachkommastellen gerundete GPS-Koordinaten ohne Nutzer-ID an Open-Meteo (api.open-meteo.com), um aktuelle Modell-Windwerte abzurufen.',
          '4.4 Seekarten (OpenSeaMap), Exporte & Kontolöschung: Beim Öffnen der OpenSeaMap-Ansicht oder des OpenSeaMap-Links lädt dein Browser Karten- und Seezeichen-Kacheln von OpenStreetMap (tile.openstreetmap.org) und OpenSeaMap (tiles.openseamap.org / map.openseamap.org) ohne Nutzerkennung (es gelten deren jeweilige Nutzungsbedingungen). CSV-/GPX-Exporte und die Regatta-/Sicherheitskarte laufen lokal auf deinem Gerät. Du kannst dein Konto samt allen in der Cloud synchronisierten Regattalog-, Boots- und GPS-Daten jederzeit unter Einstellungen → Konto → Konto & Cloud-Daten löschen dauerhaft entfernen.',
          '4.5 Keine Werbe-Cookies oder Tracking: YachtRacing Timer verwendet keinerlei Werbe-Cookies, Tracking-Pixel oder Nutzungsanalyse.',
        ],
      },
      {
        num: '5.',
        title: 'Geistiges Eigentum',
        paragraphs: [
          '5.1 Rechte am Dienst: Alle Rechte an YachtRacing Timer, einschließlich Quellcode, Design, Grafiken, Marken und Dokumentation, liegen bei Yachtracing.dk oder seinen Lizenzgebern.',
          '5.2 Urheberrechtsschutz: Die App und ihr Quellcode sind nach dänischem Urheberrecht als Computerprogramm geschützt. Unbefugtes Kopieren, Verbreiten oder Verändern ist untersagt.',
          '5.3 Nutzungsrecht: Du erhältst ein beschränktes, nicht-ausschließliches, widerrufliches und nicht übertragbares Nutzungsrecht für den vorgesehenen Zweck.',
        ],
      },
      {
        num: '6.',
        title: 'Haftungsbeschränkung & Datenverlust',
        paragraphs: [
          '6.1 Haftungsbeschränkung: Soweit nach dänischem Recht und zwingendem Verbraucherschutzrecht zulässig, haftet Yachtracing.dk nicht für direkte oder indirekte Schäden, Folgeschäden, entgangenen Gewinn, Wettfahrtergebnisse oder Datenverlust im Zusammenhang mit der Nutzung oder Nichtverfügbarkeit der App.',
          '6.2 Datenverlust: Da Einträge, Einstellungen und GPS-Tracks ausschließlich lokal im Browser-/Gerätespeicher abgelegt werden, wird jegliche Haftung für Datenverlust infolge von Browser-Updates, Löschen von Webdaten/Cache, Gerätedefekten, Akkuausfall, Deinstallation oder fehlendem Backup ausgeschlossen.',
          '6.3 Zwingendes Recht: Unberührt bleibt eine Haftung für Vorsatz, grobe Fahrlässigkeit oder Ansprüche, die nach zwingendem dänischem Recht nicht ausgeschlossen werden können.',
        ],
      },
      {
        num: '7.',
        title: 'Haftungsausschluss – Keine Navigation, Sicherheitsausrüstung oder offizielle Zeit',
        paragraphs: [
          '7.1 Keine Gewähr für Ergebnisse oder Regelübersicht: YachtRacing Timer ist ein inoffizielles Hilfsmittel für Zeitnahme und Logbuch. Es besteht keine Gewähr für Ergebnisse, offizielle Laufzeiten oder Konformität mit den World Sailing Wettfahrtregeln (WR/RRS). Der Start Guide ist nur eine vereinfachte Gedächtnisstütze und ersetzt niemals offizielle Wettfahrtregeln, KVR, Ausschreibung (NoR) oder Segelanweisungen (SI). Maßgeblich sind stets die Signale und Entscheidungen der Wettfahrtleitung.',
          '7.2 Kein Navigationsinstrument, Seekarte oder Rettungsgerät: Die Zeitgenauigkeit hängt von Geräteuhr, Browserleistung und Energiesparmodi ab. GPS-Funktionen (Startlinien-Ping, der zum Handy im Cockpit statt zum Bug misst, Distanz/ETA, OCS-Warnung, Live-SOG/COG, OpenSeaMap-Seekarten, Track-Aufzeichnung und die MOB-Taste) hängen vom GPS-Empfänger, Empfang und Akku ab und können erheblich abweichen. Diese App ist KEINE Navigations-App und darf niemals amtliche Seekarten, Bordinstrumente oder die OCS-Entscheidung des Startschiffs ersetzen. Die MOB-Taste ist lediglich ein ergänzendes Cockpit-Hilfsmittel und keine zertifizierte Rettungs- oder Notfallausrüstung (ersetzt niemals Kartenplotter-MOB, UKW/DSC Kanal 16, AIS SART oder EPIRB/PLB). Lokalwind basiert auf Open-Meteo-Wettermodellen statt Masttopp-Sensoren; zudem prüft die App nicht die Gültigkeit selbst eingetragener Messbrief-, Funk- oder Sicherheitsdaten unter Mein Boot / Regatta- & Sicherheitskarte.',
          '7.3 Nutzung auf eigene Gefahr: Die Nutzung auf dem Wasser erfolgt auf eigene Gefahr. Schiffsführer und Crew bleiben allein verantwortlich für Sicherheit, Ausguck, Einhaltung der KVR und Vermeidung von Ablenkung.',
        ],
      },
      {
        num: '8.',
        title: 'Änderungen dieser Bedingungen',
        paragraphs: [
          'Wir behalten uns vor, diese Bedingungen zu ändern. Wesentliche Änderungen werden rechtzeitig in der App angekündigt. Bei fortgesetzter Nutzung nach Inkrafttreten gelten die geänderten Bedingungen als angenommen; andernfalls ist die Nutzung einzustellen.',
        ],
      },
      {
        num: '9.',
        title: 'Anwendbares Recht & Gerichtsstand',
        paragraphs: [
          '9.1 Anwendbares Recht: Es gilt dänisches Recht unter Ausschluss des Kollisionsrechts.',
          '9.2 Gerichtsstand: Streitigkeiten sollen zunächst einvernehmlich beigelegt werden. Kommt keine Einigung zustande, sind die dänischen Gerichte mit dem Gericht in Sønderborg (Retten i Sønderborg) als erster Instanz zuständig, sofern zwingende Verbraucherschutzvorschriften keinen Gerichtsstand am Wohnsitz des Verbrauchers begründen.',
          '9.3 Verbraucherbeschwerden: Verbraucher können sich zudem an das dänische Center for Klageløsning / Forbrugerklagenævnet oder die zuständige nationale Verbraucherschlichtungsstelle wenden, sofern die Voraussetzungen erfüllt sind.',
        ],
      },
      {
        num: '10.',
        title: 'Kontakt & Sprachfassung',
        paragraphs: [
          'Bei Fragen zu diesen Bedingungen, deinen lokalen Daten oder für einen kostenlosen Zugang wende dich direkt an den Anbieter oder besuche www.yachtracing.dk für weitere Informationen. Bei Auslegungsunterschieden zwischen der dänischen, englischen und deutschen Fassung ist die dänische Fassung maßgeblich.',
        ],
        showContactLink: true,
      },
    ],
  },
};
