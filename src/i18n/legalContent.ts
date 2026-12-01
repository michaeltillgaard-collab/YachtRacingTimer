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
    lastUpdated: 'Sidst opdateret: 1. december 2026',
    closeLabel: 'Luk',
    sections: [
      {
        num: '1.',
        title: 'Om YachtRacing Timer',
        paragraphs: [
          'YachtRacing Timer er en digital tjeneste (webapp/PWA), der hjælper sejlere med at registrere starttider, håndtere tidsintervaller under kapsejlads, pinge startlinjer og logge sejladser samt GPS-ruter. Tjenesten stilles til rådighed af Michael Tillgaard (kontaktoplysninger fremgår af afsnit 10).',
          'Ved at installere, tilgå eller bruge YachtRacing Timer accepterer du disse vilkår og betingelser. Hvis du ikke accepterer vilkårene, skal du undlade at bruge tjenesten.',
        ],
      },
      {
        num: '2.',
        title: 'Brug af tjenesten & Licens',
        paragraphs: [
          '2.1 Licens og prøveperiode: Nye enheder tilbydes som udgangspunkt en gratis prøveperiode (f.eks. 30 dage), hvorefter adgangen kan begrænses, medmindre der indtastes en gyldig licenskode. Licenser stilles gratis til rådighed efter henvendelse pr. e-mail og gives uden garanti for oppetid eller fortsat adgang.',
          '2.2 Tilladt brug: Tjenesten må kun bruges til lovlige formål og i overensstemmelse med dens tilsigtede anvendelse (tidsregistrering og logning under sejlads). Du må ikke forsøge at omgå licensmekanismer, reverse-engineere appen eller skade tjenestens infrastruktur eller andre brugeres adgang.',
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
          '4.1 Lokal lagring i browseren (localStorage): Appen kan bruges helt uden brugerkonto. Som udgangspunkt gemmes følgende data lokalt på din enhed: timer- og visningsindstillinger (lyd, vibration, sprog, tema, enheder), valgfrie båd- og målebrevsdata ("Min båd"), Race Log-opslag, pingede startlinjekoordinater, optagede GPS-sejlruter og hastigheder, cachede vinddata samt starttidspunkt for prøveperiode og lokal konto-/licensstatus (ved licenskode gemmes udelukkende en kryptografisk hashværdi).',
          '4.2 Valgfri brugerkonto, e-mailbekræftelse & Cloud-synkronisering (Google Firebase): Hvis du vælger at logge ind med Google eller e-mail og adgangskode (med obligatorisk e-mailbekræftelse), behandles din e-mailadresse, dit valgfrie navn/bådnavn, din prøveperiodes starttidspunkt og licensstatus i Google Firebase Authentication og Cloud Firestore (/users/{uid}). Når din e-mail er bekræftet, synkroniseres dine Race Log-opslag og tilknyttede GPS-ruter (/users/{uid}/races/{raceId}) automatisk på tværs af dine enheder, så snart der er internetforbindelse. Dataene er strengt begrænset til din egen konto (samt administratorens adgang til at godkende gratis licensanmodninger).',
          '4.3 Vejrdata (Open-Meteo): Hvis lokal vindvisning er aktiv, sender appen dine afrundede GPS-koordinater (4 decimaler) til Open-Meteo (api.open-meteo.com) uden bruger-ID for at hente aktuelle vinddata. Brug af vejrdata er underlagt Open-Meteos tilgængelighed og vilkår.',
          '4.4 Søkort (OpenSeaMap), eksport & sletning af konto: Når du ser en rute i OpenSeaMap-visningen eller åbner linket til OpenSeaMap, henter din browser søkort- og sømærkefliser fra OpenStreetMap (tile.openstreetmap.org) og OpenSeaMap (tiles.openseamap.org / map.openseamap.org) uden bruger-ID, underlagt deres respektive vilkår. Eksport til GPX/CSV sker lokalt. Du kan til enhver tid slette din konto og alle cloud-synkroniserede Race Log- og GPS-data direkte i appen under Indstillinger → Konto → Slet konto & cloud-data.',
          '4.5 Ingen reklamecookies eller sporing: YachtRacing Timer bruger ingen reklamecookies, tracking-pixels eller adfærdsanalyse.',
        ],
      },
      {
        num: '5.',
        title: 'Intellektuelle ejendomsrettigheder',
        paragraphs: [
          '5.1 Rettigheder til tjenesten: Al ret til YachtRacing Timer, herunder kildekode, design, grafik, ikoner, varemærker og dokumentation, tilhører Michael Tillgaard eller dennes licensgivere.',
          '5.2 Softwarebeskyttelse: Appen og dens kildekode er beskyttet efter dansk ophavsretslov, herunder som edb-program. Kopiering, distribution eller ændring af appens kode uden udtrykkelig tilladelse er ikke tilladt.',
          '5.3 Brugerlicens: Du får en begrænset, ikke-eksklusiv, tilbagekaldelig og ikke-overdragelig ret til at bruge appen til dens tilsigtede formål.',
        ],
      },
      {
        num: '6.',
        title: 'Ansvarsbegrænsning & Tab af data',
        paragraphs: [
          '6.1 Begrænsning: Så vidt det er tilladt efter dansk ret, herunder ufravigelige forbrugerbeskyttelsesregler, er Michael Tillgaard ikke ansvarlig for direkte eller indirekte tab, følgeskader, driftstab, mistede resultater eller tab af data, som opstår i forbindelse med brugen af eller manglende adgang til tjenesten.',
          '6.2 Tab af data: Da dine sejladser, indstillinger og GPS-ruter udelukkende lagres lokalt i browseren/appens lager, fraskrives ethvert ansvar for tab af data som følge af browseropdateringer, rydning af webdata/cache, enhedsfejl, batterisvigt, afinstallation eller manglende backup.',
          '6.3 Ufravigelige regler: Intet i disse vilkår begrænser ansvar, som ikke kan fraskrives efter ufravigelig dansk lovgivning, herunder ansvar for forsætlige eller groft uagtsomme handlinger.',
        ],
      },
      {
        num: '7.',
        title: 'Ansvarsfraskrivelse – Sejlads, GPS & Regler',
        paragraphs: [
          '7.1 Ingen garanti for sejladsresultater: YachtRacing Timer er alene et uofficielt hjælpemiddel til tidsregistrering og logning. Appen yder ingen garanti for sejladsresultater, officielle racetider eller overensstemmelse med specifikke kapsejladsregler (World Sailing RRS). Endelig tidstagning, startsignaler og resultatfastsættelse påhviler altid den ansvarlige racekomité og dommerbåd.',
          '7.2 Nøjagtighed og GPS-forbehold: Tidspræcision afhænger af enhedens ur, browserens ydeevne og dvaletilstand. GPS-funktioner (herunder Startlinje-ping, beregnet afstand/ETA, OCS-advarsel og GPS-rutesporing) afhænger af enhedens GPS-chip, signalforhold og bevægelse og kan være behæftet med væsentlig usikkerhed. Appen må aldrig anvendes som navigationsinstrument eller erstatte søkort, bådens instrumenter eller dommerbådens skøn om tyvstart (OCS).',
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
          'Har du spørgsmål til disse vilkår, dine lokale data eller ønsker du en gratis licens, kan du kontakte udbyderen direkte. Ved eventuel fortolkningstvivl mellem den danske, engelske og tyske udgave af disse vilkår har den danske udgave forrang.',
        ],
        showContactLink: true,
      },
    ],
  },

  en: {
    title: 'Terms, Data & Privacy',
    lastUpdated: 'Last updated: December 1, 2026',
    closeLabel: 'Close',
    sections: [
      {
        num: '1.',
        title: 'About YachtRacing Timer',
        paragraphs: [
          'YachtRacing Timer is a digital service (web app / PWA) designed to help sailors time race starts, manage countdown intervals, ping start lines, and log races and GPS tracks. The service is provided by Michael Tillgaard (see contact details in Section 10).',
          'By installing, accessing, or using YachtRacing Timer, you agree to these terms. If you do not agree, please discontinue use of the service.',
        ],
      },
      {
        num: '2.',
        title: 'Use of the Service & License',
        paragraphs: [
          '2.1 License & Free Trial: New devices generally receive a free trial period (e.g., 30 days), after which access may be limited unless a valid license code is entered. Licenses are issued free of charge upon email request without any guarantee of uptime or continued availability.',
          '2.2 Permitted Use: You may use the app solely for lawful purposes consistent with sailing race timing and logging. You must not attempt to bypass licensing checks, reverse-engineer the app, or interfere with the service infrastructure.',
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
          '4.1 Local Browser Storage (localStorage): The app can be used without an account. By default, the following data is stored locally on your device: timer and display preferences (sound, vibration, language, theme, units), optional boat and certificate profile ("My Boat"), Race Log entries, start-line GPS pings, recorded race GPS tracks/speeds, cached local wind readings, trial start timestamp, and local license/account cache (license codes store only a cryptographic hash, never plaintext).',
          '4.2 Optional User Account, Email Verification & Cloud Sync (Google Firebase): If you choose to sign in with Google or email and password (with mandatory email verification), your email address, optional boat/sailor name, trial start timestamp, and license approval status are stored in Google Firebase Authentication and Cloud Firestore (/users/{uid}). Once verified, your Race Log entries and attached GPS tracks (/users/{uid}/races/{raceId}) sync automatically across your devices whenever online. Access is restricted strictly to your authenticated account (plus admin approval of free license requests).',
          '4.3 Weather Data (Open-Meteo): When local wind telemetry is active, the app sends your rounded GPS coordinates (4 decimal places) without any user identifier to Open-Meteo (api.open-meteo.com) to fetch current wind conditions.',
          '4.4 Nautical Charts (OpenSeaMap), Exports & Account Deletion: When viewing a track in the OpenSeaMap tab or opening the OpenSeaMap link, your browser requests chart and seamark tiles from OpenStreetMap (tile.openstreetmap.org) and OpenSeaMap (tiles.openseamap.org / map.openseamap.org) without any user identifier, subject to their respective terms. CSV/GPX exports run locally. You can permanently delete your account and all cloud-synced Race Log & GPS records anytime inside Settings → Account → Delete account & cloud data.',
          '4.5 No Advertising Cookies or Tracking: YachtRacing Timer uses zero ad cookies, tracking pixels, or behavioral analytics.',
        ],
      },
      {
        num: '5.',
        title: 'Intellectual Property',
        paragraphs: [
          '5.1 Ownership: All rights in YachtRacing Timer, including source code, UI design, graphics, trademarks, and documentation, belong to Michael Tillgaard or his licensors.',
          '5.2 Software Protection: The app and its source code are protected under Danish copyright law as computer software. Unauthorized copying, distribution, or modification is prohibited.',
          '5.3 User License: You are granted a limited, non-exclusive, revocable, non-transferable license to use the app for its intended purpose.',
        ],
      },
      {
        num: '6.',
        title: 'Limitation of Liability & Loss of Data',
        paragraphs: [
          '6.1 Limitation: To the fullest extent permitted by Danish law and mandatory consumer protection rules, Michael Tillgaard is not liable for direct or indirect losses, consequential damages, loss of profits, lost race results, or loss of data arising from your use of or inability to use the service.',
          '6.2 Data Loss: Because race logs, settings, and GPS tracks are stored locally in browser/device storage, all liability for data loss caused by browser updates, clearing site data/cache, device failure, battery loss, app removal, or lack of backups is expressly disclaimed.',
          '6.3 Mandatory Law: Nothing in these terms limits liability that cannot be excluded under mandatory Danish law, including liability for intent or gross negligence.',
        ],
      },
      {
        num: '7.',
        title: 'Sailing, GPS & Racing Rules Disclaimer',
        paragraphs: [
          '7.1 No Official Timing Guarantee: YachtRacing Timer is an unofficial timing and logging aid. It provides no guarantee of race results, official elapsed times, or compliance with World Sailing Racing Rules of Sailing (RRS). Official timing, signals, and scoring always rest solely with the race committee.',
          '7.2 Timing & GPS Accuracy: Countdown precision depends on device clock stability, browser performance, and power-saving modes. GPS features (Start Line Ping, distance/ETA, OCS warnings, and GPS route tracking) depend on device GPS hardware and reception and carry inherent inaccuracy. Never use this app as a primary navigation tool or rely on it instead of nautical charts, boat instruments, or the race committee’s OCS call.',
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
          'For questions about these terms, your local data, or to request a free license, please contact the publisher directly. In the event of any discrepancy between the Danish, English, and German versions, the Danish version prevails.',
        ],
        showContactLink: true,
      },
    ],
  },

  de: {
    title: 'Bedingungen, Datenschutz & Haftung',
    lastUpdated: 'Stand: 1. Dezember 2026',
    closeLabel: 'Schließen',
    sections: [
      {
        num: '1.',
        title: 'Über YachtRacing Timer',
        paragraphs: [
          'YachtRacing Timer ist ein digitaler Dienst (Web-App / PWA) zur Unterstützung von Seglern bei Startzeit-Countdowns, Zeitintervallen, Startlinien-Pings sowie dem Protokollieren von Wettfahrten und GPS-Tracks. Anbieter ist Michael Tillgaard (Kontaktdaten in Abschnitt 10).',
          'Mit Installation, Aufruf oder Nutzung von YachtRacing Timer akzeptierst du diese Bedingungen. Wenn du nicht einverstanden bist, nutze den Dienst bitte nicht.',
        ],
      },
      {
        num: '2.',
        title: 'Nutzung des Dienstes & Lizenz',
        paragraphs: [
          '2.1 Lizenz & Testphase: Neue Geräte erhalten grundsätzlich eine kostenlose Testphase (z. B. 30 Tage); danach kann der Zugriff eingeschränkt werden, sofern kein gültiger Lizenzcode eingegeben wird. Lizenzen werden auf Anfrage per E-Mail kostenlos vergeben – ohne Garantie für Verfügbarkeit oder dauerhaften Betrieb.',
          '2.2 Zulässige Nutzung: Der Dienst darf nur zu rechtmäßigen Zwecken für Zeitnahme und Logbuchführung beim Segeln genutzt werden. Das Umgehen von Lizenzprüfungen, Reverse Engineering oder Stören der Infrastruktur ist untersagt.',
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
          '4.1 Lokale Speicherung (localStorage): Die App lässt sich vollständig ohne Benutzerkonto nutzen. Standardmäßig werden lokal auf deinem Gerät gespeichert: Timer- und Anzeigeeinstellungen (Ton, Vibration, Sprache, Design, Einheiten), optionale Boots- und Messbriefdaten („Mein Boot“), Regattalog-Einträge, Startlinien-Pings, aufgezeichnete GPS-Tracks/Geschwindigkeiten, zwischengespeicherte Windwerte, Beginn der Testphase sowie lokaler Konto-/Lizenzstatus (bei Lizenzcodes nur ein kryptografischer Hash, kein Klartext).',
          '4.2 Optionales Konto, E-Mail-Bestätigung & Cloud-Sync (Google Firebase): Wenn du dich mit Google oder E-Mail & Passwort (mit verpflichtender E-Mail-Bestätigung) anmeldest, werden deine E-Mail-Adresse, optionaler Name/Bootsname, Beginn der Testphase und Lizenzstatus in Google Firebase Authentication und Cloud Firestore (/users/{uid}) gespeichert. Nach Bestätigung werden dein Regattalog und verknüpfte GPS-Tracks (/users/{uid}/races/{raceId}) automatisch geräteübergreifend synchronisiert, sobald eine Verbindung besteht. Der Zugriff ist streng auf dein Konto beschränkt (sowie auf die Admin-Freigabe kostenloser Lizenzanfragen).',
          '4.3 Wetterdaten (Open-Meteo): Bei aktiver Lokalwind-Anzeige sendet die App auf 4 Nachkommastellen gerundete GPS-Koordinaten ohne Nutzer-ID an Open-Meteo (api.open-meteo.com), um aktuelle Windwerte abzurufen.',
          '4.4 Seekarten (OpenSeaMap), Exporte & Kontolöschung: Beim Öffnen der OpenSeaMap-Ansicht oder des OpenSeaMap-Links lädt dein Browser Karten- und Seezeichen-Kacheln von OpenStreetMap (tile.openstreetmap.org) und OpenSeaMap (tiles.openseamap.org / map.openseamap.org) ohne Nutzerkennung (es gelten deren jeweilige Nutzungsbedingungen). CSV-/GPX-Exporte erfolgen lokal. Du kannst dein Konto samt allen in der Cloud synchronisierten Regattalog- und GPS-Daten jederzeit unter Einstellungen → Konto → Konto & Cloud-Daten löschen dauerhaft entfernen.',
          '4.5 Keine Werbe-Cookies oder Tracking: YachtRacing Timer verwendet keinerlei Werbe-Cookies, Tracking-Pixel oder Nutzungsanalyse.',
        ],
      },
      {
        num: '5.',
        title: 'Geistiges Eigentum',
        paragraphs: [
          '5.1 Rechte am Dienst: Alle Rechte an YachtRacing Timer, einschließlich Quellcode, Design, Grafiken, Marken und Dokumentation, liegen bei Michael Tillgaard oder seinen Lizenzgebern.',
          '5.2 Urheberrechtsschutz: Die App und ihr Quellcode sind nach dänischem Urheberrecht als Computerprogramm geschützt. Unbefugtes Kopieren, Verbreiten oder Verändern ist untersagt.',
          '5.3 Nutzungsrecht: Du erhältst ein beschränktes, nicht-ausschließliches, widerrufliches und nicht übertragbares Nutzungsrecht für den vorgesehenen Zweck.',
        ],
      },
      {
        num: '6.',
        title: 'Haftungsbeschränkung & Datenverlust',
        paragraphs: [
          '6.1 Haftungsbeschränkung: Soweit nach dänischem Recht und zwingendem Verbraucherschutzrecht zulässig, haftet Michael Tillgaard nicht für direkte oder indirekte Schäden, Folgeschäden, entgangenen Gewinn, Wettfahrtergebnisse oder Datenverlust im Zusammenhang mit der Nutzung oder Nichtverfügbarkeit der App.',
          '6.2 Datenverlust: Da Einträge, Einstellungen und GPS-Tracks ausschließlich lokal im Browser-/Gerätespeicher abgelegt werden, wird jegliche Haftung für Datenverlust infolge von Browser-Updates, Löschen von Webdaten/Cache, Gerätedefekten, Akkuausfall, Deinstallation oder fehlendem Backup ausgeschlossen.',
          '6.3 Zwingendes Recht: Unberührt bleibt eine Haftung für Vorsatz, grobe Fahrlässigkeit oder Ansprüche, die nach zwingendem dänischem Recht nicht ausgeschlossen werden können.',
        ],
      },
      {
        num: '7.',
        title: 'Haftungsausschluss – Segeln, GPS & Wettfahrtregeln',
        paragraphs: [
          '7.1 Keine Gewähr für Wettfahrtergebnisse: YachtRacing Timer ist ein inoffizielles Hilfsmittel für Zeitnahme und Logbuch. Es besteht keine Gewähr für Ergebnisse, offizielle Laufzeiten oder Konformität mit den World Sailing Wettfahrtregeln (WR/RRS). Maßgeblich sind stets die Signale und Entscheidungen der Wettfahrtleitung.',
          '7.2 Genauigkeit & GPS-Vorbehalt: Die Zeitgenauigkeit hängt von Geräteuhr, Browserleistung und Energiesparmodi ab. GPS-Funktionen (Startlinien-Ping, Distanz/ETA, OCS-Warnung, Track-Aufzeichnung) hängen vom GPS-Empfänger und den Empfangsbedingungen ab und können erheblich abweichen. Die App darf niemals als Navigationsinstrument genutzt werden und ersetzt weder Seekarten, Bordinstrumente noch die OCS-Entscheidung des Startschiffs.',
          '7.3 Nutzung auf eigene Gefahr: Die Nutzung auf dem Wasser erfolgt auf eigene Gefahr. Schiffsführer und Crew bleiben allein verantwortlich für Sicherheit, Ausguck, Einhaltung der KVR/Kollisionsverhütungsregeln und Vermeidung von Ablenkung.',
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
          'Bei Fragen zu diesen Bedingungen, deinen lokalen Daten oder für eine kostenlose Lizenz wende dich direkt an den Anbieter. Bei Auslegungsunterschieden zwischen der dänischen, englischen und deutschen Fassung ist die dänische Fassung maßgeblich.',
        ],
        showContactLink: true,
      },
    ],
  },
};
