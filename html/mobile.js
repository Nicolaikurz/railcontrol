/* RailControl Modern Responsive UI (Smartphone 4-Tab + PC/Tablet Cockpit)
 * - Mehrsprachig (DE / EN / ES), synchronisiert mit RailControls Spracheinstellung
 * - Smartphone (<960px): 4 Tabs (STEUERUNG, ADRESSE, GLEISPLAN, MEHR)
 * - PC & Tablet (>=960px): Anpassbares Cockpit (Lok Links | Gleisplan | Lok Rechts) + Mehr/CV
 * - Feste untere Not-Aus-Leiste (STOP / EIN)
 * - Umschaltbar zur Legacy-UI via localStorage ('rc_ui_mode')
 */
(function () {
	'use strict';

	const STORAGE_UI_MODE = 'rc_ui_mode';
	const STORAGE_UI_WELCOME = 'rc_ui_welcome_done';
	const STORAGE_LANG_MODE = 'rc_ui_lang_mode';

	function detectBrowserLang() {
		try {
			const langs = (Array.isArray(navigator.languages) && navigator.languages.length > 0)
				? navigator.languages
				: [navigator.language || navigator.userLanguage || 'en'];
			for (let i = 0; i < langs.length; i++) {
				const code = String(langs[i] || '').toLowerCase();
				if (code.indexOf('de') === 0) return 'de';
				if (code.indexOf('es') === 0) return 'es';
				if (code.indexOf('en') === 0) return 'en';
			}
		} catch (e) { /* ignore */ }
		return 'en';
	}
	const STORAGE_TAB = 'rc_active_tab';
	const STORAGE_COCKPIT = 'rc_cockpit_panels';
	const STORAGE_SLOTS = 'rc_loco_slots';
	const STORAGE_PARTNERS = 'rc_coupling_partners';
	const STORAGE_LINKS = 'rc_coupling_links';
	const STORAGE_SB_GROUPS = 'rc_switchboard_groups';

	const I18N = {
		de: {
			modernView: 'Moderne Ansicht',
			connecting: 'Verbinde...',
			connected: 'Verbunden',
			noControl: 'Keine Zentrale aktiv',
			paneLeft: 'Lok Links',
			paneCenter: 'Gleisplan',
			paneSwitchboard: 'Schaltpult',
			paneCamera: 'Kamera',
			paneRight: 'Lok Rechts',
			paneMore: 'Mehr / CV',
			tabControl: 'STEUERUNG',
			tabAddress: 'ADRESSE',
			tabLayout: 'GLEISPLAN',
			tabMore: 'MEHR',
			modeLoco: 'Lok',
			modeOff: 'Aus',
			modeAddress: 'Adresse',
			stopAll: 'STOP (AUS)',
			powerOn: 'EIN',
			muteBtn: 'MUTE',
			muteTip: 'Alle Loks stummschalten',
			shortcutsTitle: 'Tastatur-Shortcuts',
			trackPowerOn: 'GLEIS EIN',
			trackPowerOff: 'GLEIS AUS',
			noLocoTitle: 'Keine Lok angelegt',
			noLocoDesc: 'Lege eine Lok an oder fahre direkt per Adresse.',
			openDirect: 'Direkt-Adresse öffnen',
			editLoco: 'Lok bearbeiten',
			address: 'Adresse',
			speed: 'Geschwindigkeit',
			speedSteps: 'Fahrstufen',
			step0: 'Halt',
			step1: 'Rangieren',
			step2: 'Langsam',
			step3: 'Reise',
			step4: 'Vollfahrt',
			reverse: 'RÜCKWÄRTS',
			forward: 'VORWÄRTS',
			funcPrefix: 'Funktion',
			funcs: ['Licht', 'Sound / Dampf', 'Rauch / F2', 'Kupplung / F3', 'Rangiergang', 'Funktion F5'],
			shortcutAddr: 'Schnell-Adresse im Tab „ADRESSE“ eingeben & speichern',
			directTitle: 'Direkt-Adresse fahren (ohne Anlegen)',
			controlStation: 'Zentrale',
			protocol: 'Protokoll',
			locoAddress: 'Lok-Adresse',
			saveLocoTitle: 'Als Lok in RailControl speichern',
			saveLocoPlaceholder: 'Name (z. B. BR 41)',
			saveLocoBtn: 'Lok speichern',
			saving: 'Speichere...',
			saved: 'Gespeichert',
			saveError: 'Fehler beim Speichern.',
			needControl: 'Bitte zuerst eine Zentrale unter Mehr → Zentralen anlegen.',
			openCv: 'CV-Programmierung (Programmiergleis / PoM) öffnen',
			cockpitTitle: 'Cockpit-Ansicht (PC & Tablet)',
			cockpitDesc: 'Spalten oben in der Leiste einzeln an-/abschaltbar',
			autoLayout: 'Auto-Layout',
			languageTitle: 'Sprache',
			languageDesc: '',
			legacyTitle: 'Legacy UI',
			legacyDesc: 'Alte Ansicht (pro Gerät)',
			mfxTitle: 'Master-Modus (CS2)',
			mfxDesc: 'AN: RailControl · AUS: MS2',
			mfxRenumberTitle: 'mfx-Adressen ab #1',
			mfxRenumberDesc: 'Neu ordnen & scannen',
			mfxRenumberBtn: 'Ab #1 ordnen',
			mfxRenumberDone: 'Läuft…',
			mfxVerifyTitle: 'mfx-Loks prüfen',
			mfxVerifyDesc: 'Online-Status am Gleis',
			mfxVerifyBtn: 'Prüfen',
			mfxOnlineTip: 'Auf dem Gleis (erreichbar)',
			mfxOfflineTip: 'Nicht auf dem Gleis / keine Antwort',
			mfxUnknownTip: 'Status nicht prüfbar (kein mfx/RailCom oder noch ungeprüft)',
			trackProtoTitle: 'Gleisprotokolle',
			trackProtoDesc: 'Aktive Protokolle (Gleisbox)',
			manageTitle: 'Anlage',
			moreTabOverview: 'Übersicht',
			moreTabSettings: 'Optionen',
			moreTabCv: 'CV',
			moreTabLog: 'Log',
			logCardTitle: 'System-Log',
			logCopy: 'Kopieren',
			logCopied: 'Kopiert!',
			logClear: 'Leeren',
			qrTitle: 'Handy verbinden',
			qrDesc: 'QR-Code im WLAN scannen',
			qrEnlarge: 'Groß',
			qrClose: 'Schließen',
			qrHint: 'Gleiches WLAN erforderlich',
			settingsUiTitle: 'Anzeige',
			settingsControlTitle: 'Zentrale',
			cameraTitle: 'Kameras',
			cameraDesc: 'MJPEG-Streams (z. B. /camera/stream)',
			cameraNamePlaceholder: 'Name (z. B. Schattenbahnhof)',
			cameraUrlPlaceholder: '/camera/stream oder http://...',
			cameraUsePiDefault: 'Pi-Standard',
			cameraRotate: 'Drehung',
			cameraAdd: '+ Kamera',
			cameraAllGrid: 'Alle',
			cameraFullscreen: 'Vollbild',
			cameraReconnect: 'Neu verbinden',
			cameraPip: 'Kamera-PiP',
			cameraNoSignal: 'Kein Kamerabild empfangen.',
			twLeft: 'Links',
			twStraight: 'Gerade',
			twRight: 'Rechts',
			btnSettings: 'RailControl',
			btnControls: 'Zentralen',
			btnLocos: 'Loks',
			btnMultipleUnits: 'Traktion',
			btnNativeProg: 'Nativer Prog.',
			btnSwitches: 'Weichen',
			btnSignals: 'Signale',
			btnRoutes: 'Fahrstraßen',
			btnRestart: 'Neustart',
			btnShutdown: 'Beenden',
			shutdownModalTitle: 'Beenden',
			shutdownModalDesc: 'Möchtest du nur das Programm RailControl beenden?',
			shutdownModalDescHost: 'Möchtest du nur RailControl beenden oder den gesamten Rechner / Raspberry Pi sauber herunterfahren?',
			shutdownAppBtn: 'Nur RailControl beenden',
			shutdownHostBtn: 'Rechner / Pi herunterfahren',
			shuttingDownAppMsg: 'RailControl wird beendet…',
			shuttingDownHostMsg: 'RailControl speichert und fährt den Rechner herunter…',
			restartConfirmTitle: 'RailControl neu starten?',
			restartConfirmDesc: 'Die Gleisspannung wird kurz abgeschaltet und RailControl startet automatisch neu.',
			restartingMsg: 'RailControl wird neu gestartet… Verbindung wird automatisch wiederhergestellt.',
			cvTitle: 'CV-Programmierung (Basis)',
			cvModeLabel: 'Programmier-Modus',
			cvModeDcc: 'Prog-Gleis (DCC)',
			cvModePom: 'PoM (Hauptgleis)',
			cvModeMm: 'Prog-Gleis (MM)',
			cvPomAddr: 'PoM Lok-Adresse',
			cvQuickLabel: 'Standard-CVs (Schnellzugriff)',
			cvNames: {
				1: 'Kurze Lokadresse',
				2: 'Anfahrspannung',
				3: 'Anfahrverzögerung',
				4: 'Bremsverzögerung',
				5: 'Höchstgeschwindigkeit',
				29: 'Konfiguration'
			},
			cvRead: 'Lesen',
			cvWrite: 'Schreiben',
			cvManualLabel: 'Manuelle CV-Eingabe',
			cvNumber: 'CV-Nummer (1–1024)',
			cvValue: 'Wert (0–255)',
			cvReadBtn: 'CV Lesen',
			cvWriteBtn: 'CV Schreiben',
			cvReady: 'Bereit (Programmiergleis: Lesen & Schreiben, PoM: Schreiben auf Hauptgleis).',
			cvNoControl: 'Fehler: Keine Zentrale konfiguriert.',
			cvReadOnlyProg: 'Hinweis: Lesen wird im Modus Programmiergleis (DCC) unterstützt.',
			cvReading: 'Lese CV',
			cvWriting: 'Schreibe CV',
			cvReadResult: 'gelesen',
			cvEnterValue: 'Bitte zuerst einen Wert (0–255) für CV eingeben:',
			logTitle: 'System-Log anzeigen / ausblenden',
			logEmpty: 'Noch keine Log-Einträge.',
			buildMode: 'Baumodus',
			toolPlace: 'Position',
			toolRotate: 'Drehen',
			toolType: 'Gleistyp',
			toolMove: 'Verschieben',
			toolEdit: 'Bearbeiten',
			toolDelete: 'Löschen',
			addTrack: '+ Gleis',
			addSwitch: '+ Weiche',
			addSignal: '+ Signal',
			addAccessory: '+ Zubehör',
			addFeedback: '+ Melder',
			addRoute: '+ Fahrstraße',
			addText: '+ Text',
			buildHintPlace: 'Feld antippen zum Platzieren',
			buildHintRotate: 'Element antippen zum Drehen (90°)',
			buildHintType: 'Gleis antippen für nächsten Typ',
			buildHintMovePick: 'Element zum Verschieben antippen',
			buildHintMoveDrop: 'Zielfeld antippen zum Ablegen',
			buildHintEdit: 'Element antippen zum Bearbeiten',
			buildHintDelete: 'Element antippen zum Löschen',
			discoverTitle: 'Lok erkennen (wie bei der MS2)',
			discoverWarn: 'Hinweis: Für DCC & MM darf sich nur eine einzelne Lok auf dem Gleis befinden (alle anderen Loks vorher herunternehmen)! Bei mfx werden mehrere Loks automatisch nacheinander erkannt.',
			discoverDcc: 'DCC erkennen',
			discoverMm: 'MM erkennen',
			discoverAll: 'Lok erkennen',
			discoverMfx: 'mfx suchen',
			importMfxSid: 'mfx auslesen & laden',
			importMfxSidMsg: 'Lese mfx-Lok #{0} (Name & Funktionen) direkt aus dem Decoder aus…',
			discoverNotFound: 'Keine DCC/MM-Lok gefunden (steht genau 1 Lok auf dem Gleis?).',
			discoverSingleTip: 'Hinweis: Bei „Lok erkennen“ (DCC/MM) darf nur 1 Lok auf dem Gleis stehen. „mfx suchen“ erkennt mehrere Loks gleichzeitig.',
			cancelBtn: 'Abbrechen',
			discoverSearching: 'Suche läuft – bitte kurz warten...',
			discoverFound: 'Lok erkannt',
			multiUnitBadge: 'Traktion',
			coupleTitle: 'Koppeln / Steuerwagen',
			coupleSelectPlaceholder: '+ Lok / Steuerwagen zum Koppeln wählen…',
			coupleBtn: 'Koppeln',
			coupledBtn: 'Gekoppelt',
			coupleEmpty: 'Lege z. B. Steuerwagen 1 & 2 an, um sie mit 1 Klick an jede Lok zu koppeln und Lichter einzeln zu syncen.',
			coupleAddTitle: '+ Steuerwagen / Lok hinzufügen',
			coupleKindCabcar: 'Steuerwagen (Licht & Richt.)',
			coupleKindDouble: 'Doppeltraktion (+ Tempo)',
			coupleKindShortCabcar: 'Steuerwagen',
			coupleKindShortDouble: 'Doppeltraktion',
			coupleSourceDirect: 'Direkt-Adresse',
			coupleSourceLoco: 'Gespeicherte Lok',
			coupleNamePlaceholder: 'Name (z. B. Steuerwagen 1)',
			coupleInvertLabel: 'Richtung invertiert (umgekehrt gekuppelt)',
			coupleSaveAndLink: 'Speichern & Koppeln',
			coupleSingleHint: 'Einzeln:',
			coupleDirFlip: 'Richtung',
			coupleInvShort: 'Inv',
			coupleSyncF1Short: '+F1',
			sbAll: 'Alle',
			sbSwitches: 'Weichen',
			sbSignals: 'Signale',
			sbAccessories: 'Zubehör',
			sbRoutes: 'Straßen',
			sbLinkBtn: 'Verknüpfen',
			sbEmpty: 'Noch keine Schaltelemente vorhanden. Lege oben neue Weichen, Signale oder Straßen an.',
			sbTurnout: 'Abzweig',
			sbStraight: 'Gerade',
			sbLeft: 'Links',
			sbRight: 'Rechts',
			sbStop: 'Halt',
			sbClear: 'Fahrt',
			sbOn: 'Ein',
			sbOff: 'Aus',
			sbRunRoute: 'Stellen',
			sbLinkTitle: 'Weichen & Signale verknüpfen (Schalt-Straße)',
			sbLinkNamePh: 'Name (z. B. Gleis 1 Einfahrt)',
			sbLinkSave: 'Straße speichern',
			sbTypeThreeWay: 'Dreiweg',
			sbTypeDkw: 'DKW',
			sbQuickSwitchTitle: 'Weiche fürs Schaltpult anlegen',
			sbQuickSwitchSub: 'Ohne Gleisplan-Position (nur im Schaltpult)',
			sbQuickSwitchNamePh: 'Name (z. B. Weiche 7)',
			sbSwLeft: 'Links',
			sbSwRight: 'Rechts',
			sbSwThreeWay: 'Dreiweg',
			sbSwDkwL: 'DKW Links',
			sbSwDkwR: 'DKW Rechts',
			sbQuickSave: 'Anlegen',
			sbEditMode: 'Bearbeiten',
			layoutFit: 'Fit',
			layoutRotate90: '90°',
			pickLocoTitle: 'Lokomotive wählen',
			pickLocoSearch: 'Lok suchen (Name oder Adresse)…',
			remoteActiveTip: 'Auf anderem Gerät ausgewählt',
			showLocoImgTitle: 'Lokbild beim Fahren',
			showLocoImgDesc: 'Bild statt Name im Regler',
			showTelemetryTitle: 'Basis-Metrik im Header',
			showTelemetryDesc: 'Spannung, Strom & Temp',
			noSleepVideoTitle: 'NoSleep (Video-Fallback)',
			noSleepVideoDesc: 'Alter Video-Trick für HTTP',
			cropTitle: 'Lokbild zuschneiden',
			cropHint: 'Ziehen zum Verschieben · Regler zum Zoomen',
			cropZoom: 'Zoom',
			cropApply: 'Übernehmen'
		},
		en: {
			modernView: 'Modern View',
			connecting: 'Connecting...',
			connected: 'Connected',
			noControl: 'No control station active',
			paneLeft: 'Loco Left',
			paneCenter: 'Layout',
			paneSwitchboard: 'Switchboard',
			paneCamera: 'Camera',
			paneRight: 'Loco Right',
			paneMore: 'More / CV',
			tabControl: 'CONTROL',
			tabAddress: 'ADDRESS',
			tabLayout: 'LAYOUT',
			tabMore: 'MORE',
			modeLoco: 'Loco',
			modeOff: 'Off',
			modeAddress: 'Address',
			stopAll: 'STOP (OFF)',
			powerOn: 'ON',
			muteBtn: 'MUTE',
			muteTip: 'Mute all locomotives',
			shortcutsTitle: 'Keyboard shortcuts',
			trackPowerOn: 'TRACK ON',
			trackPowerOff: 'TRACK OFF',
			noLocoTitle: 'No locomotive configured',
			noLocoDesc: 'Add a locomotive or drive directly by address.',
			openDirect: 'Open Direct Address',
			editLoco: 'Edit locomotive',
			address: 'Address',
			speed: 'Speed',
			speedSteps: 'Speed steps',
			step0: 'Stop',
			step1: 'Shunt',
			step2: 'Slow',
			step3: 'Cruise',
			step4: 'Max',
			reverse: 'REVERSE',
			forward: 'FORWARD',
			funcPrefix: 'Function',
			funcs: ['Light', 'Sound / Steam', 'Smoke / F2', 'Coupler / F3', 'Shunting', 'Function F5'],
			shortcutAddr: 'Enter & save quick address in the "ADDRESS" tab',
			directTitle: 'Direct address drive (without saving)',
			controlStation: 'Control station',
			protocol: 'Protocol',
			locoAddress: 'Loco address',
			saveLocoTitle: 'Save as locomotive in RailControl',
			saveLocoPlaceholder: 'Name (e.g. BR 41)',
			saveLocoBtn: 'Save locomotive',
			saving: 'Saving...',
			saved: 'Saved',
			saveError: 'Error saving locomotive.',
			needControl: 'Please add a control station under More → Controls first.',
			openCv: 'Open CV Programming (Prog track / PoM)',
			cockpitTitle: 'Cockpit View (PC & Tablet)',
			cockpitDesc: 'Toggle individual columns in the top bar',
			autoLayout: 'Auto Layout',
			languageTitle: 'Language',
			languageDesc: '',
			legacyTitle: 'Legacy UI',
			legacyDesc: 'Classic view (per device)',
			mfxTitle: 'Master Mode (CS2)',
			mfxDesc: 'ON: RailControl · OFF: MS2',
			mfxRenumberTitle: 'mfx Addresses from #1',
			mfxRenumberDesc: 'Reorder & scan',
			mfxRenumberBtn: 'Reset #1',
			mfxRenumberDone: 'Running…',
			mfxVerifyTitle: 'Check mfx locos',
			mfxVerifyDesc: 'Online status on track',
			mfxVerifyBtn: 'Check',
			mfxOnlineTip: 'On track (reachable)',
			mfxOfflineTip: 'Not on track / no response',
			mfxUnknownTip: 'Status unavailable (no mfx/RailCom or not checked yet)',
			trackProtoTitle: 'Track Protocols',
			trackProtoDesc: 'Active protocols (Gleisbox)',
			manageTitle: 'Layout',
			moreTabOverview: 'Overview',
			moreTabSettings: 'Options',
			moreTabCv: 'CV',
			moreTabLog: 'Log',
			logCardTitle: 'System Log',
			logCopy: 'Copy',
			logCopied: 'Copied!',
			logClear: 'Clear',
			qrTitle: 'Connect Phone',
			qrDesc: 'Scan QR code on Wi-Fi',
			qrEnlarge: 'Enlarge',
			qrClose: 'Close',
			qrHint: 'Same Wi-Fi network required',
			settingsUiTitle: 'Display',
			settingsControlTitle: 'Control',
			cameraTitle: 'Cameras',
			cameraDesc: 'MJPEG streams (e.g. /camera/stream)',
			cameraNamePlaceholder: 'Name (e.g. Staging Yard)',
			cameraUrlPlaceholder: '/camera/stream or http://...',
			cameraUsePiDefault: 'Pi default',
			cameraRotate: 'Rotation',
			cameraAdd: '+ Camera',
			cameraAllGrid: 'All',
			cameraFullscreen: 'Fullscreen',
			cameraReconnect: 'Reconnect',
			cameraPip: 'Camera PiP',
			cameraNoSignal: 'No camera signal received.',
			twLeft: 'Left',
			twStraight: 'Straight',
			twRight: 'Right',
			btnSettings: 'RailControl',
			btnControls: 'Controls',
			btnLocos: 'Locos',
			btnMultipleUnits: 'Consists',
			btnNativeProg: 'Native Prog.',
			btnSwitches: 'Switches',
			btnSignals: 'Signals',
			btnRoutes: 'Routes',
			btnRestart: 'Restart',
			btnShutdown: 'Shut down',
			shutdownModalTitle: 'Shut down',
			shutdownModalDesc: 'Do you want to stop the RailControl program?',
			shutdownModalDescHost: 'Do you want to stop RailControl only or cleanly power off the host / Raspberry Pi?',
			shutdownAppBtn: 'Stop RailControl only',
			shutdownHostBtn: 'Power off host / Pi',
			shuttingDownAppMsg: 'Shutting down RailControl…',
			shuttingDownHostMsg: 'RailControl is saving and powering off the host…',
			restartConfirmTitle: 'Restart RailControl?',
			restartConfirmDesc: 'Track power will briefly turn off and RailControl will restart automatically.',
			restartingMsg: 'Restarting RailControl… Reconnecting automatically.',
			cvTitle: 'CV Programming (Basic)',
			cvModeLabel: 'Programming Mode',
			cvModeDcc: 'Prog Track (DCC)',
			cvModePom: 'PoM (Main Track)',
			cvModeMm: 'Prog Track (MM)',
			cvPomAddr: 'PoM Loco Address',
			cvQuickLabel: 'Standard CVs (Quick Access)',
			cvNames: {
				1: 'Short Loco Address',
				2: 'Start Voltage',
				3: 'Acceleration Rate',
				4: 'Deceleration Rate',
				5: 'Maximum Speed',
				29: 'Configuration'
			},
			cvRead: 'Read',
			cvWrite: 'Write',
			cvManualLabel: 'Manual CV Entry',
			cvNumber: 'CV Number (1–1024)',
			cvValue: 'Value (0–255)',
			cvReadBtn: 'Read CV',
			cvWriteBtn: 'Write CV',
			cvReady: 'Ready (Prog Track: Read & Write, PoM: Write on main track).',
			cvNoControl: 'Error: No control station configured.',
			cvReadOnlyProg: 'Note: Reading is supported in Prog Track (DCC) mode.',
			cvReading: 'Reading CV',
			cvWriting: 'Writing CV',
			cvReadResult: 'read',
			cvEnterValue: 'Please enter a value (0–255) first for CV:',
			logTitle: 'Show / hide system log',
			logEmpty: 'No log entries yet.',
			buildMode: 'Build Mode',
			toolPlace: 'Place',
			toolRotate: 'Rotate',
			toolType: 'Track type',
			toolMove: 'Move',
			toolEdit: 'Edit',
			toolDelete: 'Delete',
			addTrack: '+ Track',
			addSwitch: '+ Switch',
			addSignal: '+ Signal',
			addAccessory: '+ Accessory',
			addFeedback: '+ Feedback',
			addRoute: '+ Route',
			addText: '+ Text',
			buildHintPlace: 'Tap a grid cell to place',
			buildHintRotate: 'Tap any item to rotate 90°',
			buildHintType: 'Tap a track to cycle type',
			buildHintMovePick: 'Tap an item to pick up',
			buildHintMoveDrop: 'Tap destination cell to drop',
			buildHintEdit: 'Tap any item to edit',
			buildHintDelete: 'Tap any item to delete',
			discoverTitle: 'Detect Locomotive (MS2 style)',
			discoverWarn: 'Note: For DCC & MM, only ONE single locomotive may be on the track (remove all other locos first)! For mfx, multiple locos are detected automatically one after another.',
			discoverDcc: 'Detect DCC',
			discoverMm: 'Detect MM',
			discoverAll: 'Detect Loco',
			discoverMfx: 'Scan mfx',
			importMfxSid: 'Read & import mfx',
			importMfxSidMsg: 'Reading mfx loco #{0} (name & functions) directly from decoder…',
			discoverNotFound: 'No DCC/MM loco detected (is only 1 loco on the track?).',
			discoverSingleTip: 'Note: For "Detect Loco" (DCC/MM), only 1 loco may be on the track. "Scan mfx" detects multiple locos automatically.',
			cancelBtn: 'Cancel',
			discoverSearching: 'Searching – please wait...',
			discoverFound: 'Loco detected',
			multiUnitBadge: 'Consist',
			coupleTitle: 'Coupling / Cab Car',
			coupleSelectPlaceholder: '+ Select loco / cab car to couple…',
			coupleBtn: 'Couple',
			coupledBtn: 'Coupled',
			coupleEmpty: 'Add e.g. Cab Car 1 & 2 to couple them to any locomotive with 1 click and sync lights individually.',
			coupleAddTitle: '+ Add Cab Car / Loco',
			coupleKindCabcar: 'Cab Car (Light & Dir.)',
			coupleKindDouble: 'Double Traction (+ Speed)',
			coupleKindShortCabcar: 'Cab Car',
			coupleKindShortDouble: 'Double Traction',
			coupleSourceDirect: 'Direct Address',
			coupleSourceLoco: 'Saved Loco',
			coupleNamePlaceholder: 'Name (e.g. Cab Car 1)',
			coupleInvertLabel: 'Invert direction (coupled reversed)',
			coupleSaveAndLink: 'Save & Couple',
			coupleSingleHint: 'Single:',
			coupleDirFlip: 'Dir.',
			coupleInvShort: 'Inv',
			coupleSyncF1Short: '+F1',
			sbAll: 'All',
			sbSwitches: 'Switches',
			sbSignals: 'Signals',
			sbAccessories: 'Accessories',
			sbRoutes: 'Routes',
			sbLinkBtn: 'Link',
			sbEmpty: 'No switching elements yet. Add switches, signals, or routes above.',
			sbTurnout: 'Turnout',
			sbStraight: 'Straight',
			sbLeft: 'Left',
			sbRight: 'Right',
			sbStop: 'Stop',
			sbClear: 'Clear',
			sbOn: 'On',
			sbOff: 'Off',
			sbRunRoute: 'Execute',
			sbLinkTitle: 'Link Switches & Signals (Macro Route)',
			sbLinkNamePh: 'Name (e.g. Track 1 Entry)',
			sbLinkSave: 'Save Route',
			sbTypeThreeWay: '3-Way',
			sbTypeDkw: 'Double Slip',
			sbQuickSwitchTitle: 'Add Switch to Switchboard',
			sbQuickSwitchSub: 'No layout position needed (switchboard only)',
			sbQuickSwitchNamePh: 'Name (e.g. Switch 7)',
			sbSwLeft: 'Left',
			sbSwRight: 'Right',
			sbSwThreeWay: '3-Way',
			sbSwDkwL: 'DKW Left',
			sbSwDkwR: 'DKW Right',
			sbQuickSave: 'Add',
			sbEditMode: 'Edit',
			layoutFit: 'Fit',
			layoutRotate90: '90°',
			pickLocoTitle: 'Select Locomotive',
			pickLocoSearch: 'Search loco (name or address)…',
			remoteActiveTip: 'Selected on another device',
			showLocoImgTitle: 'Loco image while driving',
			showLocoImgDesc: 'Image instead of name',
			showTelemetryTitle: 'Booster metrics in header',
			showTelemetryDesc: 'Voltage, current & temp',
			noSleepVideoTitle: 'NoSleep (video fallback)',
			noSleepVideoDesc: 'Legacy video hack for HTTP',
			cropTitle: 'Crop Locomotive Image',
			cropHint: 'Drag to position · Slider to zoom',
			cropZoom: 'Zoom',
			cropApply: 'Apply'
		},
		es: {
			modernView: 'Vista moderna',
			connecting: 'Conectando...',
			connected: 'Conectado',
			noControl: 'Sin central activa',
			paneLeft: 'Loco Izq.',
			paneCenter: 'Plano',
			paneSwitchboard: 'Panel',
			paneCamera: 'Cámara',
			paneRight: 'Loco Der.',
			paneMore: 'Más / CV',
			tabControl: 'CONTROL',
			tabAddress: 'DIRECCIÓN',
			tabLayout: 'PLANO',
			tabMore: 'MÁS',
			modeLoco: 'Loco',
			modeOff: 'Off',
			modeAddress: 'Dirección',
			stopAll: 'STOP (PARO)',
			powerOn: 'ON',
			muteBtn: 'MUTE',
			muteTip: 'Silenciar todas las locomotoras',
			shortcutsTitle: 'Atajos de teclado',
			trackPowerOn: 'VÍA ON',
			trackPowerOff: 'VÍA OFF',
			noLocoTitle: 'Sin locomotora configurada',
			noLocoDesc: 'Crea una locomotora o conduce directamente por dirección.',
			openDirect: 'Abrir dirección directa',
			editLoco: 'Editar locomotora',
			address: 'Dirección',
			speed: 'Velocidad',
			speedSteps: 'Niveles de velocidad',
			step0: 'Paro',
			step1: 'Maniobra',
			step2: 'Lento',
			step3: 'Crucero',
			step4: 'Máx.',
			reverse: 'ATRÁS',
			forward: 'ADELANTE',
			funcPrefix: 'Función',
			funcs: ['Luz', 'Sonido / Vapor', 'Humo / F2', 'Enganche / F3', 'Maniobra', 'Función F5'],
			shortcutAddr: 'Introducir y guardar dirección rápida en "DIRECCIÓN"',
			directTitle: 'Conducir por dirección directa (sin guardar)',
			controlStation: 'Central',
			protocol: 'Protocolo',
			locoAddress: 'Dirección de locomotora',
			saveLocoTitle: 'Guardar como locomotora en RailControl',
			saveLocoPlaceholder: 'Nombre (p. ej. BR 41)',
			saveLocoBtn: 'Guardar locomotora',
			saving: 'Guardando...',
			saved: 'Guardado',
			saveError: 'Error al guardar.',
			needControl: 'Primero añade una central en Más → Centrales.',
			openCv: 'Abrir programación CV (Vía prog. / PoM)',
			cockpitTitle: 'Vista Cockpit (PC y Tablet)',
			cockpitDesc: 'Activa o desactiva columnas en la barra superior',
			autoLayout: 'Auto-diseño',
			languageTitle: 'Idioma / Language / Sprache',
			languageDesc: 'Se aplica a RailControl y a esta interfaz',
			legacyTitle: 'Vista clásica (Legacy UI)',
			legacyDesc: 'Se guarda por dispositivo en el navegador',
			mfxTitle: 'RailControl como Maestro (Emulación CS2)',
			mfxDesc: 'ON: RailControl es maestro mfx y la MS2 usa la lista de RailControl. OFF: La MS2 es maestra.',
			mfxRenumberTitle: 'Renumerar direcciones mfx (desde #1)',
			mfxRenumberDesc: 'Asigna #1, #2, #3… a todas las locomotoras mfx guardadas (conserva imágenes y funciones) e inicia el escaneo mfx.',
			mfxRenumberBtn: 'Ordenar desde #1',
			mfxRenumberDone: 'Iniciado…',
			mfxVerifyTitle: 'Comprobar locos mfx en vía',
			mfxVerifyDesc: 'Comprueba por mfx-Verify qué locomotoras mfx responden en la vía (verde = online, rojo = sin respuesta).',
			mfxVerifyBtn: 'Comprobar mfx',
			mfxOnlineTip: 'En vía (accesible)',
			mfxOfflineTip: 'Fuera de vía / sin respuesta',
			mfxUnknownTip: 'Estado no comprobable (sin mfx/RailCom o sin comprobar)',
			trackProtoTitle: 'Protocolos de vía (Gleisbox)',
			trackProtoDesc: 'Protocolos digitales activos en la vía (p. ej. solo mfx + DCC sin MM2)',
			manageTitle: 'Maqueta y objetos',
			moreTabOverview: 'Resumen',
			moreTabSettings: 'Ajustes',
			moreTabCv: 'CV',
			moreTabLog: 'Registro',
			logCardTitle: 'Registro del sistema',
			logCopy: 'Copiar',
			logCopied: '¡Copiado!',
			logClear: 'Limpiar',
			qrTitle: 'Conectar móvil / tablet',
			qrDesc: 'Escanea este código QR con la cámara para abrir RailControl en tu Wi-Fi',
			qrEnlarge: 'Ampliar',
			qrClose: 'Cerrar',
			qrHint: 'Requiere la misma red Wi-Fi',
			settingsUiTitle: 'Interfaz y pantalla',
			settingsControlTitle: 'Central y sistema',
			cameraTitle: 'Monitor de cámaras (opcional)',
			cameraDesc: 'Uno o más streams MJPEG (cámara USB en Pi, IP, ESP32-CAM). Compartido con todos los dispositivos.',
			cameraNamePlaceholder: 'Nombre (p. ej. Estación oculta)',
			cameraUrlPlaceholder: '/camera/stream o http://...',
			cameraUsePiDefault: 'Pi por defecto (/camera/stream)',
			cameraRotate: 'Rotación de imagen',
			cameraAdd: '+ Añadir cámara',
			cameraAllGrid: 'Todas',
			cameraFullscreen: 'Pantalla completa',
			cameraReconnect: 'Reconectar',
			cameraPip: 'Cámara PiP',
			cameraNoSignal: 'Sin señal de cámara.',
			twLeft: 'Izquierda',
			twStraight: 'Recto',
			twRight: 'Derecha',
			btnSettings: 'Ajustes de RailControl',
			btnControls: 'Centrales',
			btnLocos: 'Locomotoras',
			btnMultipleUnits: 'Tracción múltiple',
			btnNativeProg: 'Programador nativo',
			btnSwitches: 'Desvíos',
			btnSignals: 'Señales',
			btnRoutes: 'Rutas',
			btnRestart: 'Reiniciar RailControl',
			btnShutdown: 'Apagar RailControl',
			shutdownModalTitle: 'Apagar',
			shutdownModalDesc: '¿Quieres detener el programa RailControl?',
			shutdownModalDescHost: '¿Quieres detener solo RailControl o apagar completamente el equipo / Raspberry Pi?',
			shutdownAppBtn: 'Solo detener RailControl',
			shutdownHostBtn: 'Apagar equipo / Pi',
			shuttingDownAppMsg: 'Deteniendo RailControl…',
			shuttingDownHostMsg: 'RailControl está guardando y apagando el equipo…',
			restartConfirmTitle: '¿Reiniciar RailControl?',
			restartConfirmDesc: 'La tensión de vía se apagará brevemente y RailControl se reiniciará automáticamente.',
			restartingMsg: 'Reiniciando RailControl… Reconectando automáticamente.',
			cvTitle: 'Programación CV (Básica)',
			cvModeLabel: 'Modo de programación',
			cvModeDcc: 'Vía prog. (DCC)',
			cvModePom: 'PoM (Vía principal)',
			cvModeMm: 'Vía prog. (MM)',
			cvPomAddr: 'Dirección Loco PoM',
			cvQuickLabel: 'CVs estándar (Acceso rápido)',
			cvNames: {
				1: 'Dirección corta',
				2: 'Tensión de arranque',
				3: 'Aceleración',
				4: 'Frenado',
				5: 'Velocidad máxima',
				29: 'Configuración'
			},
			cvRead: 'Leer',
			cvWrite: 'Escribir',
			cvManualLabel: 'Entrada manual de CV',
			cvNumber: 'Número CV (1–1024)',
			cvValue: 'Valor (0–255)',
			cvReadBtn: 'Leer CV',
			cvWriteBtn: 'Escribir CV',
			cvReady: 'Listo (Vía prog.: Leer y escribir, PoM: Escribir en vía principal).',
			cvNoControl: 'Error: No hay central configurada.',
			cvReadOnlyProg: 'Nota: La lectura está disponible en modo Vía prog. (DCC).',
			cvReading: 'Leyendo CV',
			cvWriting: 'Escribiendo CV',
			cvReadResult: 'leído',
			cvEnterValue: 'Introduce primero un valor (0–255) para CV:',
			logTitle: 'Mostrar / ocultar registro del sistema',
			logEmpty: 'Todavía no hay registros.',
			buildMode: 'Modo edición',
			toolPlace: 'Posición',
			toolRotate: 'Girar',
			toolType: 'Tipo vía',
			toolMove: 'Mover',
			toolEdit: 'Editar',
			toolDelete: 'Eliminar',
			addTrack: '+ Vía',
			addSwitch: '+ Desvío',
			addSignal: '+ Señal',
			addAccessory: '+ Accesorio',
			addFeedback: '+ Sensor',
			addRoute: '+ Ruta',
			addText: '+ Texto',
			buildHintPlace: 'Toca una casilla para colocar',
			buildHintRotate: 'Toca un elemento para girar 90°',
			buildHintType: 'Toca una vía para cambiar tipo',
			buildHintMovePick: 'Toca un elemento para mover',
			buildHintMoveDrop: 'Toca la casilla destino',
			buildHintEdit: 'Toca un elemento para editar',
			buildHintDelete: 'Toca un elemento para eliminar',
			discoverTitle: 'Detectar locomotora (estilo MS2)',
			discoverWarn: 'Nota: Para DCC y MM solo puede haber UNA locomotora en la vía (retira las demás antes). Con mfx se detectan varias automáticamente.',
			discoverDcc: 'Detectar DCC',
			discoverMm: 'Detectar MM',
			discoverAll: 'Detectar loco',
			discoverMfx: 'Buscar mfx',
			importMfxSid: 'Leer e importar mfx',
			importMfxSidMsg: 'Leyendo locomotora mfx #{0} (nombre y funciones) del decodificador…',
			discoverNotFound: 'No se encontró ninguna loco DCC/MM (¿hay solo 1 loco en la vía?).',
			discoverSingleTip: 'Nota: Para "Detectar loco" (DCC/MM) solo puede haber 1 loco en la vía. "Buscar mfx" detecta varias automáticamente.',
			cancelBtn: 'Cancelar',
			discoverSearching: 'Buscando – espera un momento...',
			discoverFound: 'Locomotora detectada',
			multiUnitBadge: 'Tracción',
			coupleTitle: 'Acoplar / Coche piloto',
			coupleSelectPlaceholder: '+ Elegir loco / coche piloto para acoplar…',
			coupleBtn: 'Acoplar',
			coupledBtn: 'Acoplado',
			coupleEmpty: 'Añade p. ej. Coche piloto 1 y 2 para acoplarlos a cualquier locomotora con 1 clic y sincronizar las luces.',
			coupleAddTitle: '+ Añadir coche piloto / loco',
			coupleKindCabcar: 'Coche piloto (Luz y dir.)',
			coupleKindDouble: 'Doble tracción (+ Vel.)',
			coupleKindShortCabcar: 'Coche piloto',
			coupleKindShortDouble: 'Doble tracción',
			coupleSourceDirect: 'Dirección directa',
			coupleSourceLoco: 'Loco guardada',
			coupleNamePlaceholder: 'Nombre (p. ej. Coche piloto 1)',
			coupleInvertLabel: 'Invertir dirección (acoplado invertido)',
			coupleSaveAndLink: 'Guardar y acoplar',
			coupleSingleHint: 'Indiv.:',
			coupleDirFlip: 'Dir.',
			coupleInvShort: 'Inv',
			coupleSyncF1Short: '+F1',
			sbAll: 'Todos',
			sbSwitches: 'Desvíos',
			sbSignals: 'Señales',
			sbAccessories: 'Accesorios',
			sbRoutes: 'Rutas',
			sbLinkBtn: 'Vincular',
			sbEmpty: 'Sin elementos todavía. Añade desvíos, señales o rutas arriba.',
			sbTurnout: 'Desviado',
			sbStraight: 'Recto',
			sbLeft: 'Izq.',
			sbRight: 'Der.',
			sbStop: 'Alto',
			sbClear: 'Vía libre',
			sbOn: 'On',
			sbOff: 'Off',
			sbRunRoute: 'Activar',
			sbLinkTitle: 'Vincular desvíos y señales (Ruta)',
			sbLinkNamePh: 'Nombre (p. ej. Entrada vía 1)',
			sbLinkSave: 'Guardar ruta',
			sbTypeThreeWay: 'Triple',
			sbTypeDkw: 'Travesía',
			sbQuickSwitchTitle: 'Añadir desvío al panel',
			sbQuickSwitchSub: 'Sin posición en el plano (solo panel)',
			sbQuickSwitchNamePh: 'Nombre (p. ej. Desvío 7)',
			sbSwLeft: 'Izq.',
			sbSwRight: 'Der.',
			sbSwThreeWay: 'Triple',
			sbSwDkwL: 'DKW Izq.',
			sbSwDkwR: 'DKW Der.',
			sbQuickSave: 'Añadir',
			sbEditMode: 'Editar',
			layoutFit: 'Ajustar',
			layoutRotate90: '90°',
			pickLocoTitle: 'Elegir locomotora',
			pickLocoSearch: 'Buscar locomotora (nombre o dirección)…',
			remoteActiveTip: 'Seleccionada en otro dispositivo',
			showLocoImgTitle: 'Mostrar imagen al conducir',
			showLocoImgDesc: 'Muestra la imagen de la locomotora en lugar del nombre en el regulador',
			showTelemetryTitle: 'Mostrar métricas del booster en la cabecera',
			showTelemetryDesc: 'Muestra voltaje, corriente y temperatura de la central arriba a la izquierda (por dispositivo)',
			noSleepVideoTitle: 'Mantener pantalla encendida (video)',
			noSleepVideoDesc: 'Usa el truco clásico de video en dispositivos HTTP antiguos (por defecto OFF: usa Wake Lock nativo)',
			cropTitle: 'Recortar imagen',
			cropHint: 'Arrastra para mover · Control para zoom',
			cropZoom: 'Zoom',
			cropApply: 'Aplicar'
		}
	};

	const STANDARD_CVS = [
		{ cv: 1, min: 1, max: 127 },
		{ cv: 2, min: 0, max: 255 },
		{ cv: 3, min: 0, max: 255 },
		{ cv: 4, min: 0, max: 255 },
		{ cv: 5, min: 0, max: 255 },
		{ cv: 29, min: 0, max: 255 }
	];

	const ICON_LABELS = {
		de: {
			2: 'Rangiergang', 3: 'ABV aus',
			32: 'Licht', 33: 'Abblendlicht V', 34: 'Abblendlicht R', 35: 'Fernlicht V', 36: 'Fernlicht R',
			37: 'Schlusslicht V', 38: 'Schlusslicht R', 39: 'Rangierlicht', 40: 'Blinklicht',
			41: 'Innenlicht 1', 42: 'Innenlicht 2', 46: 'Führerstand 1', 47: 'Führerstand 2', 48: 'Führerstand',
			52: 'Triebwerkslicht', 53: 'Feuerbüchse',
			64: 'Rauch / Dampf', 65: 'Telex 1', 66: 'Telex 2', 67: 'Telex / Kupplung',
			68: 'Pantograph 1', 69: 'Pantograph 2', 70: 'Pantograph', 83: 'Lüfter', 84: 'Bremse',
			96: 'Sound aus', 97: 'Sound', 98: 'Fahrgeräusch', 99: 'Fahrgeräusch 2',
			100: 'Motor 1', 101: 'Motor 2', 102: 'Bremsenquietschen', 103: 'Bremse 2', 104: 'Kurvenquietschen',
			105: 'Horn', 106: 'Horn 2', 107: 'Pfeife', 108: 'Pfeife 2', 109: 'Glocke',
			110: 'Bahnhofsansage', 111: 'Ansage 2', 112: 'Schaffnerpfiff', 113: 'Kohle schaufeln',
			114: 'Wasser füllen', 115: 'Luftpumpe', 116: 'Wasserpumpe', 117: 'Türen öffnen', 118: 'Türen schließen'
		},
		en: {
			2: 'Shunting', 3: 'Inertia off',
			32: 'Light', 33: 'Low beam F', 34: 'Low beam R', 35: 'High beam F', 36: 'High beam R',
			37: 'Tail light F', 38: 'Tail light R', 39: 'Shunt light', 40: 'Blinking',
			41: 'Interior 1', 42: 'Interior 2', 46: 'Cab light 1', 47: 'Cab light 2', 48: 'Cab light',
			52: 'Engine light', 53: 'Firebox',
			64: 'Smoke', 65: 'Telex 1', 66: 'Telex 2', 67: 'Coupler',
			68: 'Panto 1', 69: 'Panto 2', 70: 'Pantograph', 83: 'Fan', 84: 'Brake',
			96: 'Mute', 97: 'Sound', 98: 'Running sound', 99: 'Running 2',
			100: 'Engine 1', 101: 'Engine 2', 102: 'Brake squeal', 103: 'Brake 2', 104: 'Curve squeal',
			105: 'Horn', 106: 'Horn 2', 107: 'Whistle', 108: 'Whistle 2', 109: 'Bell',
			110: 'Announcement', 111: 'Announcement 2', 112: 'Conductor', 113: 'Shovel coal',
			114: 'Fill water', 115: 'Air pump', 116: 'Water pump', 117: 'Open doors', 118: 'Close doors'
		},
		es: {
			2: 'Maniobra', 3: 'Sin inercia',
			32: 'Luz', 33: 'Luz corta D', 34: 'Luz corta T', 35: 'Luz larga D', 36: 'Luz larga T',
			37: 'Luz trasera D', 38: 'Luz trasera T', 39: 'Luz maniobra', 40: 'Intermitente',
			41: 'Interior 1', 42: 'Interior 2', 46: 'Cabina 1', 47: 'Cabina 2', 48: 'Cabina',
			52: 'Luz motor', 53: 'Hogar',
			64: 'Humo', 65: 'Enganche 1', 66: 'Enganche 2', 67: 'Enganche',
			68: 'Pantógrafo 1', 69: 'Pantógrafo 2', 70: 'Pantógrafo', 83: 'Ventilador', 84: 'Freno',
			96: 'Silencio', 97: 'Sonido', 98: 'Sonido marcha', 99: 'Marcha 2',
			100: 'Motor 1', 101: 'Motor 2', 102: 'Frenado', 103: 'Freno 2', 104: 'Curva',
			105: 'Bocina', 106: 'Bocina 2', 107: 'Silbato', 108: 'Silbato 2', 109: 'Campana',
			110: 'Anuncio', 111: 'Anuncio 2', 112: 'Revisor', 113: 'Carbón',
			114: 'Agua', 115: 'Bomba aire', 116: 'Bomba agua', 117: 'Abrir puertas', 118: 'Cerrar puertas'
		}
	};

	function getFuncLabel(fn) {
		const iconMap = ICON_LABELS[state.lang] || ICON_LABELS.en;
		if (fn && fn.icon && iconMap[fn.icon]) {
			return iconMap[fn.icon];
		}
		const funcLabels = t('funcs');
		return funcLabels[fn.nr] || (t('funcPrefix') + ' ' + fn.nr);
	}

	function t(key) {
		const dict = I18N[state.lang] || I18N.en;
		return dict[key] !== undefined ? dict[key] : (I18N.en[key] || key);
	}

	function defaultSlotState(defaultAddr) {
		return {
			mode: 'loco',
			locoId: 0,
			controlId: 0,
			protocol: 'MM',
			address: defaultAddr,
			speed: 0,
			orientation: 1,
			functions: [false, false, false, false, false, false]
		};
	}

	function loadSlots() {
		try {
			const parsed = JSON.parse(localStorage.getItem(STORAGE_SLOTS) || '{}');
			return {
				left: Object.assign(defaultSlotState(4), parsed.left || {}),
				right: Object.assign(defaultSlotState(3), parsed.right || {})
			};
		} catch (e) {
			return { left: defaultSlotState(4), right: defaultSlotState(3) };
		}
	}

	function saveSlots() {
		try {
			localStorage.setItem(STORAGE_SLOTS, JSON.stringify({
				left: {
					mode: state.slots.left.mode,
					locoId: state.slots.left.locoId,
					controlId: state.slots.left.controlId,
					protocol: state.slots.left.protocol,
					address: state.slots.left.address
				},
				right: {
					mode: state.slots.right.mode,
					locoId: state.slots.right.locoId,
					controlId: state.slots.right.controlId,
					protocol: state.slots.right.protocol,
					address: state.slots.right.address
				}
			}));
		} catch (e) { /* ignore */ }
	}

	function getAutoCockpitPanels() {
		const w = window.innerWidth || 1024;
		return { left: true, center: true, right: w >= 1320, custom: false };
	}

	function loadCockpitPanels() {
		try {
			const saved = JSON.parse(localStorage.getItem(STORAGE_COCKPIT) || 'null');
			if (saved && saved.custom) {
				return { left: !!saved.left, center: !!saved.center, right: !!saved.right, custom: true };
			}
		} catch (e) { /* ignore */ }
		return getAutoCockpitPanels();
	}

	function saveCockpitPanels() {
		try {
			localStorage.setItem(STORAGE_COCKPIT, JSON.stringify(state.cockpit));
		} catch (e) { /* ignore */ }
	}

	function loadPartners() {
		try {
			const arr = JSON.parse(localStorage.getItem(STORAGE_PARTNERS) || '[]');
			return Array.isArray(arr) ? arr : [];
		} catch (e) {
			return [];
		}
	}

	function savePartners() {
		try {
			localStorage.setItem(STORAGE_PARTNERS, JSON.stringify(state.partners));
		} catch (e) { /* ignore */ }
	}

	function loadLinks() {
		try {
			const obj = JSON.parse(localStorage.getItem(STORAGE_LINKS) || '{}');
			return (obj && typeof obj === 'object') ? obj : {};
		} catch (e) {
			return {};
		}
	}

	function saveLinks() {
		try {
			localStorage.setItem(STORAGE_LINKS, JSON.stringify(state.links));
		} catch (e) { /* ignore */ }
	}

	function loadSbGroups() {
		try {
			const arr = JSON.parse(localStorage.getItem(STORAGE_SB_GROUPS) || '[]');
			return Array.isArray(arr) ? arr : [];
		} catch (e) {
			return [];
		}
	}

	function saveSbGroups() {
		try {
			localStorage.setItem(STORAGE_SB_GROUPS, JSON.stringify(state.sbGroups));
		} catch (e) { /* ignore */ }
	}

	function loadSbHidden() {
		try {
			const obj = JSON.parse(localStorage.getItem('rc_sb_hidden_v1') || '{}');
			return (obj && typeof obj === 'object') ? obj : {};
		} catch (e) {
			return {};
		}
	}

	function saveSbHidden() {
		try {
			localStorage.setItem('rc_sb_hidden_v1', JSON.stringify(state.sbHidden || {}));
		} catch (e) { /* ignore */ }
	}

	function loadSbTabs() {
		try {
			const arr = JSON.parse(localStorage.getItem('rc_sb_tabs_v1') || '[]');
			if (!Array.isArray(arr)) return [];
			return arr.filter(function (x) {
				return x && typeof x.id === 'string' && typeof x.name === 'string';
			}).map(function (x) {
				return {
					id: x.id,
					name: x.name,
					items: Array.isArray(x.items) ? x.items.map(String) : []
				};
			});
		} catch (e) {
			return [];
		}
	}

	function saveSbTabs() {
		try {
			localStorage.setItem('rc_sb_tabs_v1', JSON.stringify(state.sbTabs || []));
			localStorage.setItem('rc_sb_active_tab', String(state.sbActiveTab || 'all'));
		} catch (e) { /* ignore */ }
	}

	function getLinkedEntries(masterId) {
		const key = String(masterId);
		const arr = state.links[key];
		if (!Array.isArray(arr)) return [];
		return arr.filter(function (entry) {
			if (!entry || typeof entry !== 'object' || !entry.locoId) return false;
			if (entry.locoId === masterId) return false;
			return state.locos.some(function (l) { return !l.isMultipleUnit && l.id === entry.locoId; });
		});
	}

	function getLinkedPartners(masterId) {
		return getLinkedEntries(masterId).map(function (entry) {
			const targetLoco = state.locos.find(function (l) { return l.id === entry.locoId; });
			return {
				id: 'loco_' + entry.locoId,
				locoId: entry.locoId,
				name: targetLoco ? targetLoco.name : ('#' + entry.locoId),
				syncSpeed: !!entry.syncSpeed,
				invertDir: !!entry.invertDir,
				loco: targetLoco
			};
		});
	}

	function toggleLinkedLoco(masterId, targetLocoId) {
		const key = String(masterId);
		const arr = getLinkedEntries(masterId).slice();
		const idx = arr.findIndex(function (e) { return e.locoId === targetLocoId; });
		if (idx === -1) {
			arr.push({ locoId: targetLocoId, syncSpeed: false, invertDir: false });
		} else {
			arr.splice(idx, 1);
		}
		state.links[key] = arr;
		saveLinks();
	}

	function updateLinkedLocoFlag(masterId, targetLocoId, flagName) {
		const key = String(masterId);
		const arr = getLinkedEntries(masterId).slice();
		const entry = arr.find(function (e) { return e.locoId === targetLocoId; });
		if (!entry) return;
		entry[flagName] = !entry[flagName];
		state.links[key] = arr;
		saveLinks();
	}

	function sendPartnerOrientation(partner, dir) {
		const d = dir ? 1 : 0;
		sendCmd('/?cmd=locoorientation&loco=' + partner.locoId + '&on=' + d);
		if (partner.loco) partner.loco.orientation = d;
	}

	function sendPartnerFunction(partner, fnNr, isOn) {
		const on = !!isOn;
		sendCmd('/?cmd=locofunction&loco=' + partner.locoId + '&function=' + fnNr + '&on=' + (on ? '1' : '0'));
		if (partner.loco && Array.isArray(partner.loco.functions)) {
			const fnObj = partner.loco.functions.find(function (f) { return f.nr === fnNr; });
			if (fnObj) fnObj.state = on;
		}
	}

	function sendPartnerSpeed(partner, masterSpeed, masterMaxSpeed) {
		if (!partner.syncSpeed || !partner.loco) return;
		const ratio = (masterMaxSpeed > 0) ? (masterSpeed / masterMaxSpeed) : 0;
		const pMax = partner.loco.maxSpeed || 1000;
		const pSpeed = Math.round(ratio * pMax);
		sendCmd('/?cmd=locospeed&loco=' + partner.locoId + '&speed=' + pSpeed);
		partner.loco.speed = pSpeed;
	}

	function syncCoupledPartnersOrientation(masterLoco, dir) {
		getLinkedPartners(masterLoco.id).forEach(function (partner) {
			const targetDir = partner.invertDir ? (dir ? 0 : 1) : (dir ? 1 : 0);
			sendPartnerOrientation(partner, targetDir);
		});
	}

	function syncCoupledPartnersSpeed(masterLoco, val, maxSpeed) {
		getLinkedPartners(masterLoco.id).forEach(function (partner) {
			if (partner.syncSpeed) {
				sendPartnerSpeed(partner, val, maxSpeed);
			}
		});
	}

	const initLangMode = (function () {
		try {
			const saved = localStorage.getItem(STORAGE_LANG_MODE);
			if (saved === 'de' || saved === 'en' || saved === 'es' || saved === 'auto') return saved;
		} catch (e) { /* ignore */ }
		return 'auto';
	})();

	const state = {
		langMode: initLangMode,
		lang: (initLangMode === 'auto') ? detectBrowserLang() : initLangMode,
		uiMode: localStorage.getItem(STORAGE_UI_MODE) || 'modern',
		activeTab: 'control',
		cockpit: loadCockpitPanels(),
		cockpitMoreOpen: false,
		moreTab: 'overview',
		logFilter: 'all',
		logQuery: '',
		logLines: [],
		logLoaded: false,
		lanIp: '',
		canPowerOff: false,
		httpsStatus: { loaded: false, supported: false, enabled: false, port: 8443, hasCaCert: false, error: '' },
		cameras: [],
		detectedCameras: [],
		cameraViewMode: 'grid', // 'grid' | index (0, 1, ...)
		cameraPipIndex: 0,
		cameraPipOpen: false,
		newCamRot: 0,
		centerView: localStorage.getItem('rc_center_view') || 'layout',
		layoutMenuOpen: false,
		sbMenuOpen: false,
		sbTabs: loadSbTabs(),
		sbActiveTab: localStorage.getItem('rc_sb_active_tab') || 'all',
		sbFilter: 'all',
		sbSearch: '',
		sbAddOpen: false,
		sbAddToLayout: localStorage.getItem('rc_sb_add_to_layout') === '1',
		sbEditMode: false,
		sbHidden: loadSbHidden(),
		sbGroups: loadSbGroups(),
		switches: [],
		signals: [],
		accessories: [],
		routes: [],
		tracks: [],
		anyAutoMode: false,
		booster: false,
		globalMute: false,
		mfxMasterEnabled: true,
		trackProtocols: 7,
		telemetry: null,
		lastDiscoverSeq: 0,
		discoverSlot: null,
		discoverStatus: '',
		mfxStatus: { seq: 0, active: false, progress: -1, text: '' },
		controls: [],
		locos: [],
		slots: loadSlots(),
		partners: loadPartners(),
		links: loadLinks(),
		coupleForm: {
			left: { panelOpen: false, open: false, kind: 'cabcar', source: 'direct', protocol: 'DCC', address: 50, locoId: 0, funcCount: 6, invertDir: false, name: '' },
			right: { panelOpen: false, open: false, kind: 'cabcar', source: 'direct', protocol: 'DCC', address: 50, locoId: 0, funcCount: 6, invertDir: false, name: '' }
		},
		activeFuncTarget: { left: 'master', right: 'master' },
		locoPickerOpen: { left: false, right: false },
		locoPickerQuery: { left: '', right: '' },
		remoteLocos: {},
		timers: { left: null, right: null },
		cv: {
			mode: 2,
			address: 3,
			manualCv: 3,
			manualVal: 0,
			format: 'dec',
			singleLocoConfirmed: false,
			values: {},
			status: ''
		},
		dccDec: { locoId: 0, profile: 'nmra', values: {}, status: '', reading: false },
		layoutZoom: parseFloat(localStorage.getItem('rc_layout_zoom') || '1') || 1,
		layoutManualZoom: false,
		layoutRotate90: localStorage.getItem('rc_layout_rotate90') === '1',
		layoutShowAddr: localStorage.getItem('rc_layout_show_addr') === null ? null : (localStorage.getItem('rc_layout_show_addr') === '1'),
		showTelemetry: localStorage.getItem('rc_show_telemetry') !== '0',
		showClock: localStorage.getItem('rc_show_clock') !== '0',
		clockStyle: localStorage.getItem('rc_clock_style') === 'legacy' ? 'legacy' : 'station',
		showCameraTab: localStorage.getItem('rc_show_camera_tab') !== '0',
		funcPage: { left: 0, right: 0 },
		directFnBank: { left: 0, right: 0 },
		directDiscoverOpen: { left: false, right: false },
		mfxMap: { locoId: 0, data: null, loading: false, status: '', pollTimer: null, outView: 'both', msd3ShowAll: false, msd3FilterFn: null, msd3AddForFn: null },
		dccMap: { type: 'msd3', row: 0, confirm: false, busy: false, status: '', msd3: { trigger: 0, cond: 0, event: 0, loaded: false }, esu: { ctrlA: 0, ctrlB: 0, ctrlC: 0, outK: 0, outL: 0, logicN: 0, soundP: 0, loaded: false } },
		noSleepVideo: localStorage.getItem('rc_nosleep_video') === '1',
		buildMode: false,
		buildTool: 'place',      // 'place' | 'rotate' | 'type' | 'move' | 'edit'
		buildPosX: 0,
		buildPosY: 0,
		buildMoveIds: [],
		layoutMountedInModern: false
	};

	function isDesktopOrTablet() {
		return (window.innerWidth || 0) >= 960;
	}

	function sendCmd(url) {
		if (typeof window.fireRequestAndForget === 'function') {
			window.fireRequestAndForget(url);
		} else {
			fetch(url, { cache: 'no-store' }).catch(function () {});
		}
	}

	function escapeHtml(str) {
		return String(str == null ? '' : str)
			.replace(/&/g, '&amp;')
			.replace(/</g, '&lt;')
			.replace(/>/g, '&gt;')
			.replace(/"/g, '&quot;');
	}

	function getDefaultControlId(slot) {
		if (slot && slot.controlId && state.controls.some(function (c) { return c.id === slot.controlId; })) {
			return slot.controlId;
		}
		return state.controls.length > 0 ? state.controls[0].id : 0;
	}

	function protocolNameToId(protoName) {
		const map = { MM: 9, DCC: 5, mfx: 4 };
		return map[protoName] || 9;
	}

	function updateChromeTexts() {
		const legacyBtn = document.getElementById('rc-legacy-switch-btn');
		if (legacyBtn) {
			legacyBtn.title = t('modernView');
			legacyBtn.setAttribute('aria-label', t('modernView'));
		}

		const pillMap = { center: 'paneCenter', switchboard: 'paneSwitchboard', split: 'paneSplit', camera: 'paneCamera', more: 'paneMore' };
		document.querySelectorAll('.rc-cockpit-pill').forEach(function (b) {
			const k = b.getAttribute('data-pane');
			if (k === 'split') b.textContent = 'Split';
			else if (pillMap[k]) b.textContent = t(pillMap[k]);
		});

		const sideModeMap = { loco: 'modeLoco', off: 'modeOff', direct: 'modeAddress', auto: 'modeAuto' };
		document.querySelectorAll('[data-sidemode]').forEach(function (b) {
			const m = b.getAttribute('data-sidemode');
			if (m === 'auto') b.textContent = (state.lang === 'en' ? 'Auto' : 'Automatik');
			else if (sideModeMap[m]) b.textContent = t(sideModeMap[m]);
		});

		const cviewMap = { layout: 'paneCenter', switchboard: 'paneSwitchboard', camera: 'paneCamera' };
		document.querySelectorAll('[data-cview]').forEach(function (b) {
			const v = b.getAttribute('data-cview');
			if (cviewMap[v]) b.textContent = t(cviewMap[v]);
		});

		const tabMap = { control: 'modeLoco', layout: 'paneCenter', switchboard: 'paneSwitchboard', camera: 'paneCamera', more: 'tabMore' };
		document.querySelectorAll('.rc-tab-btn').forEach(function (b) {
			const k = b.getAttribute('data-tab');
			const span = b.querySelector('span');
			if (tabMap[k]) {
				b.title = t(tabMap[k]);
				b.setAttribute('aria-label', t(tabMap[k]));
				if (span) span.textContent = t(tabMap[k]);
			}
		});

		const stopBtn = document.getElementById('rc-btn-stop');
		if (stopBtn) stopBtn.innerHTML = rcIcon('alert') + '<span>' + escapeHtml(t('stopAll')) + '</span>';
		const goBtn = document.getElementById('rc-btn-go');
		if (goBtn) goBtn.innerHTML = getLegacyMenuIcon('booster', 'power') + '<span>' + escapeHtml(t('powerOn')) + '</span>';
		const muteBtn = document.getElementById('rc-btn-mute');
		if (muteBtn) muteBtn.title = t('muteTip');

		renderLayoutControls();
		updateConnectionHeader();
		updateBoosterButtons();
	}

	function buildShell() {
		if (document.getElementById('rc-modern-app')) {
			return;
		}

		const legacyBtn = document.createElement('button');
		legacyBtn.id = 'rc-legacy-switch-btn';
		legacyBtn.className = 'button';
		legacyBtn.type = 'button';
		legacyBtn.title = t('modernView');
		legacyBtn.setAttribute('aria-label', t('modernView'));
		legacyBtn.innerHTML = '<svg width="36" height="36" viewBox="0 0 36 36"><rect x="2.5" y="4.5" width="31" height="22" rx="2" fill="white" stroke="black" stroke-width="2"/><line x1="10.5" y1="4.5" x2="10.5" y2="26.5" stroke="black" stroke-width="1.5"/><line x1="25.5" y1="4.5" x2="25.5" y2="26.5" stroke="black" stroke-width="1.5"/><line x1="13" y1="15.5" x2="23" y2="15.5" stroke="black" stroke-width="2"/><line x1="15" y1="15.5" x2="19.5" y2="11" stroke="black" stroke-width="1.8"/><line x1="13" y1="31.5" x2="23" y2="31.5" stroke="black" stroke-width="2.5"/><line x1="18" y1="26.5" x2="18" y2="31.5" stroke="black" stroke-width="2.5"/></svg>';
		legacyBtn.addEventListener('click', function () {
			setUiMode('modern');
		});
		document.body.appendChild(legacyBtn);

		const app = document.createElement('div');
		app.id = 'rc-modern-app';
		app.innerHTML = [
			'<header class="rc-header"><div class="rc-header-inner">',
			'  <div class="rc-topbar">',
			'    <div class="rc-cockpit-group rc-cockpit-left">',
			'      <button type="button" class="rc-cockpit-seg" data-side="left" data-sidemode="loco"></button>',
			'      <button type="button" class="rc-cockpit-seg" data-side="left" data-sidemode="direct"></button>',
			'      <button type="button" class="rc-cockpit-seg" data-side="left" data-sidemode="auto"></button>',
			'      <button type="button" class="rc-cockpit-seg" data-side="left" data-sidemode="off"></button>',
			'    </div>',
			'    <div class="rc-conn-status">',
			'      <span id="rc-telemetry-pill" class="rc-telemetry-pill"></span>',
			'    </div>',
			'    <div class="rc-cockpit-group rc-cockpit-center">',
			'      <button type="button" class="rc-cockpit-pill" data-pane="center"></button>',
			'      <button type="button" class="rc-cockpit-pill" data-pane="switchboard"></button>',
			'      <button type="button" class="rc-cockpit-pill" data-pane="split"></button>',
			'      <button type="button" class="rc-cockpit-pill" data-pane="camera" style="display:none;"></button>',
			'      <button type="button" class="rc-cockpit-pill" data-pane="more"></button>',
			'    </div>',
			'    <div id="rc-brand-wrap" class="rc-brand-wrap">',
			'      <div id="rc-brand" class="rc-brand">RailControl</div>',
			'      <div id="rc-brand-toast" class="rc-brand-toast"></div>',
			'      <div id="rc-brand-popover" class="rc-brand-popover" style="display:none;"></div>',
			'    </div>',
			'    <div class="rc-cockpit-group rc-cockpit-right">',
			'      <button type="button" class="rc-cockpit-seg" data-side="right" data-sidemode="loco"></button>',
			'      <button type="button" class="rc-cockpit-seg" data-side="right" data-sidemode="direct"></button>',
			'      <button type="button" class="rc-cockpit-seg" data-side="right" data-sidemode="auto"></button>',
			'      <button type="button" class="rc-cockpit-seg" data-side="right" data-sidemode="off"></button>',
			'    </div>',
			'  </div>',
			'  <nav class="rc-tabs" role="tablist">',
			'    <button type="button" class="rc-tab-btn" data-tab="layout">',
			'      <svg viewBox="0 0 24 24"><circle cx="6" cy="6" r="2"/><circle cx="18" cy="18" r="2"/><path d="M8 6h5a4 4 0 0 1 4 4v6"/><path d="M6 8v6a4 4 0 0 0 4 4h6"/></svg>',
			'      <span></span>',
			'    </button>',
			'    <button type="button" class="rc-tab-btn" data-tab="control">',
			'      <svg viewBox="0 0 24 24"><rect x="3" y="6" width="18" height="10" rx="2"/><line x1="3" y1="11" x2="21" y2="11"/><circle cx="8" cy="18.5" r="1.5"/><circle cx="16" cy="18.5" r="1.5"/><line x1="2" y1="20.5" x2="22" y2="20.5"/></svg>',
			'      <span></span>',
			'    </button>',
			'    <button type="button" class="rc-tab-btn" data-tab="switchboard">',
			'      <svg viewBox="0 0 24 24"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg>',
			'      <span></span>',
			'    </button>',
			'    <button type="button" class="rc-tab-btn" data-tab="auto" aria-label="Automatik">',
			'      <svg viewBox="0 0 24 24"><polygon points="6 4 20 12 6 20 6 4"/></svg>',
			'      <span></span>',
			'    </button>',
			'    <button type="button" class="rc-tab-btn" data-tab="camera" style="display:none;">',
			'      <svg viewBox="0 0 24 24"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg>',
			'      <span></span>',
			'    </button>',
			'    <button type="button" class="rc-tab-btn rc-tab-menu" data-tab="more" aria-label="Menü">',
			'      <svg viewBox="0 0 24 24"><line x1="4" y1="7" x2="20" y2="7"/><line x1="4" y1="12" x2="20" y2="12"/><line x1="4" y1="17" x2="20" y2="17"/></svg>',
			'    </button>',
			'  </nav>',
			'</div></header>',
			'<main class="rc-main">',
			'  <div id="rc-workspace" class="rc-workspace">',
			'    <section id="rc-pane-left" class="rc-pane"></section>',
			'    <section id="rc-pane-center" class="rc-pane rc-pane-layout" style="position:relative;">',
			'      <div id="rc-center-mobile-switch" class="rc-center-mobile-switch">',
			'        <button type="button" class="rc-mode-pill" data-cview="layout"></button>',
			'        <button type="button" class="rc-mode-pill" data-cview="switchboard"></button>',
			'        <button type="button" class="rc-mode-pill" data-cview="camera" style="display:none;"></button>',
			'      </div>',
			'      <div id="rc-layout-view" class="rc-layout-view">',
			'        <div id="rc-layout-toolbar" class="rc-layout-toolbar">',
			'          <div id="rc-layer-slot"></div>',
			'          <div id="rc-layout-controls" class="rc-layout-controls"></div>',
			'        </div>',
			'        <div id="rc-build-bar" class="rc-build-bar"></div>',
			'        <div id="rc-layout-host" class="rc-layout-host"></div>',
			'      </div>',
			'      <div id="rc-switchboard-view" class="rc-switchboard-view"></div>',
			'      <div id="rc-camera-view" class="rc-camera-view"></div>',
			'      <div id="rc-camera-pip" class="rc-camera-pip"></div>',
			'    </section>',
			'    <section id="rc-pane-right" class="rc-pane"></section>',
			'    <section id="rc-pane-more" class="rc-pane"></section>',
			'  </div>',
			'</main>',
			'<footer class="rc-bottom-bar">',
			'  <div class="rc-bottom-rotwrap">',
			'    <div id="rc-land-telemetry" class="rc-land-telemetry"></div>',
			'    <div id="rc-mini-throttle" class="rc-mini-throttle" style="display:none;"></div>',
			'    <div class="rc-bottom-inner">',
			'      <button type="button" id="rc-btn-stop" class="rc-stop-btn"></button>',
			'      <button type="button" id="rc-btn-mute" class="rc-mute-btn"></button>',
			'      <button type="button" id="rc-btn-go" class="rc-go-btn"></button>',
			'    </div>',
			'  </div>',
			'</footer>'
		].join('\n');

		document.body.appendChild(app);
		updateChromeTexts();

		// Tastatur-Erkennung am Handy: Mini-Fahrregler beim Tippen ausblenden
		let kbdBlurTimer = null;
		function isTextInputEl(el) {
			if (!el) return false;
			const tag = el.tagName;
			if (tag === 'TEXTAREA') return true;
			if (tag === 'INPUT') {
				const tp = (el.type || 'text').toLowerCase();
				return tp !== 'range' && tp !== 'checkbox' && tp !== 'radio' && tp !== 'button' && tp !== 'submit';
			}
			return false;
		}
		document.addEventListener('focusin', function (ev) {
			if (isDesktopOrTablet()) return;
			if (isTextInputEl(ev.target)) {
				if (kbdBlurTimer) { clearTimeout(kbdBlurTimer); kbdBlurTimer = null; }
				app.classList.add('rc-kbd-open');
			}
		});
		document.addEventListener('focusout', function () {
			if (kbdBlurTimer) clearTimeout(kbdBlurTimer);
			kbdBlurTimer = setTimeout(function () {
				if (!isTextInputEl(document.activeElement)) {
					app.classList.remove('rc-kbd-open');
				}
			}, 100);
		});

		app.querySelectorAll('.rc-tab-btn').forEach(function (btn) {
			btn.addEventListener('click', function () {
				const tab = btn.getAttribute('data-tab');
				if (tab === 'control') state.slots.left.mode = 'loco';
				else if (tab === 'address') state.slots.left.mode = 'direct';
				else if (tab === 'layout' || tab === 'switchboard' || tab === 'camera') {
					state.centerView = tab;
					try { localStorage.setItem(STORAGE_CENTER_VIEW, tab); } catch (e) { /* ignore */ }
				}
				saveSlots();
				setActiveTab(tab);
			});
		});

		// Wischen (links/rechts) zwischen Lok <-> Gleisplan <-> Schaltpult <-> Kamera (ohne Settings)
		const mainEl = app.querySelector('.rc-main');
		if (mainEl) {
			let tabSwX = 0;
			let tabSwY = 0;
			let tabSwIgnore = false;
			mainEl.addEventListener('touchstart', function (ev) {
				tabSwIgnore = false;
				if (isDesktopOrTablet() || !ev.touches || ev.touches.length !== 1) { tabSwIgnore = true; return; }
				const tgt = ev.target;
				if (tgt && tgt.closest && (tgt.closest('input, select, textarea, .rc-slider, .rc-lp-inline') || (state.activeTab === 'layout' && (state.layoutManualZoom || state.buildMode)))) {
					tabSwIgnore = true;
					return;
				}
				tabSwX = ev.touches[0].clientX;
				tabSwY = ev.touches[0].clientY;
			}, { passive: true });
			mainEl.addEventListener('touchend', function (ev) {
				if (tabSwIgnore || isDesktopOrTablet() || !ev.changedTouches || ev.changedTouches.length !== 1) return;
				if (state.activeTab === 'more') return;
				const dx = ev.changedTouches[0].clientX - tabSwX;
				const dy = ev.changedTouches[0].clientY - tabSwY;
				if (Math.abs(dx) < 62 || Math.abs(dx) < Math.abs(dy) * 1.5) return;
				const hasCam = Array.isArray(state.cameras) && state.cameras.length > 0 && state.showCameraTab !== false;
				const order = ['layout', 'control', 'switchboard', 'auto'].concat(hasCam ? ['camera'] : []);
				const cur = (state.activeTab === 'address') ? 'control' : state.activeTab;
				const idx = order.indexOf(cur);
				if (idx === -1) return;
				const nextIdx = idx + (dx < 0 ? 1 : -1);
				if (nextIdx < 0 || nextIdx >= order.length) return;
				const nextTab = order[nextIdx];
				if (nextTab === 'layout' || nextTab === 'switchboard' || nextTab === 'camera') {
					state.centerView = nextTab;
					try { localStorage.setItem(STORAGE_CENTER_VIEW, nextTab); } catch (e) { /* ignore */ }
				}
				setActiveTab(nextTab);
			}, { passive: true });
		}

		app.querySelectorAll('.rc-cockpit-seg').forEach(function (btn) {
			btn.addEventListener('click', function () {
				const side = btn.getAttribute('data-side');
				const mode = btn.getAttribute('data-sidemode');
				state.cockpitMoreOpen = false;
				state.cockpit.custom = true;
				if (mode === 'off') {
					state.cockpit[side] = false;
					if (!state.cockpit.left && !state.cockpit.center && !state.cockpit.right) {
						state.cockpit.center = true;
					}
				} else {
					state.cockpit[side] = true;
					state.slots[side].mode = mode;
					saveSlots();
				}
				saveCockpitPanels();
				applyLayout();
			});
		});

		app.querySelectorAll('[data-cview]').forEach(function (btn) {
			btn.addEventListener('click', function () {
				state.centerView = btn.getAttribute('data-cview') || 'layout';
				try { localStorage.setItem('rc_center_view', state.centerView); } catch (e) { /* ignore */ }
				applyLayout();
			});
		});

		app.querySelectorAll('.rc-cockpit-pill').forEach(function (btn) {
			btn.addEventListener('click', function () {
				const pane = btn.getAttribute('data-pane');
				if (pane === 'more') {
					state.cockpitMoreOpen = !state.cockpitMoreOpen;
					applyLayout();
					if (state.cockpitMoreOpen) renderMorePane();
					return;
				}
				if (pane === 'center' || pane === 'switchboard' || pane === 'split' || pane === 'camera') {
					const targetView = (pane === 'switchboard') ? 'switchboard' : ((pane === 'split') ? 'split' : ((pane === 'camera') ? 'camera' : 'layout'));
					if (state.cockpitMoreOpen) {
						state.cockpitMoreOpen = false;
						state.centerView = targetView;
						state.cockpit.center = true;
						try { localStorage.setItem('rc_center_view', state.centerView); } catch (e) { /* ignore */ }
						saveCockpitPanels();
						applyLayout();
						return;
					}
					state.cockpit.custom = true;
					if (state.cockpit.center && state.centerView === targetView) {
						if (state.cockpit.left || state.cockpit.right) {
							state.cockpit.center = false;
						}
					} else {
						state.cockpit.center = true;
						state.centerView = targetView;
						try { localStorage.setItem('rc_center_view', state.centerView); } catch (e) { /* ignore */ }
					}
					saveCockpitPanels();
					applyLayout();
				}
			});
		});

		document.getElementById('rc-btn-stop').addEventListener('click', function () {
			sendCmd('/?cmd=booster&on=0');
			sendCmd('/?cmd=stopallimmediately');
			state.booster = false;
			updateBoosterButtons();
		});

		document.getElementById('rc-btn-go').addEventListener('click', function () {
			sendCmd('/?cmd=booster&on=1');
			state.booster = true;
			updateBoosterButtons();
		});

		document.getElementById('rc-btn-mute').addEventListener('click', function () {
			const next = !state.globalMute;
			state.globalMute = next;
			updateBoosterButtons();
			sendCmd('/?cmd=globalmute&on=' + (next ? '1' : '0'));
			setTimeout(function () { fetchUiStatus(); }, 250);
		});

		let resizeTimer = null;
		window.addEventListener('resize', function () {
			if (resizeTimer) clearTimeout(resizeTimer);
			resizeTimer = setTimeout(function () {
				if (!state.cockpit.custom) {
					state.cockpit = getAutoCockpitPanels();
				}
				if (state.uiMode === 'modern') {
					applyLayout();
					if (isDesktopOrTablet()) {
						const curPP = getDesktopFuncPerPage(32);
						if (curPP !== state.lastDeskFuncPerPage) {
							state.lastDeskFuncPerPage = curPP;
							renderLocoPane('left');
							renderLocoPane('right');
						}
					}
					updateLayoutAddressBadges();
				}
			}, 100);
		});
	}

	function setUiMode(mode, persist) {
		state.uiMode = (mode === 'legacy') ? 'legacy' : 'modern';
		if (persist !== false) {
			try { localStorage.setItem(STORAGE_UI_MODE, state.uiMode); } catch (e) { /* ignore */ }
		}

		if (state.uiMode === 'modern') {
			document.body.classList.add('rc-modern-ui');
			mountLayoutIntoModern();
			applyLayout();
			refreshUiStatus();
		} else {
			restoreLayoutToLegacy();
			document.body.classList.remove('rc-modern-ui');
		}
	}

	function updateLayerSlotVisibility() {
		const layerSlot = document.getElementById('rc-layer-slot');
		if (!layerSlot) return;
		const layerSel = document.getElementById('layer_selector');
		const entries = layerSlot.querySelectorAll('#d_s_layer .dropdownentry');
		const hiddenInput = document.getElementById('s_layer');
		const curVal = hiddenInput ? String(hiddenInput.value) : '';
		const count = entries.length;
		layerSlot.style.display = (count > 1) ? '' : 'none';
		let tabs = document.getElementById('rc-layer-tabs');
		if (count <= 1) {
			if (tabs) tabs.remove();
			if (layerSel) layerSel.style.display = '';
			return;
		}
		if (layerSel) layerSel.style.display = 'none';
		if (!tabs) {
			tabs = document.createElement('div');
			tabs.id = 'rc-layer-tabs';
			tabs.className = 'rc-layer-tabs';
			layerSlot.appendChild(tabs);
		}
		let html = '';
		entries.forEach(function (entry, i) {
			const val = entry.getAttribute('key') || String(i + 1);
			const lbl = (entry.textContent || '').trim() || ('Layer ' + (i + 1));
			const isSel = (val === curVal) || (!curVal && entry.classList.contains('selected_option'));
			html += '<button type="button" class="rc-layer-tab' + (isSel ? ' active' : '') + '" data-layer-val="' + escapeHtml(val) + '">' + escapeHtml(lbl) + '</button>';
		});
		tabs.innerHTML = html;
		tabs.querySelectorAll('[data-layer-val]').forEach(function (btn) {
			btn.addEventListener('click', function () {
				const v = btn.getAttribute('data-layer-val');
				const match = Array.from(layerSlot.querySelectorAll('#d_s_layer .dropdownentry')).find(function (e) {
					return e.getAttribute('key') === v;
				});
				if (match) {
					match.click();
				} else if (typeof window.selectValue === 'function') {
					window.selectValue(v, btn.textContent || '', 's_layer');
				}
				tabs.querySelectorAll('[data-layer-val]').forEach(function (b) {
					b.classList.toggle('active', b.getAttribute('data-layer-val') === v);
				});
				setTimeout(function () {
					fitLayoutToHost(true);
					updateLayoutAddressBadges();
				}, 250);
			});
		});
	}

	function mountLayoutIntoModern() {
		if (state.layoutMountedInModern) return;
		const layerSel = document.getElementById('layer_selector');
		const layout = document.getElementById('layout');
		const layerSlot = document.getElementById('rc-layer-slot');
		const host = document.getElementById('rc-layout-host');
		if (layerSel && layerSlot) {
			layerSlot.appendChild(layerSel);
			updateLayerSlotVisibility();
			if (typeof MutationObserver !== 'undefined' && layerSel.getAttribute('data-rc-layer-obs') !== '1') {
				layerSel.setAttribute('data-rc-layer-obs', '1');
				new MutationObserver(updateLayerSlotVisibility).observe(layerSel, { childList: true, subtree: true });
			}
		}
		if (layout && host) {
			host.appendChild(layout);
			if (!document.getElementById('rc-grid-cursor')) {
				const cursor = document.createElement('div');
				cursor.id = 'rc-grid-cursor';
				layout.appendChild(cursor);
			}
			bindLayoutBuildHandler(layout);
			applyLayoutZoom();
		}
		state.layoutMountedInModern = true;
		renderLayoutControls();
	}

	function getLayoutContentBounds(layout) {
		const prevTransform = layout.style.transform;
		layout.style.transform = 'none';
		const lRect = layout.getBoundingClientRect();
		let minX = Infinity;
		let minY = Infinity;
		let maxX = -Infinity;
		let maxY = -Infinity;
		const items = layout.querySelectorAll('.layout_item');
		items.forEach(function (it) {
			const target = it.querySelector('svg') || it;
			const r = target.getBoundingClientRect();
			const left = (r.width > 0) ? (r.left - lRect.left) : (parseFloat(it.style.left) || 0);
			const top = (r.height > 0) ? (r.top - lRect.top) : (parseFloat(it.style.top) || 0);
			const right = (r.width > 0) ? (r.right - lRect.left) : (left + 36);
			const bottom = (r.height > 0) ? (r.bottom - lRect.top) : (top + 36);
			if (left < minX) minX = left;
			if (top < minY) minY = top;
			if (right > maxX) maxX = right;
			if (bottom > maxY) maxY = bottom;
		});
		layout.style.transform = prevTransform;
		if (!isFinite(minX) || !isFinite(minY)) {
			return { minX: 0, minY: 0, maxX: 180, maxY: 120, w: 180, h: 120, hasItems: false };
		}
		return {
			minX: minX,
			minY: minY,
			maxX: maxX,
			maxY: maxY,
			w: Math.max(36, maxX - minX),
			h: Math.max(36, maxY - minY),
			hasItems: true
		};
	}

	function applyLayoutZoom() {
		const layout = document.getElementById('layout');
		const host = document.getElementById('rc-layout-host');
		if (!layout) return;
		const z = Math.max(0.2, Math.min(2.0, state.layoutZoom));
		state.layoutZoom = Math.round(z * 100) / 100;
		try {
			localStorage.setItem('rc_layout_zoom', String(state.layoutZoom));
			localStorage.setItem('rc_layout_rotate90', state.layoutRotate90 ? '1' : '0');
		} catch (e) { /* ignore */ }

		const bounds = getLayoutContentBounds(layout);
		layout.style.transformOrigin = '0 0';

		if (state.buildMode || !bounds.hasItems || !host) {
			layout.style.width = '';
			layout.style.height = '';
			layout.style.minWidth = '';
			layout.style.minHeight = '';
			layout.style.transform = (state.layoutZoom === 1) ? '' : ('scale(' + state.layoutZoom + ')');
			return;
		}

		const hostW = Math.max(120, host.clientWidth - 16);
		const hostH = Math.max(120, host.clientHeight - 16);
		layout.style.width = bounds.maxX + 'px';
		layout.style.height = bounds.maxY + 'px';
		layout.style.minWidth = '0';
		layout.style.minHeight = '0';

		let visW = 0;
		let visH = 0;
		if (state.layoutRotate90) {
			visW = bounds.h * state.layoutZoom;
			visH = bounds.w * state.layoutZoom;
			const targetLeft = (visW < hostW) ? ((hostW - visW) / 2) : 0;
			const targetTop = (visH < hostH) ? ((hostH - visH) / 2) : 0;
			const tx = Math.round(targetLeft + bounds.maxY * state.layoutZoom);
			const ty = Math.round(targetTop - bounds.minX * state.layoutZoom);
			layout.style.transform = 'translate(' + tx + 'px, ' + ty + 'px) rotate(90deg) scale(' + state.layoutZoom + ')';
		} else {
			visW = bounds.w * state.layoutZoom;
			visH = bounds.h * state.layoutZoom;
			const targetLeft = (visW < hostW) ? ((hostW - visW) / 2) : 0;
			const targetTop = (visH < hostH) ? ((hostH - visH) / 2) : 0;
			const tx = Math.round(targetLeft - bounds.minX * state.layoutZoom);
			const ty = Math.round(targetTop - bounds.minY * state.layoutZoom);
			layout.style.transform = 'translate(' + tx + 'px, ' + ty + 'px) scale(' + state.layoutZoom + ')';
		}
		const fitsAll = (!state.buildMode && visW <= hostW + 2 && visH <= hostH + 2);
		host.style.overflow = fitsAll ? 'hidden' : 'auto';
		if (fitsAll) {
			host.scrollLeft = 0;
			host.scrollTop = 0;
		}
		const addrScale = (!isDesktopOrTablet() && state.layoutZoom < 0.95)
			? Math.min(1.85, Math.max(1.0, 0.92 / Math.max(0.25, state.layoutZoom)))
			: 1;
		host.style.setProperty('--rc-addr-scale', addrScale.toFixed(2));
	}

	function fitLayoutToHost() {
		const layout = document.getElementById('layout');
		const host = document.getElementById('rc-layout-host');
		if (!layout || !host) return;
		const bounds = getLayoutContentBounds(layout);
		if (!bounds.hasItems) return;
		const availW = Math.max(120, host.clientWidth - 28);
		const availH = Math.max(120, host.clientHeight - 28);
		const contentW = state.layoutRotate90 ? bounds.h : bounds.w;
		const contentH = state.layoutRotate90 ? bounds.w : bounds.h;
		const fitScale = Math.min(availW / contentW, availH / contentH);
		state.layoutZoom = Math.max(0.2, Math.min(2.0, Math.round(fitScale * 100) / 100));
		state.layoutManualZoom = false;
		applyLayoutZoom();
		host.scrollLeft = 0;
		host.scrollTop = 0;
		renderLayoutControls();
	}

	function updateGridCursor() {
		const cursor = document.getElementById('rc-grid-cursor');
		if (!cursor) return;
		if (state.buildMode && state.buildTool === 'place') {
			cursor.style.display = 'block';
			cursor.style.left = (state.buildPosX * 36) + 'px';
			cursor.style.top = (state.buildPosY * 36) + 'px';
		} else {
			cursor.style.display = 'none';
		}
	}

	function applyMoveSelectionHighlight() {
		const layout = document.getElementById('layout');
		if (!layout) return;
		layout.querySelectorAll('.rc-build-moving').forEach(function (el) {
			el.classList.remove('rc-build-moving');
		});
		state.buildMoveIds.forEach(function (id) {
			const el = document.getElementById(id);
			if (el) el.classList.add('rc-build-moving');
		});
	}

	function clearMoveSelection() {
		if (state.buildMoveIds.length > 0) {
			state.buildMoveIds.forEach(function (id) {
				const el = document.getElementById(id);
				if (el) el.classList.remove('rc-build-moving');
			});
			state.buildMoveIds = [];
		}
	}

	function moveSelectedItems(dx, dy, keepSelection) {
		if ((dx === 0 && dy === 0) || state.buildMoveIds.length === 0) return;
		if (typeof window.parseObjectIdentifier !== 'function') return;
		const objIds = [];
		state.buildMoveIds.forEach(function (id) {
			if (document.getElementById(id)) {
				objIds.push(window.parseObjectIdentifier(id).replace('=', ''));
			}
		});
		if (objIds.length === 0) {
			clearMoveSelection();
			renderLayoutControls();
			return;
		}
		if (!keepSelection) {
			clearMoveSelection();
			renderLayoutControls();
		}
		fetch('/?cmd=movegroup&ids=' + encodeURIComponent(objIds.join(',')) + '&dx=' + dx + '&dy=' + dy, { cache: 'no-store' })
			.then(function () {
				if (typeof window.loadLayout === 'function') window.loadLayout();
				if (keepSelection) {
					setTimeout(applyMoveSelectionHighlight, 180);
					setTimeout(applyMoveSelectionHighlight, 450);
				}
			})
			.catch(function () {});
	}

	function isLayoutAddrVisible() {
		if (state.layoutShowAddr !== null) return !!state.layoutShowAddr;
		return isDesktopOrTablet() && state.centerView === 'split';
	}

	function updateLayoutAddressBadges() {
		const host = document.getElementById('rc-layout-host');
		const layout = document.getElementById('layout');
		if (!host || !layout) return;
		const show = isLayoutAddrVisible();
		host.classList.toggle('rc-show-addr', show);
		host.classList.toggle('rc-addr-rot90', !!state.layoutRotate90);
		// Auf Smartphones bei starkem Herauszoomen Badges sanft gegen-skalieren fuer gute Lesbarkeit
		const z = Math.max(0.25, state.layoutZoom || 1);
		const invScale = (!isDesktopOrTablet() && z < 0.95)
			? Math.min(1.85, Math.max(1.0, 0.92 / z))
			: 1;
		host.style.setProperty('--rc-addr-scale', invScale.toFixed(2));
		if (!show) return;

		// Belegte Rasterzellen (36px) ermitteln, damit Badges bevorzugt in freien Raum ausweichen
		const occupied = {};
		layout.querySelectorAll('.layout_item').forEach(function (it) {
			const lx = Math.round((parseFloat(it.style.left) || 0) / 36);
			const ly = Math.round((parseFloat(it.style.top) || 0) / 36);
			const svg = it.querySelector('svg');
			let wCells = 1;
			let hCells = 1;
			if (svg) {
				const sw = Math.max(1, Math.round((parseFloat(svg.getAttribute('width')) || 36) / 36));
				const sh = Math.max(1, Math.round((parseFloat(svg.getAttribute('height')) || 36) / 36));
				const tf = (svg.style && svg.style.transform) ? svg.style.transform : '';
				const isRot90 = tf.indexOf('90deg') !== -1 || tf.indexOf('270deg') !== -1;
				wCells = isRot90 ? sh : sw;
				hCells = isRot90 ? sw : sh;
			}
			for (let dx = 0; dx < wCells; dx++) {
				for (let dy = 0; dy < hCells; dy++) {
					occupied[(lx + dx) + ',' + (ly + dy)] = true;
				}
			}
		});

		const groups = [
			{ prefix: 'sw_', list: state.switches || [] },
			{ prefix: 'si_', list: state.signals || [] },
			{ prefix: 'a_', list: state.accessories || [] }
		];
		groups.forEach(function (g) {
			g.list.forEach(function (item) {
				if (!item || !item.id || !item.address) return;
				const el = document.getElementById(g.prefix + item.id);
				if (!el) return;
				el.title = (item.name ? (item.name + ' ') : '') + '(#' + item.address + ')';
				let badge = el.querySelector(':scope > .rc-layout-addr-badge');
				if (!badge) {
					badge = document.createElement('span');
					badge.className = 'rc-layout-addr-badge';
					el.appendChild(badge);
				}
				const txt = '#' + item.address;
				if (badge.textContent !== txt) badge.textContent = txt;

				// Freie Nachbarzelle suchen: oben -> unten -> rechts -> links -> zentriert auf Element
				const gx = Math.round((parseFloat(el.style.left) || 0) / 36);
				const gy = Math.round((parseFloat(el.style.top) || 0) / 36);
				let pos = 'center';
				if (!occupied[gx + ',' + (gy - 1)]) pos = 'top';
				else if (!occupied[gx + ',' + (gy + 1)]) pos = 'bottom';
				else if (!occupied[(gx + 1) + ',' + gy]) pos = 'right';
				else if (!occupied[(gx - 1) + ',' + gy]) pos = 'left';
				badge.setAttribute('data-pos', pos);
			});
		});
	}

	let rcCornerMenuListenersBound = false;
	function ensureCornerMenuListeners() {
		if (rcCornerMenuListenersBound) return;
		rcCornerMenuListenersBound = true;
		document.addEventListener('click', function (ev) {
			if (state.layoutMenuOpen) {
				const lc = document.getElementById('rc-layout-controls');
				if (lc && !lc.contains(ev.target)) {
					state.layoutMenuOpen = false;
					renderLayoutControls();
				}
			}
			if (state.sbMenuOpen) {
				const sc = document.getElementById('rc-sb-corner-wrap');
				if (sc && !sc.contains(ev.target)) {
					state.sbMenuOpen = false;
					renderSwitchboard();
				}
			}
		});
		document.addEventListener('keydown', function (ev) {
			if (ev.key === 'Escape') {
				if (state.layoutMenuOpen) {
					state.layoutMenuOpen = false;
					renderLayoutControls();
				}
				if (state.sbMenuOpen) {
					state.sbMenuOpen = false;
					renderSwitchboard();
				}
			}
		});
	}

	function renderLayoutControls() {
		const ctrl = document.getElementById('rc-layout-controls');
		const bar = document.getElementById('rc-build-bar');
		const host = document.getElementById('rc-layout-host');
		if (!ctrl || !bar) return;
		ensureCornerMenuListeners();

		const zoomPct = Math.round(state.layoutZoom * 100);
		const addrOn = isLayoutAddrVisible();
		const lblZoom = state.lang === 'en' ? 'Zoom' : (state.lang === 'es' ? 'Zoom' : 'Zoom');
		const lblView = state.lang === 'en' ? 'View' : (state.lang === 'es' ? 'Vista' : 'Ansicht');
		const lblEdit = state.lang === 'en' ? 'Edit' : (state.lang === 'es' ? 'Editar' : 'Bearbeiten');
		const lblAddr = state.lang === 'en' ? 'Addresses (#)' : (state.lang === 'es' ? 'Direcciones (#)' : 'Adressen (#)');
		const lblLayers = state.lang === 'en' ? 'Manage layers…' : (state.lang === 'es' ? 'Gestionar capas…' : 'Ebenen verwalten…');
		const lblDone = state.lang === 'en' ? 'Done' : (state.lang === 'es' ? 'Listo' : 'Fertig');

		const menuHtml = state.layoutMenuOpen
			? [
				'<div class="rc-corner-menu" id="rc-layout-menu">',
				'  <div class="rc-corner-section">',
				'    <div class="rc-corner-label">' + escapeHtml(lblZoom) + '</div>',
				'    <div class="rc-corner-row">',
				'      <div class="rc-zoom-group" style="flex:1;">',
				'        <button type="button" id="rc-zoom-out" class="rc-zoom-btn" title="Zoom -">&minus;</button>',
				'        <button type="button" id="rc-zoom-reset" class="rc-zoom-btn" style="flex:1;" title="100%">' + zoomPct + '%</button>',
				'        <button type="button" id="rc-zoom-in" class="rc-zoom-btn" title="Zoom +">+</button>',
				'      </div>',
				'      <button type="button" id="rc-layout-fit" class="rc-corner-pill" title="Auto-Fit">' + escapeHtml(t('layoutFit')) + '</button>',
				'    </div>',
				'  </div>',
				'  <div class="rc-corner-section">',
				'    <div class="rc-corner-label">' + escapeHtml(lblView) + '</div>',
				'    <div class="rc-corner-grid-2">',
				'      <button type="button" id="rc-layout-addr" class="rc-corner-pill' + (addrOn ? ' active' : '') + '"># ' + escapeHtml(lblAddr) + '</button>',
				'      <button type="button" id="rc-layout-rot90" class="rc-corner-pill' + (state.layoutRotate90 ? ' active' : '') + '">' + rcIcon('rotate', 'rc-ico-xs') + ' ' + escapeHtml(t('layoutRotate90')) + '</button>',
				'    </div>',
				'  </div>',
				'  <div class="rc-corner-section">',
				'    <div class="rc-corner-label">' + escapeHtml(lblEdit) + '</div>',
				'    <div class="rc-corner-col">',
				'      <button type="button" id="rc-build-toggle" class="rc-corner-item' + (state.buildMode ? ' active' : '') + '">' + rcIcon('wrench', 'rc-ico-xs') + ' <span>' + escapeHtml(t('buildMode')) + '</span></button>',
				'      <button type="button" id="rc-layout-layers-btn" class="rc-corner-item">' + rcIcon('layers', 'rc-ico-xs') + ' <span>' + escapeHtml(lblLayers) + '</span></button>',
				'    </div>',
				'  </div>',
				'</div>'
			].join('\n')
			: '';

		ctrl.innerHTML = [
			'<div class="rc-corner-wrap">',
			(state.buildMode ? ('  <button type="button" id="rc-build-exit-pill" class="rc-corner-status-pill">' + rcIcon('wrench', 'rc-ico-xs') + ' ' + escapeHtml(lblDone) + '</button>') : ''),
			'  <button type="button" id="rc-layout-menu-btn" class="rc-corner-gear-btn' + (state.layoutMenuOpen || state.buildMode ? ' active' : '') + '" title="' + escapeHtml(state.lang === 'en' ? 'Layout menu' : 'Gleisplan-Menü') + '">' + rcIcon('gear', 'rc-ico-xs') + '</button>',
			menuHtml,
			'</div>'
		].join('\n');

		const menuBtn = document.getElementById('rc-layout-menu-btn');
		if (menuBtn) {
			menuBtn.addEventListener('click', function (ev) {
				ev.stopPropagation();
				state.layoutMenuOpen = !state.layoutMenuOpen;
				if (state.layoutMenuOpen) state.sbMenuOpen = false;
				renderLayoutControls();
			});
		}
		const exitPill = document.getElementById('rc-build-exit-pill');
		if (exitPill) {
			exitPill.addEventListener('click', function () {
				state.buildMode = false;
				clearMoveSelection();
				applyLayoutZoom();
				renderLayoutControls();
				updateGridCursor();
			});
		}
		const menuEl = document.getElementById('rc-layout-menu');
		if (menuEl) {
			menuEl.addEventListener('click', function (ev) { ev.stopPropagation(); });
		}

		const zoomOut = document.getElementById('rc-zoom-out');
		if (zoomOut) zoomOut.addEventListener('click', function () {
			state.layoutManualZoom = true;
			state.layoutZoom = Math.max(0.2, state.layoutZoom - 0.15);
			applyLayoutZoom();
			renderLayoutControls();
		});
		const zoomReset = document.getElementById('rc-zoom-reset');
		if (zoomReset) zoomReset.addEventListener('click', function () {
			state.layoutManualZoom = true;
			state.layoutZoom = 1;
			applyLayoutZoom();
			renderLayoutControls();
		});
		const zoomIn = document.getElementById('rc-zoom-in');
		if (zoomIn) zoomIn.addEventListener('click', function () {
			state.layoutManualZoom = true;
			state.layoutZoom = Math.min(2.0, state.layoutZoom + 0.15);
			applyLayoutZoom();
			renderLayoutControls();
		});
		const fitBtn = document.getElementById('rc-layout-fit');
		if (fitBtn) fitBtn.addEventListener('click', function () {
			fitLayoutToHost();
			renderLayoutControls();
		});
		const addrBtn = document.getElementById('rc-layout-addr');
		if (addrBtn) addrBtn.addEventListener('click', function () {
			state.layoutShowAddr = !isLayoutAddrVisible();
			try { localStorage.setItem('rc_layout_show_addr', state.layoutShowAddr ? '1' : '0'); } catch (e) { /* ignore */ }
			renderLayoutControls();
			updateLayoutAddressBadges();
		});
		const rotBtn = document.getElementById('rc-layout-rot90');
		if (rotBtn) rotBtn.addEventListener('click', function () {
			state.layoutRotate90 = !state.layoutRotate90;
			fitLayoutToHost();
			updateLayoutAddressBadges();
			renderLayoutControls();
		});
		const layersBtn = document.getElementById('rc-layout-layers-btn');
		if (layersBtn) layersBtn.addEventListener('click', function () {
			state.layoutMenuOpen = false;
			renderLayoutControls();
			if (typeof window.loadPopup === 'function') window.loadPopup('/?cmd=layerlist');
		});
		const buildBtn = document.getElementById('rc-build-toggle');
		if (buildBtn) buildBtn.addEventListener('click', function () {
			state.buildMode = !state.buildMode;
			state.layoutMenuOpen = false;
			if (!state.buildMode) clearMoveSelection();
			applyLayoutZoom();
			renderLayoutControls();
			updateGridCursor();
		});
		updateLayoutAddressBadges();

		if (host) host.classList.toggle('build-active', state.buildMode);
		bar.classList.toggle('active', state.buildMode);

		if (!state.buildMode) {
			bar.innerHTML = '';
			return;
		}

		const moveCount = state.buildMoveIds.length;
		let hint = t('buildHintPlace') + ' (X:' + state.buildPosX + ', Y:' + state.buildPosY + ')';
		if (state.buildTool === 'rotate') hint = t('buildHintRotate');
		else if (state.buildTool === 'type') hint = t('buildHintType');
		else if (state.buildTool === 'move') hint = moveCount > 0 ? (moveCount + '× ' + t('buildHintMoveDrop')) : t('buildHintMovePick');
		else if (state.buildTool === 'edit') hint = t('buildHintEdit');
		else if (state.buildTool === 'delete') hint = moveCount > 0
			? (moveCount + '× ' + (state.lang === 'en' ? 'selected — click Delete to remove' : (state.lang === 'es' ? 'seleccionados — pulsa Eliminar' : 'ausgewählt — zum Löschen bestätigen')))
			: (state.lang === 'en' ? 'Tap or drag box to select items to delete' : (state.lang === 'es' ? 'Toca o arrastra para seleccionar y eliminar' : 'Elemente antippen oder Rahmen ziehen zum Löschen'));

		const moveBarHtml = (state.buildTool === 'move')
			? [
				'<div class="rc-build-row">',
				'  <button type="button" class="rc-tool-btn" id="rc-move-sel-all">' + escapeHtml(t('sbAll')) + '</button>',
				(moveCount > 0 ? '  <button type="button" class="rc-tool-btn" id="rc-move-clear">&times; (' + moveCount + ')</button>' : ''),
				(moveCount > 0 ? '  <button type="button" class="rc-add-btn" data-nudge="-1,0" title="Left">&larr;</button>' : ''),
				(moveCount > 0 ? '  <button type="button" class="rc-add-btn" data-nudge="0,-1" title="Up">&uarr;</button>' : ''),
				(moveCount > 0 ? '  <button type="button" class="rc-add-btn" data-nudge="0,1" title="Down">&darr;</button>' : ''),
				(moveCount > 0 ? '  <button type="button" class="rc-add-btn" data-nudge="1,0" title="Right">&rarr;</button>' : ''),
				'</div>'
			].join('\n')
			: (state.buildTool === 'delete'
				? [
					'<div class="rc-build-row">',
					'  <button type="button" class="rc-tool-btn" id="rc-move-sel-all">' + escapeHtml(t('sbAll')) + '</button>',
					(moveCount > 0 ? '  <button type="button" class="rc-tool-btn" id="rc-move-clear">&times; (' + moveCount + ')</button>' : ''),
					(moveCount > 0 ? '  <button type="button" class="rc-btn-danger-ghost" id="rc-del-selected" style="padding:5px 11px;">' + rcIcon('trash', 'rc-ico-xs') + ' ' + escapeHtml(t('toolDelete')) + ' (' + moveCount + ')</button>' : ''),
					'</div>'
				].join('\n')
				: '');

		bar.innerHTML = [
			'<div class="rc-build-row">',
			'  <button type="button" class="rc-tool-btn' + (state.buildTool === 'place' ? ' active' : '') + '" data-btool="place">' + rcIcon('place') + ' ' + escapeHtml(t('toolPlace')) + '</button>',
			'  <button type="button" class="rc-tool-btn' + (state.buildTool === 'rotate' ? ' active' : '') + '" data-btool="rotate">' + rcIcon('rotate') + ' ' + escapeHtml(t('toolRotate')) + '</button>',
			'  <button type="button" class="rc-tool-btn' + (state.buildTool === 'type' ? ' active' : '') + '" data-btool="type">' + rcIcon('trackType') + ' ' + escapeHtml(t('toolType')) + '</button>',
			'  <button type="button" class="rc-tool-btn' + (state.buildTool === 'move' ? ' active' : '') + '" data-btool="move">' + rcIcon('move') + ' ' + escapeHtml(t('toolMove')) + '</button>',
			'  <button type="button" class="rc-tool-btn' + (state.buildTool === 'edit' ? ' active' : '') + '" data-btool="edit">' + rcIcon('edit') + ' ' + escapeHtml(t('toolEdit')) + '</button>',
			'  <button type="button" class="rc-tool-btn' + (state.buildTool === 'delete' ? ' active' : '') + '" data-btool="delete">' + rcIcon('trash') + ' ' + escapeHtml(t('toolDelete')) + '</button>',
			'  <span class="rc-build-hint">' + escapeHtml(hint) + '</span>',
			'</div>',
			moveBarHtml,
			'<div class="rc-build-row">',
			'  <button type="button" class="rc-add-btn" data-addcmd="trackedit&amp;track=0">' + escapeHtml(t('addTrack')) + '</button>',
			'  <button type="button" class="rc-add-btn" data-addcmd="switchedit&amp;switch=0">' + escapeHtml(t('addSwitch')) + '</button>',
			'  <button type="button" class="rc-add-btn" data-addcmd="signaledit&amp;signal=0">' + escapeHtml(t('addSignal')) + '</button>',
			'  <button type="button" class="rc-add-btn" data-addcmd="accessoryedit&amp;accessory=0">' + escapeHtml(t('addAccessory')) + '</button>',
			'  <button type="button" class="rc-add-btn" data-addcmd="feedbackedit&amp;feedback=0">' + escapeHtml(t('addFeedback')) + '</button>',
			'  <button type="button" class="rc-add-btn" data-addcmd="routeedit&amp;route=0">' + escapeHtml(t('addRoute')) + '</button>',
			'  <button type="button" class="rc-add-btn" data-addcmd="textedit&amp;text=0">' + escapeHtml(t('addText')) + '</button>',
			'</div>'
		].join('\n');

		bar.querySelectorAll('[data-btool]').forEach(function (btn) {
			btn.addEventListener('click', function () {
				clearMoveSelection();
				state.buildTool = btn.getAttribute('data-btool');
				renderLayoutControls();
				updateGridCursor();
			});
		});

		const selAllBtn = document.getElementById('rc-move-sel-all');
		if (selAllBtn) {
			selAllBtn.addEventListener('click', function () {
				const layout = document.getElementById('layout');
				if (!layout) return;
				const ids = [];
				layout.querySelectorAll('.layout_item').forEach(function (it) {
					if (it.id) ids.push(it.id);
				});
				state.buildMoveIds = ids;
				applyMoveSelectionHighlight();
				renderLayoutControls();
			});
		}

		const clearSelBtn = document.getElementById('rc-move-clear');
		if (clearSelBtn) {
			clearSelBtn.addEventListener('click', function () {
				clearMoveSelection();
				renderLayoutControls();
			});
		}

		const delSelBtn = document.getElementById('rc-del-selected');
		if (delSelBtn) {
			delSelBtn.addEventListener('click', function () {
				const ids = state.buildMoveIds.slice();
				if (!ids.length) return;
				const qMsg = state.lang === 'en'
					? ('Really delete ' + ids.length + ' selected item(s)?')
					: (state.lang === 'es'
						? ('¿Eliminar ' + ids.length + ' elemento(s) seleccionado(s)?')
						: (ids.length + ' ausgewählte(s) Element(e) wirklich löschen?'));
				if (!window.confirm(qMsg)) return;
				// Fahrstrassen zuerst loeschen, damit Abhaengigkeiten keine Gleise/Weichen blockieren
				const prio = function (id) {
					if (id.indexOf('r_') === 0) return 0;
					if (id.indexOf('si_') === 0 || id.indexOf('f_') === 0) return 1;
					if (id.indexOf('sw_') === 0 || id.indexOf('a_') === 0) return 2;
					return 3;
				};
				ids.sort(function (a, b) { return prio(a) - prio(b); });
				delSelBtn.disabled = true;
				let chain = Promise.resolve();
				ids.forEach(function (id) {
					if (typeof window.parseObjectIdentifier !== 'function') return;
					const parsed = window.parseObjectIdentifier(id);
					const eq = parsed.indexOf('=');
					if (eq <= 0) return;
					const typeName = parsed.slice(0, eq);
					chain = chain.then(function () {
						return fetch('/?cmd=' + typeName + 'delete&' + parsed, { cache: 'no-store' }).catch(function () {});
					});
				});
				chain.then(function () {
					clearMoveSelection();
					renderLayoutControls();
					setTimeout(function () {
						loadSwitchboardData();
						updateLayoutAddressBadges();
					}, 300);
				});
			});
		}

		bar.querySelectorAll('[data-nudge]').forEach(function (btn) {
			btn.addEventListener('click', function () {
				const parts = (btn.getAttribute('data-nudge') || '0,0').split(',');
				moveSelectedItems(parseInt(parts[0], 10) || 0, parseInt(parts[1], 10) || 0, true);
			});
		});

		bar.querySelectorAll('[data-addcmd]').forEach(function (btn) {
			btn.addEventListener('click', function () {
				window.layoutPosX = state.buildPosX;
				window.layoutPosY = state.buildPosY;
				if (typeof window.loadPopup === 'function') {
					window.loadPopup('/?cmd=' + btn.getAttribute('data-addcmd'));
				}
			});
		});
	}

	function isOperationalLayoutItem(item) {
		if (!item || !item.id) return false;
		return item.id.indexOf('sw_') === 0
			|| item.id.indexOf('si_') === 0
			|| item.id.indexOf('a_') === 0
			|| item.id.indexOf('r_') === 0;
	}

	function bindLayoutBuildHandler(layout) {
		if (layout.getAttribute('data-rc-build-bound') === '1') return;
		layout.setAttribute('data-rc-build-bound', '1');

		// Im normalen Fahrmodus (Build Mode AUS) kein Bearbeitungs-Kontextmenue auf Strecken/Gleisen
		layout.addEventListener('contextmenu', function (event) {
			if (state.uiMode !== 'modern' || state.buildMode) return;
			const item = event.target.closest ? event.target.closest('.layout_item') : null;
			if (!isOperationalLayoutItem(item)) {
				event.preventDefault();
				event.stopPropagation();
			}
		}, true);

		// Desktop-Auswahlrahmen (Linksklick-Ziehen), Shift+Klick & Gruppen-Drag-and-Drop im Move-Modus
		let dragState = null;
		let suppressNextClick = false;

		function getSelectRectEl() {
			let r = document.getElementById('rc-select-rect');
			if (!r) {
				r = document.createElement('div');
				r.id = 'rc-select-rect';
				document.body.appendChild(r);
			}
			return r;
		}

		layout.addEventListener('pointerdown', function (event) {
			if (state.uiMode !== 'modern' || !state.buildMode || (state.buildTool !== 'move' && state.buildTool !== 'delete')) return;
			if (event.button !== 0) return;

			const item = event.target.closest ? event.target.closest('.layout_item') : null;
			event.preventDefault();
			event.stopPropagation();

			if (state.buildTool === 'delete') {
				if (item && item.id) {
					const idx = state.buildMoveIds.indexOf(item.id);
					if (idx === -1) state.buildMoveIds.push(item.id);
					else state.buildMoveIds.splice(idx, 1);
					applyMoveSelectionHighlight();
					renderLayoutControls();
					suppressNextClick = true;
					return;
				}
				dragState = {
					mode: 'box',
					startX: event.clientX,
					startY: event.clientY,
					shift: event.shiftKey,
					baseIds: event.shiftKey ? state.buildMoveIds.slice() : [],
					moved: false
				};
				return;
			}

			if (item && item.id) {
				if (event.shiftKey) {
					const idx = state.buildMoveIds.indexOf(item.id);
					if (idx === -1) state.buildMoveIds.push(item.id);
					else state.buildMoveIds.splice(idx, 1);
					applyMoveSelectionHighlight();
					renderLayoutControls();
					suppressNextClick = true;
					return;
				}
				if (state.buildMoveIds.indexOf(item.id) === -1) {
					state.buildMoveIds = [item.id];
					applyMoveSelectionHighlight();
					renderLayoutControls();
				}
				dragState = {
					mode: 'move',
					startX: event.clientX,
					startY: event.clientY,
					dxCells: 0,
					dyCells: 0,
					moved: false
				};
			} else {
				dragState = {
					mode: 'box',
					startX: event.clientX,
					startY: event.clientY,
					shift: event.shiftKey,
					baseIds: event.shiftKey ? state.buildMoveIds.slice() : [],
					moved: false
				};
			}
		}, true);

		window.addEventListener('pointermove', function (event) {
			if (!dragState) return;
			const dxPx = event.clientX - dragState.startX;
			const dyPx = event.clientY - dragState.startY;
			if (!dragState.moved && Math.hypot(dxPx, dyPx) < 5) return;
			dragState.moved = true;

			if (dragState.mode === 'move') {
				const step = 36 * state.layoutZoom;
				const dxCells = Math.round(dxPx / step);
				const dyCells = Math.round(dyPx / step);
				if (dxCells !== dragState.dxCells || dyCells !== dragState.dyCells) {
					dragState.dxCells = dxCells;
					dragState.dyCells = dyCells;
					const tx = dxCells * 36;
					const ty = dyCells * 36;
					state.buildMoveIds.forEach(function (id) {
						const el = document.getElementById(id);
						if (el) el.style.transform = (tx || ty) ? ('translate(' + tx + 'px,' + ty + 'px)') : '';
					});
				}
			} else if (dragState.mode === 'box') {
				const x1 = Math.min(dragState.startX, event.clientX);
				const y1 = Math.min(dragState.startY, event.clientY);
				const x2 = Math.max(dragState.startX, event.clientX);
				const y2 = Math.max(dragState.startY, event.clientY);
				const boxEl = getSelectRectEl();
				boxEl.style.display = 'block';
				boxEl.style.left = x1 + 'px';
				boxEl.style.top = y1 + 'px';
				boxEl.style.width = (x2 - x1) + 'px';
				boxEl.style.height = (y2 - y1) + 'px';

				const nextIds = dragState.baseIds.slice();
				layout.querySelectorAll('.layout_item').forEach(function (it) {
					if (!it.id) return;
					const target = it.querySelector('svg') || it;
					const r = target.getBoundingClientRect();
					const intersects = !(r.right < x1 || r.left > x2 || r.bottom < y1 || r.top > y2);
					if (intersects && nextIds.indexOf(it.id) === -1) {
						nextIds.push(it.id);
					}
				});
				state.buildMoveIds = nextIds;
				applyMoveSelectionHighlight();
			}
		});

		window.addEventListener('pointerup', function () {
			if (!dragState) return;
			const st = dragState;
			dragState = null;

			if (st.mode === 'move') {
				state.buildMoveIds.forEach(function (id) {
					const el = document.getElementById(id);
					if (el) el.style.transform = '';
				});
				if (st.moved) {
					suppressNextClick = true;
					if (st.dxCells !== 0 || st.dyCells !== 0) {
						moveSelectedItems(st.dxCells, st.dyCells, true);
					}
				}
			} else if (st.mode === 'box') {
				const boxEl = document.getElementById('rc-select-rect');
				if (boxEl) boxEl.style.display = 'none';
				if (st.moved) {
					suppressNextClick = true;
					renderLayoutControls();
				} else if (!st.shift) {
					clearMoveSelection();
					renderLayoutControls();
				}
			}
		});

		layout.addEventListener('click', function (event) {
			if (state.uiMode !== 'modern') return;
			if (suppressNextClick) {
				suppressNextClick = false;
				event.preventDefault();
				event.stopPropagation();
				return;
			}

			const item = event.target.closest ? event.target.closest('.layout_item') : null;

			// Im normalen Fahrmodus: nur Weichen (sw_), Signale (si_), Zubehoer (a_) und Fahrstrassen (r_) schalten;
			// Strecken/Gleise (t_), Texte (tx_) usw. blockieren, damit nichts versehentlich bearbeitet wird
			if (!state.buildMode) {
				if (item && !isOperationalLayoutItem(item)) {
					event.preventDefault();
					event.stopPropagation();
				}
				return;
			}
			const rect = layout.getBoundingClientRect();
			const gx = Math.max(0, Math.floor((event.clientX - rect.left) / (36 * state.layoutZoom)));
			const gy = Math.max(0, Math.floor((event.clientY - rect.top) / (36 * state.layoutZoom)));

			if (state.buildTool === 'place') {
				if (!item) {
					state.buildPosX = gx;
					state.buildPosY = gy;
					window.layoutPosX = gx;
					window.layoutPosY = gy;
					updateGridCursor();
					renderLayoutControls();
				}
				return;
			}

			event.preventDefault();
			event.stopPropagation();

			if (state.buildTool === 'rotate') {
				if (item && item.id && typeof window.rotateObject === 'function') {
					window.rotateObject(item.id);
				}
				return;
			}

			if (state.buildTool === 'type') {
				if (item && item.id && typeof window.changeLayoutItemType === 'function') {
					window.changeLayoutItemType(item.id, true);
				}
				return;
			}

			if (state.buildTool === 'edit') {
				if (item && item.id && typeof window.parseObjectIdentifier === 'function' && typeof window.loadPopup === 'function') {
					const parsed = window.parseObjectIdentifier(item.id); // e.g. "switch=2"
					const eq = parsed.indexOf('=');
					if (eq > 0) {
						const typeName = parsed.slice(0, eq);
						window.loadPopup('/?cmd=' + typeName + 'edit&' + parsed);
					}
				}
				return;
			}

			if (state.buildTool === 'delete') {
				// Mehrfachauswahl & Rahmenauswahl werden ueber pointerdown/pointermove/pointerup gesteuert
				return;
			}

			if (state.buildTool === 'move') {
				// Auswahl & Drag-and-Drop werden direkt ueber pointerdown/pointermove/pointerup gesteuert
				return;
			}
		}, true);
	}

	function restoreLayoutToLegacy() {
		if (!state.layoutMountedInModern) return;
		state.buildMode = false;
		clearMoveSelection();
		const cursor = document.getElementById('rc-grid-cursor');
		if (cursor && cursor.parentNode) cursor.parentNode.removeChild(cursor);
		const layerSel = document.getElementById('layer_selector');
		const layout = document.getElementById('layout');
		const anchor = document.getElementById('reduce_locos');
		if (layerSel) {
			layerSel.style.display = '';
			document.body.insertBefore(layerSel, anchor || null);
		}
		if (layout) {
			layout.style.transform = '';
			layout.style.transformOrigin = '';
			layout.style.width = '';
			layout.style.height = '';
			layout.style.minWidth = '';
			layout.style.minHeight = '';
			layout.querySelectorAll('.rc-layout-addr-badge').forEach(function (b) { b.remove(); });
			document.body.insertBefore(layout, anchor || null);
		}
		state.layoutMountedInModern = false;
	}

	function getSwitchSvg(type, swState) {
		const cAct = '#38bdf8';
		const cInact = '#475569';
		const cBase = '#cbd5e1';
		const isTurn = (swState === 0);
		const isStr = (swState === 1);
		const isThird = (swState === 2);

		if (type === 0) { // SwitchTypeLeft
			return '<svg viewBox="0 0 36 36" class="rc-sb-svg">'
				+ '<polygon points="15,30 21,36 15,36" fill="' + cBase + '"/>'
				+ '<polygon points="0,15 15,30 15,36 0,21" fill="' + (isTurn ? cAct : cInact) + '"/>'
				+ '<polygon points="15,0 21,0 21,36 15,30" fill="' + (isStr ? cAct : cInact) + '"/>'
				+ '</svg>';
		}
		if (type === 1) { // SwitchTypeRight
			return '<svg viewBox="0 0 36 36" class="rc-sb-svg">'
				+ '<polygon points="21,30 21,36 15,36" fill="' + cBase + '"/>'
				+ '<polygon points="21,30 36,15 36,21 21,36" fill="' + (isTurn ? cAct : cInact) + '"/>'
				+ '<polygon points="15,0 21,0 21,30 15,36" fill="' + (isStr ? cAct : cInact) + '"/>'
				+ '</svg>';
		}
		if (type === 2) { // SwitchTypeThreeWay (Dreiwegweiche)
			return '<svg viewBox="0 0 36 36" class="rc-sb-svg">'
				+ '<polygon points="18,33 21,36 15,36" fill="' + cBase + '"/>'
				+ '<polygon points="0,15 15,30 15,36 0,21" fill="' + (isTurn ? cAct : cInact) + '"/>'
				+ '<polygon points="15,36 15,30 18,33" fill="' + ((isTurn || isStr) ? cAct : cInact) + '"/>'
				+ '<polygon points="15,0 21,0 21,30 18,33 15,30" fill="' + (isStr ? cAct : cInact) + '"/>'
				+ '<polygon points="21,30 21,36 18,33" fill="' + ((isStr || isThird) ? cAct : cInact) + '"/>'
				+ '<polygon points="21,30 36,15 36,21 21,36" fill="' + (isThird ? cAct : cInact) + '"/>'
				+ '</svg>';
		}
		if (type === 3) { // SwitchTypeMaerklinLeft (DKW Links)
			return '<svg viewBox="0 0 36 72" class="rc-sb-svg rc-sb-svg-dkw">'
				+ '<polygon points="0,15 9,24 9,30 0,21" fill="' + cBase + '"/>'
				+ '<polygon points="15,0 21,0 21,24 15,18" fill="' + cBase + '"/>'
				+ '<polygon points="27,42 36,51 36,57 27,48" fill="' + cBase + '"/>'
				+ '<polygon points="15,48 21,54 21,72 15,72" fill="' + cBase + '"/>'
				+ '<polygon points="3,24 9,30 9,42 15,48 15,54 3,42" fill="' + (isTurn ? cAct : cInact) + '"/>'
				+ '<polygon points="21,18 33,30 33,48 27,42 27,30 21,24" fill="' + (isTurn ? cAct : cInact) + '"/>'
				+ '<polygon points="9,24 15,30 15,18 21,24 21,36 27,42 27,48 21,42 21,54 15,48 15,36 9,30" fill="' + (isStr ? cAct : cInact) + '"/>'
				+ '</svg>';
		}
		if (type === 4) { // SwitchTypeMaerklinRight (DKW Rechts)
			return '<svg viewBox="0 0 36 72" class="rc-sb-svg rc-sb-svg-dkw">'
				+ '<polygon points="0,51 9,42 9,48 0,57" fill="' + cBase + '"/>'
				+ '<polygon points="15,0 21,0 21,18 15,24" fill="' + cBase + '"/>'
				+ '<polygon points="27,24 36,15 36,21 27,30" fill="' + cBase + '"/>'
				+ '<polygon points="15,54 21,48 21,72 15,72" fill="' + cBase + '"/>'
				+ '<polygon points="3,48 3,30 15,18 15,24 9,30 9,42" fill="' + (isTurn ? cAct : cInact) + '"/>'
				+ '<polygon points="21,48 27,42 27,30 33,24 33,42 21,54" fill="' + (isTurn ? cAct : cInact) + '"/>'
				+ '<polygon points="9,42 15,36 15,24 21,18 21,30 27,24 27,30 21,36 21,48 15,54 15,42 9,48" fill="' + (isStr ? cAct : cInact) + '"/>'
				+ '</svg>';
		}
		return getSwitchSvg(0, swState);
	}

	const RC_SVG = {
		link: '<path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"/><path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"/>',
		gear: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h.01a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51h.01a1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v.01a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>',
		layers: '<polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 17 12 22 22 17"/><polyline points="2 12 12 17 22 12"/>',
		wrench: '<path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/>',
		place: '<circle cx="12" cy="12" r="7"/><line x1="12" y1="2" x2="12" y2="6"/><line x1="12" y1="18" x2="12" y2="22"/><line x1="2" y1="12" x2="6" y2="12"/><line x1="18" y1="12" x2="22" y2="12"/>',
		rotate: '<path d="M21 12a9 9 0 1 1-2.64-6.36"/><polyline points="21 3 21 9 15 9"/>',
		camera: '<path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/>',
		trackType: '<polyline points="17 1 21 5 17 9"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><polyline points="7 23 3 19 7 15"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/>',
		move: '<polyline points="5 9 2 12 5 15"/><polyline points="9 5 12 2 15 5"/><polyline points="15 19 12 22 9 19"/><polyline points="19 9 22 12 19 15"/><line x1="2" y1="12" x2="22" y2="12"/><line x1="12" y1="2" x2="12" y2="22"/>',
		edit: '<path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4Z"/>',
		trash: '<polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/>',
		save: '<path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z"/><polyline points="17 21 17 13 7 13 7 21"/><polyline points="7 3 7 8 15 8"/>',
		search: '<circle cx="11" cy="11" r="7"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>',
		bolt: '<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>',
		route: '<circle cx="6" cy="6" r="2"/><circle cx="18" cy="18" r="2"/><path d="M8 6h5a4 4 0 0 1 4 4v6"/><path d="M6 8v6a4 4 0 0 0 4 4h6"/>',
		alert: '<path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>',
		power: '<path d="M18.36 6.64a9 9 0 1 1-12.73 0"/><line x1="12" y1="2" x2="12" y2="12"/>',
		volumeOn: '<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.54 8.46a5 5 0 0 1 0 7.07"/><path d="M19.07 4.93a10 10 0 0 1 0 14.14"/>',
		volumeOff: '<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><line x1="23" y1="9" x2="17" y2="15"/><line x1="17" y1="9" x2="23" y2="15"/>',
		loco: '<rect x="3" y="7" width="18" height="10" rx="2"/><line x1="3" y1="12" x2="21" y2="12"/><circle cx="8" cy="19" r="1.5"/><circle cx="16" cy="19" r="1.5"/><line x1="2" y1="21" x2="22" y2="21"/>',
		user: '<path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/>',
		play: '<polygon points="6 4 20 12 6 20 6 4"/>',
		stop: '<rect x="5" y="5" width="14" height="14" rx="2"/>',
		halt: '<polygon points="7.86 2 16.14 2 22 7.86 22 16.14 16.14 22 7.86 22 2 16.14 2 7.86 7.86 2"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/>',
		lock: '<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
		unlock: '<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 7.6-1.7"/>',
		check: '<polyline points="20 6 9 17 4 12"/>',
		ban: '<circle cx="12" cy="12" r="9"/><line x1="5.6" y1="5.6" x2="18.4" y2="18.4"/>',
		eye: '<path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7-11-7-11-7z"/><circle cx="12" cy="12" r="3"/>',
		eyeOff: '<path d="M17.94 17.94A10.94 10.94 0 0 1 12 19c-7 0-11-7-11-7a21.77 21.77 0 0 1 5.06-5.94"/><path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 7 11 7a21.8 21.8 0 0 1-2.66 3.74"/><line x1="1" y1="1" x2="23" y2="23"/>'
	};

	function rcIcon(name, cls) {
		const path = RC_SVG[name] || '';
		return '<svg viewBox="0 0 24 24" class="rc-ico' + (cls ? (' ' + cls) : '') + '" aria-hidden="true">' + path + '</svg>';
	}

	function getLegacyMenuIcon(cmd, fallbackName) {
		const svg = document.querySelector('.menu button[onclick*="cmd=' + cmd + '"] svg, .menu button.button_' + cmd + ' svg');
		if (!svg) return fallbackName ? rcIcon(fallbackName) : '';
		const clone = svg.cloneNode(true);
		clone.removeAttribute('width');
		clone.removeAttribute('height');
		clone.setAttribute('viewBox', '0 0 36 36');
		clone.setAttribute('class', 'rc-legacy-ico');
		clone.querySelectorAll('*').forEach(function (node) {
			const tag = (node.tagName || '').toLowerCase();
			const fill = (node.getAttribute('fill') || '').toLowerCase();
			const stroke = (node.getAttribute('stroke') || '').toLowerCase();
			const st = (node.getAttribute('style') || '');
			const stLow = st.toLowerCase();
			if (fill === 'black' || fill === '#000' || fill === '#000000') {
				node.setAttribute('fill', 'currentColor');
			} else if (fill === 'white' || fill === '#fff' || fill === '#ffffff') {
				node.setAttribute('fill', '#181a20');
			} else if (!fill && (tag === 'polygon' || tag === 'circle' || tag === 'path' || tag === 'rect' || tag === 'text')) {
				if (stLow.indexOf('fill:') === -1) node.setAttribute('fill', 'currentColor');
			}
			if (stroke === 'black' || stroke === '#000' || stroke === '#000000') {
				node.setAttribute('stroke', 'currentColor');
			}
			if (st) {
				node.setAttribute('style', st
					.replace(/stroke\s*:\s*black/gi, 'stroke:currentColor')
					.replace(/fill\s*:\s*black/gi, 'fill:currentColor'));
			}
		});
		return clone.outerHTML;
	}

	function getSignalSvg(sig) {
		if (sig && sig.svg && sig.svg.indexOf('<svg') !== -1) {
			const stateCls = (sig.state === 0) ? 'signal_stop' : 'signal_clear';
			let html = sig.svg
				.replace(/height="36"\s+width="36"/g, 'viewBox="0 0 36 36" class="rc-sb-svg"')
				.replace(/width="36"\s+height="36"/g, 'viewBox="0 0 36 36" class="rc-sb-svg"');
			html = html.replace(/class="inline-block[^"]*"/, 'class="rc-sb-sig-legacy ' + stateCls + '"');
			return html;
		}
		const isClear = sig && (sig.state !== 0);
		return '<svg viewBox="0 0 36 36" class="rc-sb-svg">'
			+ '<rect x="12" y="4" width="12" height="28" rx="4" fill="#1e293b" stroke="#64748b" stroke-width="1.5"/>'
			+ '<circle cx="18" cy="12" r="4" fill="' + (isClear ? '#451a1a' : '#ef4444') + '"/>'
			+ '<circle cx="18" cy="24" r="4" fill="' + (isClear ? '#22c55e' : '#14331f') + '"/>'
			+ '</svg>';
	}

	function getAccessorySvg(accType, accState) {
		const isOn = (accState !== 0);
		const type = (accType || 0) & 0x3F;
		const cTrack = '#94a3b8';
		const cAcc = isOn ? '#22c55e' : '#64748b';
		const cRay = isOn ? '#facc15' : 'none';
		const cLamp = isOn ? '#fef08a' : '#cbd5e1';
		let inner = '';

		if (type === 1 || type === 3) {
			inner += '<polygon points="15,0 21,0 21,36 15,36" fill="' + cTrack + '"/>';
		} else if (type === 2) {
			inner += '<polygon points="0,21 0,15 21,36 15,36" fill="' + cTrack + '"/>';
		}

		if (type === 0 || type === 1 || type === 2) {
			inner += '<polygon points="10,10 26,10 26,26 10,26" fill="' + cAcc + '"/>';
		} else if (type === 3) { // Decoupler (Entkuppler)
			inner += '<polygon points="13,6 13,30 11,28 11,8" fill="' + cAcc + '"/>'
				+ '<polygon points="23,6 25,8 25,28 23,30" fill="' + cAcc + '"/>';
		} else if (type === 4) { // Light (Lampe)
			inner = '<circle cx="18" cy="18" r="5" fill="' + cLamp + '"/>'
				+ '<polygon points="15,23 21,23 21,30 18,32 15,30" fill="#94a3b8"/>'
				+ (isOn
					? '<g stroke="' + cRay + '" stroke-width="2" stroke-linecap="round">'
						+ '<line x1="10.2" y1="22" x2="5" y2="25.5"/><line x1="9" y1="18" x2="3" y2="18"/>'
						+ '<line x1="10.2" y1="13.5" x2="5" y2="10.5"/><line x1="13.5" y1="10.2" x2="10.5" y2="5"/>'
						+ '<line x1="18" y1="9" x2="18" y2="3"/><line x1="22.5" y1="10.2" x2="25.5" y2="5"/>'
						+ '<line x1="25.8" y1="13.5" x2="31" y2="10.5"/><line x1="27" y1="18" x2="33" y2="18"/>'
						+ '<line x1="25.8" y1="22.5" x2="31" y2="25.5"/></g>'
					: '');
		} else if (type === 5) { // LightInhouse (Hausbeleuchtung)
			inner = '<polyline points="0,10.5 18,0.5 36,10.5" stroke="#cbd5e1" stroke-width="1.5" fill="none"/>'
				+ '<rect x="3.5" y="8.5" width="29" height="27" stroke="#cbd5e1" stroke-width="1.5" fill="none"/>'
				+ '<path d="M13,10 A5,5 0 0,0 23,10 Z" fill="' + cLamp + '"/>'
				+ (isOn
					? '<g stroke="' + cRay + '" stroke-width="2" stroke-linecap="round">'
						+ '<line x1="25.8" y1="14.5" x2="31" y2="17.5"/><line x1="22.5" y1="17.8" x2="25.5" y2="23"/>'
						+ '<line x1="18" y1="19" x2="18" y2="25"/><line x1="13.5" y1="17.8" x2="10.5" y2="23"/>'
						+ '<line x1="10.2" y1="14.5" x2="5" y2="17.5"/></g>'
					: '');
		} else if (type === 6) { // LightStreet (Strassenlaterne)
			inner = '<polyline points="4.5,36 4.5,9.5 6.5,7.5 23,3.5" stroke="#cbd5e1" stroke-width="1.5" fill="none"/>'
				+ '<path d="M13.7,7.5 A5,5 0 0,0 23,5 Z" fill="' + cLamp + '"/>'
				+ (isOn
					? '<g stroke="' + cRay + '" stroke-width="2" stroke-linecap="round">'
						+ '<line x1="25.8" y1="9.5" x2="31" y2="12.5"/><line x1="22.5" y1="12.8" x2="25.5" y2="18"/>'
						+ '<line x1="18" y1="14" x2="18" y2="20"/><line x1="13.5" y1="12.8" x2="10.5" y2="18"/></g>'
					: '');
		}
		return '<svg viewBox="0 0 36 36" class="rc-sb-svg">' + inner + '</svg>';
	}

	let threeWayOutsideHandler = null;

	function closeThreeWayPopover() {
		const el = document.getElementById('rc-threeway-popover');
		if (el) el.remove();
		if (threeWayOutsideHandler) {
			document.removeEventListener('click', threeWayOutsideHandler, false);
			threeWayOutsideHandler = null;
		}
	}

	function openThreeWayPopover(switchId, anchorEvent, itemId) {
		closeThreeWayPopover();
		const host = document.getElementById('rc-pane-center') || document.getElementById('rc-layout-host');
		if (!host) return;
		const sw = state.switches.find(function (s) { return s.id === switchId; });
		const title = (sw && sw.name) ? sw.name : ('#' + switchId);
		const curState = sw ? sw.state : -1;

		const pop = document.createElement('div');
		pop.id = 'rc-threeway-popover';
		pop.className = 'rc-threeway-popover';
		pop.innerHTML = [
			'<div class="rc-threeway-head">',
			'  <div class="rc-threeway-title">' + escapeHtml(title) + '</div>',
			'  <button type="button" class="rc-threeway-close" id="rc-tw-close" aria-label="Close">&times;</button>',
			'</div>',
			'<div class="rc-threeway-grid">',
			'  <button type="button" class="rc-threeway-btn' + (curState === 0 ? ' active' : '') + '" data-tw-state="turnout" data-tw-num="0"><span class="rc-threeway-arrow">&#8598;</span><span>' + escapeHtml(t('twLeft')) + '</span></button>',
			'  <button type="button" class="rc-threeway-btn' + (curState === 1 ? ' active' : '') + '" data-tw-state="straight" data-tw-num="1"><span class="rc-threeway-arrow">&#8593;</span><span>' + escapeHtml(t('twStraight')) + '</span></button>',
			'  <button type="button" class="rc-threeway-btn' + (curState === 2 ? ' active' : '') + '" data-tw-state="third" data-tw-num="2"><span class="rc-threeway-arrow">&#8599;</span><span>' + escapeHtml(t('twRight')) + '</span></button>',
			'</div>'
		].join('\n');
		host.appendChild(pop);

		// Direkt an der Position der Weiche oeffnen und sauber im sichtbaren Bereich halten
		const hostRect = host.getBoundingClientRect();
		const itemEl = itemId ? document.getElementById(itemId) : null;
		let anchorX = hostRect.left + hostRect.width / 2;
		let anchorY = hostRect.top + hostRect.height / 2;
		if (itemEl) {
			const r = itemEl.getBoundingClientRect();
			if (r.width > 0 || r.height > 0) {
				anchorX = r.left + r.width / 2;
				anchorY = r.top + r.height / 2;
			}
		} else if (anchorEvent && typeof anchorEvent.clientX === 'number') {
			anchorX = anchorEvent.clientX;
			anchorY = anchorEvent.clientY;
		}
		const popW = pop.offsetWidth || 280;
		const popH = pop.offsetHeight || 120;
		const pad = 10;
		let left = (anchorX - hostRect.left) - popW / 2;
		let top = (anchorY - hostRect.top) + 18;
		if (top + popH + pad > hostRect.height) {
			top = (anchorY - hostRect.top) - popH - 18;
		}
		left = Math.max(pad, Math.min(left, Math.max(pad, hostRect.width - popW - pad)));
		top = Math.max(pad, Math.min(top, Math.max(pad, hostRect.height - popH - pad)));
		pop.style.left = Math.round(left) + 'px';
		pop.style.top = Math.round(top) + 'px';

		pop.addEventListener('click', function (ev) { ev.stopPropagation(); });
		const closeBtn = document.getElementById('rc-tw-close');
		if (closeBtn) closeBtn.addEventListener('click', closeThreeWayPopover);

		pop.querySelectorAll('[data-tw-state]').forEach(function (btn) {
			btn.addEventListener('click', function () {
				const st = btn.getAttribute('data-tw-state');
				const num = parseInt(btn.getAttribute('data-tw-num'), 10);
				sendCmd('/?cmd=switchstate&switch=' + switchId + '&state=' + st);
				if (sw) sw.state = num;
				closeThreeWayPopover();
			});
		});

		setTimeout(function () {
			threeWayOutsideHandler = function (ev) {
				if (pop.contains(ev.target)) return;
				const paneCenter = document.getElementById('rc-pane-center');
				if (paneCenter && paneCenter.contains(ev.target)) {
					closeThreeWayPopover();
				}
			};
			document.addEventListener('click', threeWayOutsideHandler, false);
		}, 0);
	}

	function installThreeWayMenuHook() {
		if (window.__rcThreeWayHooked || typeof window.showOnClickMenu !== 'function') return;
		window.__rcThreeWayHooked = true;
		const origShowOnClickMenu = window.showOnClickMenu;
		window.showOnClickMenu = function (event, ID) {
			if (state.uiMode === 'modern' && !state.buildMode && typeof ID === 'string') {
				const m = /^sw?_(\d+)$/.exec(ID);
				if (m) {
					const swId = parseInt(m[1], 10);
					const sw = state.switches.find(function (s) { return s.id === swId; });
					const menuEl = document.getElementById(ID + '_onclick');
					const isThreeWay = (sw && sw.type === 2) || (menuEl && menuEl.querySelector('.menu_third'));
					if (swId > 0 && isThreeWay) {
						if (event && typeof event.stopPropagation === 'function') event.stopPropagation();
						if (typeof window.hideAllContextMenus === 'function') window.hideAllContextMenus();
						openThreeWayPopover(swId, event, ID);
						return false;
					}
				}
			}
			return origShowOnClickMenu.apply(this, arguments);
		};
	}

	function getCameraStreamSrc(url, bustCache) {
		const raw = (url || '').trim();
		if (!raw) return '';
		if (!bustCache) return raw;
		return raw + (raw.indexOf('?') >= 0 ? '&' : '?') + '_t=' + Date.now();
	}

	function getCamerasSignature() {
		return JSON.stringify(state.cameras || []);
	}

	function updateCameraButtonsVisibility() {
		const hasCam = Array.isArray(state.cameras) && state.cameras.length > 0 && state.showCameraTab !== false;
		document.querySelectorAll('.rc-cockpit-pill[data-pane="camera"], [data-cview="camera"], .rc-tab-btn[data-tab="camera"]').forEach(function (el) {
			el.style.display = hasCam ? '' : 'none';
		});
		['left', 'right'].forEach(function (side) {
			if (state.slots[side] && state.slots[side].mode === 'camera') {
				state.slots[side].mode = 'loco';
			}
		});
		if (!hasCam) {
			state.cameraPipOpen = false;
			if (state.centerView === 'camera') {
				state.centerView = 'layout';
			}
			if (state.activeTab === 'camera') {
				state.activeTab = 'layout';
			}
		} else {
			if (state.cameraPipIndex >= state.cameras.length) state.cameraPipIndex = 0;
			if (typeof state.cameraViewMode === 'number' && state.cameraViewMode >= state.cameras.length) {
				state.cameraViewMode = state.cameras.length > 1 ? 'grid' : 0;
			}
		}
	}

	function stopCameraImagesIn(container) {
		if (!container) return;
		container.querySelectorAll('img').forEach(function (img) {
			if (img.getAttribute('src')) img.removeAttribute('src');
		});
		container.dataset.renderKey = '';
	}

	function updateCameraFeeds(forceReload) {
		const cams = Array.isArray(state.cameras) ? state.cameras : [];
		const hasCam = cams.length > 0;
		const centerVisible = isDesktopOrTablet()
			? (!state.cockpitMoreOpen && !!state.cockpit.center)
			: (state.activeTab === 'layout' || state.activeTab === 'switchboard' || state.activeTab === 'camera');
		const showFull = hasCam && centerVisible && state.centerView === 'camera';
		const showPip = hasCam && centerVisible && state.centerView !== 'camera' && !!state.cameraPipOpen;

		const camView = document.getElementById('rc-camera-view');
		if (camView) {
			if (showFull) {
				const effectiveMode = (cams.length === 1) ? 0 : state.cameraViewMode;
				const renderKey = effectiveMode + '|' + getCamerasSignature();
				if (forceReload || camView.dataset.renderKey !== renderKey) {
					camView.dataset.renderKey = renderKey;
					const isGrid = (effectiveMode === 'grid' && cams.length > 1);
					const selectorHtml = [
						'<select id="rc-cam-select" class="rc-cam-select">',
						(cams.length > 1 ? ('  <option value="grid"' + (isGrid ? ' selected' : '') + '>' + escapeHtml(t('cameraAllGrid')) + ' (' + cams.length + ')</option>') : ''),
						cams.map(function (c, i) {
							return '  <option value="' + i + '"' + (!isGrid && effectiveMode === i ? ' selected' : '') + '>' + escapeHtml(c.name) + '</option>';
						}).join('\n'),
						'</select>'
					].join('\n');

					const singleCam = !isGrid ? cams[effectiveMode] : null;
					const isCompactCam = !isDesktopOrTablet();
					const fsIcon = '<svg viewBox="0 0 24 24" class="rc-ico" aria-hidden="true"><polyline points="15 3 21 3 21 9"/><polyline points="9 21 3 21 3 15"/><line x1="21" y1="3" x2="14" y2="10"/><line x1="3" y1="21" x2="10" y2="14"/></svg>';
					const reloadIcon = '<svg viewBox="0 0 24 24" class="rc-ico" aria-hidden="true"><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/></svg>';
					const toolbarRight = [
						'<button type="button" id="rc-cam-reload-btn" class="rc-build-toggle" title="' + escapeHtml(t('cameraReconnect')) + '">' + (isCompactCam ? reloadIcon : escapeHtml(t('cameraReconnect'))) + '</button>',
						'<button type="button" id="rc-cam-fs-btn" class="rc-build-toggle" title="' + escapeHtml(t('cameraFullscreen')) + '">' + (isCompactCam ? fsIcon : escapeHtml(t('cameraFullscreen'))) + '</button>'
					].join('');

					let bodyHtml = '';
					if (isGrid) {
						bodyHtml = '<div id="rc-camera-grid" class="rc-camera-grid">' + cams.map(function (c, i) {
							const rotStyle = c.rot ? (' style="transform:rotate(' + c.rot + 'deg);"') : '';
							return '<div class="rc-camera-tile" data-camtile="' + i + '">'
								+ '<img src="' + escapeHtml(getCameraStreamSrc(c.url, true)) + '" alt="' + escapeHtml(c.name) + '"' + rotStyle + '>'
								+ '<div class="rc-camera-tile-label">' + escapeHtml(c.name) + '</div>'
								+ '<div class="rc-camera-tile-err">' + escapeHtml(t('cameraNoSignal')) + '</div>'
								+ '</div>';
						}).join('') + '</div>';
					} else if (singleCam) {
						const rotStyle = singleCam.rot ? (' style="transform:rotate(' + singleCam.rot + 'deg);"') : '';
						bodyHtml = '<div id="rc-camera-stage" class="rc-camera-stage">'
							+ '<img id="rc-camera-img" src="' + escapeHtml(getCameraStreamSrc(singleCam.url, true)) + '" alt="' + escapeHtml(singleCam.name) + '"' + rotStyle + '>'
							+ '<div class="rc-camera-status">' + escapeHtml(t('cameraNoSignal')) + '</div>'
							+ '</div>';
					}

					camView.innerHTML = [
						'<div class="rc-camera-toolbar">',
						'  <div class="rc-layout-controls">' + selectorHtml + '</div>',
						'  <div class="rc-layout-controls">' + toolbarRight + '</div>',
						'</div>',
						bodyHtml
					].join('\n');

					const camSelect = document.getElementById('rc-cam-select');
					if (camSelect) {
						camSelect.addEventListener('change', function () {
							const v = camSelect.value;
							state.cameraViewMode = (v === 'grid') ? 'grid' : (parseInt(v, 10) || 0);
							updateCameraFeeds(true);
						});
					}
					camView.querySelectorAll('[data-camtile]').forEach(function (tile) {
						const img = tile.querySelector('img');
						if (img) {
							img.addEventListener('load', function () { tile.classList.remove('rc-cam-err'); });
							img.addEventListener('error', function () { if (img.getAttribute('src')) tile.classList.add('rc-cam-err'); });
						}
						tile.addEventListener('click', function () {
							state.cameraViewMode = parseInt(tile.getAttribute('data-camtile'), 10) || 0;
							updateCameraFeeds(true);
						});
					});
					const singleImg = document.getElementById('rc-camera-img');
					const stage = document.getElementById('rc-camera-stage');
					if (singleImg && stage) {
						singleImg.addEventListener('load', function () { stage.classList.remove('rc-cam-err'); });
						singleImg.addEventListener('error', function () { if (singleImg.getAttribute('src')) stage.classList.add('rc-cam-err'); });
					}
					const rotBtn = document.getElementById('rc-cam-rot-btn');
					if (rotBtn && singleCam) {
						rotBtn.addEventListener('click', function () {
							const nextRot = (singleCam.rot + 90) % 360;
							singleCam.rot = nextRot;
							sendCmd('/?cmd=camerasettings&action=rotate&index=' + effectiveMode + '&rot=' + nextRot);
							updateCameraFeeds(true);
						});
					}
					const reloadBtn = document.getElementById('rc-cam-reload-btn');
					if (reloadBtn) {
						reloadBtn.addEventListener('click', function () { updateCameraFeeds(true); });
					}
					const fsBtn = document.getElementById('rc-cam-fs-btn');
					if (fsBtn) {
						fsBtn.addEventListener('click', function () {
							const target = document.getElementById('rc-camera-stage') || document.getElementById('rc-camera-grid') || camView;
							if (document.fullscreenElement) document.exitFullscreen().catch(function () {});
							else if (target && target.requestFullscreen) target.requestFullscreen().catch(function () {});
						});
					}
				}
			} else {
				stopCameraImagesIn(camView);
			}
		}

		const pip = document.getElementById('rc-camera-pip');
		if (pip) {
			pip.classList.toggle('visible', showPip);
			if (showPip) {
				const idx = Math.min(state.cameraPipIndex, cams.length - 1);
				const cam = cams[idx];
				const pipKey = idx + '|' + cams.length + '|' + cam.url + '|' + cam.rot + '|' + cam.name;
				if (forceReload || pip.dataset.renderKey !== pipKey) {
					pip.dataset.renderKey = pipKey;
					const rotStyle = cam.rot ? (' style="transform:rotate(' + cam.rot + 'deg);"') : '';
					pip.innerHTML = [
						'<div class="rc-camera-pip-head">',
						'  <span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">' + escapeHtml(cam.name) + '</span>',
						'  <div class="rc-camera-pip-actions">',
						(cams.length > 1 ? '    <button type="button" id="rc-pip-prev" class="rc-camera-pip-btn">&lsaquo;</button>' : ''),
						(cams.length > 1 ? '    <button type="button" id="rc-pip-next" class="rc-camera-pip-btn">&rsaquo;</button>' : ''),
						'    <button type="button" id="rc-pip-expand" class="rc-camera-pip-btn" title="' + escapeHtml(t('cameraFullscreen')) + '">&#8599;</button>',
						'    <button type="button" id="rc-pip-close" class="rc-camera-pip-btn" title="Close">&times;</button>',
						'  </div>',
						'</div>',
						'<div class="rc-camera-pip-body"><img id="rc-camera-pip-img" src="' + escapeHtml(getCameraStreamSrc(cam.url, true)) + '" alt="' + escapeHtml(cam.name) + '"' + rotStyle + '></div>'
					].join('\n');
					const prevBtn = document.getElementById('rc-pip-prev');
					const nextBtn = document.getElementById('rc-pip-next');
					if (prevBtn) prevBtn.addEventListener('click', function () { state.cameraPipIndex = (idx - 1 + cams.length) % cams.length; updateCameraFeeds(true); });
					if (nextBtn) nextBtn.addEventListener('click', function () { state.cameraPipIndex = (idx + 1) % cams.length; updateCameraFeeds(true); });
					const expBtn = document.getElementById('rc-pip-expand');
					if (expBtn) {
						expBtn.addEventListener('click', function () {
							state.cameraPipOpen = false;
							state.cameraViewMode = idx;
							state.centerView = 'camera';
							applyLayout();
						});
					}
					const clsBtn = document.getElementById('rc-pip-close');
					if (clsBtn) {
						clsBtn.addEventListener('click', function () {
							state.cameraPipOpen = false;
							renderLayoutControls();
							updateCameraFeeds();
						});
					}
				}
			} else {
				stopCameraImagesIn(pip);
			}
		}
	}

	function applyCenterSubView() {
		const pCenter = document.getElementById('rc-pane-center');
		const layoutView = document.getElementById('rc-layout-view');
		const sbView = document.getElementById('rc-switchboard-view');
		const camView = document.getElementById('rc-camera-view');
		if (!layoutView || !sbView) return;
		updateCameraButtonsVisibility();
		const isSplit = isDesktopOrTablet() && (state.centerView === 'split');
		const isSb = !isSplit && (state.centerView === 'switchboard');
		const isCam = !isSplit && (state.centerView === 'camera' && state.cameras.length > 0);
		if (pCenter) pCenter.classList.toggle('rc-center-split', isSplit);
		layoutView.style.display = (isSplit || (!isSb && !isCam)) ? 'flex' : 'none';
		sbView.style.display = (isSplit || isSb) ? 'flex' : 'none';
		if (camView) camView.style.display = isCam ? 'flex' : 'none';
		document.querySelectorAll('[data-cview]').forEach(function (b) {
			b.classList.toggle('active', b.getAttribute('data-cview') === state.centerView);
		});
		if (isSplit) {
			renderSwitchboard();
			if (!state.layoutManualZoom) {
				requestAnimationFrame(function () { fitLayoutToHost(); });
			} else {
				applyLayoutZoom();
			}
		} else if (isSb) {
			renderSwitchboard();
		} else if (!isCam) {
			if (!state.layoutManualZoom) {
				requestAnimationFrame(function () { fitLayoutToHost(); });
			} else {
				applyLayoutZoom();
			}
		}
		updateCameraFeeds();
	}

	function executeSbGroup(group) {
		if (!group || !Array.isArray(group.steps)) return;
		group.steps.forEach(function (step, idx) {
			setTimeout(function () {
				if (step.kind === 'switch') {
					const stateName = step.state === 0 ? 'turnout' : (step.state === 2 ? 'third' : 'straight');
					sendCmd('/?cmd=switchstate&switch=' + step.id + '&state=' + stateName);
					const sw = state.switches.find(function (s) { return s.id === step.id; });
					if (sw) sw.state = step.state;
				} else if (step.kind === 'signal') {
					const sigName = step.state === 0 ? 'stop' : 'clear';
					sendCmd('/?cmd=signalstate&signal=' + step.id + '&state=' + sigName);
					const sig = state.signals.find(function (s) { return s.id === step.id; });
					if (sig) sig.state = step.state;
				} else if (step.kind === 'accessory') {
					sendCmd('/?cmd=accessorystate&accessory=' + step.id + '&state=' + (step.state ? 'on' : 'off'));
					const acc = state.accessories.find(function (a) { return a.id === step.id; });
					if (acc) acc.state = step.state;
				}
				if (idx === group.steps.length - 1 && state.centerView === 'switchboard') {
					renderSwitchboard();
				}
			}, idx * 120);
		});
	}

	function openLinkRouteModal() {
		const existing = document.getElementById('rc-sb-link-modal');
		if (existing) existing.remove();

		const items = [];
		state.switches.forEach(function (sw) { items.push({ kind: 'switch', id: sw.id, name: sw.name, type: sw.type, addr: sw.address }); });
		state.signals.forEach(function (sig) { items.push({ kind: 'signal', id: sig.id, name: sig.name, type: 0, addr: sig.address }); });
		state.accessories.forEach(function (acc) { items.push({ kind: 'accessory', id: acc.id, name: acc.name, type: 0, addr: acc.address }); });

		const rowsHtml = items.length === 0
			? '<p style="color:var(--rc-text-muted);font-size:13px;margin:0 0 12px;">' + escapeHtml(t('sbEmpty')) + '</p>'
			: '<div class="rc-sb-link-list">' + items.map(function (it, i) {
				let stateOpts = '';
				if (it.kind === 'switch') {
					if (it.type === 2) {
						stateOpts = '<option value="0">' + escapeHtml(t('sbLeft')) + '</option><option value="1" selected>' + escapeHtml(t('sbStraight')) + '</option><option value="2">' + escapeHtml(t('sbRight')) + '</option>';
					} else {
						stateOpts = '<option value="0">' + escapeHtml(t('sbTurnout')) + '</option><option value="1" selected>' + escapeHtml(t('sbStraight')) + '</option>';
					}
				} else if (it.kind === 'signal') {
					stateOpts = '<option value="0">' + escapeHtml(t('sbStop')) + '</option><option value="1" selected>' + escapeHtml(t('sbClear')) + '</option>';
				} else {
					stateOpts = '<option value="0">' + escapeHtml(t('sbOff')) + '</option><option value="1" selected>' + escapeHtml(t('sbOn')) + '</option>';
				}
				return '<div class="rc-sb-link-row">'
					+ '<label class="rc-sb-link-chk"><input type="checkbox" data-sbl-idx="' + i + '"><span>' + escapeHtml(it.name) + ' <small style="color:var(--rc-text-muted);">#' + it.addr + '</small></span></label>'
					+ '<select class="rc-select rc-sb-link-sel" data-sbl-state="' + i + '">' + stateOpts + '</select>'
					+ '</div>';
			}).join('') + '</div>';

		const modal = document.createElement('div');
		modal.id = 'rc-sb-link-modal';
		modal.className = 'rc-modal-backdrop';
		modal.innerHTML = [
			'<div class="rc-modal-box" style="width:min(480px,95vw);max-height:86dvh;display:flex;flex-direction:column;">',
			'  <h3 class="rc-modal-title">' + rcIcon('link') + ' ' + escapeHtml(t('sbLinkTitle')) + '</h3>',
			'  <input type="text" id="rc-sbl-name" class="rc-input" placeholder="' + escapeHtml(t('sbLinkNamePh')) + '" style="margin:8px 0 10px;">',
			'  <div style="flex:1 1 auto;min-height:0;overflow-y:auto;margin-bottom:12px;">' + rowsHtml + '</div>',
			'  <div class="rc-dir-grid" style="margin-bottom:0;">',
			'    <button type="button" id="rc-sbl-cancel" class="rc-btn-secondary" style="text-align:center;">' + escapeHtml(t('cancelBtn')) + '</button>',
			'    <button type="button" id="rc-sbl-save" class="rc-btn-primary">' + escapeHtml(t('sbLinkSave')) + '</button>',
			'  </div>',
			'</div>'
		].join('\n');
		document.body.appendChild(modal);

		modal.addEventListener('keydown', function (ev) { ev.stopPropagation(); });
		modal.addEventListener('click', function (ev) { if (ev.target === modal) modal.remove(); });
		document.getElementById('rc-sbl-cancel').addEventListener('click', function () { modal.remove(); });
		document.getElementById('rc-sbl-save').addEventListener('click', function () {
			const steps = [];
			modal.querySelectorAll('[data-sbl-idx]').forEach(function (chk) {
				if (!chk.checked) return;
				const idx = parseInt(chk.getAttribute('data-sbl-idx'), 10);
				const sel = modal.querySelector('[data-sbl-state="' + idx + '"]');
				const item = items[idx];
				if (item) {
					steps.push({ kind: item.kind, id: item.id, name: item.name, state: sel ? (parseInt(sel.value, 10) || 0) : 1 });
				}
			});
			if (steps.length === 0) return;
			const rawName = (document.getElementById('rc-sbl-name').value || '').trim();
			const name = rawName || steps.map(function (s) { return s.name; }).slice(0, 2).join(' + ');
			state.sbGroups.push({ id: 'g_' + Date.now(), name: name, steps: steps });
			saveSbGroups();
			modal.remove();
			renderSwitchboard();
		});
		const nameEl = document.getElementById('rc-sbl-name');
		if (nameEl) nameEl.focus();
	}

	function openQuickSwitchModal() {
		const existing = document.getElementById('rc-sb-qsw-modal');
		if (existing) existing.remove();

		let selType = 0;
		let selProto = 'MM';
		try {
			const savedProto = localStorage.getItem('rc_qsw_proto');
			if (savedProto === 'DCC' || savedProto === 'MM') selProto = savedProto;
		} catch (e) { /* ignore */ }

		let maxAddr = 0;
		state.switches.forEach(function (sw) {
			if (sw.address && sw.address > maxAddr) maxAddr = sw.address;
		});
		const nextAddr = maxAddr + 1;
		const cid = getDefaultControlId(state.slots.left);

		let ctrlHtml = '';
		if (state.controls.length > 1) {
			let opts = '';
			state.controls.forEach(function (c) {
				opts += '<option value="' + c.id + '"' + (c.id === cid ? ' selected' : '') + '>' + escapeHtml(c.name) + '</option>';
			});
			ctrlHtml = '<div class="rc-section-label">' + escapeHtml(t('controlStation')) + '</div>'
				+ '<select id="rc-qsw-ctrl" class="rc-select" style="margin-bottom:10px;">' + opts + '</select>';
		}

		const typeDefs = [
			{ id: 0, label: t('sbSwLeft') },
			{ id: 1, label: t('sbSwRight') },
			{ id: 2, label: t('sbSwThreeWay') },
			{ id: 3, label: t('sbSwDkwL') },
			{ id: 4, label: t('sbSwDkwR') }
		];
		const typesHtml = typeDefs.map(function (td) {
			return '<button type="button" class="rc-qsw-type-btn' + (td.id === selType ? ' active' : '') + '" data-qsw-type="' + td.id + '">'
				+ getSwitchSvg(td.id, 1)
				+ '<span>' + escapeHtml(td.label) + '</span>'
				+ '</button>';
		}).join('');

		const modal = document.createElement('div');
		modal.id = 'rc-sb-qsw-modal';
		modal.className = 'rc-modal-backdrop';
		modal.innerHTML = [
			'<div class="rc-modal-box" style="width:min(440px,94vw);">',
			'  <h3 class="rc-modal-title">' + escapeHtml(t('sbQuickSwitchTitle')) + '</h3>',
			'  <div class="rc-modal-sub">' + escapeHtml(t('sbQuickSwitchSub')) + '</div>',
			ctrlHtml,
			'  <input type="text" id="rc-qsw-name" class="rc-input" placeholder="' + escapeHtml(t('sbQuickSwitchNamePh')) + '" style="margin-bottom:10px;">',
			'  <div class="rc-qsw-types">' + typesHtml + '</div>',
			'  <div class="rc-qsw-row">',
			'    <div class="rc-qsw-proto">',
			'      <button type="button" class="rc-proto-btn' + (selProto === 'MM' ? ' active' : '') + '" data-qsw-proto="MM">MM</button>',
			'      <button type="button" class="rc-proto-btn' + (selProto === 'DCC' ? ' active' : '') + '" data-qsw-proto="DCC">DCC</button>',
			'    </div>',
			'    <div class="rc-qsw-addr">',
			'      <span class="rc-qsw-addr-lbl">#</span>',
			'      <input type="number" id="rc-qsw-addr" class="rc-input" inputmode="numeric" min="1" max="2048" value="' + nextAddr + '">',
			'    </div>',
			'  </div>',
			'  <label class="rc-qsw-layout-opt"><input type="checkbox" id="rc-qsw-on-layout"' + (state.sbAddToLayout ? ' checked' : '') + '><span>Auch auf dem Gleisplan anzeigen</span></label>',
			'  <div class="rc-dir-grid" style="margin-bottom:0;">',
			'    <button type="button" id="rc-qsw-cancel" class="rc-btn-secondary" style="text-align:center;">' + escapeHtml(t('cancelBtn')) + '</button>',
			'    <button type="button" id="rc-qsw-save" class="rc-btn-primary">' + escapeHtml(t('sbQuickSave')) + '</button>',
			'  </div>',
			'</div>'
		].join('\n');
		document.body.appendChild(modal);

		modal.addEventListener('keydown', function (ev) { ev.stopPropagation(); });
		modal.addEventListener('click', function (ev) { if (ev.target === modal) modal.remove(); });
		document.getElementById('rc-qsw-cancel').addEventListener('click', function () { modal.remove(); });

		modal.querySelectorAll('[data-qsw-type]').forEach(function (btn) {
			btn.addEventListener('click', function () {
				selType = parseInt(btn.getAttribute('data-qsw-type'), 10) || 0;
				modal.querySelectorAll('[data-qsw-type]').forEach(function (b) {
					b.classList.toggle('active', parseInt(b.getAttribute('data-qsw-type'), 10) === selType);
				});
			});
		});

		modal.querySelectorAll('[data-qsw-proto]').forEach(function (btn) {
			btn.addEventListener('click', function () {
				selProto = btn.getAttribute('data-qsw-proto') || 'MM';
				try { localStorage.setItem('rc_qsw_proto', selProto); } catch (e) { /* ignore */ }
				modal.querySelectorAll('[data-qsw-proto]').forEach(function (b) {
					b.classList.toggle('active', b.getAttribute('data-qsw-proto') === selProto);
				});
			});
		});

		function doSave() {
			const addrEl = document.getElementById('rc-qsw-addr');
			const nameEl = document.getElementById('rc-qsw-name');
			const ctrlEl = document.getElementById('rc-qsw-ctrl');
			const addr = Math.max(1, Math.min(2048, parseInt(addrEl ? addrEl.value : '', 10) || 1));
			const rawName = (nameEl ? nameEl.value : '').trim();
			const name = rawName || ('W' + addr);
			const useCid = ctrlEl ? (parseInt(ctrlEl.value, 10) || cid) : cid;
			const protoId = (selProto === 'DCC') ? 5 : 9;
			const onLayoutEl = document.getElementById('rc-qsw-on-layout');
			const placeOnLayout = !!(onLayoutEl && onLayoutEl.checked);
			state.sbAddToLayout = placeOnLayout;
			try { localStorage.setItem('rc_sb_add_to_layout', placeOnLayout ? '1' : '0'); } catch (e) { /* ignore */ }
			const hidSeed = (state.switches.length + state.signals.length + state.accessories.length + addr) % 100;
			const hidY = Math.floor((state.switches.length + addr) / 100) % 40;
			const posParams = placeOnLayout
				? '&posx=0&posy=0&posz=1&rotation=90'
				: ('&posx=' + hidSeed + '&posy=' + hidY + '&posz=-1&rotation=90');
			const url = '/?cmd=switchsave&switch=0'
				+ '&name=' + encodeURIComponent(name)
				+ '&type=' + selType
				+ '&control=' + useCid
				+ '&protocol=' + protoId
				+ '&address=' + addr
				+ posParams + '&duration=250';
			const saveBtn = document.getElementById('rc-qsw-save');
			if (saveBtn) saveBtn.disabled = true;
			fetch(url, { cache: 'no-store' }).then(function () {
				modal.remove();
				state.sbAddOpen = false;
				setTimeout(refreshUiStatus, 180);
			}).catch(function () {
				if (saveBtn) saveBtn.disabled = false;
			});
		}

		document.getElementById('rc-qsw-save').addEventListener('click', doSave);
		const nameInput = document.getElementById('rc-qsw-name');
		if (nameInput) {
			nameInput.addEventListener('keydown', function (ev) {
				if (ev.key === 'Enter') { ev.preventDefault(); doSave(); }
			});
			nameInput.focus();
		}
	}

	function getAllSwitchboardItems() {
		const out = [];
		state.switches.forEach(function (sw) {
			out.push({ key: 'sw:' + sw.id, name: sw.name, addr: '#' + sw.address, iconHtml: getSwitchSvg(sw.type, sw.state), cat: t('sbSwitches') });
		});
		state.signals.forEach(function (sig) {
			out.push({ key: 'sig:' + sig.id, name: sig.name, addr: '#' + sig.address, iconHtml: getSignalSvg(sig), cat: t('sbSignals') });
		});
		state.accessories.forEach(function (acc) {
			out.push({ key: 'acc:' + acc.id, name: acc.name, addr: '#' + acc.address, iconHtml: getAccessorySvg(acc.type, acc.state), cat: t('sbAccessories') });
		});
		state.routes.forEach(function (rt) {
			out.push({ key: 'rt:' + rt.id, name: rt.name, addr: '', iconHtml: rcIcon('route', 'rc-ico-xs'), cat: t('sbRoutes') });
		});
		state.sbGroups.forEach(function (grp) {
			out.push({ key: 'grp:' + grp.id, name: grp.name, addr: grp.steps.length + '×', iconHtml: rcIcon('link', 'rc-ico-xs'), cat: t('sbRoutes') });
		});
		return out;
	}

	function openSbTabModal(tabId) {
		const existing = tabId ? state.sbTabs.find(function (tb) { return tb.id === tabId; }) : null;
		const selectedSet = {};
		if (existing && Array.isArray(existing.items)) {
			existing.items.forEach(function (k) { selectedSet[k] = true; });
		}
		const allItems = getAllSwitchboardItems();
		const isEn = state.lang === 'en';
		const isEs = state.lang === 'es';
		const titleTxt = existing
			? (isEn ? 'Edit Switchboard Tab' : (isEs ? 'Editar pestaña' : 'Schaltpult-Tab bearbeiten'))
			: (isEn ? 'New Switchboard Tab' : (isEs ? 'Nueva pestaña' : 'Neuer Schaltpult-Tab'));
		const namePh = isEn ? 'Tab name (e.g. Station, Staging)…' : (isEs ? 'Nombre (ej. Estación)…' : 'Tab-Name (z.B. Bahnhof, Schattenbahnhof)…');
		const assignLbl = isEn ? 'Assigned elements' : (isEs ? 'Elementos asignados' : 'Zugeordnete Elemente');
		const allLbl = isEn ? 'All' : (isEs ? 'Todos' : 'Alle');
		const noneLbl = isEn ? 'None' : (isEs ? 'Ninguno' : 'Keine');
		const delLbl = isEn ? 'Delete tab' : (isEs ? 'Tab löschen' : 'Tab löschen');
		const cancelLbl = t('cancelBtn');
		const saveLbl = isEn ? 'Save' : (isEs ? 'Guardar' : 'Speichern');

		const modal = document.createElement('div');
		modal.className = 'rc-modal-backdrop';
		modal.innerHTML = [
			'<div class="rc-modal-box rc-sbtab-modal">',
			'  <h3 class="rc-modal-title">' + escapeHtml(titleTxt) + '</h3>',
			'  <input type="text" id="rc-sbtab-name" class="rc-input" placeholder="' + escapeHtml(namePh) + '" value="' + escapeHtml(existing ? existing.name : '') + '" style="margin-bottom:10px;">',
			'  <div class="rc-sbtab-bar">',
			'    <span class="rc-corner-label" style="margin:0;">' + escapeHtml(assignLbl) + ' (<span id="rc-sbtab-cnt">0</span>)</span>',
			'    <div style="display:flex;gap:6px;">',
			'      <button type="button" id="rc-sbtab-all" class="rc-corner-pill">' + escapeHtml(allLbl) + '</button>',
			'      <button type="button" id="rc-sbtab-none" class="rc-corner-pill">' + escapeHtml(noneLbl) + '</button>',
			'    </div>',
			'  </div>',
			'  <div id="rc-sbtab-list" class="rc-sbtab-list"></div>',
			'  <div class="rc-sbtab-foot">',
			(existing ? ('    <button type="button" id="rc-sbtab-del" class="rc-btn-danger-ghost">' + escapeHtml(delLbl) + '</button>') : '<span></span>'),
			'    <div style="display:flex;gap:8px;">',
			'      <button type="button" id="rc-sbtab-cancel" class="rc-btn-secondary">' + escapeHtml(cancelLbl) + '</button>',
			'      <button type="button" id="rc-sbtab-save" class="rc-btn-primary">' + escapeHtml(saveLbl) + '</button>',
			'    </div>',
			'  </div>',
			'</div>'
		].join('\n');

		const hostApp = document.getElementById('rc-modern-app') || document.body;
		hostApp.appendChild(modal);

		const listEl = document.getElementById('rc-sbtab-list');
		const cntEl = document.getElementById('rc-sbtab-cnt');
		const nameInput = document.getElementById('rc-sbtab-name');

		function renderList() {
			if (!listEl) return;
			const keys = Object.keys(selectedSet).filter(function (k) { return !!selectedSet[k]; });
			if (cntEl) cntEl.textContent = String(keys.length);
			if (!allItems.length) {
				listEl.innerHTML = '<div style="color:var(--rc-text-muted);font-size:12px;padding:12px 4px;">' + escapeHtml(t('sbEmpty')) + '</div>';
				return;
			}
			listEl.innerHTML = allItems.map(function (it) {
				const chk = !!selectedSet[it.key];
				return '<button type="button" class="rc-sbtab-row' + (chk ? ' checked' : '') + '" data-sbt-key="' + escapeHtml(it.key) + '">'
					+ '<span class="rc-sbtab-chk">' + (chk ? '✓' : '') + '</span>'
					+ '<span class="rc-sb-func-ico">' + it.iconHtml + '</span>'
					+ '<span class="rc-sbtab-row-name">' + escapeHtml(it.name) + '</span>'
					+ (it.addr ? ('<span class="rc-sb-func-addr">' + escapeHtml(it.addr) + '</span>') : '')
					+ '</button>';
			}).join('');
			listEl.querySelectorAll('[data-sbt-key]').forEach(function (row) {
				row.addEventListener('click', function () {
					const k = row.getAttribute('data-sbt-key');
					if (!k) return;
					if (selectedSet[k]) delete selectedSet[k];
					else selectedSet[k] = true;
					renderList();
				});
			});
		}
		renderList();

		function closeModal() { modal.remove(); }
		modal.addEventListener('click', function (ev) { if (ev.target === modal) closeModal(); });
		document.getElementById('rc-sbtab-cancel').addEventListener('click', closeModal);
		document.getElementById('rc-sbtab-all').addEventListener('click', function () {
			allItems.forEach(function (it) { selectedSet[it.key] = true; });
			renderList();
		});
		document.getElementById('rc-sbtab-none').addEventListener('click', function () {
			Object.keys(selectedSet).forEach(function (k) { delete selectedSet[k]; });
			renderList();
		});

		const delBtn = document.getElementById('rc-sbtab-del');
		if (delBtn && existing) {
			delBtn.addEventListener('click', function () {
				state.sbTabs = state.sbTabs.filter(function (tb) { return tb.id !== existing.id; });
				if (state.sbActiveTab === existing.id) state.sbActiveTab = 'all';
				saveSbTabs();
				closeModal();
				renderSwitchboard();
			});
		}

		function doSave() {
			const nm = (nameInput ? nameInput.value : '').trim();
			if (!nm) {
				if (nameInput) nameInput.focus();
				return;
			}
			const chosen = Object.keys(selectedSet).filter(function (k) { return !!selectedSet[k]; });
			if (existing) {
				existing.name = nm;
				existing.items = chosen;
				state.sbActiveTab = existing.id;
			} else {
				const newId = 'sbtab_' + Date.now() + '_' + Math.floor(Math.random() * 1000);
				state.sbTabs.push({ id: newId, name: nm, items: chosen });
				state.sbActiveTab = newId;
			}
			saveSbTabs();
			closeModal();
			renderSwitchboard();
		}

		document.getElementById('rc-sbtab-save').addEventListener('click', doSave);
		if (nameInput) {
			nameInput.addEventListener('keydown', function (ev) {
				ev.stopPropagation();
				if (ev.key === 'Enter') { ev.preventDefault(); doSave(); }
			});
			nameInput.focus();
		}
	}

	function renderSwitchboard() {
		const el = document.getElementById('rc-switchboard-view');
		if (!el) return;
		ensureCornerMenuListeners();

		// Aktiven benutzerdefinierten Tab prüfen
		let activeTabObj = null;
		if (state.sbActiveTab && state.sbActiveTab !== 'all') {
			activeTabObj = state.sbTabs.find(function (tb) { return tb.id === state.sbActiveTab; }) || null;
			if (!activeTabObj) {
				state.sbActiveTab = 'all';
				saveSbTabs();
			}
		}
		const tabItemSet = activeTabObj ? activeTabObj.items.reduce(function (acc, k) { acc[k] = true; return acc; }, {}) : null;
		const inActiveTab = function (key) {
			return !tabItemSet || !!tabItemSet[key];
		};

		const hidMap = state.sbHidden || {};
		const isHiddenKey = function (k) { return !!hidMap[k]; };
		const q = String(state.sbSearch || '').trim().toLowerCase();
		const matchesSbQuery = function (name, addr) {
			if (!q) return true;
			const hay = (String(name || '') + ' #' + String(addr || '') + ' ' + String(addr || '')).toLowerCase();
			return hay.indexOf(q) !== -1;
		};
		const totalSbAll = state.switches.length + state.signals.length + state.accessories.length + state.routes.length + state.sbGroups.length;
		const visSw = (state.sbEditMode ? state.switches : state.switches.filter(function (x) { return !isHiddenKey('sw:' + x.id); })).filter(function (x) { return inActiveTab('sw:' + x.id) && matchesSbQuery(x.name, x.address); });
		const visSig = (state.sbEditMode ? state.signals : state.signals.filter(function (x) { return !isHiddenKey('sig:' + x.id); })).filter(function (x) { return inActiveTab('sig:' + x.id) && matchesSbQuery(x.name, x.address); });
		const visAcc = (state.sbEditMode ? state.accessories : state.accessories.filter(function (x) { return !isHiddenKey('acc:' + x.id); })).filter(function (x) { return inActiveTab('acc:' + x.id) && matchesSbQuery(x.name, x.address); });
		const visRt = (state.sbEditMode ? state.routes : state.routes.filter(function (x) { return !isHiddenKey('rt:' + x.id); })).filter(function (x) { return inActiveTab('rt:' + x.id) && matchesSbQuery(x.name, ''); });
		const visGrp = (state.sbEditMode ? state.sbGroups : state.sbGroups.filter(function (x) { return !isHiddenKey('grp:' + x.id); })).filter(function (x) { return inActiveTab('grp:' + x.id) && matchesSbQuery(x.name, ''); });
		const hiddenTotal = (state.switches.filter(function (x) { return isHiddenKey('sw:' + x.id); }).length)
			+ (state.signals.filter(function (x) { return isHiddenKey('sig:' + x.id); }).length)
			+ (state.accessories.filter(function (x) { return isHiddenKey('acc:' + x.id); }).length)
			+ (state.routes.filter(function (x) { return isHiddenKey('rt:' + x.id); }).length)
			+ (state.sbGroups.filter(function (x) { return isHiddenKey('grp:' + x.id); }).length);

		const swCount = visSw.length;
		const sigCount = visSig.length;
		const accCount = visAcc.length;
		const rtCount = visRt.length + visGrp.length;

		if ((state.sbFilter === 'switches' && swCount === 0)
			|| (state.sbFilter === 'signals' && sigCount === 0)
			|| (state.sbFilter === 'accessories' && accCount === 0)
			|| (state.sbFilter === 'routes' && rtCount === 0)) {
			state.sbFilter = 'all';
		}

		const f = state.sbFilter;
		const showSw = (f === 'all' || f === 'switches');
		const showSig = (f === 'all' || f === 'signals');
		const showAcc = (f === 'all' || f === 'accessories');
		const showRt = (f === 'all' || f === 'routes');

		const catCount = (swCount > 0 ? 1 : 0) + (sigCount > 0 ? 1 : 0) + (accCount > 0 ? 1 : 0) + (rtCount > 0 ? 1 : 0);
		const isEn = state.lang === 'en';
		const isEs = state.lang === 'es';

		// Benutzerdefinierte Tabs links (analog zu den Gleisplan-Layer-Tabs!)
		const hasCustomTabs = state.sbTabs.length > 0;
		const sbTabsHtml = hasCustomTabs
			? ('<div class="rc-layer-tabs rc-sb-tabs">'
				+ '<button type="button" class="rc-layer-tab' + (!activeTabObj ? ' active' : '') + '" data-sbtab="all">' + escapeHtml(t('sbAll')) + '</button>'
				+ state.sbTabs.map(function (tb) {
					const isAct = activeTabObj && activeTabObj.id === tb.id;
					return '<button type="button" class="rc-layer-tab' + (isAct ? ' active' : '') + '" data-sbtab="' + escapeHtml(tb.id) + '" title="' + escapeHtml(isEn ? 'Double-click to edit tab' : 'Doppelklick zum Bearbeiten') + '">' + escapeHtml(tb.name) + '</button>';
				}).join('')
				+ '</div>')
			: '';

		const filterPillsHtml = (catCount > 1)
			? ('<div class="rc-corner-section">'
				+ '<div class="rc-corner-label">' + escapeHtml(isEn ? 'Filter' : (isEs ? 'Filtro' : 'Filter')) + '</div>'
				+ '<div class="rc-corner-wrap-pills">'
				+ '<button type="button" class="rc-corner-pill' + (f === 'all' ? ' active' : '') + '" data-sbf="all">' + escapeHtml(t('sbAll')) + '</button>'
				+ (swCount > 0 ? '<button type="button" class="rc-corner-pill' + (f === 'switches' ? ' active' : '') + '" data-sbf="switches">' + escapeHtml(t('sbSwitches')) + ' (' + swCount + ')</button>' : '')
				+ (sigCount > 0 ? '<button type="button" class="rc-corner-pill' + (f === 'signals' ? ' active' : '') + '" data-sbf="signals">' + escapeHtml(t('sbSignals')) + ' (' + sigCount + ')</button>' : '')
				+ (accCount > 0 ? '<button type="button" class="rc-corner-pill' + (f === 'accessories' ? ' active' : '') + '" data-sbf="accessories">' + escapeHtml(t('sbAccessories')) + ' (' + accCount + ')</button>' : '')
				+ (rtCount > 0 ? '<button type="button" class="rc-corner-pill' + (f === 'routes' ? ' active' : '') + '" data-sbf="routes">' + escapeHtml(t('sbRoutes')) + ' (' + rtCount + ')</button>' : '')
				+ '</div></div>')
			: '';

		const sbSearchHtml = (totalSbAll >= 6 || q)
			? '<input type="search" id="rc-sb-search" class="rc-input rc-corner-search" placeholder="' + escapeHtml(isEn ? 'Search (#addr / name)…' : (isEs ? 'Buscar (#dir / nombre)…' : 'Suchen (#Adr. / Name)…')) + '" value="' + escapeHtml(state.sbSearch || '') + '">'
			: '';

		const sbMenuHtml = state.sbMenuOpen
			? [
				'<div class="rc-corner-menu rc-corner-menu-wide" id="rc-sb-menu">',
				'  <div class="rc-corner-section">',
				'    <div class="rc-corner-label">' + escapeHtml(isEn ? 'Switchboard Tabs' : (isEs ? 'Pestañas' : 'Schaltpult-Tabs')) + '</div>',
				'    <div class="rc-corner-col">',
				'      <button type="button" class="rc-corner-item" id="rc-sb-tab-new"><span>+ ' + escapeHtml(isEn ? 'New tab…' : (isEs ? 'Nueva pestaña…' : 'Neuer Tab…')) + '</span></button>',
				(activeTabObj ? ('      <button type="button" class="rc-corner-item" id="rc-sb-tab-edit">' + rcIcon('edit', 'rc-ico-xs') + ' <span>' + escapeHtml((isEn ? 'Edit "' : '„') + activeTabObj.name + (isEn ? '"…' : '“ bearbeiten…')) + '</span></button>') : ''),
				'    </div>',
				'  </div>',
				'  <div class="rc-corner-section">',
				'    <div class="rc-corner-label">' + escapeHtml(isEn ? 'Add element' : (isEs ? 'Añadir elemento' : 'Element hinzufügen')) + '</div>',
				'    <div class="rc-corner-grid-2">',
				'      <button type="button" class="rc-corner-pill" id="rc-sb-quick-switch">' + escapeHtml(t('addSwitch')) + '</button>',
				'      <button type="button" class="rc-corner-pill" data-sb-add="signaledit&amp;signal=0">' + escapeHtml(t('addSignal')) + '</button>',
				'      <button type="button" class="rc-corner-pill" data-sb-add="accessoryedit&amp;accessory=0">' + escapeHtml(t('addAccessory')) + '</button>',
				'      <button type="button" class="rc-corner-pill" data-sb-add="routeedit&amp;route=0">' + escapeHtml(t('addRoute')) + '</button>',
				'    </div>',
				'    <button type="button" class="rc-corner-item" id="rc-sb-link-open" style="margin-top:6px;">' + rcIcon('link', 'rc-ico-xs') + ' <span>' + escapeHtml(t('sbLinkBtn')) + '</span></button>',
				'    <label class="rc-sb-layout-chk" style="margin-top:6px;"><input type="checkbox" id="rc-sb-add-layout"' + (state.sbAddToLayout ? ' checked' : '') + '><span>' + escapeHtml(isEn ? 'Also on layout' : (isEs ? 'También en plano' : 'Auch auf Gleisplan')) + '</span></label>',
				'  </div>',
				filterPillsHtml,
				'  <div class="rc-corner-section">',
				'    <div class="rc-corner-label">' + escapeHtml(isEn ? 'View & Edit' : (isEs ? 'Vista y edición' : 'Ansicht & Bearbeiten')) + '</div>',
				sbSearchHtml,
				'    <div class="rc-corner-col" style="margin-top:' + (sbSearchHtml ? '6px' : '0') + ';">',
				'      <button type="button" class="rc-corner-item' + (state.sbEditMode ? ' active' : '') + '" id="rc-sb-edit-toggle">' + rcIcon('edit', 'rc-ico-xs') + ' <span>' + escapeHtml(isEn ? 'Edit / hide tiles' : (isEs ? 'Editar / ocultar' : 'Bearbeiten / Ausblenden')) + '</span></button>',
				(hiddenTotal > 0 ? ('      <button type="button" class="rc-corner-item" id="rc-sb-unhide-all">' + rcIcon('eye', 'rc-ico-xs') + ' <span>' + escapeHtml(isEn ? ('Show all (' + hiddenTotal + ')') : ('Alle einblenden (' + hiddenTotal + ')')) + '</span></button>') : ''),
				'    </div>',
				'  </div>',
				'</div>'
			].join('\n')
			: '';

		const lblDone = isEn ? 'Done' : (isEs ? 'Listo' : 'Fertig');
		const hasActiveFilterOrSearch = (f !== 'all') || !!q;
		const toolbarHtml = [
			'<div class="rc-sb-toolbar' + (!hasCustomTabs && !state.sbEditMode && !hasActiveFilterOrSearch ? ' rc-sb-toolbar-minimal' : '') + '">',
			'  <div class="rc-sb-topbar">',
			'    <div class="rc-sb-filters">' + sbTabsHtml + '</div>',
			'    <div class="rc-corner-wrap" id="rc-sb-corner-wrap">',
			(state.sbEditMode ? ('      <button type="button" id="rc-sb-edit-done" class="rc-corner-status-pill">' + rcIcon('edit', 'rc-ico-xs') + ' ' + escapeHtml(lblDone) + '</button>') : ''),
			'      <button type="button" class="rc-corner-gear-btn' + (state.sbMenuOpen || state.sbEditMode || hasActiveFilterOrSearch ? ' active' : '') + '" id="rc-sb-menu-btn" title="' + escapeHtml(isEn ? 'Switchboard menu' : 'Schaltpult-Menü') + '">' + rcIcon('gear', 'rc-ico-xs') + (hiddenTotal > 0 && !state.sbEditMode ? '<span class="rc-couple-dot">' + hiddenTotal + '</span>' : '') + '</button>',
			sbMenuHtml,
			'    </div>',
			'  </div>',
			'</div>'
		].join('\n');

		const hideBtnHtml = function (key) {
			if (!state.sbEditMode) return '';
			const h = isHiddenKey(key);
			const tip = h
				? (state.lang === 'de' ? 'Im Schaltpult wieder einblenden' : 'Show in switchboard')
				: (state.lang === 'de' ? 'Im Schaltpult ausblenden' : 'Hide from switchboard');
			return '    <button type="button" class="rc-sb-edit-mini' + (h ? ' is-hidden' : '') + '" data-sb-hide="' + escapeHtml(key) + '" title="' + escapeHtml(tip) + '">' + rcIcon(h ? 'eyeOff' : 'eye', 'rc-ico-xs') + '</button>';
		};

		let tilesHtml = '';

		// Eigene verknuepfte Schalt-Strassen & RailControl-Fahrstrassen
		if (showRt) {
			visGrp.forEach(function (grp) {
				const hKey = 'grp:' + grp.id;
				tilesHtml += [
					'<div class="rc-sb-tile rc-sb-func-tile' + (isHiddenKey(hKey) ? ' is-hidden' : '') + '">',
					'  <div class="rc-sb-func-head">',
					'    <span class="rc-sb-func-ico">' + rcIcon('link', 'rc-ico-xs') + '</span>',
					'    <span class="rc-sb-func-name">' + escapeHtml(grp.name) + '</span>',
					'    <span class="rc-sb-func-addr">' + grp.steps.length + 'x</span>',
					hideBtnHtml(hKey),
					(state.sbEditMode ? '    <button type="button" class="rc-sb-edit-mini" data-sbg-del="' + escapeHtml(grp.id) + '" title="Delete">&times;</button>' : ''),
					'  </div>',
					'  <button type="button" class="rc-sb-seg-btn rc-sb-seg-single" data-sbg-run="' + escapeHtml(grp.id) + '">' + escapeHtml(t('sbRunRoute')) + '</button>',
					'</div>'
				].join('\n');
			});
			visRt.forEach(function (rt) {
				const hKey = 'rt:' + rt.id;
				tilesHtml += [
					'<div class="rc-sb-tile rc-sb-func-tile' + (isHiddenKey(hKey) ? ' is-hidden' : '') + '">',
					'  <div class="rc-sb-func-head">',
					'    <span class="rc-sb-func-ico">' + rcIcon('route', 'rc-ico-xs') + '</span>',
					'    <span class="rc-sb-func-name">' + escapeHtml(rt.name) + '</span>',
					hideBtnHtml(hKey),
					(state.sbEditMode ? '    <button type="button" class="rc-sb-edit-mini" data-sb-edit="routeedit&amp;route=' + rt.id + '">' + rcIcon('edit', 'rc-ico-xs') + '</button>' : ''),
					'  </div>',
					'  <button type="button" class="rc-sb-seg-btn rc-sb-seg-single" data-sb-route="' + rt.id + '">' + escapeHtml(t('sbRunRoute')) + '</button>',
					'</div>'
				].join('\n');
			});
		}

		// Weichen (einheitlicher Funktions-Artstyle: 3-Weg = Links/Gerade/Rechts, alle anderen = Gerade/Abbiegen)
		if (showSw) {
			visSw.forEach(function (sw) {
				const hKey = 'sw:' + sw.id;
				const isThreeWay = (sw.type === 2);
				const segBtns = isThreeWay
					? '<div class="rc-sb-seg rc-sb-seg-3">'
						+ '<button type="button" class="rc-sb-seg-btn' + (sw.state === 0 ? ' active' : '') + '" data-sw-set="' + sw.id + '" data-sw-st="turnout">' + escapeHtml(t('sbLeft')) + '</button>'
						+ '<button type="button" class="rc-sb-seg-btn' + (sw.state === 1 ? ' active' : '') + '" data-sw-set="' + sw.id + '" data-sw-st="straight">' + escapeHtml(t('sbStraight')) + '</button>'
						+ '<button type="button" class="rc-sb-seg-btn' + (sw.state === 2 ? ' active' : '') + '" data-sw-set="' + sw.id + '" data-sw-st="third">' + escapeHtml(t('sbRight')) + '</button>'
						+ '</div>'
					: '<div class="rc-sb-seg rc-sb-seg-2">'
						+ '<button type="button" class="rc-sb-seg-btn' + (sw.state !== 0 ? ' active' : '') + '" data-sw-set="' + sw.id + '" data-sw-st="straight">' + escapeHtml(t('sbStraight')) + '</button>'
						+ '<button type="button" class="rc-sb-seg-btn' + (sw.state === 0 ? ' active' : '') + '" data-sw-set="' + sw.id + '" data-sw-st="turnout">' + escapeHtml(t('sbTurnout')) + '</button>'
						+ '</div>';

				tilesHtml += [
					'<div class="rc-sb-tile rc-sb-func-tile' + (isHiddenKey(hKey) ? ' is-hidden' : '') + '">',
					'  <div class="rc-sb-func-head">',
					'    <span class="rc-sb-func-ico">' + getSwitchSvg(sw.type, sw.state) + '</span>',
					'    <span class="rc-sb-func-name">' + escapeHtml(sw.name) + '</span>',
					'    <span class="rc-sb-func-addr">#' + sw.address + '</span>',
					hideBtnHtml(hKey),
					(state.sbEditMode ? '    <button type="button" class="rc-sb-edit-mini" data-sb-edit="switchedit&amp;switch=' + sw.id + '">' + rcIcon('edit', 'rc-ico-xs') + '</button>' : ''),
					'  </div>',
					'  ' + segBtns,
					'</div>'
				].join('\n');
			});
		}

		// Signale
		if (showSig) {
			visSig.forEach(function (sig) {
				const hKey = 'sig:' + sig.id;
				const isClear = (sig.state !== 0);
				tilesHtml += [
					'<div class="rc-sb-tile rc-sb-func-tile' + (isHiddenKey(hKey) ? ' is-hidden' : '') + '">',
					'  <div class="rc-sb-func-head">',
					'    <span class="rc-sb-func-ico">' + getSignalSvg(sig) + '</span>',
					'    <span class="rc-sb-func-name">' + escapeHtml(sig.name) + '</span>',
					'    <span class="rc-sb-func-addr">#' + sig.address + '</span>',
					hideBtnHtml(hKey),
					(state.sbEditMode ? '    <button type="button" class="rc-sb-edit-mini" data-sb-edit="signaledit&amp;signal=' + sig.id + '">' + rcIcon('edit', 'rc-ico-xs') + '</button>' : ''),
					'  </div>',
					'  <button type="button" class="rc-sb-seg-btn rc-sb-seg-single ' + (isClear ? 'active-green' : 'active-red') + '" data-sig-toggle="' + sig.id + '">' + escapeHtml(isClear ? t('sbClear') : t('sbStop')) + '</button>',
					'</div>'
				].join('\n');
			});
		}

		// Zubehoer
		if (showAcc) {
			visAcc.forEach(function (acc) {
				const hKey = 'acc:' + acc.id;
				const isOn = (acc.state !== 0);
				tilesHtml += [
					'<div class="rc-sb-tile rc-sb-func-tile' + (isHiddenKey(hKey) ? ' is-hidden' : '') + '">',
					'  <div class="rc-sb-func-head">',
					'    <span class="rc-sb-func-ico">' + getAccessorySvg(acc.type, acc.state) + '</span>',
					'    <span class="rc-sb-func-name">' + escapeHtml(acc.name) + '</span>',
					'    <span class="rc-sb-func-addr">#' + acc.address + '</span>',
					hideBtnHtml(hKey),
					(state.sbEditMode ? '    <button type="button" class="rc-sb-edit-mini" data-sb-edit="accessoryedit&amp;accessory=' + acc.id + '">' + rcIcon('edit', 'rc-ico-xs') + '</button>' : ''),
					'  </div>',
					'  <button type="button" class="rc-sb-seg-btn rc-sb-seg-single' + (isOn ? ' active' : '') + '" data-acc-toggle="' + acc.id + '">' + escapeHtml(isOn ? t('sbOn') : t('sbOff')) + '</button>',
					'</div>'
				].join('\n');
			});
		}

		const emptyHtml = activeTabObj
			? ('<div class="rc-card rc-sb-empty-tab">'
				+ '<span>' + escapeHtml(isEn ? ('No elements assigned to "' + activeTabObj.name + '" yet.') : (isEs ? ('Sin elementos en "' + activeTabObj.name + '".') : ('Noch keine Elemente im Tab „' + activeTabObj.name + '“ zugeordnet.'))) + '</span>'
				+ '<button type="button" id="rc-sb-empty-assign" class="rc-btn-primary" style="width:auto;padding:7px 14px;font-size:12px;">' + escapeHtml(isEn ? 'Assign elements…' : (isEs ? 'Asignar elementos…' : 'Elemente zuordnen…')) + '</button>'
				+ '</div>')
			: ('<div class="rc-card" style="color:var(--rc-text-muted);font-size:13px;">' + escapeHtml(t('sbEmpty')) + '</div>');

		el.innerHTML = toolbarHtml + '<div class="rc-sb-scroll">'
			+ (tilesHtml ? ('<div class="rc-sb-grid">' + tilesHtml + '</div>') : emptyHtml)
			+ '</div>';

		const emptyAssignBtn = document.getElementById('rc-sb-empty-assign');
		if (emptyAssignBtn && activeTabObj) {
			emptyAssignBtn.addEventListener('click', function () {
				openSbTabModal(activeTabObj.id);
			});
		}

		const sbMenuBtn = document.getElementById('rc-sb-menu-btn');
		if (sbMenuBtn) {
			sbMenuBtn.addEventListener('click', function (ev) {
				ev.stopPropagation();
				state.sbMenuOpen = !state.sbMenuOpen;
				if (state.sbMenuOpen) state.layoutMenuOpen = false;
				renderSwitchboard();
			});
		}
		const sbMenuEl = document.getElementById('rc-sb-menu');
		if (sbMenuEl) {
			sbMenuEl.addEventListener('click', function (ev) { ev.stopPropagation(); });
		}
		const sbEditDone = document.getElementById('rc-sb-edit-done');
		if (sbEditDone) {
			sbEditDone.addEventListener('click', function () {
				state.sbEditMode = false;
				renderSwitchboard();
			});
		}

		el.querySelectorAll('[data-sbtab]').forEach(function (btn) {
			btn.addEventListener('click', function () {
				const tid = btn.getAttribute('data-sbtab') || 'all';
				state.sbActiveTab = tid;
				saveSbTabs();
				renderSwitchboard();
			});
			btn.addEventListener('dblclick', function () {
				const tid = btn.getAttribute('data-sbtab') || 'all';
				if (tid !== 'all') openSbTabModal(tid);
			});
		});

		const sbTabNewBtn = document.getElementById('rc-sb-tab-new');
		if (sbTabNewBtn) {
			sbTabNewBtn.addEventListener('click', function () {
				state.sbMenuOpen = false;
				renderSwitchboard();
				openSbTabModal(null);
			});
		}

		const sbTabEditBtn = document.getElementById('rc-sb-tab-edit');
		if (sbTabEditBtn && activeTabObj) {
			sbTabEditBtn.addEventListener('click', function () {
				state.sbMenuOpen = false;
				renderSwitchboard();
				openSbTabModal(activeTabObj.id);
			});
		}

		el.querySelectorAll('[data-sbf]').forEach(function (btn) {
			btn.addEventListener('click', function () {
				state.sbFilter = btn.getAttribute('data-sbf') || 'all';
				renderSwitchboard();
			});
		});

		const sbSearchInp = document.getElementById('rc-sb-search');
		if (sbSearchInp) {
			sbSearchInp.addEventListener('keydown', function (ev) { ev.stopPropagation(); });
			sbSearchInp.addEventListener('input', function () {
				const pos = sbSearchInp.selectionStart;
				state.sbSearch = sbSearchInp.value;
				renderSwitchboard();
				const nextInp = document.getElementById('rc-sb-search');
				if (nextInp) {
					nextInp.focus();
					try { nextInp.setSelectionRange(pos, pos); } catch (e) { /* ignore */ }
				}
			});
		}

		const editToggleBtn = document.getElementById('rc-sb-edit-toggle');
		if (editToggleBtn) {
			editToggleBtn.addEventListener('click', function () {
				state.sbEditMode = !state.sbEditMode;
				state.sbMenuOpen = false;
				renderSwitchboard();
			});
		}

		const unhideAllBtn = document.getElementById('rc-sb-unhide-all');
		if (unhideAllBtn) {
			unhideAllBtn.addEventListener('click', function () {
				state.sbHidden = {};
				saveSbHidden();
				state.sbMenuOpen = false;
				renderSwitchboard();
			});
		}

		el.querySelectorAll('[data-sb-hide]').forEach(function (btn) {
			btn.addEventListener('click', function () {
				const key = btn.getAttribute('data-sb-hide');
				if (!key) return;
				if (!state.sbHidden) state.sbHidden = {};
				if (state.sbHidden[key]) delete state.sbHidden[key];
				else state.sbHidden[key] = true;
				saveSbHidden();
				renderSwitchboard();
			});
		});

		const sbAddLayoutChk = document.getElementById('rc-sb-add-layout');
		if (sbAddLayoutChk) {
			sbAddLayoutChk.addEventListener('change', function () {
				state.sbAddToLayout = !!sbAddLayoutChk.checked;
				try { localStorage.setItem('rc_sb_add_to_layout', state.sbAddToLayout ? '1' : '0'); } catch (e) { /* ignore */ }
			});
		}

		const quickSwBtn = document.getElementById('rc-sb-quick-switch');
		if (quickSwBtn) quickSwBtn.addEventListener('click', function () {
			state.sbMenuOpen = false;
			renderSwitchboard();
			openQuickSwitchModal();
		});

		el.querySelectorAll('[data-sb-add], [data-sb-edit]').forEach(function (btn) {
			btn.addEventListener('click', function () {
				const isAdd = btn.hasAttribute('data-sb-add');
				let cmd = btn.getAttribute('data-sb-add') || btn.getAttribute('data-sb-edit');
				if (isAdd && !state.sbAddToLayout) {
					const hidX = (state.switches.length + state.signals.length + state.accessories.length + state.routes.length + 1) % 100;
					const hidY = Math.floor((state.switches.length + state.signals.length + state.accessories.length) / 100) % 40;
					cmd += '&posz=-1&posx=' + hidX + '&posy=' + hidY + '&visible=0';
				}
				state.sbMenuOpen = false;
				renderSwitchboard();
				if (typeof window.loadPopup === 'function') window.loadPopup('/?cmd=' + cmd);
			});
		});

		const linkOpenBtn = document.getElementById('rc-sb-link-open');
		if (linkOpenBtn) linkOpenBtn.addEventListener('click', function () {
			state.sbMenuOpen = false;
			renderSwitchboard();
			openLinkRouteModal();
		});

		el.querySelectorAll('[data-sw-toggle]').forEach(function (btn) {
			btn.addEventListener('click', function () {
				const id = parseInt(btn.getAttribute('data-sw-toggle'), 10);
				const sw = state.switches.find(function (s) { return s.id === id; });
				if (!sw) return;
				let next = (sw.state === 0) ? 1 : 0;
				if (sw.type === 2) next = (sw.state + 1) % 3;
				sw.state = next;
				const stName = next === 0 ? 'turnout' : (next === 2 ? 'third' : 'straight');
				sendCmd('/?cmd=switchstate&switch=' + id + '&state=' + stName);
				renderSwitchboard();
			});
		});

		el.querySelectorAll('[data-sw-set]').forEach(function (btn) {
			btn.addEventListener('click', function () {
				const id = parseInt(btn.getAttribute('data-sw-set'), 10);
				const stName = btn.getAttribute('data-sw-st');
				const sw = state.switches.find(function (s) { return s.id === id; });
				if (!sw) return;
				sw.state = (stName === 'turnout') ? 0 : (stName === 'third' ? 2 : 1);
				sendCmd('/?cmd=switchstate&switch=' + id + '&state=' + stName);
				renderSwitchboard();
			});
		});

		el.querySelectorAll('[data-sig-toggle]').forEach(function (btn) {
			btn.addEventListener('click', function () {
				const id = parseInt(btn.getAttribute('data-sig-toggle'), 10);
				const sig = state.signals.find(function (s) { return s.id === id; });
				if (!sig) return;
				const next = (sig.state === 0) ? 1 : 0;
				sig.state = next;
				sendCmd('/?cmd=signalstate&signal=' + id + '&state=' + (next ? 'clear' : 'stop'));
				renderSwitchboard();
			});
		});

		el.querySelectorAll('[data-acc-toggle]').forEach(function (btn) {
			btn.addEventListener('click', function () {
				const id = parseInt(btn.getAttribute('data-acc-toggle'), 10);
				const acc = state.accessories.find(function (a) { return a.id === id; });
				if (!acc) return;
				const next = (acc.state === 0) ? 1 : 0;
				acc.state = next;
				sendCmd('/?cmd=accessorystate&accessory=' + id + '&state=' + (next ? 'on' : 'off'));
				renderSwitchboard();
			});
		});

		el.querySelectorAll('[data-sb-route]').forEach(function (btn) {
			btn.addEventListener('click', function () {
				const id = parseInt(btn.getAttribute('data-sb-route'), 10);
				sendCmd('/?cmd=routeexecute&route=' + id);
			});
		});

		el.querySelectorAll('[data-sbg-run]').forEach(function (btn) {
			btn.addEventListener('click', function () {
				const gid = btn.getAttribute('data-sbg-run');
				const grp = state.sbGroups.find(function (g) { return g.id === gid; });
				if (grp) executeSbGroup(grp);
			});
		});

		el.querySelectorAll('[data-sbg-del]').forEach(function (btn) {
			btn.addEventListener('click', function () {
				const gid = btn.getAttribute('data-sbg-del');
				state.sbGroups = state.sbGroups.filter(function (g) { return g.id !== gid; });
				saveSbGroups();
				renderSwitchboard();
			});
		});
	}

	function setActiveTab(tab) {
		if (['control', 'address', 'layout', 'switchboard', 'auto', 'camera', 'more'].indexOf(tab) === -1) tab = 'control';
		state.activeTab = tab;
		if (tab === 'layout' || tab === 'switchboard' || tab === 'camera') {
			state.centerView = tab;
			try { localStorage.setItem(STORAGE_CENTER_VIEW, tab); } catch (e) { /* ignore */ }
		}
		try { localStorage.setItem(STORAGE_TAB, tab); } catch (e) { /* ignore */ }
		applyLayout();
	}

	function applyLayout() {
		const app = document.getElementById('rc-modern-app');
		const ws = document.getElementById('rc-workspace');
		if (!app || !ws) return;

		const pLeft = document.getElementById('rc-pane-left');
		const pCenter = document.getElementById('rc-pane-center');
		const pRight = document.getElementById('rc-pane-right');
		const pMore = document.getElementById('rc-pane-more');

		[pLeft, pCenter, pRight, pMore].forEach(function (p) {
			p.classList.remove('mobile-active', 'cockpit-visible');
		});

		if (isDesktopOrTablet()) {
			app.querySelectorAll('.rc-cockpit-seg').forEach(function (b) {
				const side = b.getAttribute('data-side');
				const mode = b.getAttribute('data-sidemode');
				const curMode = state.cockpit[side] ? (state.slots[side].mode || 'loco') : 'off';
				b.classList.toggle('active', !state.cockpitMoreOpen && curMode === mode);
			});
			app.querySelectorAll('.rc-cockpit-pill').forEach(function (b) {
				const k = b.getAttribute('data-pane');
				if (k === 'more') b.classList.toggle('active', state.cockpitMoreOpen);
				else if (k === 'center') b.classList.toggle('active', !state.cockpitMoreOpen && !!state.cockpit.center && state.centerView === 'layout');
				else if (k === 'switchboard') b.classList.toggle('active', !state.cockpitMoreOpen && !!state.cockpit.center && state.centerView === 'switchboard');
				else if (k === 'split') b.classList.toggle('active', !state.cockpitMoreOpen && !!state.cockpit.center && state.centerView === 'split');
				else if (k === 'camera') b.classList.toggle('active', !state.cockpitMoreOpen && !!state.cockpit.center && state.centerView === 'camera');
			});
			updateCameraButtonsVisibility();

			if (state.cockpitMoreOpen) {
				ws.setAttribute('data-layout', 'MORE');
				pMore.classList.add('cockpit-visible');
				renderMorePane();
				updateCameraFeeds();
			} else {
				const parts = [];
				if (state.cockpit.left) { parts.push('L'); pLeft.classList.add('cockpit-visible'); renderLocoPane('left'); }
				if (state.cockpit.center) { parts.push('C'); pCenter.classList.add('cockpit-visible'); applyCenterSubView(); }
				else { updateCameraFeeds(); }
				if (state.cockpit.right) { parts.push('R'); pRight.classList.add('cockpit-visible'); renderLocoPane('right'); }
				ws.setAttribute('data-layout', parts.join('-') || 'L');
			}
		} else {
			ws.removeAttribute('data-layout');
			updateCameraButtonsVisibility();
			const effTab = (state.activeTab === 'address') ? 'control' : state.activeTab;
			app.querySelectorAll('.rc-tab-btn').forEach(function (b) {
				b.classList.toggle('active', b.getAttribute('data-tab') === effTab);
			});

			if (state.activeTab === 'control' || state.activeTab === 'address') {
				state.slots.left.mode = (state.activeTab === 'address') ? 'direct' : 'loco';
				pLeft.classList.add('mobile-active');
				renderLocoPane('left');
				updateCameraFeeds();
			} else if (state.activeTab === 'auto') {
				pLeft.classList.add('mobile-active');
				renderAutomationSlot(pLeft, false);
				updateCameraFeeds();
			} else if (state.activeTab === 'layout' || state.activeTab === 'switchboard' || state.activeTab === 'camera') {
				state.centerView = state.activeTab;
				pCenter.classList.add('mobile-active');
				applyCenterSubView();
			} else if (state.activeTab === 'more') {
				pMore.classList.add('mobile-active');
				renderMorePane();
				updateCameraFeeds();
			}
		}
		renderMiniThrottle();
	}

	function renderMiniThrottle() {
		const app = document.getElementById('rc-modern-app');
		const bar = document.getElementById('rc-mini-throttle');
		if (!app || !bar) return;

		const isSettings = (state.activeTab === 'more');
		const pickerOpen = (state.activeTab === 'control' || state.activeTab === 'address') && !!state.locoPickerOpen.left;
		const shouldShow = !isDesktopOrTablet() && !isSettings && !pickerOpen;
		if (!shouldShow) {
			bar.style.display = 'none';
			app.classList.remove('has-mini-throttle', 'has-mini-steps');
			return;
		}

		const isDriveTab = (state.activeTab === 'control' || state.activeTab === 'address');
		const showSteps = true;
		const slot = state.slots.left;
		const isDirect = (slot.mode === 'direct');
		let loco = null;
		if (!isDirect) {
			if (slot.locoId) {
				loco = state.locos.find(function (l) { return l.id === slot.locoId; }) || null;
			}
			if (!loco && state.locos.length > 0) {
				loco = state.locos[0];
				slot.locoId = loco.id;
			}
		}
		if (!isDirect && !loco) {
			bar.style.display = 'none';
			app.classList.remove('has-mini-throttle', 'has-mini-steps');
			return;
		}

		const maxSpeed = isDirect ? 1000 : (loco.maxSpeed || 1000);
		const curSpeed = Math.max(0, Math.min(maxSpeed, (isDirect ? slot.speed : loco.speed) || 0));
		const curOrient = isDirect ? (slot.orientation ? 1 : 0) : (loco.orientation ? 1 : 0);
		const pct = Math.round((curSpeed / maxSpeed) * 100);
		const label = isDirect ? ('#' + slot.address + ' · ' + slot.protocol) : loco.name;
		const dotHtml = (!isDirect && !loco.isMultipleUnit)
			? ((loco.mfxOnline === 1)
				? '<span class="rc-mfx-dot rc-mfx-dot-inline online"></span>'
				: ((loco.mfxOnline === 0)
					? '<span class="rc-mfx-dot rc-mfx-dot-inline offline"></span>'
					: '<span class="rc-mfx-dot rc-mfx-dot-inline unknown"></span>'))
			: '';

		let mtStepsHtml = '';
		if (showSteps) {
			const mtSteps = [
				{ num: '0', lbl: t('step0'), val: 0 },
				{ num: 'I', lbl: t('step1'), val: Math.round(maxSpeed * 0.15) },
				{ num: 'II', lbl: t('step2'), val: Math.round(maxSpeed * 0.35) },
				{ num: 'III', lbl: t('step3'), val: Math.round(maxSpeed * 0.70) },
				{ num: 'IV', lbl: t('step4'), val: maxSpeed }
			];
			mtStepsHtml = '<div class="rc-mt-steps">' + mtSteps.map(function (s) {
				const isAct = (s.val === 0 && curSpeed === 0) || (s.val > 0 && Math.abs(curSpeed - s.val) <= 15);
				return '<button type="button" class="rc-mt-step-btn' + (isAct ? ' active' : '') + '" data-mt-speed="' + s.val + '" title="' + escapeHtml(s.lbl) + '">'
					+ s.num
					+ '</button>';
			}).join('') + '</div>';
		}

		const dirToggleLabel = curOrient === 1
			? (escapeHtml(t('forward')) + ' &#9654;')
			: ('&#9664; ' + escapeHtml(t('reverse')));

		bar.style.display = '';
		bar.classList.add('rc-cs3-throttle');
		bar.classList.toggle('is-moving', curSpeed > 0);
		app.classList.add('has-mini-throttle');
		app.classList.toggle('has-mini-steps', showSteps);
		bar.innerHTML = [
			'<div class="rc-mt-top" id="rc-mt-top">',
			'  <button type="button" id="rc-mt-jump" class="rc-mt-loco" title="' + escapeHtml(label) + '">',
			'    ' + dotHtml,
			'    <span class="rc-mt-name">' + escapeHtml(label) + '</span>',
			'  </button>',
			'  <div class="rc-mt-ctrl-row">',
			'    <span id="rc-mt-pct" class="rc-mt-pct">' + pct + '%</span>',
			'    <button type="button" id="rc-mt-dir" class="rc-mt-dir-toggle" aria-label="Richtung wechseln">' + dirToggleLabel + '</button>',
			'  </div>',
			'</div>',
			'<div class="rc-cs3-scale"><span>0</span><span>25</span><span>50</span><span>75</span><span>100</span></div>',
			'<input type="range" id="rc-mt-slider" class="rc-slider rc-mt-slider" min="0" max="' + maxSpeed + '" value="' + curSpeed + '" style="--rc-pct:' + pct + '%;">',
			mtStepsHtml
		].join('\n');

		// Horizontales Wischen auf der Dock-Kopfzeile fuer schnellen Lokwechsel
		const mtTopEl = document.getElementById('rc-mt-top');
		if (mtTopEl && !isDirect && state.locos.length > 1) {
			let swStartX = 0;
			let swStartY = 0;
			mtTopEl.addEventListener('touchstart', function (ev) {
				if (ev.touches && ev.touches.length === 1) {
					swStartX = ev.touches[0].clientX;
					swStartY = ev.touches[0].clientY;
				}
			}, { passive: true });
			mtTopEl.addEventListener('touchend', function (ev) {
				if (!ev.changedTouches || ev.changedTouches.length !== 1) return;
				const dx = ev.changedTouches[0].clientX - swStartX;
				const dy = ev.changedTouches[0].clientY - swStartY;
				if (Math.abs(dx) < 48 || Math.abs(dx) < Math.abs(dy) * 1.4) return;
				const idx = state.locos.findIndex(function (l) { return l.id === slot.locoId; });
				if (idx === -1) return;
				const step = dx < 0 ? 1 : -1;
				const nextIdx = (idx + step + state.locos.length) % state.locos.length;
				const nextLoco = state.locos[nextIdx];
				if (!nextLoco) return;
				slot.locoId = nextLoco.id;
				saveSlots();
				if (state.activeTab === 'control') renderLocoPane('left');
				else renderMiniThrottle();
				syncRemotePresence(false);
				if (state.booster && !nextLoco.isMultipleUnit && nextLoco.protocolName === 'mfx') {
					sendCmd('/?cmd=mfxverify&loco=' + nextLoco.rawId);
					setTimeout(function () { fetchStatus(); }, 1800);
				}
			}, { passive: true });
		}

		const jumpBtn = document.getElementById('rc-mt-jump');
		if (jumpBtn) {
			jumpBtn.addEventListener('click', function () {
				if (state.activeTab !== 'control' && state.activeTab !== 'address') {
					setActiveTab(isDirect ? 'address' : 'control');
				}
			});
		}

		function applyMtSpeed(val, immediate) {
			const v = Math.max(0, Math.min(maxSpeed, val));
			const p = Math.round((v / maxSpeed) * 100);
			const sl = document.getElementById('rc-mt-slider');
			const pEl = document.getElementById('rc-mt-pct');
			if (sl) { sl.value = String(v); sl.style.setProperty('--rc-pct', p + '%'); }
			if (pEl) pEl.textContent = p + '%';
			bar.classList.toggle('is-moving', v > 0);
			bar.querySelectorAll('.rc-mt-step-btn').forEach(function (b) {
				const sv = parseInt(b.getAttribute('data-mt-speed'), 10);
				b.classList.toggle('active', (sv === 0 && v === 0) || (sv > 0 && Math.abs(v - sv) <= 15));
			});

			if (isDirect) {
				slot.speed = v;
				saveSlots();
				const cid = getDefaultControlId(slot);
				const sendDirect = function () {
					if (cid > 0) sendCmd('/?cmd=locodirectspeed&control=' + cid + '&protocol=' + encodeURIComponent(slot.protocol) + '&address=' + slot.address + '&speed=' + v);
				};
				if (state.timers.mini) { clearTimeout(state.timers.mini); state.timers.mini = null; }
				if (immediate) sendDirect();
				else state.timers.mini = setTimeout(sendDirect, 70);
			} else {
				loco.speed = v;
				const sendLoco = function () {
					sendCmd('/?cmd=locospeed&loco=' + loco.id + '&speed=' + v);
					syncCoupledPartnersSpeed(loco, v, maxSpeed, slot);
				};
				if (state.timers.mini) { clearTimeout(state.timers.mini); state.timers.mini = null; }
				if (immediate) sendLoco();
				else state.timers.mini = setTimeout(sendLoco, 70);
			}
		}

		const sl = document.getElementById('rc-mt-slider');
		if (sl) {
			sl.addEventListener('input', function () { applyMtSpeed(parseInt(sl.value, 10) || 0, false); });
			sl.addEventListener('change', function () { applyMtSpeed(parseInt(sl.value, 10) || 0, true); });
		}

		bar.querySelectorAll('.rc-mt-step-btn').forEach(function (b) {
			b.addEventListener('click', function () {
				applyMtSpeed(parseInt(b.getAttribute('data-mt-speed'), 10) || 0, true);
			});
		});

		const stop0Btn = document.getElementById('rc-mt-stop0');
		if (stop0Btn) {
			stop0Btn.addEventListener('click', function () { applyMtSpeed(0, true); });
		}

		function setMtOrientation(dir) {
			if (isDirect) {
				slot.orientation = dir;
				slot.speed = 0;
				saveSlots();
				const cid = getDefaultControlId(slot);
				if (cid > 0) {
					sendCmd('/?cmd=locodirectorientation&control=' + cid + '&protocol=' + encodeURIComponent(slot.protocol) + '&address=' + slot.address + '&on=' + (dir ? '1' : '0'));
				}
			} else {
				loco.orientation = dir;
				loco.speed = 0;
				sendCmd('/?cmd=locoorientation&loco=' + loco.id + '&on=' + (dir ? '1' : '0'));
				syncCoupledPartnersOrientation(loco, dir, slot);
			}
			renderMiniThrottle();
		}

		const mtDirBtn = document.getElementById('rc-mt-dir');
		if (mtDirBtn) mtDirBtn.addEventListener('click', function () { setMtOrientation(curOrient === 1 ? 0 : 1); });
	}

	function updateBoosterButtons() {
		const isOn = !!state.booster;
		const isMuted = !!state.globalMute;
		const goBtn = document.getElementById('rc-btn-go');
		const stopBtn = document.getElementById('rc-btn-stop');
		const muteBtn = document.getElementById('rc-btn-mute');
		const pill = document.getElementById('rc-power-pill');
		if (goBtn) goBtn.classList.toggle('active', isOn);
		if (stopBtn) stopBtn.classList.toggle('active', !isOn);
		if (muteBtn) {
			muteBtn.classList.toggle('active', isMuted);
			muteBtn.setAttribute('aria-pressed', isMuted ? 'true' : 'false');
			muteBtn.innerHTML = rcIcon(isMuted ? 'volumeOff' : 'volumeOn') + '<span>' + escapeHtml(t('muteBtn')) + '</span>';
		}
		if (pill) {
			pill.classList.toggle('on', isOn);
			pill.textContent = (isOn ? '● ' : '○ ') + (isOn ? t('trackPowerOn') : t('trackPowerOff'));
		}
	}

	let stationClockTimer = null;

	function buildStationClockSvg(sizePx, prefix, styleMode) {
		const isLegacy = (styleMode === 'legacy');
		let ticks = '';
		if (isLegacy) {
			for (let i = 0; i < 60; i++) {
				const isHour = (i % 5 === 0);
				const ang = i * 6;
				const y1 = 5;
				const y2 = isHour ? 17 : 10;
				const w = isHour ? 2.6 : 1.0;
				ticks += '<line x1="50" y1="' + y1 + '" x2="50" y2="' + y2 + '" stroke="#ffffff" stroke-width="' + w + '" transform="rotate(' + ang + ' 50 50)"/>';
			}
			return '<svg class="rc-station-clock-svg" width="' + sizePx + '" height="' + sizePx + '" viewBox="0 0 100 100" aria-hidden="true">'
				+ '<circle cx="50" cy="50" r="47" fill="#000000" stroke="#64748b" stroke-width="3"/>'
				+ ticks
				+ '<g id="' + prefix + 'h"><line x1="50" y1="54" x2="50" y2="24" stroke="#ffffff" stroke-width="4.5" stroke-linecap="round"/></g>'
				+ '<g id="' + prefix + 'm"><line x1="50" y1="54" x2="50" y2="12" stroke="#ffffff" stroke-width="3.2" stroke-linecap="round"/></g>'
				+ '<g id="' + prefix + 's">'
				+ '  <line x1="50" y1="60" x2="50" y2="12" stroke="#ef4444" stroke-width="1.8" stroke-linecap="round"/>'
				+ '  <circle cx="50" cy="50" r="2.6" fill="#ef4444"/>'
				+ '</g>'
				+ '</svg>';
		}
		for (let i = 0; i < 60; i++) {
			const isHour = (i % 5 === 0);
			const ang = i * 6;
			const y1 = isHour ? 7 : 8;
			const y2 = isHour ? 18 : 13;
			const w = isHour ? 3.2 : 1.1;
			ticks += '<line x1="50" y1="' + y1 + '" x2="50" y2="' + y2 + '" stroke="#0f172a" stroke-width="' + w + '" transform="rotate(' + ang + ' 50 50)"/>';
		}
		return '<svg class="rc-station-clock-svg" width="' + sizePx + '" height="' + sizePx + '" viewBox="0 0 100 100" aria-hidden="true">'
			+ '<circle cx="50" cy="50" r="47" fill="#f8fafc" stroke="#334155" stroke-width="3.5"/>'
			+ ticks
			+ '<g id="' + prefix + 'h"><rect x="47.4" y="22" width="5.2" height="36" rx="1" fill="#0f172a"/></g>'
			+ '<g id="' + prefix + 'm" class="rc-clock-min-hand"><rect x="48.1" y="11" width="3.8" height="47" rx="0.8" fill="#0f172a"/></g>'
			+ '<g id="' + prefix + 's">'
			+ '  <line x1="50" y1="64" x2="50" y2="21" stroke="#dc2626" stroke-width="2.1"/>'
			+ '  <circle cx="50" cy="21" r="4.6" fill="#dc2626"/>'
			+ '  <circle cx="50" cy="50" r="3" fill="#dc2626"/>'
			+ '</g>'
			+ '</svg>';
	}

	function tickStationClocks() {
		const now = new Date();
		const isLegacy = (state.clockStyle === 'legacy');
		let secDeg;
		if (isLegacy) {
			secDeg = now.getSeconds() * 6;
		} else {
			const msInMin = now.getSeconds() * 1000 + now.getMilliseconds();
			const SWEEP_MS = 58500; // 58.5s Umlauf + 1.5s Halt auf 12 (Bahnhofsuhr)
			secDeg = (msInMin >= SWEEP_MS) ? 0 : (msInMin / SWEEP_MS) * 360;
		}
		const min = now.getMinutes();
		const hr = now.getHours() % 12;
		const minDeg = isLegacy ? (min * 6 + now.getSeconds() * 0.1) : (min * 6);
		const hrDeg = hr * 30 + min * 0.5;
		const hh = String(now.getHours()).padStart(2, '0');
		const mm = String(min).padStart(2, '0');
		const ss = String(now.getSeconds()).padStart(2, '0');

		['rc-clk-', 'rc-clk-big-'].forEach(function (pfx) {
			const hEl = document.getElementById(pfx + 'h');
			const mEl = document.getElementById(pfx + 'm');
			const sEl = document.getElementById(pfx + 's');
			if (hEl) hEl.setAttribute('transform', 'rotate(' + hrDeg.toFixed(2) + ' 50 50)');
			if (mEl) mEl.setAttribute('transform', 'rotate(' + minDeg.toFixed(2) + ' 50 50)');
			if (sEl) sEl.setAttribute('transform', 'rotate(' + secDeg.toFixed(2) + ' 50 50)');
		});
		const digEl = document.getElementById('rc-clk-dig');
		if (digEl) digEl.textContent = hh + ':' + mm;
	}

	function setClockStyle(styleMode) {
		state.clockStyle = (styleMode === 'legacy') ? 'legacy' : 'station';
		try { localStorage.setItem('rc_clock_style', state.clockStyle); } catch (e) { /* ignore */ }
		renderBrandClock();
		const bigWrap = document.getElementById('rc-clk-big-wrap');
		if (bigWrap) {
			bigWrap.innerHTML = buildStationClockSvg(230, 'rc-clk-big-', state.clockStyle);
		}
		document.querySelectorAll('[data-clock-style]').forEach(function (b) {
			b.classList.toggle('active', b.getAttribute('data-clock-style') === state.clockStyle);
		});
		tickStationClocks();
	}

	function renderBrandClock() {
		const brand = document.getElementById('rc-brand');
		if (!brand) return;
		const active = !!(state.showClock && isDesktopOrTablet() && state.uiMode === 'modern');
		const unread = state.unreadNotifs || 0;
		const lastType = state.lastNotifType || '';
		const badgeHtml = unread > 0
			? '<span class="rc-brand-badge ' + lastType + '">' + (unread > 9 ? '9+' : unread) + '</span>'
			: '';
		const clockHtml = active
			? '<span class="rc-brand-clock" id="rc-brand-clock-btn" title="' + escapeHtml(state.lang === 'en' ? 'Click for large clock' : (state.lang === 'es' ? 'Clic para reloj grande' : 'Klicken für große Uhr')) + '">' + buildStationClockSvg(30, 'rc-clk-', state.clockStyle) + '</span>'
			: '';
		brand.classList.toggle('has-clock', active);
		brand.innerHTML = clockHtml
			+ '<button type="button" id="rc-brand-info-btn" class="rc-brand-info-btn' + (state.infoPopoverOpen ? ' open' : '') + '" title="' + escapeHtml(state.lang === 'en' ? 'Messages & Status' : (state.lang === 'es' ? 'Mensajes y estado' : 'Meldungen & Status')) + '">'
			+ '<span class="rc-brand-text">RailControl</span>'
			+ badgeHtml
			+ '<span class="rc-brand-chev">&#9662;</span>'
			+ '</button>';
		const clkBtn = document.getElementById('rc-brand-clock-btn');
		if (clkBtn) {
			clkBtn.addEventListener('click', function (ev) {
				ev.stopPropagation();
				openStationClockModal();
			});
		}
		const infoBtn = document.getElementById('rc-brand-info-btn');
		if (infoBtn) {
			infoBtn.addEventListener('click', function (ev) {
				ev.stopPropagation();
				toggleInfoPopover();
			});
		}
	}

	function pushModernNotification(type, rawMsg) {
		const msg = String(rawMsg || '').replace(/<[^>]*>/g, '').trim();
		if (!msg) return;
		const kind = (type === 'e' || type === 'err') ? 'err' : ((type === 'w' || type === 'warn') ? 'warn' : 'info');
		if (!Array.isArray(state.notifications)) state.notifications = [];
		const now = new Date();
		const ts = String(now.getHours()).padStart(2, '0') + ':' + String(now.getMinutes()).padStart(2, '0') + ':' + String(now.getSeconds()).padStart(2, '0');
		state.notifications.unshift({ ts: ts, kind: kind, text: msg });
		if (state.notifications.length > 30) state.notifications.length = 30;
		if (!state.infoPopoverOpen) {
			state.unreadNotifs = (state.unreadNotifs || 0) + 1;
			state.lastNotifType = kind;
			renderBrandClock();
		} else {
			renderInfoPopover();
		}
		const toast = document.getElementById('rc-brand-toast');
		if (toast && !state.infoPopoverOpen) {
			toast.textContent = msg;
			toast.className = 'rc-brand-toast show ' + kind;
			if (toast._timer) clearTimeout(toast._timer);
			toast._timer = setTimeout(function () {
				toast.classList.remove('show');
			}, kind === 'err' ? 5000 : (kind === 'warn' ? 3800 : 2600));
		}
	}

	function renderInfoPopover() {
		const pop = document.getElementById('rc-brand-popover');
		if (!pop) return;
		if (!state.infoPopoverOpen) {
			pop.style.display = 'none';
			return;
		}
		const list = state.notifications || [];
		const title = state.lang === 'en' ? 'Messages' : (state.lang === 'es' ? 'Mensajes' : 'Meldungen');
		const clearLbl = state.lang === 'en' ? 'Clear' : (state.lang === 'es' ? 'Limpiar' : 'Leeren');
		const logLbl = state.lang === 'en' ? 'Server Log' : (state.lang === 'es' ? 'Registro' : 'Server-Log');
		const emptyLbl = state.lang === 'en' ? 'No messages yet.' : (state.lang === 'es' ? 'Sin mensajes.' : 'Noch keine Meldungen.');
		const rowsHtml = list.length > 0
			? list.map(function (n) {
				return '<div class="rc-notif-item ' + n.kind + '">'
					+ '<span class="rc-notif-dot"></span>'
					+ '<span class="rc-notif-ts">' + escapeHtml(n.ts) + '</span>'
					+ '<span class="rc-notif-txt">' + escapeHtml(n.text) + '</span>'
					+ '</div>';
			}).join('')
			: '<div class="rc-notif-empty">' + escapeHtml(emptyLbl) + '</div>';
		const isFs = !!(document.fullscreenElement || document.webkitFullscreenElement);
		const canFs = !!(document.fullscreenEnabled || document.webkitFullscreenEnabled || (document.documentElement && (document.documentElement.requestFullscreen || document.documentElement.webkitRequestFullscreen)));
		const fsLbl = isFs
			? (state.lang === 'en' ? 'Exit Fullscreen' : (state.lang === 'es' ? 'Salir pantalla' : 'Vollbild aus'))
			: (state.lang === 'en' ? 'Fullscreen' : (state.lang === 'es' ? 'Pantalla compl.' : 'Vollbild'));
		pop.innerHTML = [
			'<div class="rc-notif-head">',
			'  <span>' + escapeHtml(title) + ' (' + list.length + ')</span>',
			'  <div class="rc-notif-head-btns">',
			(canFs ? '    <button type="button" class="rc-notif-act" id="rc-notif-fs">&#x26F6; ' + escapeHtml(fsLbl) + '</button>' : ''),
			'    <button type="button" class="rc-notif-act" id="rc-notif-open-log">' + escapeHtml(logLbl) + '</button>',
			(list.length > 0 ? '    <button type="button" class="rc-notif-act" id="rc-notif-clear">' + escapeHtml(clearLbl) + '</button>' : ''),
			'  </div>',
			'</div>',
			'<div class="rc-notif-list">' + rowsHtml + '</div>'
		].join('\n');
		pop.style.display = 'block';
		const fsBtn = document.getElementById('rc-notif-fs');
		if (fsBtn) {
			fsBtn.addEventListener('click', function (ev) {
				ev.stopPropagation();
				const curFs = document.fullscreenElement || document.webkitFullscreenElement;
				try {
					if (curFs) {
						if (document.exitFullscreen) document.exitFullscreen();
						else if (document.webkitExitFullscreen) document.webkitExitFullscreen();
					} else {
						const el = document.documentElement;
						if (el.requestFullscreen) el.requestFullscreen();
						else if (el.webkitRequestFullscreen) el.webkitRequestFullscreen();
					}
				} catch (err) { /* ignore */ }
				state.infoPopoverOpen = false;
				renderBrandClock();
				renderInfoPopover();
			});
		}
		const clearBtn = document.getElementById('rc-notif-clear');
		if (clearBtn) {
			clearBtn.addEventListener('click', function (ev) {
				ev.stopPropagation();
				state.notifications = [];
				state.unreadNotifs = 0;
				renderBrandClock();
				renderInfoPopover();
			});
		}
		const logBtn = document.getElementById('rc-notif-open-log');
		if (logBtn) {
			logBtn.addEventListener('click', function (ev) {
				ev.stopPropagation();
				state.infoPopoverOpen = false;
				renderBrandClock();
				renderInfoPopover();
				state.moreTab = 'log';
				if (isDesktopOrTablet()) {
					state.cockpitMoreOpen = true;
					applyLayout();
				} else {
					setActiveTab('more');
				}
				renderMorePane();
			});
		}
	}

	function toggleInfoPopover() {
		state.infoPopoverOpen = !state.infoPopoverOpen;
		if (state.infoPopoverOpen) {
			state.unreadNotifs = 0;
			const toast = document.getElementById('rc-brand-toast');
			if (toast) toast.classList.remove('show');
		}
		renderBrandClock();
		renderInfoPopover();
	}

	function installInfoBoxHook() {
		if (window._rcInfoBoxHooked) return;
		window._rcInfoBoxHooked = true;
		const origAddInfoBox = window.addInfoBox;
		window.addInfoBox = function (type, info) {
			if (state.uiMode === 'modern') {
				if ((type === 'i' || type === 'w') && typeof window.hidePopup === 'function') {
					window.hidePopup();
				}
				pushModernNotification(type, info);
				return;
			}
			if (typeof origAddInfoBox === 'function') {
				origAddInfoBox(type, info);
			}
		};
		document.addEventListener('click', function (ev) {
			if (!state.infoPopoverOpen) return;
			const wrap = document.getElementById('rc-brand-wrap');
			if (wrap && !wrap.contains(ev.target)) {
				state.infoPopoverOpen = false;
				renderBrandClock();
				renderInfoPopover();
			}
		});
	}

	function openStationClockModal() {
		const existing = document.getElementById('rc-clock-modal');
		if (existing) { existing.remove(); return; }
		const host = document.getElementById('rc-modern-app') || document.body;
		const modal = document.createElement('div');
		modal.id = 'rc-clock-modal';
		modal.className = 'rc-modal-backdrop';
		const now = new Date();
		const locale = state.lang === 'de' ? 'de-DE' : (state.lang === 'es' ? 'es-ES' : 'en-GB');
		const dateStr = now.toLocaleDateString(locale, { weekday: 'long', day: '2-digit', month: 'long', year: 'numeric' });
		const stationLbl = state.lang === 'en' ? 'Station clock' : (state.lang === 'es' ? 'Estación' : 'Bahnhofsuhr');
		const legacyLbl = state.lang === 'en' ? 'Legacy clock' : (state.lang === 'es' ? 'Clásico' : 'Legacy-Uhr');
		modal.innerHTML = [
			'<div class="rc-modal-card rc-clock-modal-card">',
			'  <div class="rc-modal-head">',
			'    <span class="rc-modal-title">' + escapeHtml(stationLbl) + '</span>',
			'    <button type="button" class="rc-modal-close" id="rc-clock-modal-close">&times;</button>',
			'  </div>',
			'  <div class="rc-clock-modal-body">',
			'    <div class="rc-proto-grid" style="grid-template-columns:1fr 1fr;width:100%;margin-bottom:4px;">',
			'      <button type="button" class="rc-proto-btn' + (state.clockStyle === 'station' ? ' active' : '') + '" data-clock-style="station">' + escapeHtml(stationLbl) + '</button>',
			'      <button type="button" class="rc-proto-btn' + (state.clockStyle === 'legacy' ? ' active' : '') + '" data-clock-style="legacy">' + escapeHtml(legacyLbl) + '</button>',
			'    </div>',
			'    <div id="rc-clk-big-wrap">' + buildStationClockSvg(230, 'rc-clk-big-', state.clockStyle) + '</div>',
			'    <div class="rc-clock-modal-date">' + escapeHtml(dateStr) + '</div>',
			'  </div>',
			'</div>'
		].join('\n');
		host.appendChild(modal);
		tickStationClocks();
		modal.addEventListener('click', function (ev) {
			if (ev.target === modal) modal.remove();
		});
		modal.querySelectorAll('[data-clock-style]').forEach(function (b) {
			b.addEventListener('click', function () {
				setClockStyle(b.getAttribute('data-clock-style'));
			});
		});
		const closeBtn = document.getElementById('rc-clock-modal-close');
		if (closeBtn) closeBtn.addEventListener('click', function () { modal.remove(); });
	}

	function updateStationClockVisibility() {
		const active = !!(state.showClock && isDesktopOrTablet() && state.uiMode === 'modern');
		renderBrandClock();
		if (active) {
			tickStationClocks();
			if (!stationClockTimer) {
				stationClockTimer = setInterval(tickStationClocks, 50);
			}
		} else if (stationClockTimer) {
			clearInterval(stationClockTimer);
			stationClockTimer = null;
		}
	}

	function initStationClock() {
		installInfoBoxHook();
		updateStationClockVisibility();
	}

	function updateTelemetryHeader() {
		const el = document.getElementById('rc-telemetry-pill');
		const statusWrap = el ? el.closest('.rc-conn-status') : null;
		if (!el) return;
		const landEl = document.getElementById('rc-land-telemetry');
		const tm = state.telemetry;
		if (!state.showTelemetry || !tm || (!tm.hasVoltage && !tm.hasCurrent && !tm.hasTemp)) {
			el.classList.remove('has-data');
			if (statusWrap) statusWrap.classList.remove('has-telemetry');
			el.textContent = '';
			if (landEl) {
				landEl.classList.remove('has-data');
				landEl.textContent = '';
			}
			return;
		}
		const parts = [];
		if (tm.hasVoltage) parts.push('<span class="rc-tm-val rc-tm-v">' + Number(tm.voltage).toFixed(1) + ' V</span>');
		if (tm.hasCurrent) parts.push('<span class="rc-tm-val rc-tm-a">' + Number(tm.current).toFixed(2) + ' A</span>');
		if (tm.hasTemp) parts.push('<span class="rc-tm-val rc-tm-c">' + Math.round(Number(tm.temp)) + ' °C</span>');
		const html = '<span class="rc-tm-bolt">⚡</span>' + parts.join('<span class="rc-tm-sep">·</span>');
		el.innerHTML = html;
		el.classList.add('has-data');
		if (statusWrap) statusWrap.classList.add('has-telemetry');
		if (landEl) {
			landEl.innerHTML = html;
			landEl.classList.add('has-data');
		}
	}

	function updateConnectionHeader() {
		const brand = document.getElementById('rc-brand');
		if (!brand) return;
		if (state.controls.length > 0) {
			brand.classList.add('connected');
			brand.classList.remove('offline');
			brand.title = state.controls[0].name + ' (' + t('connected') + ')';
		} else {
			brand.classList.remove('connected');
			brand.classList.add('offline');
			brand.title = t('noControl');
		}
	}

	function getLocoForSlot(slotName) {
		const slot = state.slots[slotName];
		if (state.locos.length === 0) return null;
		let found = state.locos.find(function (l) { return l.id === slot.locoId; });
		if (!found) {
			if (slotName === 'right' && state.locos.length > 1) {
				found = state.locos.find(function (l) { return l.id !== state.slots.left.locoId; }) || state.locos[1];
			} else {
				found = state.locos[0];
			}
			slot.locoId = found.id;
		}
		return found;
	}

	function renderLocoPane(slotName) {
		const container = document.getElementById('rc-pane-' + slotName);
		if (!container) return;
		const slot = state.slots[slotName];
		const prefix = 'rc-' + slotName + '-';

		if (slot.mode === 'auto') {
			stopCameraImagesIn(container);
			container.classList.remove('rc-has-saved-loco');
			renderAutomationSlot(container, isDesktopOrTablet());
		} else {
			stopCameraImagesIn(container);
			if (slot.mode === 'direct') {
				container.classList.remove('rc-has-saved-loco');
				renderDirectSlot(container, slotName, slot, prefix, '');
			} else {
				container.classList.add('rc-has-saved-loco');
				renderSavedLocoSlot(container, slotName, slot, prefix, '');
			}
		}
	}

	function renderAutomationSlot(container, allowEdit) {
		if (!container) return;
		const tracks = Array.isArray(state.tracks) ? state.tracks.slice() : [];
		tracks.sort(function (a, b) {
			if (!!a.hasLoco !== !!b.hasLoco) return a.hasLoco ? -1 : 1;
			return String(a.name || '').localeCompare(String(b.name || ''));
		});
		const visibleTracks = allowEdit ? tracks : tracks.filter(function (tr) { return tr.hasLoco || tr.inUse || tr.blocked; });
		const routes = Array.isArray(state.routes) ? state.routes : [];

		const blockRowsHtml = visibleTracks.length === 0
			? '<div class="rc-auto-empty">' + (allowEdit ? 'Noch keine benannten Blöcke/Gleise angelegt.' : 'Keine Loks auf Blöcken zugewiesen.') + '</div>'
			: visibleTracks.map(function (tr) {
				const isRunning = !!tr.locoAuto;
				const toggleBtn = tr.hasLoco
					? '<button type="button" class="rc-auto-toggle' + (isRunning ? ' on' : '') + '" data-auto-track="' + tr.id + '" data-auto-run="' + (isRunning ? '0' : '1') + '">' + rcIcon(isRunning ? 'stop' : 'play', 'rc-ico-xs') + '<span>' + (isRunning ? 'Aus' : 'Ein') + '</span></button>'
					: (tr.blocked ? '<span class="rc-auto-pill blocked">Gesperrt</span>' : '<span class="rc-auto-pill free">Frei</span>');
				const editBtns = allowEdit
					? ('<div class="rc-auto-edit-acts">'
						+ '<button type="button" class="rc-auto-mini" data-auto-block="' + tr.id + '" data-auto-blocked="' + (tr.blocked ? '0' : '1') + '" title="' + (tr.blocked ? 'Block freigeben' : 'Block sperren') + '">' + rcIcon(tr.blocked ? 'unlock' : 'lock', 'rc-ico-xs') + '</button>'
						+ '<button type="button" class="rc-auto-mini" data-auto-popup="trackedit&amp;track=' + tr.id + '" title="Block bearbeiten">' + rcIcon('edit', 'rc-ico-xs') + '</button>'
						+ '</div>')
					: '';
				return '<div class="rc-auto-row' + (isRunning ? ' running' : '') + '">'
					+ '<div class="rc-auto-info">'
					+ '  <div class="rc-auto-title">' + escapeHtml(tr.name) + '</div>'
					+ '  <div class="rc-auto-sub">' + (tr.hasLoco ? escapeHtml(tr.locoName || 'Lok') : (tr.blocked ? 'Gesperrt' : 'Kein Zug')) + '</div>'
					+ '</div>'
					+ editBtns
					+ toggleBtn
					+ '</div>';
			}).join('');

		const routeRowsHtml = routes.length === 0
			? '<div class="rc-auto-empty">Keine Fahrstraßen angelegt.</div>'
			: routes.map(function (rt) {
				const active = !!rt.inUse;
				const editBtn = allowEdit
					? '<button type="button" class="rc-auto-mini" data-auto-popup="routeedit&amp;route=' + rt.id + '" title="Fahrstraße bearbeiten">' + rcIcon('edit', 'rc-ico-xs') + '</button>'
					: '';
				return '<div class="rc-auto-row' + (active ? ' running' : '') + '">'
					+ '<div class="rc-auto-info"><div class="rc-auto-title">' + escapeHtml(rt.name) + '</div></div>'
					+ editBtn
					+ '<button type="button" class="rc-auto-toggle' + (active ? ' on' : '') + '" data-auto-route="' + rt.id + '" data-auto-rel="' + (active ? '1' : '0') + '">' + rcIcon(active ? 'stop' : 'play', 'rc-ico-xs') + '<span>' + (active ? 'Frei' : 'Ein') + '</span></button>'
					+ '</div>';
			}).join('');

		const desktopSetupHtml = allowEdit
			? [
				'<div class="rc-card rc-auto-card">',
				'  <div class="rc-section-label">Automatik einrichten (Desktop)</div>',
				'  <div class="rc-auto-setup-grid">',
				'    <button type="button" class="rc-btn-secondary rc-auto-setup-btn" data-auto-popup="routelist">' + getLegacyMenuIcon('routelist', 'route') + '<span>Fahrstraßen</span></button>',
				'    <button type="button" class="rc-btn-secondary rc-auto-setup-btn" data-auto-popup="tracklist">' + getLegacyMenuIcon('tracklist', 'loco') + '<span>Blöcke</span></button>',
				'    <button type="button" class="rc-btn-secondary rc-auto-setup-btn" data-auto-popup="feedbacklist">' + getLegacyMenuIcon('feedbacklist', 'bolt') + '<span>Rückmelder</span></button>',
				'    <button type="button" class="rc-btn-secondary rc-auto-setup-btn" data-auto-popup="clusterlist">' + getLegacyMenuIcon('clusterlist', 'link') + '<span>Cluster</span></button>',
				'  </div>',
				'</div>'
			].join('\n')
			: '';

		container.innerHTML = [
			'<div class="rc-card rc-auto-card">',
			'  <div class="rc-card-head-row" style="margin-bottom:8px;">',
			'    <h2 class="rc-card-title" style="margin:0;">Automatik</h2>',
			'    <span class="rc-auto-status' + (state.anyAutoMode ? ' on' : '') + '">' + (state.anyAutoMode ? '● Aktiv' : '○ Aus') + '</span>',
			'  </div>',
			'  <div class="rc-auto-global-grid">',
			'    <button type="button" class="rc-auto-gbtn start" id="rc-auto-start-all">' + getLegacyMenuIcon('startall', 'play') + '<span>Alle starten</span></button>',
			'    <button type="button" class="rc-auto-gbtn stop" id="rc-auto-stop-all">' + getLegacyMenuIcon('stopall', 'stop') + '<span>Alle stoppen</span></button>',
			(allowEdit ? '    <button type="button" class="rc-auto-gbtn halt" id="rc-auto-halt-all" title="Sofort anhalten">' + getLegacyMenuIcon('stopallimmediately', 'halt') + '<span>Sofort</span></button>' : ''),
			'  </div>',
			'</div>',
			'<div class="rc-card rc-auto-card">',
			'  <div class="rc-section-label">Blöcke &amp; Züge (' + visibleTracks.length + ')</div>',
			'  <div class="rc-auto-list">' + blockRowsHtml + '</div>',
			'</div>',
			'<div class="rc-card rc-auto-card">',
			'  <div class="rc-section-label">Fahrstraßen (' + routes.length + ')</div>',
			'  <div class="rc-auto-list">' + routeRowsHtml + '</div>',
			'</div>',
			desktopSetupHtml
		].join('\n');

		const startAll = container.querySelector('#rc-auto-start-all');
		if (startAll) startAll.addEventListener('click', function () {
			sendCmd('/?cmd=startall');
			setTimeout(function () { fetchUiStatus(); }, 400);
		});
		const stopAll = container.querySelector('#rc-auto-stop-all');
		if (stopAll) stopAll.addEventListener('click', function () {
			sendCmd('/?cmd=stopall');
			setTimeout(function () { fetchUiStatus(); }, 400);
		});
		const haltAll = container.querySelector('#rc-auto-halt-all');
		if (haltAll) haltAll.addEventListener('click', function () {
			sendCmd('/?cmd=stopallimmediately');
			setTimeout(function () { fetchUiStatus(); }, 400);
		});
		container.querySelectorAll('[data-auto-track]').forEach(function (btn) {
			btn.addEventListener('click', function () {
				const tid = parseInt(btn.getAttribute('data-auto-track'), 10);
				const run = btn.getAttribute('data-auto-run') === '1';
				sendCmd('/?cmd=' + (run ? 'trackstartloco' : 'trackstoploco') + '&track=' + tid);
				setTimeout(function () { fetchUiStatus(); }, 350);
			});
		});
		container.querySelectorAll('[data-auto-block]').forEach(function (btn) {
			btn.addEventListener('click', function () {
				const tid = parseInt(btn.getAttribute('data-auto-block'), 10);
				const blk = btn.getAttribute('data-auto-blocked') === '1';
				sendCmd('/?cmd=trackblock&track=' + tid + '&blocked=' + (blk ? '1' : '0'));
				setTimeout(function () { fetchUiStatus(); }, 350);
			});
		});
		container.querySelectorAll('[data-auto-route]').forEach(function (btn) {
			btn.addEventListener('click', function () {
				const rid = parseInt(btn.getAttribute('data-auto-route'), 10);
				const rel = btn.getAttribute('data-auto-rel') === '1';
				sendCmd('/?cmd=' + (rel ? 'routerelease' : 'routeexecute') + '&route=' + rid);
				setTimeout(function () { fetchUiStatus(); }, 350);
			});
		});
		if (allowEdit) {
			container.querySelectorAll('[data-auto-popup]').forEach(function (btn) {
				btn.addEventListener('click', function () {
					const cmd = btn.getAttribute('data-auto-popup');
					if (cmd && typeof window.loadPopup === 'function') window.loadPopup('/?cmd=' + cmd);
				});
			});
		}
	}

	function renderSideCameraSlot(container, slotName, slot, prefix) {
		const cams = Array.isArray(state.cameras) ? state.cameras : [];
		if (cams.length === 0) {
			container.innerHTML = '<div class="rc-card" style="color:var(--rc-text-muted);font-size:13px;">' + escapeHtml(t('cameraNoSignal')) + '</div>';
			return;
		}
		if (slot.camIndex === undefined || slot.camIndex === null) {
			slot.camIndex = cams.length > 1 ? 'all' : 0;
		}
		if (slot.camIndex !== 'all' && slot.camIndex >= cams.length) {
			slot.camIndex = 0;
		}
		const isAll = (slot.camIndex === 'all' && cams.length > 1);
		const renderKey = slotName + '|' + slot.camIndex + '|' + getCamerasSignature();
		if (container.dataset.renderKey === renderKey && container.querySelector('.rc-side-cam-wrap')) {
			return;
		}
		container.dataset.renderKey = renderKey;

		const selHtml = '<select id="' + prefix + 'side-cam-sel" class="rc-cam-select">'
			+ (cams.length > 1 ? ('<option value="all"' + (isAll ? ' selected' : '') + '>' + escapeHtml(t('cameraAllGrid')) + ' (' + cams.length + ')</option>') : '')
			+ cams.map(function (c, i) {
				return '<option value="' + i + '"' + (!isAll && slot.camIndex === i ? ' selected' : '') + '>' + escapeHtml(c.name) + '</option>';
			}).join('')
			+ '</select>';
		const reloadIcon = '<svg viewBox="0 0 24 24" class="rc-ico" aria-hidden="true"><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/></svg>';
		const fsIcon = '<svg viewBox="0 0 24 24" class="rc-ico" aria-hidden="true"><polyline points="15 3 21 3 21 9"/><polyline points="9 21 3 21 3 15"/><line x1="21" y1="3" x2="14" y2="10"/><line x1="3" y1="21" x2="10" y2="14"/></svg>';

		const list = isAll ? cams : [cams[slot.camIndex]];
		const feedsHtml = list.map(function (c, idx) {
			const rotStyle = c.rot ? (' style="transform:rotate(' + c.rot + 'deg);"') : '';
			return '<div class="rc-side-cam-stage">'
				+ '<img src="' + escapeHtml(getCameraStreamSrc(c.url, true)) + '" alt="' + escapeHtml(c.name) + '"' + rotStyle + '>'
				+ (isAll ? '<div class="rc-camera-tile-label">' + escapeHtml(c.name) + '</div>' : '')
				+ '<div class="rc-camera-tile-err">' + escapeHtml(t('cameraNoSignal')) + '</div>'
				+ '</div>';
		}).join('');

		container.innerHTML = [
			'<div class="rc-side-cam-wrap">',
			'  <div class="rc-camera-toolbar">',
			'    <div class="rc-layout-controls">' + selHtml + '</div>',
			'    <div class="rc-layout-controls">',
			'      <button type="button" id="' + prefix + 'side-cam-reload" class="rc-build-toggle" title="' + escapeHtml(t('cameraReconnect')) + '">' + reloadIcon + '</button>',
			'      <button type="button" id="' + prefix + 'side-cam-fs" class="rc-build-toggle" title="' + escapeHtml(t('cameraFullscreen')) + '">' + fsIcon + '</button>',
			'    </div>',
			'  </div>',
			'  <div class="rc-side-cam-list" id="' + prefix + 'side-cam-list">' + feedsHtml + '</div>',
			'</div>'
		].join('\n');

		container.querySelectorAll('.rc-side-cam-stage').forEach(function (st) {
			const img = st.querySelector('img');
			if (img) {
				img.addEventListener('load', function () { st.classList.remove('rc-cam-err'); });
				img.addEventListener('error', function () { if (img.getAttribute('src')) st.classList.add('rc-cam-err'); });
			}
		});

		const sel = document.getElementById(prefix + 'side-cam-sel');
		if (sel) {
			sel.addEventListener('change', function () {
				slot.camIndex = (sel.value === 'all') ? 'all' : (parseInt(sel.value, 10) || 0);
				saveSlots();
				container.dataset.renderKey = '';
				renderSideCameraSlot(container, slotName, slot, prefix);
			});
		}
		const rel = document.getElementById(prefix + 'side-cam-reload');
		if (rel) {
			rel.addEventListener('click', function () {
				container.dataset.renderKey = '';
				renderSideCameraSlot(container, slotName, slot, prefix);
			});
		}
		const fsBtn = document.getElementById(prefix + 'side-cam-fs');
		if (fsBtn) {
			fsBtn.addEventListener('click', function () {
				const target = document.getElementById(prefix + 'side-cam-list') || container;
				if (document.fullscreenElement) document.exitFullscreen().catch(function () {});
				else if (target && target.requestFullscreen) target.requestFullscreen().catch(function () {});
			});
		}
	}

	function getLocoPictogramSvg(loco) {
		if (!loco) return '';
		// Mehrfachtraktion: Original RailControl Doppeltraktion (36x36)
		if (loco.isMultipleUnit) {
			return '<svg class="rc-loco-picto" viewBox="0 0 36 36" fill="currentColor" aria-hidden="true">'
				+ '<polyline points="0,25 35,25" fill="none" stroke="currentColor" stroke-width="1"/>'
				+ '<polygon points="0,22 0,10 12,10 15,19 14,22" stroke="currentColor" fill="currentColor"/>'
				+ '<polygon points="10,12 11,15 5,15 5,12" fill="#0b0e14"/>'
				+ '<polyline points="8,9 4,7 8,5" stroke="currentColor" fill="none" stroke-width="1.2"/>'
				+ '<circle cx="8" cy="22" r="3"/><circle cx="0" cy="22" r="3"/>'
				+ '<polygon points="35,22 21,22 20,19 23,10 35,10" stroke="currentColor" fill="currentColor"/>'
				+ '<polygon points="25,12 30,12 30,15 24,15" fill="#0b0e14"/>'
				+ '<polyline points="27,9 31,7 27,5" stroke="currentColor" fill="none" stroke-width="1.2"/>'
				+ '<circle cx="27" cy="22" r="3"/><circle cx="35" cy="22" r="3"/>'
				+ '<polyline points="0,20 35,20" fill="none" stroke="currentColor" stroke-width="1"/>'
				+ '</svg>';
		}
		const p = loco.propulsion || 0;
		// Bitmaske: 0x01 Steam, 0x02 Diesel, 0x04 Gas, 0x08 Electric, 0x10 Hydrogen, 0x20 Accu, 0x80 Other
		const bitCount = (p & 1) + ((p >> 1) & 1) + ((p >> 2) & 1) + ((p >> 3) & 1) + ((p >> 4) & 1) + ((p >> 5) & 1);
		const isHybrid = (bitCount >= 2);
		const isSteam = !isHybrid && ((p & 0x01) !== 0);
		const isDiesel = !isHybrid && ((p & 0x02) !== 0);
		const isElectric = !isHybrid && ((p & 0x08) !== 0);
		const isHydrogenOrAccu = !isHybrid && ((p & 0x34) !== 0);

		// Dampflok im RailControl-Stil (36x36)
		if (isSteam) {
			return '<svg class="rc-loco-picto" viewBox="0 0 36 36" fill="currentColor" aria-hidden="true">'
				+ '<polyline points="0,25 35,25" fill="none" stroke="currentColor" stroke-width="1"/>'
				+ '<rect x="9" y="5" width="3.2" height="6.5" rx="0.5"/>'
				+ '<rect x="8" y="4" width="5.2" height="1.8" rx="0.5"/>'
				+ '<circle cx="18.5" cy="11.5" r="2.6"/>'
				+ '<rect x="6" y="11" width="18" height="10" rx="1.2"/>'
				+ '<polygon points="3,22 6,17 6,22"/>'
				+ '<polygon points="23,7 35,7 35,22 23,22"/>'
				+ '<rect x="26.5" y="10" width="5.5" height="4.5" rx="0.6" fill="#0b0e14"/>'
				+ '<circle cx="10" cy="22.3" r="2.4"/>'
				+ '<circle cx="17.5" cy="21.8" r="3.1"/>'
				+ '<circle cx="25.5" cy="21.8" r="3.1"/>'
				+ '</svg>';
		}

		// Hybrid / Zweikraft im RailControl-Stil (36x36)
		if (isHybrid) {
			return '<svg class="rc-loco-picto" viewBox="0 0 36 36" fill="currentColor" aria-hidden="true">'
				+ '<polyline points="0,25 35,25" fill="none" stroke="currentColor" stroke-width="1"/>'
				+ '<polygon points="35,22 6,22 5,19 8,10 35,10" stroke="currentColor" fill="currentColor"/>'
				+ '<polygon points="10,12 15,12 15,15 9,15" fill="#0b0e14"/>'
				+ '<polyline points="15,9 19,7 15,5" stroke="currentColor" fill="none" stroke-width="1.2"/>'
				+ '<rect x="25.5" y="12" width="7" height="1.5" rx="0.4" fill="#0b0e14"/>'
				+ '<rect x="25.5" y="15" width="7" height="1.5" rx="0.4" fill="#0b0e14"/>'
				+ '<polygon points="21.2,11.2 18.4,15.8 20.6,15.8 19.6,19.4 23.2,14.4 20.9,14.4" fill="#38bdf8"/>'
				+ '<circle cx="12" cy="22" r="3"/><circle cx="20" cy="22" r="3"/>'
				+ '</svg>';
		}

		// Elektrolok: Original RailControl (36x36)
		if (isElectric) {
			return '<svg class="rc-loco-picto" viewBox="0 0 36 36" fill="currentColor" aria-hidden="true">'
				+ '<polyline points="0,25 35,25" fill="none" stroke="currentColor" stroke-width="1"/>'
				+ '<polygon points="35,22 6,22 5,19 8,10 35,10" stroke="currentColor" fill="currentColor"/>'
				+ '<polygon points="10,12 15,12 15,15 9,15" fill="#0b0e14"/>'
				+ '<polyline points="16,9 20,7 16,5" stroke="currentColor" fill="none" stroke-width="1.2"/>'
				+ '<circle cx="12" cy="22" r="3"/><circle cx="20" cy="22" r="3"/>'
				+ '</svg>';
		}

		// Diesellok im RailControl-Stil (36x36)
		if (isDiesel) {
			return '<svg class="rc-loco-picto" viewBox="0 0 36 36" fill="currentColor" aria-hidden="true">'
				+ '<polyline points="0,25 35,25" fill="none" stroke="currentColor" stroke-width="1"/>'
				+ '<polygon points="35,22 6,22 5,19 7,11 10,10 35,10" stroke="currentColor" fill="currentColor"/>'
				+ '<rect x="20" y="8.2" width="8" height="1.8" rx="0.6"/>'
				+ '<polygon points="9,12 14.5,12 14.5,15 8.2,15" fill="#0b0e14"/>'
				+ '<rect x="18" y="12" width="13.5" height="1.7" rx="0.5" fill="#0b0e14"/>'
				+ '<rect x="18" y="15.2" width="13.5" height="1.7" rx="0.5" fill="#0b0e14"/>'
				+ '<circle cx="12" cy="22" r="3"/><circle cx="20" cy="22" r="3"/>'
				+ '</svg>';
		}

		// Akku / Wasserstoff / Gas im RailControl-Stil (36x36)
		if (isHydrogenOrAccu) {
			return '<svg class="rc-loco-picto" viewBox="0 0 36 36" fill="currentColor" aria-hidden="true">'
				+ '<polyline points="0,25 35,25" fill="none" stroke="currentColor" stroke-width="1"/>'
				+ '<polygon points="35,22 6,22 5,19 8,10 35,10" stroke="currentColor" fill="currentColor"/>'
				+ '<polygon points="10,12 15,12 15,15 9,15" fill="#0b0e14"/>'
				+ '<rect x="19" y="12" width="10.5" height="5.5" rx="1" fill="#0b0e14"/>'
				+ '<rect x="29.8" y="13.6" width="1.4" height="2.3" rx="0.4" fill="#0b0e14"/>'
				+ '<rect x="20.6" y="13.3" width="7.2" height="2.9" rx="0.5" fill="#4ade80"/>'
				+ '<circle cx="12" cy="22" r="3"/><circle cx="20" cy="22" r="3"/>'
				+ '</svg>';
		}

		// Unbekannt / Standard im RailControl-Stil ohne Stromabnehmer (36x36)
		return '<svg class="rc-loco-picto" viewBox="0 0 36 36" fill="currentColor" aria-hidden="true">'
			+ '<polyline points="0,25 35,25" fill="none" stroke="currentColor" stroke-width="1"/>'
			+ '<polygon points="35,22 6,22 5,19 8,10 35,10" stroke="currentColor" fill="currentColor"/>'
			+ '<polygon points="10,12 15,12 15,15 9,15" fill="#0b0e14"/>'
			+ '<circle cx="12" cy="22" r="3"/><circle cx="20" cy="22" r="3"/>'
			+ '</svg>';
	}

	function buildLocoPickerCardsHtml(slotName, filterText) {
		const slot = state.slots[slotName];
		const isDesk = isDesktopOrTablet();
		const q = (filterText || '').trim().toLowerCase();
		const list = state.locos.filter(function (l) {
			if (!q) return true;
			return (l.name || '').toLowerCase().indexOf(q) !== -1
				|| String(l.address || '').indexOf(q) !== -1
				|| (l.protocolName || '').toLowerCase().indexOf(q) !== -1;
		});
		if (list.length === 0) {
			return '<div style="color:var(--rc-text-muted);font-size:13px;padding:10px 4px;">—</div>';
		}
		return list.map(function (l) {
			const isCurrent = (slot.mode !== 'direct' && l.id === slot.locoId);
			const isLeft = isDesk && state.cockpit.left && state.slots.left.locoId === l.id;
			const isRight = isDesk && state.cockpit.right && state.slots.right.locoId === l.id;
			const maxS = l.maxSpeed || 1000;
			const spdPct = Math.round(((l.speed || 0) / maxS) * 100);
			const tag = l.isMultipleUnit ? t('multiUnitBadge') : ('#' + l.address + ' · ' + l.protocolName);

			let badges = '';
			const remoteCnt = (state.remoteLocos && state.remoteLocos[String(l.id)]) ? state.remoteLocos[String(l.id)] : 0;
			if (remoteCnt > 0) badges += '<span class="rc-lp-badge rc-lp-remote" title="' + escapeHtml(t('remoteActiveTip')) + '">' + rcIcon('user', 'rc-ico-xs') + (remoteCnt > 1 ? (' ' + remoteCnt) : '') + '</span>';
			if (isLeft) badges += '<span class="rc-lp-badge rc-lp-slot">L</span>';
			if (isRight) badges += '<span class="rc-lp-badge rc-lp-slot">R</span>';
			if (spdPct > 0) badges += '<span class="rc-lp-badge rc-lp-run">' + spdPct + '%</span>';

			const mediaHtml = l.hasImage
				? '<img src="/images/locos/' + l.id + '/" alt="' + escapeHtml(l.name) + '" loading="lazy">'
				: '<span class="rc-lp-placeholder">' + getLocoPictogramSvg(l) + '</span>';

			const mfxDotHtml = l.isMultipleUnit
				? ''
				: ((l.mfxOnline === 1)
					? '<span class="rc-mfx-dot online" title="' + escapeHtml(t('mfxOnlineTip')) + '"></span>'
					: ((l.mfxOnline === 0)
						? '<span class="rc-mfx-dot offline" title="' + escapeHtml(t('mfxOfflineTip')) + '"></span>'
						: '<span class="rc-mfx-dot unknown" title="' + escapeHtml(t('mfxUnknownTip')) + '"></span>'));

			return [
				'<button type="button" class="rc-lp-card' + (isCurrent ? ' active' : '') + (remoteCnt > 0 ? ' remote-active' : '') + '" data-pick-loco="' + l.id + '">',
				'  <div class="rc-lp-media">',
				'    ' + mediaHtml,
				(badges ? '    <div class="rc-lp-badges">' + badges + '</div>' : ''),
				'  </div>',
				'  <div class="rc-lp-name">' + escapeHtml(l.name) + '</div>',
				'  <div class="rc-lp-meta">' + mfxDotHtml + escapeHtml(tag) + '</div>',
				'</button>'
			].join('\n');
		}).join('');
	}

	function getDesktopFuncPerPage(totalCount) {
		const vh = window.innerHeight || document.documentElement.clientHeight || 800;
		const isCompact = window.innerWidth <= 1360;
		const headerEl = document.querySelector('.rc-header');
		const bottomEl = document.querySelector('.rc-bottom-bar');
		const headerH = (headerEl && headerEl.offsetHeight) ? headerEl.offsetHeight : (isCompact ? 48 : 56);
		const bottomH = (bottomEl && bottomEl.offsetHeight) ? bottomEl.offsetHeight : 64;
		const locoHeadH = 84;
		const throttleH = isCompact ? 204 : 212;
		const padAndGaps = 42;
		const rowH = isCompact ? 62 : 68;

		// Zuerst pruefen, ob alle Funktionen ohne Bank-Leiste vollstaendig passen
		const availNoBar = vh - headerH - bottomH - locoHeadH - throttleH - padAndGaps;
		const rowsNoBar = Math.floor((availNoBar + 4) / rowH);
		if (totalCount > 0 && totalCount <= rowsNoBar * 4 && rowsNoBar >= 1) {
			return Math.max(4, rowsNoBar * 4);
		}
		// Sonst mit Bank-Leiste (~42px) in passende 4er-Reihen-Bloecke (16 / 12 / 8 / 4) splitten
		const availWithBar = availNoBar - 44;
		const rows = Math.max(1, Math.min(4, Math.floor((availWithBar + 4) / rowH)));
		return rows * 4;
	}

	function renderSavedLocoSlot(container, slotName, slot, prefix, paneHeaderHtml) {
		const loco = getLocoForSlot(slotName);
		if (!loco) {
			container.classList.remove('rc-has-saved-loco');
			container.innerHTML = paneHeaderHtml + [
				'<div class="rc-card">',
				'  <h2 class="rc-card-title">' + escapeHtml(t('noLocoTitle')) + '</h2>',
				'  <p style="color:var(--rc-text-muted);font-size:14px;margin:0 0 12px;">' + escapeHtml(t('noLocoDesc')) + '</p>',
				'  <button type="button" class="rc-btn-primary" id="' + prefix + 'goto-direct">' + escapeHtml(t('openDirect')) + '</button>',
				'</div>'
			].join('\n');
			const btn = document.getElementById(prefix + 'goto-direct');
			if (btn) {
				btn.addEventListener('click', function () {
					slot.mode = 'direct';
					saveSlots();
					if (!isDesktopOrTablet()) setActiveTab('address');
					else renderLocoPane(slotName);
				});
			}
			return;
		}

		const maxSpeed = loco.maxSpeed || 1000;
		const speed = Math.max(0, Math.min(maxSpeed, loco.speed || 0));
		const pct = Math.round((speed / maxSpeed) * 100);
		const stepValues = [
			{ key: '0', label: t('step0'), val: 0 },
			{ key: 'I', label: t('step1'), val: loco.creepingSpeed || 100 },
			{ key: 'II', label: t('step2'), val: loco.reducedSpeed || 350 },
			{ key: 'III', label: t('step3'), val: loco.travelSpeed || 700 },
			{ key: 'IV', label: t('step4'), val: maxSpeed }
		];

		let optionsHtml = '';
		state.locos.forEach(function (l) {
			const sel = l.id === loco.id ? ' selected' : '';
			const tag = l.isMultipleUnit ? ('[' + t('multiUnitBadge') + ']') : ('#' + l.address + ' ' + l.protocolName);
			optionsHtml += '<option value="' + l.id + '"' + sel + '>' + escapeHtml(l.name) + ' (' + escapeHtml(tag) + ')</option>';
		});

		const linkedPartners = getLinkedPartners(loco.id);
		const linkedIds = linkedPartners.map(function (p) { return p.id; });
		const coupledBadgesHtml = linkedPartners.length > 0
			? '<div class="rc-coupled-badges">' + linkedPartners.map(function (p) {
				return '<span class="rc-coupled-badge">' + rcIcon('link', 'rc-ico-xs') + ' ' + escapeHtml(p.name) + (p.invertDir ? ' &#8644;' : '') + '</span>';
			}).join('') + '</div>'
			: '';

		const thumbHtml = loco.hasImage
			? '<img class="rc-loco-thumb" src="/images/locos/' + loco.id + '/" alt="' + escapeHtml(loco.name) + '">'
			: '<div class="rc-loco-thumb" style="display:flex;align-items:center;justify-content:center;color:#38bdf8;font-weight:700;font-size:13px;">' + (loco.isMultipleUnit ? escapeHtml(t('multiUnitBadge')) : ('#' + loco.address)) + '</div>';

		const metaText = loco.isMultipleUnit
			? t('multiUnitBadge')
			: (t('address') + ' ' + loco.address + ', ' + loco.protocolName);

		let stepsHtml = '';
		stepValues.forEach(function (s) {
			const isActive = (s.val === 0 && speed === 0) || (s.val > 0 && Math.abs(speed - s.val) <= 15);
			stepsHtml += '<button type="button" class="rc-step-btn' + (isActive ? ' active' : '') + '" data-step="' + s.key + '" data-speed="' + s.val + '">'
				+ '<span class="rc-step-num">' + s.key + '</span>'
				+ '<span class="rc-step-lbl">' + escapeHtml(s.label) + '</span>'
				+ '</button>';
		});

		// Aktiver Funktions-Tab: Hauptlok ('master') oder gekoppelter Partner (partner.id)
		let activeTargetId = state.activeFuncTarget[slotName] || 'master';
		let activePartner = null;
		if (activeTargetId !== 'master') {
			activePartner = linkedPartners.find(function (p) { return p.id === activeTargetId; }) || null;
			if (!activePartner) {
				activeTargetId = 'master';
				state.activeFuncTarget[slotName] = 'master';
			}
		}

		let funcTabsHtml = '';
		if (linkedPartners.length > 0) {
			funcTabsHtml = '<div class="rc-func-tabs">'
				+ '<button type="button" class="rc-func-tab' + (activeTargetId === 'master' ? ' active' : '') + '" data-ftarget="master">' + rcIcon('loco', 'rc-ico-xs') + ' ' + escapeHtml(loco.name) + '</button>'
				+ linkedPartners.map(function (p) {
					return '<button type="button" class="rc-func-tab' + (activeTargetId === p.id ? ' active' : '') + '" data-ftarget="' + escapeHtml(p.id) + '">' + rcIcon('link', 'rc-ico-xs') + ' ' + escapeHtml(p.name) + '</button>';
				}).join('')
				+ '</div>';
		}

		let activePartnerBarHtml = '';
		let funcBankBarHtml = '';
		let funcGridClass = 'rc-func-grid';
		let funcsHtml = '';
		const activeFuncsList = !activePartner
			? ((loco.functions && loco.functions.length > 0)
				? loco.functions
				: [0, 1, 2, 3, 4, 5].map(function (nr) { return { nr: nr, type: 1, state: false }; }))
			: ((activePartner.loco && activePartner.loco.functions && activePartner.loco.functions.length > 0)
				? activePartner.loco.functions
				: [0, 1, 2, 3, 4, 5].map(function (nr) { return { nr: nr, type: 1, state: false }; }));

		if (activePartner) {
			const pLoco = activePartner.loco;
			const pDir = pLoco ? pLoco.orientation : 1;
			activePartnerBarHtml = '<div class="rc-partner-func-bar">'
				+ '<button type="button" class="rc-mini-sync-btn" data-csingle-dir="' + activePartner.locoId + '">' + (pDir ? '&rsaquo;' : '&lsaquo;') + ' &#8644; ' + escapeHtml(t('coupleDirFlip')) + '</button>'
				+ '<button type="button" class="rc-mini-sync-btn' + (activePartner.invertDir ? ' flag-active' : '') + '" data-cinv="' + activePartner.locoId + '">&#8644; ' + escapeHtml(t('coupleInvShort')) + '</button>'
				+ '<button type="button" class="rc-mini-sync-btn' + (activePartner.syncSpeed ? ' flag-active' : '') + '" data-cspeed="' + activePartner.locoId + '">+ ' + escapeHtml(t('speed')) + '</button>'
				+ '</div>';
		}

		let visibleFuncs = activeFuncsList;
		let funcPagesHtml = '';
		let useFuncSnap = false;
		let deskFuncBanks = [];
		if (!isDesktopOrTablet()) {
			const totalF = activeFuncsList.length;
			funcGridClass = 'rc-func-grid rc-func-grid-2';
			if (totalF > 8) {
				useFuncSnap = true;
				const pageCount = Math.ceil(totalF / 8);
				const baseSize = Math.floor(totalF / pageCount);
				const extra = totalF % pageCount;
				const pages = [];
				let offset = 0;
				for (let pIdx = 0; pIdx < pageCount; pIdx++) {
					const sz = baseSize + (pIdx < extra ? 1 : 0);
					pages.push(activeFuncsList.slice(offset, offset + sz));
					offset += sz;
				}
				let curPage = state.funcPage[slotName] || 0;
				if (curPage >= pageCount) curPage = 0;
				state.funcPage[slotName] = curPage;

				let bankBtns = '';
				for (let pIdx = 0; pIdx < pageCount; pIdx++) {
					const slice = pages[pIdx];
					const firstNr = slice[0] ? slice[0].nr : 0;
					const lastNr = slice[slice.length - 1] ? slice[slice.length - 1].nr : firstNr;
					const hasActive = slice.some(function (f) { return !!f.state; });
					bankBtns += '<button type="button" class="rc-func-bank-btn' + (pIdx === curPage ? ' active' : '') + '" data-fbank="' + pIdx + '" data-fstart="' + firstNr + '" data-fend="' + lastNr + '">'
						+ 'F' + firstNr + '&ndash;' + lastNr
						+ (hasActive ? '<span class="rc-func-bank-dot"></span>' : '')
						+ '</button>';
				}
				funcBankBarHtml = '<div class="rc-func-bank-bar">' + bankBtns + '</div>';

				funcPagesHtml = pages.map(function (slice, pIdx) {
					const btns = slice.map(function (fn) {
						const lbl = getFuncLabel(fn);
						const iconHtml = (fn.svg && fn.svg.indexOf('<svg') === 0)
							? '<span class="rc-func-icon">' + fn.svg + '</span>'
							: '';
						const dataAttrs = !activePartner
							? ('data-fn="' + fn.nr + '" data-type="' + (fn.type || 1) + '"')
							: ('data-pfn="' + fn.nr + '" data-ptype="' + (fn.type || 1) + '" data-plocoid="' + activePartner.locoId + '"');
						return '<button type="button" class="rc-func-btn' + (fn.state ? ' active' : '') + '" ' + dataAttrs + '>'
							+ '<span class="rc-func-head">' + iconHtml + '<span>F' + fn.nr + '</span></span>'
							+ '<span class="rc-func-sub">' + escapeHtml(lbl) + '</span>'
							+ '</button>';
					}).join('');
					return '<div class="rc-func-snap-page" data-fpage="' + pIdx + '"><div class="' + funcGridClass + '">' + btns + '</div></div>';
				}).join('');
			}
		} else {
			funcGridClass = 'rc-func-grid rc-func-grid-4x4';
			const perPage = getDesktopFuncPerPage(activeFuncsList.length);
			state.lastDeskFuncPerPage = getDesktopFuncPerPage(32);
			if (activeFuncsList.length > perPage) {
				useFuncSnap = true;
				for (let off = 0; off < activeFuncsList.length; off += perPage) {
					const sl = activeFuncsList.slice(off, off + perPage);
					if (sl.length > 0) {
						deskFuncBanks.push({
							firstNr: sl[0].nr,
							lastNr: sl[sl.length - 1].nr,
							slice: sl
						});
					}
				}
				let curBank = state.funcPage[slotName] || 0;
				if (curBank >= deskFuncBanks.length) curBank = 0;
				state.funcPage[slotName] = curBank;
				funcBankBarHtml = '<div class="rc-func-bank-bar">' + deskFuncBanks.map(function (b, bIdx) {
					const hasActive = b.slice.some(function (f) { return !!f.state; });
					return '<button type="button" class="rc-func-bank-btn' + (bIdx === curBank ? ' active' : '') + '" data-fbank="' + bIdx + '" data-fstart="' + b.firstNr + '" data-fend="' + b.lastNr + '">'
						+ 'F' + b.firstNr + '&ndash;' + b.lastNr
						+ (hasActive ? '<span class="rc-func-bank-dot"></span>' : '')
						+ '</button>';
				}).join('') + '</div>';
				const fallbackLightSvg = '<svg viewBox="0 0 36 36" width="36" height="36"><circle cx="18" cy="18" r="6" fill="none" stroke="black" stroke-width="2.4"/><line x1="18" y1="4" x2="18" y2="9" stroke="black" stroke-width="2.4"/><line x1="18" y1="27" x2="18" y2="32" stroke="black" stroke-width="2.4"/><line x1="4" y1="18" x2="9" y2="18" stroke="black" stroke-width="2.4"/><line x1="27" y1="18" x2="32" y2="18" stroke="black" stroke-width="2.4"/><line x1="8" y1="8" x2="11.5" y2="11.5" stroke="black" stroke-width="2.4"/><line x1="24.5" y1="24.5" x2="28" y2="28" stroke="black" stroke-width="2.4"/><line x1="28" y1="8" x2="24.5" y2="11.5" stroke="black" stroke-width="2.4"/><line x1="11.5" y1="24.5" x2="8" y2="28" stroke="black" stroke-width="2.4"/></svg>';
				funcPagesHtml = deskFuncBanks.map(function (b, pIdx) {
					const btns = b.slice.map(function (fn) {
						const lbl = getFuncLabel(fn);
						const hasSvg = !!(fn.svg && fn.svg.indexOf('<svg') === 0);
						const useSvg = hasSvg ? fn.svg : (fn.nr === 0 ? fallbackLightSvg : '');
						const dataAttrs = !activePartner
							? ('data-fn="' + fn.nr + '" data-type="' + (fn.type || 1) + '"')
							: ('data-pfn="' + fn.nr + '" data-ptype="' + (fn.type || 1) + '" data-plocoid="' + activePartner.locoId + '"');
						return '<button type="button" class="rc-func-btn rc-func-icon-tile' + (fn.state ? ' active' : '') + '" ' + dataAttrs + ' title="F' + fn.nr + ' · ' + escapeHtml(lbl) + '">'
							+ '<span class="rc-cs3-led"></span>'
							+ (useSvg ? ('<span class="rc-func-icon">' + useSvg + '</span>') : ('<span class="rc-func-tile-lbl">F' + fn.nr + '</span>'))
							+ '<span class="rc-func-tile-desc">' + escapeHtml(lbl) + '</span>'
							+ '</button>';
					}).join('');
					return '<div class="rc-func-snap-page" data-fpage="' + pIdx + '"><div class="' + funcGridClass + '">' + btns + '</div></div>';
				}).join('');
			} else {
				visibleFuncs = activeFuncsList;
			}
		}

		if (!useFuncSnap) {
			const iconOnlyDesk = isDesktopOrTablet();
			visibleFuncs.forEach(function (fn) {
				const lbl = getFuncLabel(fn);
				const hasSvg = !!(fn.svg && fn.svg.indexOf('<svg') === 0);
				const dataAttrs = !activePartner
					? ('data-fn="' + fn.nr + '" data-type="' + (fn.type || 1) + '"')
					: ('data-pfn="' + fn.nr + '" data-ptype="' + (fn.type || 1) + '" data-plocoid="' + activePartner.locoId + '"');
				if (iconOnlyDesk) {
					const fallbackLightSvg = (fn.nr === 0)
						? '<svg viewBox="0 0 36 36" width="36" height="36"><circle cx="18" cy="18" r="6" fill="none" stroke="black" stroke-width="2.4"/><line x1="18" y1="4" x2="18" y2="9" stroke="black" stroke-width="2.4"/><line x1="18" y1="27" x2="18" y2="32" stroke="black" stroke-width="2.4"/><line x1="4" y1="18" x2="9" y2="18" stroke="black" stroke-width="2.4"/><line x1="27" y1="18" x2="32" y2="18" stroke="black" stroke-width="2.4"/><line x1="8" y1="8" x2="11.5" y2="11.5" stroke="black" stroke-width="2.4"/><line x1="24.5" y1="24.5" x2="28" y2="28" stroke="black" stroke-width="2.4"/><line x1="28" y1="8" x2="24.5" y2="11.5" stroke="black" stroke-width="2.4"/><line x1="11.5" y1="24.5" x2="8" y2="28" stroke="black" stroke-width="2.4"/></svg>'
						: '';
					const useSvg = hasSvg ? fn.svg : fallbackLightSvg;
					funcsHtml += '<button type="button" class="rc-func-btn rc-func-icon-tile' + (fn.state ? ' active' : '') + '" ' + dataAttrs + ' title="F' + fn.nr + ' · ' + escapeHtml(lbl) + '">'
						+ '<span class="rc-cs3-led"></span>'
						+ (useSvg ? ('<span class="rc-func-icon">' + useSvg + '</span>') : ('<span class="rc-func-tile-lbl">F' + fn.nr + '</span>'))
						+ '<span class="rc-func-tile-desc">' + escapeHtml(lbl) + '</span>'
						+ '</button>';
				} else {
					const iconHtml = hasSvg ? ('<span class="rc-func-icon">' + fn.svg + '</span>') : '';
					funcsHtml += '<button type="button" class="rc-func-btn' + (fn.state ? ' active' : '') + '" ' + dataAttrs + '>'
						+ '<span class="rc-func-head">' + iconHtml + '<span>F' + fn.nr + '</span></span>'
						+ '<span class="rc-func-sub">' + escapeHtml(lbl) + '</span>'
						+ '</button>';
				}
			});
		}

		const cForm = state.coupleForm[slotName];
		const otherSavedLocos = state.locos.filter(function (l) { return !l.isMultipleUnit && l.id !== loco.id; });
		const linkedByLocoId = {};
		linkedPartners.forEach(function (p) { linkedByLocoId[p.locoId] = p; });

		const uncoupledLocos = otherSavedLocos.filter(function (l) { return !linkedByLocoId[l.id]; });
		let coupleSelectHtml = '';
		if (uncoupledLocos.length > 0) {
			let opts = '<option value="">' + escapeHtml(t('coupleSelectPlaceholder')) + '</option>';
			uncoupledLocos.forEach(function (l) {
				opts += '<option value="' + l.id + '">' + escapeHtml(l.name) + ' (#' + l.address + ' ' + escapeHtml(l.protocolName) + ')</option>';
			});
			coupleSelectHtml = '<select id="' + prefix + 'couple-select" class="rc-select" style="margin-bottom:' + (linkedPartners.length > 0 ? '8px' : '0') + ';">' + opts + '</select>';
		} else if (otherSavedLocos.length === 0) {
			coupleSelectHtml = '<p style="color:var(--rc-text-muted);font-size:12px;margin:0;">' + escapeHtml(t('noLocoDesc')) + '</p>';
		}

		let partnerListHtml = '';
		if (linkedPartners.length > 0) {
			partnerListHtml = '<div class="rc-partner-list" style="margin-bottom:0;">' + linkedPartners.map(function (link) {
				const l = link.loco;
				return [
					'<div class="rc-partner-item coupled">',
					'  <div class="rc-partner-top" style="margin-bottom:6px;">',
					'    <div class="rc-partner-info">',
					'      <div class="rc-partner-name">' + escapeHtml(link.name) + '</div>',
					'      <div class="rc-partner-meta">#' + (l ? l.address : '') + ' &middot; ' + escapeHtml(l ? l.protocolName : '') + '</div>',
					'    </div>',
					'    <div class="rc-partner-top-actions">',
					'      <button type="button" class="rc-partner-del-btn" data-ctoggle="' + link.locoId + '" title="' + escapeHtml(t('coupledBtn')) + '">&times;</button>',
					'    </div>',
					'  </div>',
					'  <div class="rc-partner-sync-row">',
					'    <button type="button" class="rc-mini-sync-btn' + (link.syncSpeed ? ' flag-active' : '') + '" data-cspeed="' + link.locoId + '">+ ' + escapeHtml(t('speed')) + '</button>',
					'    <button type="button" class="rc-mini-sync-btn' + (link.invertDir ? ' flag-active' : '') + '" data-cinv="' + link.locoId + '">&#8644; ' + escapeHtml(t('coupleInvShort')) + '</button>',
					'    <button type="button" class="rc-mini-sync-btn" data-csingle-dir="' + link.locoId + '">' + (l && l.orientation ? '&rsaquo;' : '&lsaquo;') + ' &#8644; ' + escapeHtml(t('coupleDirFlip')) + '</button>',
					'  </div>',
					'</div>'
				].join('\n');
			}).join('') + '</div>';
		}

		const coupleCardHtml = [
			'<div class="rc-card rc-couple-card" id="' + prefix + 'couple-card">',
			'  <div class="rc-couple-card-head">',
			'    <h2 class="rc-card-title">' + rcIcon('link') + ' ' + escapeHtml(t('coupleTitle')) + '</h2>',
			(linkedPartners.length > 0 ? '    <span class="rc-couple-count">' + linkedPartners.length + ' ' + escapeHtml(t('coupledBtn')) + '</span>' : ''),
			'  </div>',
			coupleSelectHtml,
			partnerListHtml,
			'</div>'
		].join('\n');

		const shortcutHtml = '';

		const showHero = linkedPartners.length > 0;
		const heroHtml = showHero
			? [
				'  <div class="rc-loco-hero rc-loco-hero-compact">',
				'    <div>',
				'      ' + coupledBadgesHtml,
				'    </div>',
				'  </div>'
			].join('\n')
			: '';

		const showCouplePanel = cForm.panelOpen;
		const showPicker = !!state.locoPickerOpen[slotName];
		const locoTag = loco.isMultipleUnit ? t('multiUnitBadge') : ('#' + loco.address + ' · ' + loco.protocolName);
		const remoteCount = (state.remoteLocos && state.remoteLocos[String(loco.id)]) ? state.remoteLocos[String(loco.id)] : 0;
		const remotePillHtml = remoteCount > 0
			? '<span class="rc-remote-pill" title="' + escapeHtml(t('remoteActiveTip')) + '">' + rcIcon('user', 'rc-ico-xs') + (remoteCount > 1 ? (' ' + remoteCount) : '') + '</span>'
			: '';
		const useDriveImg = !!loco.hasImage;
		const pickerMediaHtml = useDriveImg
			? '<span class="rc-picker-media"><img class="rc-picker-banner-img" src="/images/locos/' + loco.id + '/" alt="' + escapeHtml(loco.name) + '"></span>'
			: '<span class="rc-picker-media rc-picker-media-picto">' + getLocoPictogramSvg(loco) + '</span>';

		const showDirectBtnInPicker = !isDesktopOrTablet();
		const inlinePickerHtml = showPicker
			? [
				'<div class="rc-card rc-lp-inline">',
				((state.locos.length > 6 || showDirectBtnInPicker)
					? [
						'  <div class="rc-lp-search-row">',
						(state.locos.length > 6
							? '    <input type="text" id="' + prefix + 'lp-search" class="rc-input rc-lp-search" placeholder="' + escapeHtml(t('pickLocoSearch')) + '" value="' + escapeHtml(state.locoPickerQuery[slotName] || '') + '">'
							: '    <div style="flex:1;"></div>'),
						(showDirectBtnInPicker
							? '    <button type="button" id="' + prefix + 'lp-direct" class="rc-lp-direct-btn"># ' + escapeHtml(t('modeAddress')) + '</button>'
							: ''),
						'  </div>'
					].join('\n')
					: ''),
				'  <div class="rc-lp-grid rc-lp-grid-inline" id="' + prefix + 'lp-grid">' + buildLocoPickerCardsHtml(slotName, state.locoPickerQuery[slotName] || '') + '</div>',
				'</div>'
			].join('\n')
			: '';

		const locoMfxDotHtml = loco.isMultipleUnit
			? ''
			: ((loco.mfxOnline === 1)
				? '<span class="rc-mfx-dot rc-mfx-dot-inline online" title="' + escapeHtml(t('mfxOnlineTip')) + '"></span>'
				: ((loco.mfxOnline === 0)
					? '<span class="rc-mfx-dot rc-mfx-dot-inline offline" title="' + escapeHtml(t('mfxOfflineTip')) + '"></span>'
					: '<span class="rc-mfx-dot rc-mfx-dot-inline unknown" title="' + escapeHtml(t('mfxUnknownTip')) + '"></span>'));

		const useBottomThrottle = !isDesktopOrTablet();
		const deskStepsHtml = stepValues.map(function (s) {
			const isActive = (s.val === 0 && speed === 0) || (s.val > 0 && Math.abs(speed - s.val) <= 15);
			return '<button type="button" class="rc-mt-step-btn' + (isActive ? ' active' : '') + '" data-speed="' + s.val + '" title="' + escapeHtml(s.label) + '">' + s.key + '</button>';
		}).join('');
		container.innerHTML = paneHeaderHtml + [
			'<div class="rc-loco-bar rc-loco-bar-tall">',
			'  <button type="button" id="' + prefix + 'loco-picker-btn" class="rc-loco-picker-btn rc-loco-picker-tall' + (showPicker ? ' open' : '') + '">',
			'    ' + pickerMediaHtml,
			'    <span class="rc-picker-info">',
			'      <span class="rc-picker-title-row">',
			'        ' + locoMfxDotHtml,
			'        <span class="rc-picker-name">' + escapeHtml(loco.name) + '</span>',
			'      </span>',
			'      <span class="rc-picker-sub-row">',
			'        <span class="rc-picker-tag">' + escapeHtml(locoTag) + '</span>',
			'        ' + remotePillHtml,
			'      </span>',
			'    </span>',
			'    <span class="rc-picker-chev">' + (showPicker ? '&#9652;' : '&#9662;') + '</span>',
			'  </button>',
			'  <div class="rc-loco-bar-actions">',
			'    <button type="button" id="' + prefix + 'loco-couple-jump" class="rc-icon-btn rc-icon-btn-sm' + ((linkedPartners.length > 0 || showCouplePanel) ? ' has-coupled' : '') + '" title="' + escapeHtml(t('coupleTitle')) + '">' + rcIcon('link') + (linkedPartners.length > 0 ? '<span class="rc-couple-dot">' + linkedPartners.length + '</span>' : '') + '</button>',
			'    <button type="button" id="' + prefix + 'loco-edit" class="rc-icon-btn rc-icon-btn-sm" title="' + escapeHtml(t('editLoco')) + '">' + rcIcon('edit') + '</button>',
			'  </div>',
			'</div>',
			inlinePickerHtml,
			(showCouplePanel && !showPicker ? coupleCardHtml : ''),
			(!showPicker ? [
				'<div class="rc-card rc-loco-card' + (useBottomThrottle ? ' rc-loco-card-docked' : ' rc-loco-card-flat-desk') + '">',
				heroHtml,
				funcTabsHtml,
				activePartnerBarHtml,
				funcBankBarHtml,
				(useFuncSnap
					? '  <div class="rc-func-scroll rc-func-snap-container" id="' + prefix + 'func-snap">' + funcPagesHtml + '</div>'
					: '  <div class="rc-func-scroll" id="' + prefix + 'func-scroll"><div class="' + funcGridClass + '">' + funcsHtml + '</div></div>'),
				(!useBottomThrottle ? [
					'  <div class="rc-desktop-throttle-dock rc-cs3-throttle' + (speed > 0 ? ' is-moving' : '') + '">',
					'    <div class="rc-mt-top">',
					'      <div class="rc-mt-loco">',
					'        <span id="' + prefix + 'pct" class="rc-mt-pct">' + pct + '%</span>',
					'      </div>',
					'      <button type="button" id="' + prefix + 'dir-toggle" class="rc-mt-dir-toggle" title="' + escapeHtml(loco.orientation === 1 ? t('forward') : t('reverse')) + '">' + (loco.orientation === 1 ? (escapeHtml(t('forward')) + ' &#9654;') : ('&#9664; ' + escapeHtml(t('reverse')))) + '</button>',
					'    </div>',
					'    <div class="rc-cs3-scale"><span>0</span><span>25</span><span>50</span><span>75</span><span>100</span></div>',
					'    <input type="range" id="' + prefix + 'slider" class="rc-slider rc-mt-slider" min="0" max="' + maxSpeed + '" value="' + speed + '" style="--rc-pct:' + pct + '%;">',
					'    <div class="rc-mt-steps">' + deskStepsHtml + '</div>',
					'  </div>'
				].join('\n') : ''),
				'</div>',
				shortcutHtml
			].join('\n') : '')
		].join('\n');
		if (slotName === 'left') renderMiniThrottle();

		document.getElementById(prefix + 'loco-picker-btn').addEventListener('click', function () {
			state.locoPickerOpen[slotName] = !state.locoPickerOpen[slotName];
			if (state.locoPickerOpen[slotName]) {
				cForm.panelOpen = false;
				state.locoPickerQuery[slotName] = '';
			}
			renderLocoPane(slotName);
		});

		document.getElementById(prefix + 'loco-couple-jump').addEventListener('click', function () {
			state.locoPickerOpen[slotName] = false;
			cForm.panelOpen = !cForm.panelOpen;
			renderLocoPane(slotName);
		});

		document.getElementById(prefix + 'loco-edit').addEventListener('click', function () {
			if (typeof window.loadPopup === 'function') {
				if (loco.isMultipleUnit) {
					window.loadPopup('/?cmd=multipleunitedit&multipleunit=' + (loco.rawId || (loco.id & 0x7FFF)));
				} else {
					window.loadPopup('/?cmd=locoedit&loco=' + loco.id);
				}
			}
		});

		if (showPicker) {
			function bindInlinePickCards() {
				container.querySelectorAll('[data-pick-loco]').forEach(function (btn) {
					btn.addEventListener('click', function () {
						slot.locoId = parseInt(btn.getAttribute('data-pick-loco'), 10) || 0;
						state.funcPage[slotName] = 0;
						state.locoPickerOpen[slotName] = false;
						state.locoPickerQuery[slotName] = '';
						saveSlots();
						renderLocoPane(slotName);
						syncRemotePresence(false);
						const pickedLoco = state.locos.find(function (l) { return l.id === slot.locoId; });
						if (state.booster && pickedLoco && !pickedLoco.isMultipleUnit && pickedLoco.protocolName === 'mfx') {
							sendCmd('/?cmd=mfxverify&loco=' + pickedLoco.rawId);
							setTimeout(function () { fetchStatus(); }, 1800);
						}
					});
				});
			}
			bindInlinePickCards();
			const inlineDirectBtn = document.getElementById(prefix + 'lp-direct');
			if (inlineDirectBtn) {
				inlineDirectBtn.addEventListener('click', function () {
					state.locoPickerOpen[slotName] = false;
					setActiveTab('address');
				});
			}
			const inlineSearch = document.getElementById(prefix + 'lp-search');
			if (inlineSearch) {
				inlineSearch.addEventListener('keydown', function (ev) { ev.stopPropagation(); });
				inlineSearch.addEventListener('input', function () {
					state.locoPickerQuery[slotName] = inlineSearch.value;
					const grid = document.getElementById(prefix + 'lp-grid');
					if (grid) {
						grid.innerHTML = buildLocoPickerCardsHtml(slotName, inlineSearch.value);
						bindInlinePickCards();
					}
				});
			}
			return;
		}

		const slider = document.getElementById(prefix + 'slider');
		function applySpeed(val, immediate) {
			loco.speed = val;
			const p = Math.round((val / maxSpeed) * 100);
			slider.value = String(val);
			slider.style.setProperty('--rc-pct', p + '%');
			const pctEl = document.getElementById(prefix + 'pct');
			const rawEl = document.getElementById(prefix + 'raw');
			if (pctEl) pctEl.textContent = p + '%';
			if (rawEl) rawEl.textContent = String(val);
			const deskDock = container.querySelector('.rc-desktop-throttle-dock');
			if (deskDock) deskDock.classList.toggle('is-moving', val > 0);

			container.querySelectorAll('.rc-step-btn, .rc-mt-step-btn').forEach(function (b) {
				const sv = parseInt(b.getAttribute('data-speed'), 10);
				b.classList.toggle('active', (sv === 0 && val === 0) || (sv > 0 && Math.abs(val - sv) <= 15));
			});

			if (state.timers[slotName]) {
				clearTimeout(state.timers[slotName]);
				state.timers[slotName] = null;
			}
			if (immediate) {
				sendCmd('/?cmd=locospeed&loco=' + loco.id + '&speed=' + val);
				syncCoupledPartnersSpeed(loco, val, maxSpeed, slot);
			} else {
				state.timers[slotName] = setTimeout(function () {
					sendCmd('/?cmd=locospeed&loco=' + loco.id + '&speed=' + val);
					syncCoupledPartnersSpeed(loco, val, maxSpeed, slot);
				}, 60);
			}
		}

		if (slider) {
			slider.addEventListener('input', function () { applySpeed(parseInt(slider.value, 10) || 0, false); });
			slider.addEventListener('change', function () { applySpeed(parseInt(slider.value, 10) || 0, true); });
		}

		container.querySelectorAll('.rc-step-btn, .rc-mt-step-btn[data-speed]').forEach(function (btn) {
			btn.addEventListener('click', function () {
				applySpeed(parseInt(btn.getAttribute('data-speed'), 10) || 0, true);
			});
		});

		const dirToggleEl = document.getElementById(prefix + 'dir-toggle');
		if (dirToggleEl) {
			dirToggleEl.addEventListener('click', function () {
				const nextDir = loco.orientation === 1 ? 0 : 1;
				loco.orientation = nextDir; loco.speed = 0;
				sendCmd('/?cmd=locoorientation&loco=' + loco.id + '&on=' + (nextDir ? '1' : '0'));
				syncCoupledPartnersOrientation(loco, nextDir, slot);
				renderLocoPane(slotName);
			});
		}
		const revBtnEl = document.getElementById(prefix + 'rev');
		if (revBtnEl) {
			revBtnEl.addEventListener('click', function () {
				loco.orientation = 0; loco.speed = 0;
				sendCmd('/?cmd=locoorientation&loco=' + loco.id + '&on=0');
				syncCoupledPartnersOrientation(loco, 0, slot);
				renderLocoPane(slotName);
			});
		}
		const fwdBtnEl = document.getElementById(prefix + 'fwd');
		if (fwdBtnEl) {
			fwdBtnEl.addEventListener('click', function () {
				loco.orientation = 1; loco.speed = 0;
				sendCmd('/?cmd=locoorientation&loco=' + loco.id + '&on=1');
				syncCoupledPartnersOrientation(loco, 1, slot);
				renderLocoPane(slotName);
			});
		}

		container.querySelectorAll('.rc-func-btn[data-fn]').forEach(function (btn) {
			const fnNr = parseInt(btn.getAttribute('data-fn'), 10);
			const fnType = parseInt(btn.getAttribute('data-type'), 10);
			if (fnType === 2) {
				btn.addEventListener('pointerdown', function () {
					btn.classList.add('active');
					refreshLocoBankDots(container);
					sendCmd('/?cmd=locofunction&loco=' + loco.id + '&function=' + fnNr + '&on=1');
				});
				btn.addEventListener('pointerup', function () {
					btn.classList.remove('active');
					refreshLocoBankDots(container);
					sendCmd('/?cmd=locofunction&loco=' + loco.id + '&function=' + fnNr + '&on=0');
				});
			} else {
				btn.addEventListener('click', function () {
					const next = !btn.classList.contains('active');
					btn.classList.toggle('active', next);
					const fnObj = (loco.functions || []).find(function (f) { return f.nr === fnNr; });
					if (fnObj) fnObj.state = next;
					refreshLocoBankDots(container);
					sendCmd('/?cmd=locofunction&loco=' + loco.id + '&function=' + fnNr + '&on=' + (next ? '1' : '0'));
				});
			}
		});

		// Separate Funktionen fuer gekoppelte Loks
		container.querySelectorAll('.rc-func-btn[data-pfn]').forEach(function (btn) {
			const fnNr = parseInt(btn.getAttribute('data-pfn'), 10);
			const fnType = parseInt(btn.getAttribute('data-ptype'), 10);
			const targetId = parseInt(btn.getAttribute('data-plocoid'), 10);
			const partner = linkedPartners.find(function (p) { return p.locoId === targetId; });
			if (!partner) return;
			if (fnType === 2) {
				btn.addEventListener('pointerdown', function () {
					btn.classList.add('active');
					refreshLocoBankDots(container);
					sendPartnerFunction(partner, fnNr, true);
				});
				btn.addEventListener('pointerup', function () {
					btn.classList.remove('active');
					refreshLocoBankDots(container);
					sendPartnerFunction(partner, fnNr, false);
				});
			} else {
				btn.addEventListener('click', function () {
					const next = !btn.classList.contains('active');
					btn.classList.toggle('active', next);
					refreshLocoBankDots(container);
					sendPartnerFunction(partner, fnNr, next);
				});
			}
		});

		const snapEl = document.getElementById(prefix + 'func-snap');
		if (snapEl) {
			const initPage = state.funcPage[slotName] || 0;
			if (initPage > 0) {
				requestAnimationFrame(function () {
					snapEl.scrollTop = initPage * snapEl.clientHeight;
				});
			}
			let snapTimer = null;
			snapEl.addEventListener('scroll', function () {
				if (snapTimer) clearTimeout(snapTimer);
				snapTimer = setTimeout(function () {
					const h = snapEl.clientHeight || 1;
					const idx = Math.max(0, Math.round(snapEl.scrollTop / h));
					if (state.funcPage[slotName] !== idx) {
						state.funcPage[slotName] = idx;
						container.querySelectorAll('[data-fbank]').forEach(function (b) {
							b.classList.toggle('active', parseInt(b.getAttribute('data-fbank'), 10) === idx);
						});
					}
				}, 60);
			}, { passive: true });
		}

		container.querySelectorAll('[data-fbank]').forEach(function (btn) {
			btn.addEventListener('click', function () {
				const idx = parseInt(btn.getAttribute('data-fbank'), 10) || 0;
				state.funcPage[slotName] = idx;
				if (snapEl) {
					snapEl.scrollTo({ top: idx * snapEl.clientHeight, behavior: 'smooth' });
					container.querySelectorAll('[data-fbank]').forEach(function (b) {
						b.classList.toggle('active', parseInt(b.getAttribute('data-fbank'), 10) === idx);
					});
				} else {
					renderLocoPane(slotName);
				}
			});
		});

		container.querySelectorAll('[data-ftarget]').forEach(function (btn) {
			btn.addEventListener('click', function () {
				state.activeFuncTarget[slotName] = btn.getAttribute('data-ftarget') || 'master';
				state.funcPage[slotName] = 0;
				renderLocoPane(slotName);
			});
		});

		// Event-Handler fuer einfaches Koppeln per Dropdown
		const coupleSel = document.getElementById(prefix + 'couple-select');
		if (coupleSel) {
			coupleSel.addEventListener('change', function () {
				const targetId = parseInt(coupleSel.value, 10);
				if (!targetId) return;
				toggleLinkedLoco(loco.id, targetId);
				renderLocoPane(slotName);
			});
		}

		container.querySelectorAll('[data-ctoggle]').forEach(function (btn) {
			btn.addEventListener('click', function () {
				const targetId = parseInt(btn.getAttribute('data-ctoggle'), 10);
				if (!targetId) return;
				toggleLinkedLoco(loco.id, targetId);
				renderLocoPane(slotName);
			});
		});

		container.querySelectorAll('[data-cspeed]').forEach(function (btn) {
			btn.addEventListener('click', function () {
				const targetId = parseInt(btn.getAttribute('data-cspeed'), 10);
				if (!targetId) return;
				updateLinkedLocoFlag(loco.id, targetId, 'syncSpeed');
				renderLocoPane(slotName);
			});
		});

		container.querySelectorAll('[data-cinv]').forEach(function (btn) {
			btn.addEventListener('click', function () {
				const targetId = parseInt(btn.getAttribute('data-cinv'), 10);
				if (!targetId) return;
				updateLinkedLocoFlag(loco.id, targetId, 'invertDir');
				renderLocoPane(slotName);
			});
		});

		container.querySelectorAll('[data-csingle-dir]').forEach(function (btn) {
			btn.addEventListener('click', function () {
				const targetId = parseInt(btn.getAttribute('data-csingle-dir'), 10);
				const partner = linkedPartners.find(function (p) { return p.locoId === targetId; });
				if (!partner || !partner.loco) return;
				const nextDir = partner.loco.orientation ? 0 : 1;
				sendPartnerOrientation(partner, nextDir);
				renderLocoPane(slotName);
			});
		});

		const scBtn = document.getElementById(prefix + 'shortcut-addr');
		if (scBtn) scBtn.addEventListener('click', function () { setActiveTab('address'); });
	}

	function getDesktopFuncPageSize(scrollElId, isDirect) {
		const el = scrollElId ? document.getElementById(scrollElId) : null;
		let availH = (el && el.clientHeight > 100)
			? el.clientHeight
			: Math.max(180, (window.innerHeight || 800) - (isDirect ? 360 : 350));
		let cols = 3;
		if (el && el.clientWidth > 0) {
			const grid = el.querySelector('.rc-func-grid');
			if (grid) {
				const tpl = window.getComputedStyle(grid).gridTemplateColumns || '';
				const cnt = tpl.split(' ').filter(function (s) { return s && s !== 'none'; }).length;
				if (cnt >= 2 && cnt <= 8) cols = cnt;
			}
		} else if (!state.cockpit.center && isDesktopOrTablet()) {
			cols = 5;
		}
		const rows = Math.max(3, Math.floor((availH + 8) / 62));
		return { size: rows * cols, cols: cols };
	}

	function splitRowAlignedPages(total, maxPerPage, cols) {
		const c = cols || 3;
		if (total <= maxPerPage) return [total];
		const pageCount = Math.ceil(total / maxPerPage);
		const totalRows = Math.ceil(total / c);
		const baseRows = Math.floor(totalRows / pageCount);
		const extraRows = totalRows % pageCount;
		const sizes = [];
		let rem = total;
		for (let i = 0; i < pageCount && rem > 0; i++) {
			const r = baseRows + (i < extraRows ? 1 : 0);
			const sz = Math.min(rem, Math.max(c, r * c));
			sizes.push(sz);
			rem -= sz;
		}
		if (rem > 0 && sizes.length > 0) sizes[sizes.length - 1] += rem;
		return sizes;
	}

	function refreshLocoBankDots(pane) {
		if (!pane) return;
		const banks = pane.querySelectorAll('[data-fbank][data-fstart][data-fend]');
		if (!banks.length) return;
		const activeNrs = new Set();
		pane.querySelectorAll('.rc-func-btn.active[data-fn], .rc-func-btn.active[data-pfn]').forEach(function (b) {
			const raw = b.getAttribute('data-fn') !== null ? b.getAttribute('data-fn') : b.getAttribute('data-pfn');
			const nr = parseInt(raw, 10);
			if (!isNaN(nr)) activeNrs.add(nr);
		});
		banks.forEach(function (b) {
			const s = parseInt(b.getAttribute('data-fstart'), 10);
			const e = parseInt(b.getAttribute('data-fend'), 10);
			let anyOn = false;
			activeNrs.forEach(function (nr) { if (nr >= s && nr <= e) anyOn = true; });
			const dot = b.querySelector('.rc-func-bank-dot');
			if (anyOn && !dot) {
				const d = document.createElement('span');
				d.className = 'rc-func-bank-dot';
				b.appendChild(d);
			} else if (!anyOn && dot) {
				dot.remove();
			}
		});
	}

	function renderDirectSlot(container, slotName, slot, prefix, paneHeaderHtml) {
		if (slot.protocol !== 'MM' && slot.protocol !== 'DCC' && slot.protocol !== 'mfx') {
			slot.protocol = 'DCC';
		}
		const cid = getDefaultControlId(slot);
		const allowedProtos = (function () {
			const ctrl = state.controls.find(function (c) { return c.id === cid; });
			const list = [];
			if (ctrl && Array.isArray(ctrl.protocols) && ctrl.protocols.length > 0) {
				const names = ctrl.protocols.map(function (p) { return String(p.name || '').toUpperCase(); });
				if (names.some(function (n) { return n.indexOf('MM') !== -1; })) list.push('MM');
				if (names.some(function (n) { return n.indexOf('DCC') !== -1; })) list.push('DCC');
				if (names.some(function (n) { return n.indexOf('MFX') !== -1; })) list.push('mfx');
			}
			return list.length > 0 ? list : ['MM', 'DCC', 'mfx'];
		})();
		if (allowedProtos.indexOf(slot.protocol) === -1) {
			slot.protocol = allowedProtos[0];
		}
		const pct = Math.round((slot.speed / 1000) * 100);

		let controlRowHtml = '';
		if (state.controls.length > 1) {
			let opts = '';
			state.controls.forEach(function (c) {
				opts += '<option value="' + c.id + '"' + (c.id === cid ? ' selected' : '') + '>' + escapeHtml(c.name) + '</option>';
			});
			controlRowHtml = '<div style="margin-bottom:10px;"><div class="rc-section-label">' + escapeHtml(t('controlStation')) + '</div><select id="' + prefix + 'dctrl" class="rc-select">' + opts + '</select></div>';
		}

		const isMobileDirect = !isDesktopOrTablet();
		const fnBanks = (function () {
			if (isMobileDirect) {
				return [
					{ label: 'F0–7', start: 0, end: 7 },
					{ label: 'F8–15', start: 8, end: 15 },
					{ label: 'F16–23', start: 16, end: 23 },
					{ label: 'F24–31', start: 24, end: 31 }
				];
			}
			const perPage = getDesktopFuncPerPage(32);
			const list = [];
			for (let s = 0; s < 32; s += perPage) {
				const e = Math.min(31, s + perPage - 1);
				list.push({ label: 'F' + s + '–' + e, start: s, end: e });
			}
			return list;
		})();
		const curBank = Math.max(0, Math.min(fnBanks.length - 1, (state.directFnBank && state.directFnBank[slotName]) || 0));
		const fnBankBarHtml = (fnBanks.length > 1)
			? ('<div class="rc-func-bank-bar"' + (!isMobileDirect ? ' style="margin-bottom:0;"' : '') + '>'
				+ fnBanks.map(function (b, bi) {
					let anyOn = false;
					for (let k = b.start; k <= b.end; k++) { if (slot.functions[k]) { anyOn = true; break; } }
					return '<button type="button" class="rc-func-bank-btn' + (bi === curBank ? ' active' : '') + '" data-dfnbank="' + bi + '">'
						+ b.label
						+ (anyOn ? '<span class="rc-func-bank-dot"></span>' : '')
						+ '</button>';
				}).join('')
				+ '</div>')
			: '';

		let directSnapPagesHtml = '';
		const fnWord = (state.lang === 'de') ? 'Funktion' : ((state.lang === 'es') ? 'Función' : 'Function');
		const lightSvg = '<svg viewBox="0 0 36 36" width="36" height="36"><circle cx="18" cy="18" r="6" fill="none" stroke="black" stroke-width="2.4"/><line x1="18" y1="4" x2="18" y2="9" stroke="black" stroke-width="2.4"/><line x1="18" y1="27" x2="18" y2="32" stroke="black" stroke-width="2.4"/><line x1="4" y1="18" x2="9" y2="18" stroke="black" stroke-width="2.4"/><line x1="27" y1="18" x2="32" y2="18" stroke="black" stroke-width="2.4"/><line x1="8" y1="8" x2="11.5" y2="11.5" stroke="black" stroke-width="2.4"/><line x1="24.5" y1="24.5" x2="28" y2="28" stroke="black" stroke-width="2.4"/><line x1="28" y1="8" x2="24.5" y2="11.5" stroke="black" stroke-width="2.4"/><line x1="11.5" y1="24.5" x2="8" y2="28" stroke="black" stroke-width="2.4"/></svg>';
		if (!isMobileDirect) {
			directSnapPagesHtml = fnBanks.map(function (b, pIdx) {
				let btns = '';
				for (let i = b.start; i <= b.end; i++) {
					const sub = (i === 0) ? (t('funcs')[0] || 'Light') : (fnWord + ' ' + i);
					btns += '<button type="button" class="rc-func-btn rc-func-icon-tile' + (slot.functions[i] ? ' active' : '') + '" data-dfn="' + i + '" title="F' + i + ' · ' + escapeHtml(sub) + '">'
						+ '<span class="rc-cs3-led"></span>'
						+ (i === 0 ? ('<span class="rc-func-icon">' + lightSvg + '</span>') : ('<span class="rc-func-tile-lbl">F' + i + '</span>'))
						+ '<span class="rc-func-tile-desc">' + escapeHtml(sub) + '</span>'
						+ '</button>';
				}
				return '<div class="rc-func-snap-page" data-dfpage="' + pIdx + '"><div class="rc-func-grid rc-func-grid-4x4" style="margin-bottom:0;">' + btns + '</div></div>';
			}).join('');
		} else {
			directSnapPagesHtml = fnBanks.map(function (b, pIdx) {
				let btns = '';
				for (let i = b.start; i <= b.end; i++) {
					const sub = (i === 0) ? (t('funcs')[0] || 'Light') : (fnWord + ' ' + i);
					btns += '<button type="button" class="rc-func-btn' + (slot.functions[i] ? ' active' : '') + '" data-dfn="' + i + '">'
						+ '<span class="rc-func-head">' + (i === 0 ? ('<span class="rc-func-icon">' + lightSvg + '</span> ') : '') + 'F' + i + '</span>'
						+ '<span class="rc-func-sub">' + escapeHtml(sub) + '</span>'
						+ '</button>';
				}
				return '<div class="rc-func-snap-page" data-dfpage="' + pIdx + '"><div class="rc-func-grid rc-func-grid-2" style="margin-bottom:0;">' + btns + '</div></div>';
			}).join('');
		}

		const showPicker = isMobileDirect && !!state.locoPickerOpen[slotName];
		const showDiscoverPanel = !!state.directDiscoverOpen[slotName] || !!(state.mfxStatus && (state.mfxStatus.active || state.mfxStatus.progress >= 0));
		const showDiscoverMobile = isMobileDirect && showDiscoverPanel;
		container.classList.toggle('rc-has-saved-loco', isMobileDirect);
		const directHeaderBarHtml = [
			'<div class="rc-loco-bar rc-loco-bar-tall rc-direct-header-bar" style="' + (!isMobileDirect ? 'margin-bottom:0;' : '') + '">',
			'  <div class="rc-card rc-direct-head-card">',
			'    <div class="rc-direct-num-box" title="' + escapeHtml(t('address')) + '">',
			'      <span class="rc-direct-num-hash">#</span>',
			'      <input type="number" id="' + prefix + 'addr-input" class="rc-input rc-direct-num-big" inputmode="numeric" min="1" max="10239" value="' + slot.address + '">',
			'    </div>',
			'    <div class="rc-direct-step-col">',
			'      <button type="button" id="' + prefix + 'addr-plus" class="rc-direct-step-mini" title="+1">+</button>',
			'      <button type="button" id="' + prefix + 'addr-minus" class="rc-direct-step-mini" title="-1">&minus;</button>',
			'    </div>',
			'    <button type="button" id="' + prefix + 'proto-cycle" class="rc-proto-vswitch" title="' + escapeHtml((state.lang === 'en' ? 'Click to switch protocol (' : 'Klicken zum Protokoll-Wechsel (') + allowedProtos.join(' → ') + ')') + '">',
			allowedProtos.map(function (p) {
				return '      <span class="rc-proto-vopt' + (slot.protocol === p ? ' active' : '') + '">' + p + '</span>';
			}).join('\n'),
			'    </button>',
			(isMobileDirect ? ('    <button type="button" id="' + prefix + 'direct-picker-btn" class="rc-direct-picker-area' + (showPicker ? ' open' : '') + '" title="' + escapeHtml(t('pickLoco')) + '"><span class="rc-picker-chev">' + (showPicker ? '&#9652;' : '&#9662;') + '</span></button>') : ''),
			'  </div>',
			'  <div class="rc-loco-bar-actions">',
			'    <button type="button" id="' + prefix + 'open-save-modal" class="rc-icon-btn rc-icon-btn-sm" title="' + escapeHtml(t('saveLocoBtn')) + '">' + rcIcon('save') + '</button>',
			'    <button type="button" id="' + prefix + 'direct-discover-toggle" class="rc-icon-btn rc-icon-btn-sm' + (showDiscoverPanel ? ' has-coupled' : '') + '" title="' + escapeHtml(t('discoverAll')) + ' / ' + escapeHtml(t('discoverMfx')) + '">' + rcIcon('search') + '</button>',
			'  </div>',
			'</div>'
		].join('\n');

		const directBarHtml = isMobileDirect
			? (directHeaderBarHtml + (showPicker
				? [
					'<div class="rc-card rc-lp-inline">',
					(state.locos.length > 6
						? '  <input type="text" id="' + prefix + 'lp-search" class="rc-input rc-lp-search" placeholder="' + escapeHtml(t('pickLocoSearch')) + '" value="' + escapeHtml(state.locoPickerQuery[slotName] || '') + '">'
						: ''),
					'  <div class="rc-lp-grid rc-lp-grid-inline" id="' + prefix + 'lp-grid">' + buildLocoPickerCardsHtml(slotName, state.locoPickerQuery[slotName] || '') + '</div>',
					'</div>'
				].join('\n')
				: ''))
			: '';

		const mfxProgActive = !!(state.mfxStatus && (state.mfxStatus.active || state.mfxStatus.progress >= 0));
		const mfxProgPct = (state.mfxStatus && state.mfxStatus.progress >= 0) ? Math.max(0, Math.min(100, state.mfxStatus.progress)) : 0;
		const discoverActionsHtml = [
			'  <div class="rc-direct-actions' + (isMobileDirect ? ' rc-card' : '') + '" style="' + (isMobileDirect ? 'margin-bottom:10px;padding:10px;' : 'margin-top:0;') + '">',
			'    <div class="rc-dir-grid" style="margin-bottom:0;gap:6px;">',
			(slot.protocol === 'mfx'
				? '      <button type="button" id="' + prefix + 'read-mfx-sid" class="rc-btn-secondary" style="justify-content:center;padding:8px 6px;font-size:12px;">' + rcIcon('search') + ' ' + escapeHtml(t('importMfxSid')) + '</button>'
				: '      <button type="button" id="' + prefix + 'discover-auto" class="rc-btn-secondary" style="justify-content:center;padding:8px 6px;font-size:12px;" title="' + escapeHtml(t('discoverSingleTip')) + '">' + rcIcon('search') + ' ' + escapeHtml(t('discoverAll')) + '</button>'),
			'      <button type="button" id="' + prefix + 'discover-mfx" class="rc-btn-secondary" style="justify-content:center;padding:8px 6px;font-size:12px;">' + rcIcon('bolt') + ' ' + escapeHtml(t('discoverMfx')) + '</button>',
			'    </div>',
			'    <div id="' + prefix + 'discover-fb" class="rc-feedback-msg"' + (state.discoverStatus ? ' style="margin-top:6px;font-size:12px;"' : ' style="display:none;margin-top:6px;font-size:12px;"') + '>' + escapeHtml(state.discoverStatus) + '</div>',
			'    <div class="rc-mfx-progress-wrap" data-mfx-prog-wrap="1"' + (mfxProgActive ? '' : ' style="display:none;"') + '>',
			'      <div class="rc-mfx-progress"><div class="rc-mfx-progress-fill' + (state.mfxStatus && state.mfxStatus.active ? ' is-active' : '') + (mfxProgPct >= 100 ? ' is-done' : '') + '" data-mfx-prog-fill="1" style="width:' + mfxProgPct + '%;"></div></div>',
			'      <span class="rc-mfx-progress-pct" data-mfx-prog-pct="1">' + mfxProgPct + '%</span>',
			'    </div>',
			'  </div>'
		].join('\n');

		const useBottomDirect = isMobileDirect;
		const dStepList = [
			{ key: '0', val: 0, label: t('step0') },
			{ key: 'I', val: 150, label: t('step1') },
			{ key: 'II', val: 350, label: t('step2') },
			{ key: 'III', val: 700, label: t('step3') },
			{ key: 'IV', val: 1000, label: t('step4') }
		];
		const dStepsHtml = dStepList.map(function (s) {
			const isAct = (s.val === 0 && slot.speed === 0) || (s.val > 0 && Math.abs(slot.speed - s.val) <= 15);
			return '<button type="button" class="rc-mt-step-btn' + (isAct ? ' active' : '') + '" data-dspeed="' + s.val + '" title="' + escapeHtml(s.label) + '">' + s.key + '</button>';
		}).join('');
		const dDirLabel = slot.orientation === 1
			? (escapeHtml(t('forward')) + ' &#9654;')
			: ('&#9664; ' + escapeHtml(t('reverse')));

		container.innerHTML = paneHeaderHtml + directBarHtml + (!showPicker ? [
			(showDiscoverMobile ? discoverActionsHtml : ''),
			(isMobileDirect
				? '<div class="rc-card rc-loco-card rc-loco-card-docked">'
				: '<div class="rc-direct-card-flat" style="display:flex;flex-direction:column;height:100%;margin-bottom:0;gap:10px;">'),
			controlRowHtml,
			(!isMobileDirect ? directHeaderBarHtml : ''),
			(!isMobileDirect && showDiscoverPanel ? discoverActionsHtml : ''),
			fnBankBarHtml,
			'  <div class="rc-func-scroll rc-func-snap-container" id="' + prefix + 'dfunc-snap">' + directSnapPagesHtml + '</div>',
			(!useBottomDirect ? [
				'  <div class="rc-desk-throttle rc-cs3-throttle" style="margin-top:auto;">',
				'    <div class="rc-mt-top" style="margin-bottom:6px;">',
				'      <span id="' + prefix + 'dpct" class="rc-mt-pct">' + pct + '%</span>',
				'      <button type="button" id="' + prefix + 'ddir" class="rc-mt-dir-toggle" aria-label="Richtung wechseln">' + dDirLabel + '</button>',
				'    </div>',
				'    <div class="rc-cs3-scale"><span>0</span><span>25</span><span>50</span><span>75</span><span>100</span></div>',
				'    <input type="range" id="' + prefix + 'dslider" class="rc-slider rc-mt-slider" min="0" max="1000" value="' + slot.speed + '" style="--rc-pct:' + pct + '%;">',
				'    <div class="rc-mt-steps">' + dStepsHtml + '</div>',
				'  </div>'
			].join('\n') : ''),
			'</div>'
		].join('\n') : '');

		const directDiscoverToggle = document.getElementById(prefix + 'direct-discover-toggle');
		if (directDiscoverToggle) {
			directDiscoverToggle.addEventListener('click', function () {
				state.locoPickerOpen[slotName] = false;
				state.directDiscoverOpen[slotName] = !state.directDiscoverOpen[slotName];
				renderLocoPane(slotName);
			});
		}

		const directPickerBtn = document.getElementById(prefix + 'direct-picker-btn');
		if (directPickerBtn) {
			directPickerBtn.addEventListener('click', function () {
				state.locoPickerOpen[slotName] = !state.locoPickerOpen[slotName];
				if (state.locoPickerOpen[slotName]) state.locoPickerQuery[slotName] = '';
				renderLocoPane(slotName);
			});
		}

		if (showPicker) {
			function bindDirectPickCards() {
				container.querySelectorAll('[data-pick-loco]').forEach(function (btn) {
					btn.addEventListener('click', function () {
						slot.locoId = parseInt(btn.getAttribute('data-pick-loco'), 10) || 0;
						slot.mode = 'loco';
						state.locoPickerOpen[slotName] = false;
						state.locoPickerQuery[slotName] = '';
						saveSlots();
						setActiveTab('control');
						syncRemotePresence(false);
						const pickedLoco = state.locos.find(function (l) { return l.id === slot.locoId; });
						if (state.booster && pickedLoco && !pickedLoco.isMultipleUnit && pickedLoco.protocolName === 'mfx') {
							sendCmd('/?cmd=mfxverify&loco=' + pickedLoco.rawId);
							setTimeout(function () { fetchStatus(); }, 1800);
						}
					});
				});
			}
			bindDirectPickCards();
			const inlineSearch = document.getElementById(prefix + 'lp-search');
			if (inlineSearch) {
				inlineSearch.addEventListener('keydown', function (ev) { ev.stopPropagation(); });
				inlineSearch.addEventListener('input', function () {
					state.locoPickerQuery[slotName] = inlineSearch.value;
					const grid = document.getElementById(prefix + 'lp-grid');
					if (grid) {
						grid.innerHTML = buildLocoPickerCardsHtml(slotName, inlineSearch.value);
						bindDirectPickCards();
					}
				});
			}
			if (slotName === 'left') renderMiniThrottle();
			return;
		}

		const ctrlSel = document.getElementById(prefix + 'dctrl');
		if (ctrlSel) {
			ctrlSel.addEventListener('change', function () {
				slot.controlId = parseInt(ctrlSel.value, 10) || 0;
				saveSlots();
			});
		}

		container.querySelectorAll('.rc-proto-btn').forEach(function (btn) {
			btn.addEventListener('click', function () {
				slot.protocol = btn.getAttribute('data-proto');
				saveSlots();
				renderLocoPane(slotName);
			});
		});

		const protoCycleBtn = document.getElementById(prefix + 'proto-cycle');
		if (protoCycleBtn && allowedProtos.length > 1) {
			protoCycleBtn.addEventListener('click', function () {
				const idx = allowedProtos.indexOf(slot.protocol);
				slot.protocol = allowedProtos[(idx + 1) % allowedProtos.length];
				saveSlots();
				renderLocoPane(slotName);
			});
		}

		const addrInput = document.getElementById(prefix + 'addr-input');
		if (addrInput) {
			addrInput.addEventListener('focus', function () {
				try { addrInput.select(); } catch (e) { /* ignore */ }
			});
			addrInput.addEventListener('keydown', function (ev) {
				ev.stopPropagation();
				if (ev.key === 'Enter') addrInput.blur();
			});
		}
		function updateAddr(val) {
			const n = Math.max(1, Math.min(10239, parseInt(val, 10) || 1));
			slot.address = n;
			addrInput.value = String(n);
			const pickerName = container.querySelector('#' + prefix + 'direct-picker-btn .rc-picker-name');
			if (pickerName) pickerName.textContent = '#' + n;
			saveSlots();
			if (slotName === 'left') renderMiniThrottle();
		}
		addrInput.addEventListener('input', function () {
			const parsed = parseInt(addrInput.value, 10);
			if (parsed >= 1 && parsed <= 10239) {
				slot.address = parsed;
			}
		});
		addrInput.addEventListener('change', function () { updateAddr(addrInput.value); });
		document.getElementById(prefix + 'addr-minus').addEventListener('click', function () { updateAddr(slot.address - 1); });
		document.getElementById(prefix + 'addr-plus').addEventListener('click', function () { updateAddr(slot.address + 1); });

		const dSlider = document.getElementById(prefix + 'dslider');
		function applyDirectSpeed(val, immediate) {
			slot.speed = val;
			const p = Math.round((val / 1000) * 100);
			dSlider.value = String(val);
			dSlider.style.setProperty('--rc-pct', p + '%');
			const dpctEl = document.getElementById(prefix + 'dpct');
			if (dpctEl) dpctEl.textContent = p + '%';

			const url = '/?cmd=locodirectspeed&control=' + getDefaultControlId(slot)
				+ '&protocol=' + encodeURIComponent(slot.protocol)
				+ '&address=' + slot.address
				+ '&speed=' + val;

			if (state.timers[slotName]) {
				clearTimeout(state.timers[slotName]);
				state.timers[slotName] = null;
			}
			if (immediate) sendCmd(url);
			else state.timers[slotName] = setTimeout(function () { sendCmd(url); }, 60);
		}

		if (dSlider) {
			dSlider.addEventListener('input', function () { applyDirectSpeed(parseInt(dSlider.value, 10) || 0, false); });
			dSlider.addEventListener('change', function () { applyDirectSpeed(parseInt(dSlider.value, 10) || 0, true); });
		}

		container.querySelectorAll('[data-dspeed]').forEach(function (btn) {
			btn.addEventListener('click', function () {
				const v = parseInt(btn.getAttribute('data-dspeed'), 10) || 0;
				applyDirectSpeed(v, true);
				container.querySelectorAll('[data-dspeed]').forEach(function (b) {
					const bv = parseInt(b.getAttribute('data-dspeed'), 10) || 0;
					b.classList.toggle('active', (bv === 0 && v === 0) || (bv > 0 && Math.abs(v - bv) <= 15));
				});
			});
		});

		const ddirBtn = document.getElementById(prefix + 'ddir');
		if (ddirBtn) {
			ddirBtn.addEventListener('click', function () {
				slot.orientation = (slot.orientation === 1) ? 0 : 1;
				slot.speed = 0;
				sendCmd('/?cmd=locodirectorientation&control=' + getDefaultControlId(slot) + '&protocol=' + encodeURIComponent(slot.protocol) + '&address=' + slot.address + '&on=' + slot.orientation);
				renderLocoPane(slotName);
			});
		}
		if (slotName === 'left') renderMiniThrottle();

		const dSnapEl = document.getElementById(prefix + 'dfunc-snap');
		if (dSnapEl) {
			if (curBank > 0) {
				requestAnimationFrame(function () {
					dSnapEl.scrollTop = curBank * dSnapEl.clientHeight;
				});
			}
			let dSnapTimer = null;
			dSnapEl.addEventListener('scroll', function () {
				if (dSnapTimer) clearTimeout(dSnapTimer);
				dSnapTimer = setTimeout(function () {
					const h = dSnapEl.clientHeight || 1;
					const idx = Math.max(0, Math.min(fnBanks.length - 1, Math.round(dSnapEl.scrollTop / h)));
					if (!state.directFnBank) state.directFnBank = {};
					if (state.directFnBank[slotName] !== idx) {
						state.directFnBank[slotName] = idx;
						container.querySelectorAll('[data-dfnbank]').forEach(function (b) {
							b.classList.toggle('active', parseInt(b.getAttribute('data-dfnbank'), 10) === idx);
						});
					}
				}, 60);
			}, { passive: true });
		}

		container.querySelectorAll('[data-dfnbank]').forEach(function (btn) {
			btn.addEventListener('click', function () {
				const idx = parseInt(btn.getAttribute('data-dfnbank'), 10) || 0;
				if (!state.directFnBank) state.directFnBank = {};
				state.directFnBank[slotName] = idx;
				if (dSnapEl) {
					dSnapEl.scrollTo({ top: idx * dSnapEl.clientHeight, behavior: 'smooth' });
					container.querySelectorAll('[data-dfnbank]').forEach(function (b) {
						b.classList.toggle('active', parseInt(b.getAttribute('data-dfnbank'), 10) === idx);
					});
				} else {
					renderLocoPane(slotName);
				}
			});
		});

		function refreshDirectBankDots() {
			container.querySelectorAll('[data-dfnbank]').forEach(function (b) {
				const bi = parseInt(b.getAttribute('data-dfnbank'), 10);
				const def = fnBanks[bi];
				if (!def) return;
				let anyOn = false;
				for (let k = def.start; k <= def.end; k++) { if (slot.functions[k]) { anyOn = true; break; } }
				const dot = b.querySelector('.rc-func-bank-dot');
				if (anyOn && !dot) {
					const d = document.createElement('span');
					d.className = 'rc-func-bank-dot';
					b.appendChild(d);
				} else if (!anyOn && dot) {
					dot.remove();
				}
			});
		}

		container.querySelectorAll('[data-dfn]').forEach(function (btn) {
			btn.addEventListener('click', function () {
				const fn = parseInt(btn.getAttribute('data-dfn'), 10);
				const next = !slot.functions[fn];
				slot.functions[fn] = next;
				btn.classList.toggle('active', next);
				refreshDirectBankDots();
				sendCmd('/?cmd=locodirectfunction&control=' + getDefaultControlId(slot)
					+ '&protocol=' + encodeURIComponent(slot.protocol)
					+ '&address=' + slot.address
					+ '&function=' + fn
					+ '&on=' + (next ? '1' : '0'));
			});
		});

		function setDirectFb(msg) {
			state.discoverStatus = msg;
			const fb = document.getElementById(prefix + 'discover-fb');
			if (fb) {
				fb.textContent = msg;
				fb.style.display = msg ? '' : 'none';
			}
		}

		function getControlSingleProtocols(controlId) {
			const ctrl = state.controls.find(function (c) { return c.id === controlId; });
			const supported = [];
			if (ctrl && Array.isArray(ctrl.protocols) && ctrl.protocols.length > 0) {
				const names = ctrl.protocols.map(function (p) { return String(p.name || '').toUpperCase(); });
				if (names.some(function (n) { return n.indexOf('DCC') !== -1; })) supported.push('DCC');
				if (names.some(function (n) { return n.indexOf('MM') !== -1; })) supported.push('MM');
			}
			return supported.length > 0 ? supported : ['DCC', 'MM'];
		}

		const discoverAutoBtn = document.getElementById(prefix + 'discover-auto');
		if (discoverAutoBtn) discoverAutoBtn.addEventListener('click', function () {
			const controlId = getDefaultControlId(slot);
			if (!controlId) {
				setDirectFb(t('needControl'));
				return;
			}
			const protos = getControlSingleProtocols(controlId);
			let protoIdx = 0;

			function runNextProto() {
				if (protoIdx >= protos.length) {
					setDirectFb(t('discoverNotFound'));
					return;
				}
				const proto = protos[protoIdx++];
				setDirectFb(t('discoverSearching') + ' (' + proto + ')');
				sendCmd('/?cmd=locodiscover&control=' + controlId + '&protocol=' + encodeURIComponent(proto));
				let polls = 0;
				const pollTimer = setInterval(function () {
					polls += 1;
					fetch('/?cmd=uistatus', { cache: 'no-store' })
						.then(function (r) { return r.text(); })
						.then(function (text) {
							const start = text.indexOf('{');
							const end = text.lastIndexOf('}');
							if (start === -1 || end === -1 || end < start) return;
							const data = JSON.parse(text.slice(start, end + 1));
							if (data.discovered && data.discovered.seq > state.lastDiscoverSeq && data.discovered.address > 0) {
								clearInterval(pollTimer);
								state.lastDiscoverSeq = data.discovered.seq;
								slot.protocol = (data.discovered.protocol === 'MM') ? 'MM' : 'DCC';
								slot.address = data.discovered.address;
								saveSlots();
								state.discoverStatus = t('discoverFound') + ': ' + slot.protocol + ' #' + slot.address;
								renderLocoPane(slotName);
								return;
							}
							if (polls >= 5) {
								clearInterval(pollTimer);
								runNextProto();
							}
						})
						.catch(function () {
							if (polls >= 5) {
								clearInterval(pollTimer);
								runNextProto();
							}
						});
				}, 1000);
			}
			runNextProto();
		});

		const readMfxSidBtn = document.getElementById(prefix + 'read-mfx-sid');
		if (readMfxSidBtn) {
			readMfxSidBtn.addEventListener('click', function () {
				const controlId = getDefaultControlId(slot);
				if (!controlId) {
					setDirectFb(t('needControl'));
					return;
				}
				const sid = Math.max(1, Math.min(16383, parseInt(slot.address, 10) || 1));
				const msg = t('importMfxSidMsg').replace('{0}', String(sid));
				setDirectFb(msg);
				startMfxProgressPoll(msg);
				sendCmd('/?cmd=programreadmfx&control=' + controlId + '&addressmfx=' + sid + '&address=' + sid);
			});
		}

		const discoverMfxBtn = document.getElementById(prefix + 'discover-mfx');
		if (discoverMfxBtn) discoverMfxBtn.addEventListener('click', function () {
			const controlId = getDefaultControlId(slot);
			if (!controlId) {
				setDirectFb(t('needControl'));
				return;
			}
			const msg = t('discoverSearching') + ' (mfx)';
			setDirectFb(msg);
			startMfxProgressPoll(msg);
			sendCmd('/?cmd=locodiscover&control=' + controlId + '&protocol=mfx');
		});

		const saveModalBtn = document.getElementById(prefix + 'open-save-modal');
		if (saveModalBtn) saveModalBtn.addEventListener('click', function () {
			const controlId = getDefaultControlId(slot);
			if (!controlId) {
				setDirectFb(t('needControl'));
				return;
			}
			const existing = document.getElementById('rc-save-modal');
			if (existing) existing.remove();

			const modal = document.createElement('div');
			modal.id = 'rc-save-modal';
			modal.className = 'rc-modal-backdrop';
			const fnPickTitle = (state.lang === 'de')
				? 'Vorhandene Funktionen speichern (Preset oder einzeln):'
				: ((state.lang === 'es') ? 'Guardar funciones disponibles (preajuste o individual):' : 'Save available functions (preset or individual):');
			let fnChipsHtml = '';
			for (let fi = 0; fi <= 31; fi++) {
				const preSel = (fi === 0) || !!slot.functions[fi];
				fnChipsHtml += '<button type="button" class="rc-proto-btn' + (preSel ? ' active' : '') + '" data-save-fn="' + fi + '" style="padding:5px 2px;font-size:11px;">F' + fi + '</button>';
			}
			modal.innerHTML = [
				'<div class="rc-modal-box" style="max-width:440px;">',
				'  <h3 class="rc-modal-title">' + rcIcon('save') + ' ' + escapeHtml(t('saveLocoTitle')) + '</h3>',
				'  <div class="rc-modal-sub">' + escapeHtml(slot.protocol) + ' #' + slot.address + '</div>',
				'  <input type="text" id="rc-modal-loco-name" class="rc-input" placeholder="' + escapeHtml(t('saveLocoPlaceholder')) + '" style="margin-bottom:10px;">',
				'  <div style="font-size:12px;color:var(--rc-text-muted);margin-bottom:6px;">' + escapeHtml(fnPickTitle) + '</div>',
				'  <div class="rc-proto-grid" style="grid-template-columns:repeat(4,1fr);gap:5px;margin-bottom:8px;">',
				'    <button type="button" class="rc-btn-secondary" data-save-preset="3" style="padding:6px 4px;font-size:11.5px;justify-content:center;">F0–F3</button>',
				'    <button type="button" class="rc-btn-secondary" data-save-preset="7" style="padding:6px 4px;font-size:11.5px;justify-content:center;">F0–F7</button>',
				'    <button type="button" class="rc-btn-secondary" data-save-preset="15" style="padding:6px 4px;font-size:11.5px;justify-content:center;">F0–F15</button>',
				'    <button type="button" class="rc-btn-secondary" data-save-preset="31" style="padding:6px 4px;font-size:11.5px;justify-content:center;">F0–F31</button>',
				'  </div>',
				'  <div class="rc-proto-grid" style="grid-template-columns:repeat(8,1fr);gap:4px;margin-bottom:14px;">' + fnChipsHtml + '</div>',
				'  <div class="rc-dir-grid" style="margin-bottom:0;">',
				'    <button type="button" id="rc-modal-cancel" class="rc-btn-secondary" style="text-align:center;">' + escapeHtml(t('cancelBtn')) + '</button>',
				'    <button type="button" id="rc-modal-confirm" class="rc-btn-primary">' + escapeHtml(t('saveLocoBtn')) + '</button>',
				'  </div>',
				'</div>'
			].join('\n');
			(document.getElementById('rc-modern-app') || document.body).appendChild(modal);

			modal.querySelectorAll('[data-save-preset]').forEach(function (pBtn) {
				pBtn.addEventListener('click', function () {
					const maxNr = parseInt(pBtn.getAttribute('data-save-preset'), 10);
					modal.querySelectorAll('[data-save-fn]').forEach(function (cBtn) {
						const nr = parseInt(cBtn.getAttribute('data-save-fn'), 10);
						cBtn.classList.toggle('active', nr <= maxNr);
					});
				});
			});
			modal.querySelectorAll('[data-save-fn]').forEach(function (btn) {
				btn.addEventListener('click', function () {
					btn.classList.toggle('active');
				});
			});

			const nameInput = document.getElementById('rc-modal-loco-name');
			if (nameInput) nameInput.focus();

			function closeModal() { modal.remove(); }
			function doSave() {
				const rawName = (nameInput ? nameInput.value : '').trim();
				const name = rawName || ('Loco ' + slot.address + ' (' + slot.protocol + ')');
				const protoId = protocolNameToId(slot.protocol);
				let fnParams = '';
				modal.querySelectorAll('[data-save-fn].active').forEach(function (btn) {
					const fnNr = parseInt(btn.getAttribute('data-save-fn'), 10);
					if (!isNaN(fnNr) && fnNr >= 0 && fnNr <= 32) {
						const iconId = (fnNr === 0) ? 32 : 1;
						fnParams += '&f' + fnNr + '_type=1&f' + fnNr + '_icon=' + iconId;
					}
				});
				const url = '/?cmd=locosave&loco=0'
					+ '&name=' + encodeURIComponent(name)
					+ '&control=' + controlId
					+ '&protocol=' + protoId
					+ '&address=' + slot.address
					+ fnParams;
				closeModal();
				setDirectFb(t('saving'));
				fetch(url, { cache: 'no-store' })
					.then(function () {
						setDirectFb(t('saved') + ': ' + name);
						refreshUiStatus(function () {
							const created = state.locos.find(function (l) {
								return l.address === slot.address && l.controlId === controlId;
							});
							if (created) {
								slot.locoId = created.id;
								saveSlots();
							}
						});
					})
					.catch(function () {
						setDirectFb(t('saveError'));
					});
			}

			modal.addEventListener('click', function (ev) { if (ev.target === modal) closeModal(); });
			modal.addEventListener('keydown', function (ev) { ev.stopPropagation(); });
			document.getElementById('rc-modal-cancel').addEventListener('click', closeModal);
			document.getElementById('rc-modal-confirm').addEventListener('click', doSave);
			if (nameInput) {
				nameInput.addEventListener('keydown', function (ev) {
					if (ev.key === 'Enter') doSave();
					else if (ev.key === 'Escape') closeModal();
				});
			}
		});

		const gotoCvBtn = document.getElementById(prefix + 'goto-cv');
		if (gotoCvBtn) {
			gotoCvBtn.addEventListener('click', function () {
				state.cv.address = slot.address;
				state.moreTab = 'cv';
				if (isDesktopOrTablet()) {
					state.cockpitMoreOpen = true;
					applyLayout();
				} else {
					setActiveTab('more');
				}
			});
		}
	}

	function setCvStatus(msg) {
		state.cv.status = msg;
		const el = document.getElementById('rc-cv-status');
		if (el) el.textContent = msg;
	}

	function getControlCapabilities(controlId) {
		const c = state.controls.find(function (ctrl) { return ctrl.id === controlId; }) || state.controls[0] || null;
		return {
			mfxRead: !!(c && c.mfxRead),
			mfxWrite: !!(c && c.mfxWrite),
			dccPomRead: !!(c && c.dccPomRead),
			dccPomWrite: !!(c && c.dccPomWrite)
		};
	}

	function sendCvRead(cvNum) {
		const cid = getDefaultControlId(state.slots.left);
		if (!cid) { setCvStatus(t('cvNoControl')); return; }
		const caps = getControlCapabilities(cid);
		if (state.cv.mode === 2 && !caps.dccPomRead) {
			setCvStatus('Auslesen blockiert: Zentrale unterstützt kein RailCom (PoM-Read).');
			return;
		}
		if (state.cv.mode !== 1 && state.cv.mode !== 2) { setCvStatus(t('cvReadOnlyProg')); return; }
		setCvStatus(t('cvReading') + ' ' + cvNum + (state.cv.mode === 2 ? (' (RailCom PoM #' + state.cv.address + ')') : '') + '...');
		sendCmd('/?cmd=programread&control=' + cid + '&mode=' + state.cv.mode + '&address=' + state.cv.address + '&cv=' + cvNum);
	}

	function sendCvWrite(cvNum, cvVal) {
		const cid = getDefaultControlId(state.slots.left);
		if (!cid) { setCvStatus(t('cvNoControl')); return; }
		const val = Math.max(0, Math.min(255, parseInt(cvVal, 10) || 0));
		state.cv.values[cvNum] = val;
		const modeLabel = state.cv.mode === 2 ? ('PoM #' + state.cv.address) : (state.cv.mode === 4 ? t('cvModeMm') : t('cvModeDcc'));
		setCvStatus(t('cvWriting') + ' ' + cvNum + ' = ' + val + ' (0x' + val.toString(16).toUpperCase().padStart(2, '0') + ') [' + modeLabel + ']...');
		sendCmd('/?cmd=programwrite&control=' + cid + '&mode=' + state.cv.mode + '&address=' + state.cv.address + '&cv=' + cvNum + '&value=' + val);
	}

	// Kompakter Offline-QR-Code-Generator (Byte-Mode, ECC-Level M, Version 1–6)
	function buildQrSvg(text) {
		const bytes = [];
		const utf8 = unescape(encodeURIComponent(String(text || '')));
		for (let i = 0; i < utf8.length; i++) bytes.push(utf8.charCodeAt(i));

		// [version, size, totalDataCodewords, ecCodewordsPerBlock, numBlocks, alignmentCoords]
		const SPECS = [
			[1, 21, 16, 10, 1, []],
			[2, 25, 28, 16, 1, [6, 18]],
			[3, 29, 44, 26, 1, [6, 22]],
			[4, 33, 64, 18, 2, [6, 26]],
			[5, 37, 86, 24, 2, [6, 30]],
			[6, 41, 108, 16, 4, [6, 34]]
		];
		let spec = null;
		for (let i = 0; i < SPECS.length; i++) {
			// 4-bit mode + 8-bit length + bytes + 4-bit terminator
			if (bytes.length + 2 <= SPECS[i][2]) { spec = SPECS[i]; break; }
		}
		if (!spec) return '';

		const size = spec[1];
		const totalData = spec[2];
		const ecPerBlock = spec[3];
		const numBlocks = spec[4];
		const alignCoords = spec[5];

		// Bitstream erzeugen (Byte-Mode 0100)
		const bits = [];
		function pushBits(val, len) {
			for (let b = len - 1; b >= 0; b--) bits.push((val >>> b) & 1);
		}
		pushBits(0x4, 4);
		pushBits(bytes.length, 8);
		for (let i = 0; i < bytes.length; i++) pushBits(bytes[i], 8);
		for (let i = 0; i < 4 && bits.length < totalData * 8; i++) bits.push(0);
		while (bits.length % 8 !== 0) bits.push(0);
		const data = [];
		for (let i = 0; i < bits.length; i += 8) {
			let v = 0;
			for (let j = 0; j < 8; j++) v = (v << 1) | bits[i + j];
			data.push(v);
		}
		let padIdx = 0;
		while (data.length < totalData) {
			data.push((padIdx++ & 1) ? 0x11 : 0xEC);
		}

		// GF(256) Tabellen (Polynom 0x11D)
		const gfExp = new Array(512);
		const gfLog = new Array(256);
		let x = 1;
		for (let i = 0; i < 255; i++) {
			gfExp[i] = x;
			gfLog[x] = i;
			x <<= 1;
			if (x & 0x100) x ^= 0x11D;
		}
		for (let i = 255; i < 512; i++) gfExp[i] = gfExp[i - 255];
		function gfMul(a, b) {
			return (a === 0 || b === 0) ? 0 : gfExp[gfLog[a] + gfLog[b]];
		}
		function rsGenerator(deg) {
			let poly = [1];
			for (let i = 0; i < deg; i++) {
				const next = new Array(poly.length + 1).fill(0);
				for (let j = 0; j < poly.length; j++) {
					next[j] ^= poly[j];
					next[j + 1] ^= gfMul(poly[j], gfExp[i]);
				}
				poly = next;
			}
			return poly;
		}
		function rsEncode(block, ecLen) {
			const gen = rsGenerator(ecLen);
			const rem = new Array(ecLen).fill(0);
			for (let i = 0; i < block.length; i++) {
				const factor = block[i] ^ rem[0];
				rem.shift();
				rem.push(0);
				for (let j = 0; j < ecLen; j++) {
					rem[j] ^= gfMul(gen[j + 1], factor);
				}
			}
			return rem;
		}

		// Bloecke aufteilen & Interleaving (alle V1–V6 Level M haben gleich grosse Bloecke)
		const blockLen = Math.floor(totalData / numBlocks);
		const dataBlocks = [];
		const ecBlocks = [];
		for (let b = 0; b < numBlocks; b++) {
			const blk = data.slice(b * blockLen, (b + 1) * blockLen);
			dataBlocks.push(blk);
			ecBlocks.push(rsEncode(blk, ecPerBlock));
		}
		const codewords = [];
		for (let i = 0; i < blockLen; i++) {
			for (let b = 0; b < numBlocks; b++) codewords.push(dataBlocks[b][i]);
		}
		for (let i = 0; i < ecPerBlock; i++) {
			for (let b = 0; b < numBlocks; b++) codewords.push(ecBlocks[b][i]);
		}

		// Matrix & Funktionsmuster
		const modules = Array.from({ length: size }, function () { return new Array(size).fill(0); });
		const isFunc = Array.from({ length: size }, function () { return new Array(size).fill(false); });

		function setFunc(r, c, val) {
			if (r < 0 || r >= size || c < 0 || c >= size) return;
			modules[r][c] = val ? 1 : 0;
			isFunc[r][c] = true;
		}
		function drawFinder(top, left) {
			for (let dr = -1; dr <= 7; dr++) {
				for (let dc = -1; dc <= 7; dc++) {
					const r = top + dr, c = left + dc;
					if (r < 0 || r >= size || c < 0 || c >= size) continue;
					const on = (dr >= 0 && dr <= 6 && dc >= 0 && dc <= 6)
						&& (dr === 0 || dr === 6 || dc === 0 || dc === 6 || (dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4));
					setFunc(r, c, on);
				}
			}
		}
		drawFinder(0, 0);
		drawFinder(0, size - 7);
		drawFinder(size - 7, 0);

		// Timing Patterns
		for (let i = 8; i < size - 8; i++) {
			setFunc(6, i, (i & 1) === 0);
			setFunc(i, 6, (i & 1) === 0);
		}
		// Alignment Patterns
		for (let i = 0; i < alignCoords.length; i++) {
			for (let j = 0; j < alignCoords.length; j++) {
				const cr = alignCoords[i], cc = alignCoords[j];
				if (isFunc[cr][cc]) continue;
				for (let dr = -2; dr <= 2; dr++) {
					for (let dc = -2; dc <= 2; dc++) {
						const dist = Math.max(Math.abs(dr), Math.abs(dc));
						setFunc(cr + dr, cc + dc, dist !== 1);
					}
				}
			}
		}
		// Format-Info-Bereich reservieren + Dark Module
		for (let i = 0; i < 9; i++) {
			if (!isFunc[8][i]) setFunc(8, i, false);
			if (!isFunc[i][8]) setFunc(i, 8, false);
		}
		for (let i = 0; i < 8; i++) {
			setFunc(8, size - 1 - i, false);
			setFunc(size - 1 - i, 8, false);
		}
		setFunc(size - 8, 8, true);

		// Datenbits im Zickzack eintragen
		let bitIdx = 0;
		const totalBits = codewords.length * 8;
		for (let right = size - 1; right >= 1; right -= 2) {
			if (right === 6) right = 5;
			for (let vert = 0; vert < size; vert++) {
				const up = (((right + 1) & 2) === 0);
				const r = up ? (size - 1 - vert) : vert;
				for (let j = 0; j < 2; j++) {
					const c = right - j;
					if (isFunc[r][c]) continue;
					let bit = 0;
					if (bitIdx < totalBits) {
						bit = (codewords[bitIdx >>> 3] >>> (7 - (bitIdx & 7))) & 1;
						bitIdx++;
					}
					modules[r][c] = bit;
				}
			}
		}

		// Beste Maske waehlen (Penalty nach ISO/IEC 18004)
		function applyMask(maskId, grid) {
			for (let r = 0; r < size; r++) {
				for (let c = 0; c < size; c++) {
					if (isFunc[r][c]) continue;
					let inv = false;
					if (maskId === 0) inv = ((r + c) % 2) === 0;
					else if (maskId === 1) inv = (r % 2) === 0;
					else if (maskId === 2) inv = (c % 3) === 0;
					else if (maskId === 3) inv = ((r + c) % 3) === 0;
					else if (maskId === 4) inv = ((Math.floor(r / 2) + Math.floor(c / 3)) % 2) === 0;
					else if (maskId === 5) inv = ((r * c) % 2 + (r * c) % 3) === 0;
					else if (maskId === 6) inv = (((r * c) % 2 + (r * c) % 3) % 2) === 0;
					else if (maskId === 7) inv = (((r + c) % 2 + (r * c) % 3) % 2) === 0;
					if (inv) grid[r][c] ^= 1;
				}
			}
		}
		function writeFormat(maskId, grid) {
			// EC Level M = 00
			const data5 = (0x0 << 3) | maskId;
			let rem = data5;
			for (let i = 0; i < 10; i++) rem = (rem << 1) ^ (((rem >>> 9) & 1) * 0x537);
			const fmt = ((data5 << 10) | rem) ^ 0x5412;
			for (let i = 0; i <= 5; i++) grid[i][8] = (fmt >>> i) & 1;
			grid[7][8] = (fmt >>> 6) & 1;
			grid[8][8] = (fmt >>> 7) & 1;
			grid[8][7] = (fmt >>> 8) & 1;
			for (let i = 9; i < 15; i++) grid[8][14 - i] = (fmt >>> i) & 1;
			for (let i = 0; i < 8; i++) grid[8][size - 1 - i] = (fmt >>> i) & 1;
			for (let i = 8; i < 15; i++) grid[size - 15 + i][8] = (fmt >>> i) & 1;
			grid[size - 8][8] = 1;
		}
		function calcPenalty(grid) {
			let pen = 0;
			for (let r = 0; r < size; r++) {
				let run = 1;
				for (let c = 1; c < size; c++) {
					if (grid[r][c] === grid[r][c - 1]) { run++; if (run === 5) pen += 3; else if (run > 5) pen += 1; }
					else run = 1;
				}
			}
			for (let c = 0; c < size; c++) {
				let run = 1;
				for (let r = 1; r < size; r++) {
					if (grid[r][c] === grid[r - 1][c]) { run++; if (run === 5) pen += 3; else if (run > 5) pen += 1; }
					else run = 1;
				}
			}
			for (let r = 0; r < size - 1; r++) {
				for (let c = 0; c < size - 1; c++) {
					const s = grid[r][c] + grid[r][c + 1] + grid[r + 1][c] + grid[r + 1][c + 1];
					if (s === 0 || s === 4) pen += 3;
				}
			}
			return pen;
		}

		let bestGrid = null;
		let bestPen = 1e9;
		for (let m = 0; m < 8; m++) {
			const g = modules.map(function (row) { return row.slice(); });
			applyMask(m, g);
			writeFormat(m, g);
			const p = calcPenalty(g);
			if (p < bestPen) { bestPen = p; bestGrid = g; }
		}

		const quiet = 2;
		const vb = size + quiet * 2;
		let path = '';
		for (let r = 0; r < size; r++) {
			for (let c = 0; c < size; c++) {
				if (bestGrid[r][c]) {
					path += 'M' + (c + quiet) + ',' + (r + quiet) + 'h1v1h-1z';
				}
			}
		}
		return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + vb + ' ' + vb + '" shape-rendering="crispEdges">'
			+ '<rect width="' + vb + '" height="' + vb + '" fill="#ffffff"/>'
			+ '<path d="' + path + '" fill="#000000"/>'
			+ '</svg>';
	}

	function getConnectUrl() {
		const host = window.location.hostname || '';
		const isLocal = (host === 'localhost' || host === '127.0.0.1' || host === '::1' || host === '[::1]');
		if (isLocal && state.lanIp) {
			const port = window.location.port ? (':' + window.location.port) : '';
			return window.location.protocol + '//' + state.lanIp + port + '/';
		}
		return window.location.origin + '/';
	}

	function openQrModal() {
		const old = document.getElementById('rc-qr-modal');
		if (old) old.remove();
		const url = getConnectUrl();
		const svg = buildQrSvg(url);
		const overlay = document.createElement('div');
		overlay.id = 'rc-qr-modal';
		overlay.className = 'rc-modal-backdrop';
		overlay.innerHTML = [
			'<div class="rc-modal-box rc-qr-modal-box">',
			'  <div class="rc-modal-title">' + escapeHtml(t('qrTitle')) + '</div>',
			'  <div class="rc-qr-modal-svg">' + svg + '</div>',
			'  <div class="rc-qr-url">' + escapeHtml(url) + '</div>',
			'  <div style="font-size:12px;color:var(--rc-text-muted);margin-bottom:14px;">' + escapeHtml(t('qrHint')) + '</div>',
			'  <button type="button" id="rc-qr-close" class="rc-btn-primary">' + escapeHtml(t('qrClose')) + '</button>',
			'</div>'
		].join('\n');
		document.body.appendChild(overlay);
		function close() { overlay.remove(); }
		overlay.addEventListener('click', function (ev) { if (ev.target === overlay) close(); });
		const closeBtn = document.getElementById('rc-qr-close');
		if (closeBtn) closeBtn.addEventListener('click', close);
	}

	function openRestartModal() {
		const old = document.getElementById('rc-restart-modal');
		if (old) old.remove();
		const overlay = document.createElement('div');
		overlay.id = 'rc-restart-modal';
		overlay.className = 'rc-modal-backdrop';
		overlay.innerHTML = [
			'<div class="rc-modal-box">',
			'  <div class="rc-modal-title">' + escapeHtml(t('restartConfirmTitle')) + '</div>',
			'  <div id="rc-restart-desc" style="font-size:13px;color:var(--rc-text-muted);margin-bottom:16px;line-height:1.45;">' + escapeHtml(t('restartConfirmDesc')) + '</div>',
			'  <div id="rc-restart-actions" class="rc-dir-grid" style="margin-bottom:0;">',
			'    <button type="button" id="rc-restart-cancel" class="rc-btn-secondary" style="text-align:center;">' + escapeHtml(t('cancelBtn')) + '</button>',
			'    <button type="button" id="rc-restart-confirm" class="rc-btn-primary">' + escapeHtml(t('btnRestart')) + '</button>',
			'  </div>',
			'</div>'
		].join('\n');
		document.body.appendChild(overlay);
		function close() { overlay.remove(); }
		overlay.addEventListener('click', function (ev) { if (ev.target === overlay) close(); });
		const cancelBtn = document.getElementById('rc-restart-cancel');
		const confirmBtn = document.getElementById('rc-restart-confirm');
		if (cancelBtn) cancelBtn.addEventListener('click', close);
		if (confirmBtn) {
			confirmBtn.addEventListener('click', function () {
				const descEl = document.getElementById('rc-restart-desc');
				const actEl = document.getElementById('rc-restart-actions');
				if (descEl) descEl.textContent = t('restartingMsg');
				if (actEl) actEl.style.display = 'none';
				fetch('/?cmd=restart', { cache: 'no-store' }).catch(function () {});
				let tries = 0;
				function waitForServer() {
					tries++;
					fetch('/?cmd=uistatus', { cache: 'no-store' })
						.then(function (r) {
							if (r.ok) {
								window.location.reload();
							} else if (tries < 30) {
								setTimeout(waitForServer, 1000);
							}
						})
						.catch(function () {
							if (tries < 30) setTimeout(waitForServer, 1000);
						});
				}
				setTimeout(waitForServer, 1800);
			});
		}
	}

	function openShutdownModal() {
		const old = document.getElementById('rc-shutdown-modal');
		if (old) old.remove();
		const canHost = !!state.canPowerOff;
		const overlay = document.createElement('div');
		overlay.id = 'rc-shutdown-modal';
		overlay.className = 'rc-modal-backdrop';
		overlay.innerHTML = [
			'<div class="rc-modal-box">',
			'  <div class="rc-modal-title">' + escapeHtml(t('shutdownModalTitle')) + '</div>',
			'  <div id="rc-shutdown-desc" style="font-size:13px;color:var(--rc-text-muted);margin-bottom:16px;line-height:1.45;">' + escapeHtml(t(canHost ? 'shutdownModalDescHost' : 'shutdownModalDesc')) + '</div>',
			'  <div id="rc-shutdown-actions" class="rc-shutdown-stack">',
			'    <button type="button" id="rc-shutdown-app" class="rc-btn-primary">' + escapeHtml(t('shutdownAppBtn')) + '</button>',
			(canHost ? '    <button type="button" id="rc-shutdown-host" class="rc-btn-danger-solid">' + escapeHtml(t('shutdownHostBtn')) + '</button>' : ''),
			'    <button type="button" id="rc-shutdown-cancel" class="rc-btn-secondary" style="text-align:center;">' + escapeHtml(t('cancelBtn')) + '</button>',
			'  </div>',
			'</div>'
		].join('\n');
		document.body.appendChild(overlay);
		function close() { overlay.remove(); }
		overlay.addEventListener('click', function (ev) { if (ev.target === overlay) close(); });
		const cancelBtn = document.getElementById('rc-shutdown-cancel');
		const appBtn = document.getElementById('rc-shutdown-app');
		const hostBtn = document.getElementById('rc-shutdown-host');
		if (cancelBtn) cancelBtn.addEventListener('click', close);
		if (appBtn) {
			appBtn.addEventListener('click', function () {
				const descEl = document.getElementById('rc-shutdown-desc');
				const actEl = document.getElementById('rc-shutdown-actions');
				if (descEl) descEl.textContent = t('shuttingDownAppMsg');
				if (actEl) actEl.style.display = 'none';
				fetch('/?cmd=shutdown', { cache: 'no-store' }).catch(function () {});
			});
		}
		if (hostBtn) {
			hostBtn.addEventListener('click', function () {
				const descEl = document.getElementById('rc-shutdown-desc');
				const actEl = document.getElementById('rc-shutdown-actions');
				if (descEl) descEl.textContent = t('shuttingDownHostMsg');
				if (actEl) actEl.style.display = 'none';
				fetch('/?cmd=poweroff', { cache: 'no-store' }).catch(function () {});
			});
		}
	}

	function renderMorePane() {
		const panel = document.getElementById('rc-pane-more');
		if (!panel) return;
		if (document.activeElement && panel.contains(document.activeElement) && document.activeElement.tagName === 'INPUT') {
			return;
		}
		const prevLogDetails = document.getElementById('rc-log-details');
		const wasLogOpen = !!(prevLogDetails && prevLogDetails.open);
		const statusEl = document.getElementById('status');
		const logText = statusEl ? statusEl.innerText : '';
		const cvNames = t('cvNames');
		const activeSub = (!isDesktopOrTablet() && state.moreTab === 'mfxmap') ? 'cv' : (state.moreTab || 'overview');
		const connectUrl = getConnectUrl();
		const qrSvg = buildQrSvg(connectUrl);

		const L = function (de, en, es) {
			return state.lang === 'en' ? en : (state.lang === 'es' ? (es || en) : de);
		};
		const subTabsHtml = [
			'<div class="rc-more-tabs" role="tablist">',
			'  <button type="button" class="rc-more-tab' + (activeSub === 'overview' ? ' active' : '') + '" data-moretab="overview">' + rcIcon('route') + '<span>' + escapeHtml(t('moreTabOverview')) + '</span></button>',
			'  <button type="button" class="rc-more-tab' + (activeSub === 'settings' ? ' active' : '') + '" data-moretab="settings">' + rcIcon('gear') + '<span>' + escapeHtml(t('moreTabSettings')) + '</span></button>',
			'  <button type="button" class="rc-more-tab' + (activeSub === 'cv' ? ' active' : '') + '" data-moretab="cv">' + rcIcon('wrench') + '<span>' + escapeHtml(t('moreTabCv')) + '</span></button>',
			(isDesktopOrTablet() ? '  <button type="button" class="rc-more-tab' + (activeSub === 'mfxmap' ? ' active' : '') + '" data-moretab="mfxmap">' + rcIcon('loco') + '<span>' + escapeHtml(L('Lok-Decoder', 'Loco Decoder', 'Decodificador')) + '</span></button>' : ''),
			'  <button type="button" class="rc-more-tab' + (activeSub === 'log' ? ' active' : '') + '" data-moretab="log">' + rcIcon('alert') + '<span>' + escapeHtml(t('moreTabLog')) + '</span></button>',
			'</div>'
		].join('\n');

		let bodyHtml = '';

		if (activeSub === 'overview') {
			bodyHtml = [
				'<div class="rc-card">',
				'  <h2 class="rc-card-title">' + escapeHtml(t('manageTitle')) + '</h2>',
				'  <div class="rc-obj-grid">',
				'    <button type="button" class="rc-obj-tile" data-popup="locolist">' + getLegacyMenuIcon('locolist', 'loco') + '<span>' + escapeHtml(t('btnLocos')) + '</span></button>',
				'    <button type="button" class="rc-obj-tile" data-popup="multipleunitlist">' + getLegacyMenuIcon('multipleunitlist', 'link') + '<span>' + escapeHtml(t('btnMultipleUnits')) + '</span></button>',
				'    <button type="button" class="rc-obj-tile" data-popup="switchlist">' + getLegacyMenuIcon('switchlist', 'route') + '<span>' + escapeHtml(t('btnSwitches')) + '</span></button>',
				'    <button type="button" class="rc-obj-tile" data-popup="signallist">' + getLegacyMenuIcon('signallist', 'alert') + '<span>' + escapeHtml(t('btnSignals')) + '</span></button>',
				'    <button type="button" class="rc-obj-tile" data-popup="routelist">' + getLegacyMenuIcon('routelist', 'route') + '<span>' + escapeHtml(t('btnRoutes')) + '</span></button>',
				'    <button type="button" class="rc-obj-tile" data-popup="controllist">' + getLegacyMenuIcon('controllist', 'gear') + '<span>' + escapeHtml(t('btnControls')) + '</span></button>',
				'  </div>',
				'</div>',
				(isDesktopOrTablet()
					? [
						'<div class="rc-card">',
						'  <div class="rc-card-head-row">',
						'    <h2 class="rc-card-title">Gleisplan Import &amp; Export (Rocrail / RailBench plan.xml)</h2>',
						'  </div>',
						'  <div id="rc-planxml-preload-banner" style="display:none;"></div>',
						'  <div style="font-size:12px;color:var(--rc-text-muted);margin-bottom:10px;">Import öffnet ein Vorschau-Fenster zum Zuordnen der Weichen-Decoder und legt neue Ebenen an – bestehende Gleise, Loks und Einstellungen bleiben unberührt.</div>',
						'  <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">',
						'    <input type="file" id="rc-planxml-file" accept=".xml,text/xml,application/xml" style="display:none;">',
						'    <button type="button" id="rc-planxml-import-btn" class="rc-btn-primary" style="width:auto;">' + rcIcon('save') + ' plan.xml importieren</button>',
						'    <button type="button" id="rc-planxml-export-btn" class="rc-btn-secondary" style="width:auto;">' + rcIcon('route') + ' plan.xml exportieren</button>',
						'  </div>',
						'  <div id="rc-planxml-status" class="rc-cv-status" style="margin-top:8px;">Bereit (kompatibel mit RailBench &amp; Rocrail plan.xml).</div>',
						'</div>'
					].join('\n')
					: [
						'<div class="rc-card">',
						'  <div class="rc-card-head-row">',
						'    <h2 class="rc-card-title">Gleisplan vorladen (plan.xml)</h2>',
						'  </div>',
						'  <div style="font-size:12px;color:var(--rc-text-muted);margin-bottom:10px;">Import &amp; Weichen-Zuordnung erfolgen am Rechner. Hier kannst du eine plan.xml vorladen und später am PC öffnen.</div>',
						'  <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">',
						'    <input type="file" id="rc-planxml-preload-file" accept=".xml,text/xml,application/xml" style="display:none;">',
						'    <button type="button" id="rc-planxml-preload-btn" class="rc-btn-primary" style="width:auto;">' + rcIcon('save') + ' plan.xml vorladen</button>',
						'  </div>',
						'  <div id="rc-planxml-status" class="rc-cv-status" style="margin-top:8px;">Bereit zum Vorladen für den PC.</div>',
						'</div>'
					].join('\n')),
				((state.cameras && state.cameras.length > 0)
					? [
						'<div class="rc-card">',
						'  <div class="rc-card-head-row">',
						'    <h2 class="rc-card-title">' + escapeHtml(t('cameraTitle')) + ' (' + state.cameras.length + ')</h2>',
						'    <div class="rc-layout-controls">',
						'      <button type="button" id="rc-more-cam-open-btn" class="rc-cv-btn write">' + escapeHtml(state.lang === 'en' ? 'Show here' : (state.lang === 'es' ? 'Ver aquí' : 'Hier öffnen')) + '</button>',
						'      <button type="button" id="rc-more-cam-win-btn" class="rc-cv-btn">' + escapeHtml(state.lang === 'en' ? 'New window ↗' : (state.lang === 'es' ? 'Nueva ventana ↗' : 'Eigenes Fenster ↗')) + '</button>',
						'    </div>',
						'  </div>',
						'  <div class="rc-cam-grid' + (state.cameras.length === 1 ? ' single' : '') + '">',
						state.cameras.map(function (c) {
							const rotStyle = c.rot ? (' style="transform:rotate(' + c.rot + 'deg);"') : '';
							return '    <div class="rc-cam-tile"><div class="rc-cam-label">' + escapeHtml(c.name) + '</div><img src="' + escapeHtml(c.url) + '" alt="' + escapeHtml(c.name) + '"' + rotStyle + ' loading="lazy"></div>';
						}).join('\n'),
						'  </div>',
						'</div>'
					].join('\n')
					: ''),
				'<div class="rc-card">',
				'  <h2 class="rc-card-title">' + escapeHtml(t('qrTitle')) + '</h2>',
				'  <div class="rc-qr-row">',
				'    <div class="rc-qr-thumb" id="rc-qr-thumb" title="' + escapeHtml(t('qrEnlarge')) + '">' + qrSvg + '</div>',
				'    <div class="rc-qr-info">',
				'      <div style="font-size:12px;color:var(--rc-text-muted);">' + escapeHtml(t('qrDesc')) + '</div>',
				'      <div class="rc-qr-url">' + escapeHtml(connectUrl) + '</div>',
				'      <button type="button" id="rc-qr-open-btn" class="rc-cv-btn write">' + escapeHtml(t('qrEnlarge')) + '</button>',
				'    </div>',
				'  </div>',
				'</div>',
				'<div class="rc-card">',
				'  <div class="rc-system-actions" style="margin-top:0;">',
				'    <button type="button" id="rc-restart-btn" class="rc-btn-restart-outline">' + rcIcon('rotate') + '<span>' + escapeHtml(t('btnRestart')) + '</span></button>',
				'    <button type="button" id="rc-shutdown-btn" class="rc-btn-danger-outline">' + rcIcon('power') + '<span>' + escapeHtml(t('btnShutdown')) + '</span></button>',
				'  </div>',
				'</div>'
			].join('\n');
		} else if (activeSub === 'settings') {
			bodyHtml = [
				'<div class="rc-card">',
				'  <h2 class="rc-card-title">' + escapeHtml(t('settingsUiTitle')) + '</h2>',
				'  <div style="margin-bottom:14px;padding-bottom:12px;border-bottom:1px solid var(--rc-border);">',
				'    <div style="font-weight:700;font-size:15px;margin-bottom:8px;">' + escapeHtml(t('languageTitle')) + '</div>',
				(t('languageDesc') ? '    <div style="font-size:12px;color:var(--rc-text-muted);margin-bottom:8px;">' + escapeHtml(t('languageDesc')) + '</div>' : ''),
				'    <div class="rc-proto-grid" style="margin-bottom:0;grid-template-columns:repeat(4,1fr);">',
				'      <button type="button" class="rc-proto-btn' + (state.langMode === 'auto' ? ' active' : '') + '" data-uilang="auto">Auto</button>',
				'      <button type="button" class="rc-proto-btn' + (state.langMode === 'de' ? ' active' : '') + '" data-uilang="de">Deutsch</button>',
				'      <button type="button" class="rc-proto-btn' + (state.langMode === 'en' ? ' active' : '') + '" data-uilang="en">English</button>',
				'      <button type="button" class="rc-proto-btn' + (state.langMode === 'es' ? ' active' : '') + '" data-uilang="es">Espa&ntilde;ol</button>',
				'    </div>',
				'  </div>',
				'  <div class="rc-toggle-row">',
				'    <div>',
				'      <div style="font-weight:700;font-size:15px;">' + escapeHtml(t('showTelemetryTitle')) + '</div>',
				'      <div style="font-size:12px;color:var(--rc-text-muted);margin-top:2px;">' + escapeHtml(t('showTelemetryDesc')) + '</div>',
				'    </div>',
				'    <label class="rc-switch">',
				'      <input type="checkbox" id="rc-show-telemetry-toggle"' + (state.showTelemetry ? ' checked' : '') + '>',
				'      <span class="rc-switch-slider"></span>',
				'    </label>',
				'  </div>',
				'  <div class="rc-toggle-row" style="margin-top:14px;padding-top:12px;border-top:1px solid var(--rc-border);">',
				'    <div>',
				'      <div style="font-weight:700;font-size:15px;">' + escapeHtml(state.lang === 'en' ? 'Clock in header (PC / Tablet)' : (state.lang === 'es' ? 'Reloj en cabecera (PC / Tablet)' : 'Uhr in der Kopfzeile (PC / Tablet)')) + '</div>',
				'      <div style="font-size:12px;color:var(--rc-text-muted);margin-top:2px;">' + escapeHtml(state.lang === 'en' ? 'First "o" in RailControl as analog clock (Station or Legacy)' : (state.lang === 'es' ? 'Primera "o" de RailControl como reloj analógico (Estación o Clásico)' : 'Erstes „o“ in RailControl als analoge Uhr (Bahnhofsuhr oder Legacy-Uhr)')) + '</div>',
				'    </div>',
				'    <label class="rc-switch">',
				'      <input type="checkbox" id="rc-show-clock-toggle"' + (state.showClock ? ' checked' : '') + '>',
				'      <span class="rc-switch-slider"></span>',
				'    </label>',
				'  </div>',
				(state.showClock
					? '  <div class="rc-proto-grid" style="grid-template-columns:1fr 1fr;margin-top:8px;margin-bottom:0;">'
						+ '<button type="button" class="rc-proto-btn' + (state.clockStyle === 'station' ? ' active' : '') + '" data-clock-style="station">' + escapeHtml(state.lang === 'en' ? 'Station clock (58.5 s)' : (state.lang === 'es' ? 'Reloj estación (58,5 s)' : 'Bahnhofsuhr (58,5 s)')) + '</button>'
						+ '<button type="button" class="rc-proto-btn' + (state.clockStyle === 'legacy' ? ' active' : '') + '" data-clock-style="legacy">' + escapeHtml(state.lang === 'en' ? 'Legacy clock' : (state.lang === 'es' ? 'Reloj clásico' : 'Legacy-Uhr')) + '</button>'
						+ '</div>'
					: ''),
				'  <div class="rc-toggle-row" style="margin-top:14px;padding-top:12px;border-top:1px solid var(--rc-border);">',
				'    <div>',
				'      <div style="font-weight:700;font-size:15px;">' + escapeHtml(state.lang === 'en' ? 'Camera view in menu' : (state.lang === 'es' ? 'Vista de cámara en menú' : 'Kamera-Ansicht im Menü')) + '</div>',
				'      <div style="font-size:12px;color:var(--rc-text-muted);margin-top:2px;">' + escapeHtml(state.lang === 'en' ? 'Show Camera next to Layout & Switchboard' : (state.lang === 'es' ? 'Mostrar Cámara junto a Vías y Cuadro' : 'Neben Gleisplan & Schaltpult (pro Gerät)')) + '</div>',
				'    </div>',
				'    <label class="rc-switch">',
				'      <input type="checkbox" id="rc-show-camera-tab-toggle"' + (state.showCameraTab ? ' checked' : '') + '>',
				'      <span class="rc-switch-slider"></span>',
				'    </label>',
				'  </div>',
				'  <div class="rc-toggle-row" style="margin-top:14px;padding-top:12px;border-top:1px solid var(--rc-border);">',
				'    <div>',
				'      <div style="font-weight:700;font-size:15px;">' + escapeHtml(L('HTTPS-Server (OpenSSL)', 'HTTPS Server (OpenSSL)', 'Servidor HTTPS (OpenSSL)')) + '</div>',
				'      <div id="rc-https-info" style="font-size:12px;color:var(--rc-text-muted);margin-top:2px;line-height:1.45;">'
					+ (function () {
						const hs = state.httpsStatus || {};
						if (!hs.loaded) return escapeHtml(L('Lade HTTPS-Status…', 'Loading HTTPS status…', 'Cargando estado HTTPS…'));
						if (!hs.supported) return escapeHtml(L('Nicht verfügbar (ohne OpenSSL kompiliert)', 'Unavailable (built without OpenSSL)', 'No disponible (compilado sin OpenSSL)'));
						const hostForHttps = (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') && state.lanIp ? state.lanIp : window.location.hostname;
						const portPart = (hs.port && hs.port !== 443) ? (':' + hs.port) : '';
						const httpsUrl = 'https://' + hostForHttps + portPart + '/';
						if (hs.enabled) {
							return escapeHtml(L('Aktiv (Port ' + hs.port + ') · ', 'Active (port ' + hs.port + ') · ', 'Activo (puerto ' + hs.port + ') · '))
								+ '<a href="' + escapeHtml(httpsUrl) + '" style="color:var(--rc-accent);text-decoration:underline;font-weight:700;">' + escapeHtml(httpsUrl) + '</a>'
								+ (hs.hasCaCert ? (' · <a href="/railcontrol-ca.crt" style="color:var(--rc-accent);text-decoration:underline;">' + escapeHtml(L('CA-Zertifikat laden', 'Download CA cert', 'Descargar cert CA')) + '</a>') : '')
								+ (window.location.protocol === 'https:' ? ('<br>' + escapeHtml(L('Aktuelle Verbindung: HTTPS (natives WakeLock aktiv)', 'Current connection: HTTPS (native WakeLock active)', 'Conexión actual: HTTPS (WakeLock nativo)'))) : '');
						}
						return escapeHtml(L('Aus — HTTP aktiv (Video-Wachhalter läuft automatisch). Einschalten startet HTTPS auf Port ' + hs.port + ' inkl. eigenem Zertifikat.', 'Off — HTTP active (video wake-lock running). Enable to start HTTPS on port ' + hs.port + ' with auto-generated certificate.', 'Desactivado — HTTP activo. Actívalo para iniciar HTTPS en el puerto ' + hs.port + '.'))
							+ (hs.error ? ('<br><span style="color:#f87171;">' + escapeHtml(hs.error) + '</span>') : '');
					})()
					+ '</div>',
				'    </div>',
				'    <label class="rc-switch">',
				'      <input type="checkbox" id="rc-https-toggle"' + (state.httpsStatus && state.httpsStatus.enabled ? ' checked' : '') + (state.httpsStatus && !state.httpsStatus.supported && state.httpsStatus.loaded ? ' disabled' : '') + '>',
				'      <span class="rc-switch-slider"></span>',
				'    </label>',
				'  </div>',
				'  <div class="rc-toggle-row" style="margin-top:14px;padding-top:12px;border-top:1px solid var(--rc-border);">',
				'    <div>',
				'      <div style="font-weight:700;font-size:15px;">' + escapeHtml(t('legacyTitle')) + '</div>',
				'      <div style="font-size:12px;color:var(--rc-text-muted);margin-top:2px;">' + escapeHtml(t('legacyDesc')) + '</div>',
				'    </div>',
				'    <label class="rc-switch">',
				'      <input type="checkbox" id="rc-legacy-toggle"' + (state.uiMode === 'legacy' ? ' checked' : '') + '>',
				'      <span class="rc-switch-slider"></span>',
				'    </label>',
				'  </div>',
				'</div>',
				'<details class="rc-card rc-shortcuts-details">',
				'  <summary class="rc-card-title rc-shortcuts-summary">' + escapeHtml(t('shortcutsTitle')) + '</summary>',
				'  <div id="rc-shortcuts-editor" style="margin-top:10px;"></div>',
				'</details>',
				'<div class="rc-card">',
				'  <h2 class="rc-card-title">' + escapeHtml(t('settingsControlTitle')) + '</h2>',
				'  <div class="rc-toggle-row" style="margin-bottom:14px;padding-bottom:12px;border-bottom:1px solid var(--rc-border);">',
				'    <div>',
				'      <div style="font-weight:700;font-size:15px;">' + escapeHtml(t('mfxTitle')) + '</div>',
				'      <div style="font-size:12px;color:var(--rc-text-muted);margin-top:2px;">' + escapeHtml(t('mfxDesc')) + '</div>',
				'    </div>',
				'    <label class="rc-switch">',
				'      <input type="checkbox" id="rc-mfx-master-toggle"' + (state.mfxMasterEnabled ? ' checked' : '') + '>',
				'      <span class="rc-switch-slider"></span>',
				'    </label>',
				'  </div>',
				'  <div class="rc-toggle-row" style="margin-bottom:14px;padding-bottom:12px;border-bottom:1px solid var(--rc-border);">',
				'    <div>',
				'      <div style="font-weight:700;font-size:15px;">' + escapeHtml(t('mfxVerifyTitle')) + '</div>',
				'      <div style="font-size:12px;color:var(--rc-text-muted);margin-top:2px;">' + escapeHtml(t('mfxVerifyDesc')) + '</div>',
				'    </div>',
				'    <button type="button" id="rc-mfx-verify-btn" class="rc-cv-btn write">' + escapeHtml(t('mfxVerifyBtn')) + '</button>',
				'  </div>',
				'  <div class="rc-toggle-row" style="margin-bottom:14px;padding-bottom:12px;border-bottom:1px solid var(--rc-border);">',
				'    <div>',
				'      <div style="font-weight:700;font-size:15px;">' + escapeHtml(t('mfxRenumberTitle')) + '</div>',
				'      <div style="font-size:12px;color:var(--rc-text-muted);margin-top:2px;">' + escapeHtml(t('mfxRenumberDesc')) + '</div>',
				'    </div>',
				'    <button type="button" id="rc-mfx-renumber-btn" class="rc-cv-btn write">' + escapeHtml(t('mfxRenumberBtn')) + '</button>',
				'  </div>',
				'  <div class="rc-actions-grid">',
				'    <button type="button" class="rc-btn-secondary" data-popup="settingsedit">' + getLegacyMenuIcon('settingsedit', 'gear') + '<span>' + escapeHtml(t('btnSettings')) + '</span></button>',
				'    <button type="button" class="rc-btn-secondary" data-popup="controllist">' + getLegacyMenuIcon('controllist', 'gear') + '<span>' + escapeHtml(t('btnControls')) + '</span></button>',
				'  </div>',
				'</div>',
				'<div class="rc-card">',
				'  <h2 class="rc-card-title">' + escapeHtml(t('cameraTitle')) + '</h2>',
				'  <div style="font-size:12px;color:var(--rc-text-muted);margin-bottom:10px;">' + escapeHtml(t('cameraDesc')) + '</div>',
				(state.cameras.length > 0
					? '  <div class="rc-camera-list">' + state.cameras.map(function (c, i) {
						return '<div class="rc-camera-list-row">'
							+ '<div class="rc-camera-list-info"><div class="rc-camera-list-name">' + escapeHtml(c.name) + '</div><div class="rc-camera-list-url">' + escapeHtml(c.url) + '</div></div>'
							+ '<div class="rc-camera-list-acts">'
							+ '<button type="button" class="rc-cv-btn" data-cam-rot-idx="' + i + '">' + c.rot + '&deg;</button>'
							+ '<button type="button" class="rc-cv-btn" data-cam-del-idx="' + i + '" style="color:#fca5a5;">&times;</button>'
							+ '</div></div>';
					}).join('') + '</div>'
					: ''),
				'  <input type="text" id="rc-cam-name-input" class="rc-input" placeholder="' + escapeHtml(t('cameraNamePlaceholder')) + '" style="margin-bottom:8px;">',
				'  <input type="text" id="rc-cam-url-input" class="rc-input" placeholder="' + escapeHtml(t('cameraUrlPlaceholder')) + '" style="margin-bottom:8px;">',
				'  <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:10px;">',
				'    <button type="button" id="rc-cam-use-pi" class="rc-cv-btn">' + escapeHtml(t('cameraUsePiDefault')) + '</button>',
				'  </div>',
				(state.detectedCameras && state.detectedCameras.length > 0
					? ('  <div style="margin-bottom:12px;padding:10px;border-radius:10px;background:var(--rc-surface-2);border:1px solid var(--rc-border);">'
						+ '<div style="font-size:12px;font-weight:700;color:var(--rc-accent);margin-bottom:6px;">'
						+ escapeHtml(state.lang === 'en' ? 'Detected USB cameras' : (state.lang === 'es' ? 'Cámaras USB detectadas' : 'Erkannte USB-Kameras'))
						+ ' (' + state.detectedCameras.length + ')</div>'
						+ state.detectedCameras.map(function (dc, di) {
							const already = state.cameras.some(function (c) { return c.url === dc.suggestedUrl; });
							const addLbl = already
								? (state.lang === 'en' ? '✓ Added' : (state.lang === 'es' ? '✓ Añadida' : '✓ Eingebunden'))
								: (state.lang === 'en' ? '+ Add' : (state.lang === 'es' ? '+ Añadir' : '+ Einbinden'));
							return '<div style="display:flex;align-items:center;justify-content:space-between;gap:8px;padding:4px 0;">'
								+ '<div style="min-width:0;"><div style="font-size:13px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">' + escapeHtml(dc.name) + '</div>'
								+ '<div style="font-size:11px;color:var(--rc-text-muted);">' + escapeHtml(dc.device + ' · ' + dc.suggestedUrl) + '</div></div>'
								+ '<button type="button" class="rc-cv-btn' + (already ? '' : ' write') + '" data-cam-detect-idx="' + di + '"' + (already ? ' disabled' : '') + '>' + escapeHtml(addLbl) + '</button>'
								+ '</div>';
						}).join('')
						+ '</div>')
					: ''),
				'  <div class="rc-section-label">' + escapeHtml(t('cameraRotate')) + '</div>',
				'  <div class="rc-cam-rot-grid">',
				'    <button type="button" class="rc-proto-btn' + (state.newCamRot === 0 ? ' active' : '') + '" data-camrot="0">0&deg;</button>',
				'    <button type="button" class="rc-proto-btn' + (state.newCamRot === 90 ? ' active' : '') + '" data-camrot="90">90&deg;</button>',
				'    <button type="button" class="rc-proto-btn' + (state.newCamRot === 180 ? ' active' : '') + '" data-camrot="180">180&deg;</button>',
				'    <button type="button" class="rc-proto-btn' + (state.newCamRot === 270 ? ' active' : '') + '" data-camrot="270">270&deg;</button>',
				'  </div>',
				'  <button type="button" id="rc-cam-add-btn" class="rc-btn-primary">' + escapeHtml(t('cameraAdd')) + '</button>',
				'</div>'
			].join('\n');
		} else if (activeSub === 'log') {
			const f = state.logFilter || 'all';
			const chipLabel = state.lang === 'en'
				? { all: 'All', mfx: 'mfx / Bind', cmd: 'Commands', power: 'Short / Power', warn: 'Errors' }
				: (state.lang === 'es'
					? { all: 'Todos', mfx: 'mfx / Bind', cmd: 'Comandos', power: 'Corto / Tensión', warn: 'Errores' }
					: { all: 'Alle', mfx: 'mfx / Bind', cmd: 'Befehle', power: 'Kurzschluss / Strom', warn: 'Fehler' });
			const searchPh = state.lang === 'en' ? 'Filter log text...' : (state.lang === 'es' ? 'Filtrar registro...' : 'Log durchsuchen...');
			bodyHtml = [
				'<div class="rc-card">',
				'  <div class="rc-card-head-row">',
				'    <h2 class="rc-card-title">' + escapeHtml(t('logCardTitle')) + '</h2>',
				'    <div class="rc-layout-controls">',
				'      <button type="button" id="rc-log-refresh-btn" class="rc-cv-btn" title="Refresh">↻</button>',
				'      <button type="button" id="rc-log-copy-btn" class="rc-cv-btn">' + escapeHtml(t('logCopy')) + '</button>',
				'      <button type="button" id="rc-log-clear-btn" class="rc-cv-btn">' + escapeHtml(t('logClear')) + '</button>',
				'    </div>',
				'  </div>',
				'  <div class="rc-log-filters">',
				'    <button type="button" class="rc-log-chip' + (f === 'all' ? ' active' : '') + '" data-logfilter="all">' + escapeHtml(chipLabel.all) + '</button>',
				'    <button type="button" class="rc-log-chip' + (f === 'mfx' ? ' active' : '') + '" data-logfilter="mfx">' + escapeHtml(chipLabel.mfx) + '</button>',
				'    <button type="button" class="rc-log-chip' + (f === 'cmd' ? ' active' : '') + '" data-logfilter="cmd">' + escapeHtml(chipLabel.cmd) + '</button>',
				'    <button type="button" class="rc-log-chip' + (f === 'power' ? ' active' : '') + '" data-logfilter="power">' + escapeHtml(chipLabel.power) + '</button>',
				'    <button type="button" class="rc-log-chip' + (f === 'warn' ? ' active' : '') + '" data-logfilter="warn">' + escapeHtml(chipLabel.warn) + '</button>',
				'  </div>',
				'  <input type="search" id="rc-log-search" class="rc-log-search" placeholder="' + escapeHtml(searchPh) + '" value="' + escapeHtml(state.logQuery || '') + '">',
				'  <div id="rc-log-box" class="rc-log-box rc-log-box-full"></div>',
				'</div>'
			].join('\n');
		} else if (activeSub === 'mfxmap') {
			const allSingleLocos = state.locos.filter(function (l) { return !l.isMultipleUnit; });
			if (allSingleLocos.length > 0 && !allSingleLocos.some(function (l) { return l.id === state.mfxMap.locoId; })) {
				const firstMfx = allSingleLocos.find(function (l) { return l.protocolName === 'mfx'; });
				state.mfxMap.locoId = (firstMfx || allSingleLocos[0]).id;
			}
			const selLoco = allSingleLocos.find(function (l) { return l.id === state.mfxMap.locoId; }) || null;
			const selProto = selLoco ? selLoco.protocolName : '';
			const selCaps = getControlCapabilities(selLoco ? selLoco.controlId : getDefaultControlId(state.slots.left));
			const selOpts = allSingleLocos.map(function (l) {
				const dot = l.mfxOnline === 1 ? '🟢 ' : (l.mfxOnline === 0 ? '🔴 ' : '🟡 ');
				return '<option value="' + l.id + '"' + (l.id === state.mfxMap.locoId ? ' selected' : '') + '>' + dot + escapeHtml(l.name) + ' (#' + l.address + ' · ' + escapeHtml(l.protocolName) + ')</option>';
			}).join('');

			if (selLoco && selProto === 'mfx') {
				const cfg = state.mfxMap.data;
				const mfxSymbolPresets = [
					{ label: 'Aus / Kein Symbol', s1: 0, s2: 0 },
					{ label: 'Licht (Stirn)', s1: 3, s2: 0 },
					{ label: 'Spitzensignal (beide)', s1: 3, s2: 192 },
					{ label: 'Führerstand 1', s1: 3, s2: 128 },
					{ label: 'Führerstand 2', s1: 3, s2: 64 },
					{ label: 'Schlusslicht (rot)', s1: 3, s2: 16 },
					{ label: 'Schlusslicht hinten', s1: 3, s2: 32 },
					{ label: 'Fernlicht vorn', s1: 35, s2: 0 },
					{ label: 'Fernlicht hinten', s1: 35, s2: 64 },
					{ label: 'Innenbeleuchtung', s1: 4, s2: 0 },
					{ label: 'Innenlicht 1', s1: 4, s2: 1 },
					{ label: 'Innenlicht 2', s1: 4, s2: 2 },
					{ label: 'Feuerbüchse', s1: 5, s2: 9 },
					{ label: 'Fahrgeräusch / Sound', s1: 8, s2: 0 },
					{ label: 'Sound aus / Stumm', s1: 44, s2: 1 },
					{ label: 'Rangiergang', s1: 10, s2: 0 },
					{ label: 'ABV aus', s1: 11, s2: 0 },
					{ label: 'Glocke', s1: 36, s2: 0 },
					{ label: 'Horn', s1: 37, s2: 0 },
					{ label: 'Horn (lang)', s1: 37, s2: 32 },
					{ label: 'Horn (kurz)', s1: 37, s2: 16 },
					{ label: 'Pfeife', s1: 38, s2: 0 },
					{ label: 'Pfeife 2', s1: 7, s2: 8 },
					{ label: 'Bremsenquietschen', s1: 7, s2: 1 },
					{ label: 'Pantograph', s1: 34, s2: 0 },
					{ label: 'Pantograph 1', s1: 34, s2: 128 },
					{ label: 'Pantograph 2', s1: 34, s2: 64 },
					{ label: 'Telex / Kupplung', s1: 32, s2: 0 },
					{ label: 'Kupplung (Sound)', s1: 7, s2: 5 },
					{ label: 'Schienenstoß', s1: 7, s2: 6 },
					{ label: 'Pufferstoß', s1: 7, s2: 15 },
					{ label: 'Dampf abblasen', s1: 7, s2: 19 },
					{ label: 'Lüfter / Bremse', s1: 40, s2: 0 },
					{ label: 'Bahnhofsansage', s1: 9, s2: 14 },
					{ label: 'Ansage', s1: 9, s2: 1 },
					{ label: 'Türen öffnen', s1: 39, s2: 0 },
					{ label: 'Türen schließen', s1: 39, s2: 1 },
					{ label: 'Rauchgenerator', s1: 33, s2: 0 }
				];

				let paramsHtml = '';
				let mapTableHtml = '';
				if (cfg && cfg.cached) {
					const pCards = [];
					if (cfg.accelBrakeCv > 0) {
						pCards.push({ label: L('Anfahrverzögerung (ABV)', 'Acceleration delay (ABV)', 'Aceleración (ABV)'), cv: cfg.accelBrakeCv, idx: 1, val: cfg.accel });
						pCards.push({ label: L('Bremsverzögerung', 'Braking delay', 'Frenado'), cv: cfg.accelBrakeCv, idx: 2, val: cfg.brake });
					}
					if (cfg.speedCv > 0) {
						pCards.push({ label: L('Mindestgeschwindigkeit (Vmin)', 'Minimum speed (Vmin)', 'Velocidad mínima (Vmin)'), cv: cfg.speedCv, idx: 1, val: cfg.vmin });
						pCards.push({ label: L('Höchstgeschwindigkeit (Vmax)', 'Maximum speed (Vmax)', 'Velocidad máxima (Vmax)'), cv: cfg.speedCv, idx: 2, val: cfg.vmax });
					}
					if (cfg.trimCv > 0) {
						pCards.push({ label: L('Vorwärts-Trimmung (128 = 100 %)', 'Forward trim (128 = 100%)', 'Ajuste adelante (128 = 100%)'), cv: cfg.trimCv, idx: 1, val: cfg.trimFwd });
						pCards.push({ label: L('Rückwärts-Trimmung (128 = 100 %)', 'Reverse trim (128 = 100%)', 'Ajuste atrás (128 = 100%)'), cv: cfg.trimCv, idx: 2, val: cfg.trimRev });
					}
					if (cfg.volumeCv > 0) {
						pCards.push({ label: L('Gesamtlautstärke', 'Master volume', 'Volumen general'), cv: cfg.volumeCv, idx: 1, val: cfg.volume });
					}
					const nameCardHtml = (cfg.nameCv > 0)
						? ('<div class="rc-mfxmap-param-row" style="grid-column:1 / -1;">'
							+ '<div class="rc-mfxmap-param-head"><span class="rc-mfxmap-param-title">' + escapeHtml(L('Lokname (mfx-Decoder)', 'Loco name (mfx decoder)', 'Nombre (decodificador mfx)')) + '</span><span class="rc-mfxmap-param-cv">CV ' + cfg.nameCv + '[1..16]</span></div>'
							+ '<div class="rc-mfxmap-param-ctrl">'
							+ '<input type="text" class="rc-cv-input rc-mfxmap-param-input" id="rc-mfx-name-input" maxlength="16" placeholder="' + escapeHtml(L('max. 16 ASCII-Zeichen', 'max. 16 ASCII chars', 'máx. 16 caracteres ASCII')) + '" value="' + escapeHtml(cfg.name || '') + '" style="text-align:left;">'
							+ '<button type="button" class="rc-cv-btn write rc-mfxmap-write-btn" id="rc-mfx-name-write" data-cv="' + cfg.nameCv + '">' + escapeHtml(t('cvWrite')) + '</button>'
							+ '</div>'
							+ '</div>')
						: '';
					if (nameCardHtml || pCards.length > 0) {
						paramsHtml = '<div class="rc-card"><h2 class="rc-card-title">' + escapeHtml(L('mfx-Decoder-Parameter (CV-Blöcke)', 'mfx Decoder Parameters (CV Blocks)', 'Parámetros mfx (bloques CV)')) + '</h2><div class="rc-mfxmap-params">'
							+ nameCardHtml
							+ pCards.map(function (p, pi) {
								return '<div class="rc-mfxmap-param-row">'
									+ '<div class="rc-mfxmap-param-head"><span class="rc-mfxmap-param-title">' + escapeHtml(p.label) + '</span><span class="rc-mfxmap-param-cv">CV ' + p.cv + '[' + p.idx + ']</span></div>'
									+ '<div class="rc-mfxmap-param-ctrl">'
									+ '<input type="number" class="rc-cv-input rc-mfxmap-param-input" id="rc-mfxp-val-' + pi + '" min="0" max="255" value="' + p.val + '">'
									+ '<button type="button" class="rc-cv-btn write rc-mfxmap-write-btn" data-mfxp-write="' + pi + '" data-cv="' + p.cv + '" data-idx="' + p.idx + '">' + escapeHtml(t('cvWrite')) + '</button>'
									+ '</div>'
									+ '</div>';
							}).join('')
							+ '</div></div>';
					}

					const locoFuncs = (selLoco && selLoco.functions) ? selLoco.functions : [];
					const iconNameMap = ICON_LABELS[state.lang] || ICON_LABELS.de || {};
					const outView = state.mfxMap.outView || 'both';
					const outBitLabels = ['LV', 'LH', 'A1', 'A2', 'A3', 'A4', 'A5', 'A6'];
					const outBitTitles = ['Bit 0 (1): Licht vorn / Ausg. 1', 'Bit 1 (2): Licht hinten / Ausg. 2', 'Bit 2 (4): AUX 1 / Ausg. 3', 'Bit 3 (8): AUX 2 / Ausg. 4', 'Bit 4 (16): AUX 3 / Ausg. 5', 'Bit 5 (32): AUX 4 / Ausg. 6', 'Bit 6 (64): AUX 5 / Ausg. 7', 'Bit 7 (128): AUX 6 / Ausg. 8'];
					const logBitLabels = ['B0', 'B1', 'S1', 'S2', 'S3', 'S4', 'S5', 'S6'];
					const logBitTitles = ['Byte 2 Bit 0 (1): Intern / Rangiergang', 'Byte 2 Bit 1 (2): Intern / ABV aus', 'Byte 2 Bit 2 (4): Sound / Logik 1', 'Byte 2 Bit 3 (8): Sound / Logik 2', 'Byte 2 Bit 4 (16): Sound / Logik 3', 'Byte 2 Bit 5 (32): Sound / Logik 4', 'Byte 2 Bit 6 (64): Sound / Logik 5', 'Byte 2 Bit 7 (128): Sound / Logik 6'];
					const sndBitLabels = ['S7', 'S8', 'S9', 'S10', 'S11', 'S12', 'S13', 'S14'];
					const sndBitTitles = ['Byte 3 Bit 0 (1): Sound 7', 'Byte 3 Bit 1 (2): Sound 8', 'Byte 3 Bit 2 (4): Sound 9', 'Byte 3 Bit 3 (8): Sound 10', 'Byte 3 Bit 4 (16): Sound 11', 'Byte 3 Bit 5 (32): Sound 12', 'Byte 3 Bit 6 (64): Sound 13', 'Byte 3 Bit 7 (128): Sound 14'];
					function renderByteBitsRow(fnNr, dirKey, byteIdx, dirLabel, cvNum, byteVal, labels, titles, extraCls) {
						const v = Math.max(0, Math.min(255, parseInt(byteVal, 10) || 0));
						const chips = labels.map(function (lbl, bit) {
							const on = (v & (1 << bit)) !== 0;
							return '<button type="button" class="rc-mfx-out-bit' + (extraCls ? (' ' + extraCls) : '') + (on ? ' active' : '') + '" data-mfxout-fn="' + fnNr + '" data-mfxout-dir="' + dirKey + '" data-mfxout-idx="' + byteIdx + '" data-mfxout-bit="' + bit + '" title="' + titles[bit] + '">' + lbl + '</button>';
						}).join('');
						return '<div class="rc-mfx-out-row">'
							+ '<span class="rc-mfx-out-dir" title="CV ' + cvNum + '[' + byteIdx + ']">' + dirLabel + '</span>'
							+ '<div class="rc-mfx-out-bits">' + chips + '</div>'
							+ '<span class="rc-mfx-out-dec" id="rc-mfx-' + dirKey + byteIdx + 'dec-' + fnNr + '">' + v + '</span>'
							+ '<input type="hidden" id="rc-mfx-' + dirKey + byteIdx + '-' + fnNr + '" value="' + v + '">'
							+ '</div>';
					}
					const hasNativeMsd3InTable = !!(Array.isArray(cfg.msd3Mappings) && cfg.msd3Mappings.length > 0);
					const msd3EventShort = {
						255: 'Frei',
						80: 'LV', 81: 'LH',
						82: 'AUX1', 83: 'AUX2', 84: 'AUX3', 85: 'AUX4', 86: 'AUX5', 87: 'AUX6',
						112: 'ABV aus', 113: 'Rangiergang', 114: 'Bremsenquietschen',
						117: 'Logik 6', 118: 'Logik 7', 119: 'Logik 8', 120: 'Logik 11', 121: 'Logik 12'
					};
					for (let si = 0; si < 32; si++) msd3EventShort[128 + si] = 'SUSI F' + si;
					if (Array.isArray(cfg.soundSlots)) {
						cfg.soundSlots.forEach(function (ss) {
							if (ss.eventId > 0) msd3EventShort[ss.eventId] = 'Sound ' + ss.nr;
						});
					}
					const msd3CondShort = { 0: 'Immer', 16: 'Vor', 32: 'Rück', 4: 'Stand', 8: 'Fahrt', 20: 'Stand Vor', 36: 'Stand Rück', 24: 'Fahrt Vor', 40: 'Fahrt Rück' };
					const msd3AddCondOpts = [
						{ v: 0, t: 'Immer' }, { v: 16, t: 'Vorwärts' }, { v: 32, t: 'Rückwärts' },
						{ v: 4, t: 'Stand' }, { v: 8, t: 'Fahrt' },
						{ v: 20, t: 'Stand Vor' }, { v: 36, t: 'Stand Rück' },
						{ v: 24, t: 'Fahrt Vor' }, { v: 40, t: 'Fahrt Rück' }
					].map(function (c) { return '<option value="' + c.v + '">' + escapeHtml(c.t) + '</option>'; }).join('');
					const msd3AddEvtOpts = Object.keys(msd3EventShort)
						.map(function (k) { return parseInt(k, 10); })
						.filter(function (k) { return k !== 255; })
						.sort(function (a, b) { return a - b; })
						.map(function (k) { return '<option value="' + k + '">' + escapeHtml(msd3EventShort[k] + ' (' + k + ')') + '</option>'; }).join('');

					const showPhys = (outView === 'phys' || outView === 'both');
					const showSnd = (outView === 'sound' || outView === 'both');
					const rows = (cfg.mappings || []).map(function (m) {
						const presetMatch = mfxSymbolPresets.find(function (pr) { return pr.s1 === m.symbol1 && pr.s2 === m.symbol2; });
						const decodedName = (m.icon && iconNameMap[m.icon])
							? iconNameMap[m.icon]
							: (m.symbol1 === 127 ? ('Sonder-Symbol #' + m.symbol2) : ('Decoder-Symbol (' + m.symbol1 + '/' + m.symbol2 + ')'));
						const optsHtml = (presetMatch ? '' : ('<option value="' + m.symbol1 + ',' + m.symbol2 + '" selected>' + escapeHtml(decodedName) + '</option>'))
							+ mfxSymbolPresets.map(function (pr) {
								const sel = (pr.s1 === m.symbol1 && pr.s2 === m.symbol2) ? ' selected' : '';
								return '<option value="' + pr.s1 + ',' + pr.s2 + '"' + sel + '>' + escapeHtml(pr.label) + '</option>';
							}).join('');
						const locoFn = locoFuncs.find(function (f) { return f.nr === m.nr; });
						const fnSvg = (locoFn && locoFn.svg) ? ('<span class="rc-mfxmap-fn-ico">' + locoFn.svg + '</span>') : '';
						const hasDirCv = (m.forwardCv > 0 || m.reverseCv > 0);
						let outCell = '';
						if (!hasDirCv && hasNativeMsd3InTable) {
							const fnRules = cfg.msd3Mappings.filter(function (r) { return r.trigger === m.nr && r.event !== 255; });
							const chips = fnRules.map(function (r) {
								const cLbl = msd3CondShort[r.cond] !== undefined ? msd3CondShort[r.cond] : ('B' + r.cond);
								const eLbl = msd3EventShort[r.event] || ('#' + r.event);
								const prefix = r.cond === 0 ? '' : (cLbl + ' · ');
								return '<span style="display:inline-flex;align-items:center;gap:5px;padding:3px 8px;border-radius:6px;background:rgba(56,189,248,0.14);border:1px solid rgba(56,189,248,0.38);color:#e2e8f0;font-size:12px;line-height:1.2;">'
									+ '<span>' + escapeHtml(prefix + eLbl) + '</span>'
									+ '<button type="button" data-msd3-del-row="' + r.row + '" title="Ausgang von F' + m.nr + ' entfernen (Zeile #' + (r.row + 1) + ')" style="background:none;border:none;color:#94a3b8;cursor:pointer;padding:0 2px;font-size:13px;line-height:1;">&times;</button>'
									+ '</span>';
							}).join('');
							const addOpen = (state.mfxMap.msd3AddForFn === m.nr);
							const addForm = addOpen
								? '<div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;margin-top:6px;padding:6px 8px;border-radius:7px;background:rgba(15,23,42,0.7);border:1px solid rgba(148,163,184,0.22);">'
									+ '<select id="rc-msd3-add-cond-' + m.nr + '" class="rc-select" style="width:auto;min-width:105px;padding:4px 8px;font-size:12px;">' + msd3AddCondOpts + '</select>'
									+ '<select id="rc-msd3-add-evt-' + m.nr + '" class="rc-select" style="width:auto;min-width:140px;padding:4px 8px;font-size:12px;">' + msd3AddEvtOpts + '</select>'
									+ '<button type="button" class="rc-cv-btn write" data-msd3-add-save="' + m.nr + '" style="padding:4px 10px;font-size:12px;">Hinzufügen</button>'
									+ '<button type="button" class="rc-btn-secondary" data-msd3-add-toggle="' + m.nr + '" style="width:auto;padding:4px 8px;font-size:12px;">&times;</button>'
									+ '</div>'
								: '';
							outCell = '<div style="display:flex;flex-wrap:wrap;gap:6px;align-items:center;">'
								+ chips
								+ '<button type="button" data-msd3-add-toggle="' + m.nr + '" title="Ausgang / SUSI / Sound zu F' + m.nr + ' hinzufügen" style="display:inline-flex;align-items:center;justify-content:center;padding:3px 9px;border-radius:6px;background:rgba(255,255,255,0.06);border:1px dashed rgba(148,163,184,0.45);color:#cbd5e1;font-size:12px;cursor:pointer;">+ Ausgang</button>'
								+ '</div>'
								+ addForm;
						} else if (!hasDirCv) {
							outCell = '<span class="rc-mfxmap-v2-tag">Block v' + (cfg.mappingVersion || 2) + ' (Symbol/Typ)</span>';
						} else {
							const parts = [];
							if (showPhys) {
								parts.push('<div class="rc-mfx-out-group">'
									+ (m.forwardCv > 0 ? renderByteBitsRow(m.nr, 'fwd', 1, 'Vor', m.forwardCv, m.fwd1, outBitLabels, outBitTitles, '') : '')
									+ (m.reverseCv > 0 ? renderByteBitsRow(m.nr, 'rev', 1, 'Rück', m.reverseCv, m.rev1, outBitLabels, outBitTitles, '') : '')
									+ '</div>');
							} else {
								if (m.forwardCv > 0) parts.push('<input type="hidden" id="rc-mfx-fwd1-' + m.nr + '" value="' + (m.fwd1 || 0) + '">');
								if (m.reverseCv > 0) parts.push('<input type="hidden" id="rc-mfx-rev1-' + m.nr + '" value="' + (m.rev1 || 0) + '">');
							}
							if (showSnd) {
								parts.push('<div class="rc-mfx-out-group rc-mfx-snd-group">'
									+ (m.forwardCv > 0 ? renderByteBitsRow(m.nr, 'fwd', 2, 'Vor L', m.forwardCv, m.fwd2, logBitLabels, logBitTitles, 'snd') : '')
									+ (m.reverseCv > 0 ? renderByteBitsRow(m.nr, 'rev', 2, 'Rück L', m.reverseCv, m.rev2, logBitLabels, logBitTitles, 'snd') : '')
									+ (m.forwardCv > 0 ? renderByteBitsRow(m.nr, 'fwd', 3, 'Vor S', m.forwardCv, m.fwd3, sndBitLabels, sndBitTitles, 'snd') : '')
									+ (m.reverseCv > 0 ? renderByteBitsRow(m.nr, 'rev', 3, 'Rück S', m.reverseCv, m.rev3, sndBitLabels, sndBitTitles, 'snd') : '')
									+ '</div>');
							} else {
								if (m.forwardCv > 0) {
									parts.push('<input type="hidden" id="rc-mfx-fwd2-' + m.nr + '" value="' + (m.fwd2 || 0) + '">');
									parts.push('<input type="hidden" id="rc-mfx-fwd3-' + m.nr + '" value="' + (m.fwd3 || 0) + '">');
								}
								if (m.reverseCv > 0) {
									parts.push('<input type="hidden" id="rc-mfx-rev2-' + m.nr + '" value="' + (m.rev2 || 0) + '">');
									parts.push('<input type="hidden" id="rc-mfx-rev3-' + m.nr + '" value="' + (m.rev3 || 0) + '">');
								}
							}
							outCell = '<div class="rc-mfx-out-stack">' + parts.join('') + '</div>';
						}
						return '<tr>'
							+ '<td class="rc-mfxmap-col-fn"><div class="rc-mfxmap-fn-wrap">' + fnSvg + '<div>F' + m.nr + '<div class="rc-mfxmap-col-cv">CV ' + m.symbolCv + '</div></div></div></td>'
							+ '<td><select class="rc-select rc-mfx-sel" id="rc-mfx-type-' + m.nr + '"><option value="0"' + (!m.moment ? ' selected' : '') + '>' + escapeHtml(L('Dauer', 'Toggle', 'Fijo')) + '</option><option value="1"' + (m.moment ? ' selected' : '') + '>' + escapeHtml(L('Moment', 'Momentary', 'Momentáneo')) + '</option></select></td>'
							+ '<td title="mfx Symbol-Bytes: S1=' + m.symbol1 + ', S2=' + m.symbol2 + '"><select class="rc-select rc-mfx-sel" id="rc-mfx-sym-' + m.nr + '">' + optsHtml + '</select></td>'
							+ '<td>' + outCell + '</td>'
							+ '<td class="rc-mfxmap-col-act"><button type="button" class="rc-cv-btn write rc-mfxmap-write-btn" data-mfxmap-save="' + m.nr + '">' + escapeHtml(t('cvWrite')) + '</button></td>'
							+ '</tr>';
					}).join('');

					const outColTitle = hasNativeMsd3InTable
						? L('Ausgänge · SUSI · Sound (mSD3 · + zum Hinzufügen)', 'Outputs · SUSI · Sound (mSD3 · + to add)', 'Salidas · SUSI · Sonido (mSD3)')
						: (outView === 'phys'
							? L('Ausgänge (LV · LH · A1–A6)', 'Outputs (FL · RL · A1–A6)', 'Salidas (LV · LH · A1–A6)')
							: (outView === 'sound' ? L('Sound & Logik (Byte 2 & Byte 3)', 'Sound & Logic (Byte 2 & Byte 3)', 'Sonido y lógica (B2 & B3)') : L('Ausgänge (LV–A6) · Sound & Logik (B2 / B3)', 'Outputs (FL–A6) · Sound & Logic (B2 / B3)', 'Salidas (LV–A6) · Sonido y lógica (B2 / B3)')));
					mapTableHtml = '<div class="rc-card">'
						+ '<div class="rc-card-head-row">'
						+ '  <h2 class="rc-card-title">' + escapeHtml(L('mfx-Funktionsmapping', 'mfx Function Mapping', 'Mapeo de funciones mfx')) + ' (' + escapeHtml(cfg.name || ('#' + cfg.sid)) + ' · Block v' + (cfg.mappingVersion || 1) + ')</h2>'
						+ '  <div style="display:flex;align-items:center;gap:10px;flex-wrap:wrap;">'
						+ (hasNativeMsd3InTable
							? '    <span class="rc-prog-badge safe">&#10003; Hauptgleis (mfx · ' + cfg.msd3Mappings.filter(function (r) { return r.trigger !== 255 || r.event !== 255; }).length + '/80 Regeln aktiv)</span>'
							: '    <div class="rc-cv-fmt-seg">'
								+ '      <button type="button" class="rc-cv-fmt-btn' + (outView === 'phys' ? ' active' : '') + '" data-mfxoutview="phys">' + escapeHtml(L('Ausgänge', 'Outputs', 'Salidas')) + '</button>'
								+ '      <button type="button" class="rc-cv-fmt-btn' + (outView === 'sound' ? ' active' : '') + '" data-mfxoutview="sound">' + escapeHtml(L('Sound / Logik', 'Sound / Logic', 'Sonido / Lógica')) + '</button>'
								+ '      <button type="button" class="rc-cv-fmt-btn' + (outView === 'both' ? ' active' : '') + '" data-mfxoutview="both">' + escapeHtml(L('Beide', 'Both', 'Ambos')) + '</button>'
								+ '    </div>')
						+ '    <span style="font-size:12px;color:var(--rc-text-muted);font-variant-numeric:tabular-nums;">' + escapeHtml(L('Hersteller-ID', 'Manufacturer ID', 'Fabricante')) + ': ' + cfg.manufacturer + ' · ' + escapeHtml(L('Produkt', 'Product', 'Producto')) + ': ' + cfg.product + '</span>'
						+ '  </div>'
						+ '</div>'
						+ '<div class="rc-mfxmap-table-wrap"><table class="rc-mfxmap-table"><colgroup><col style="width:98px;"><col style="width:112px;"><col style="width:210px;"><col><col style="width:102px;"></colgroup><thead><tr><th>' + escapeHtml(L('Taste', 'Key', 'Tecla')) + '</th><th>' + escapeHtml(L('Schaltart', 'Mode', 'Modo')) + '</th><th>' + escapeHtml(L('Symbol', 'Icon', 'Símbolo')) + '</th><th>' + escapeHtml(outColTitle) + '</th><th style="text-align:right;">' + escapeHtml(L('Aktion', 'Action', 'Acción')) + '</th></tr></thead><tbody>' + rows + '</tbody></table></div>'
						+ '</div>';
				}

				let hwOutHtml = '';
				if (cfg && cfg.cached && Array.isArray(cfg.hardwareOutputs) && cfg.hardwareOutputs.length > 0) {
					const hwModes = [
						{ v: 0, t: L('Aus', 'Off', 'Apagado') },
						{ v: 1, t: L('Dauer / Dimmer', 'Steady / Dimmer', 'Fijo / Atenuador') },
						{ v: 2, t: L('Blinken', 'Blink', 'Parpadeo') },
						{ v: 3, t: L('Blinken invers', 'Blink inverse', 'Parpadeo inv.') },
						{ v: 4, t: L('Blitzlicht', 'Strobe', 'Flash') },
						{ v: 5, t: L('Doppelblitz', 'Double strobe', 'Doble flash') },
						{ v: 6, t: L('Feuerbüchse', 'Firebox', 'Hogar') },
						{ v: 7, t: L('Kupplung / Telex', 'Coupler / Telex', 'Enganche / Telex') },
						{ v: 8, t: L('Rauch', 'Smoke', 'Humo') },
						{ v: 9, t: L('Weich ein/aus', 'Soft fade', 'Suave') }
					];
					const hwRows = cfg.hardwareOutputs.map(function (ho) {
						const lbl = ho.nr === 0 ? 'LV (Licht vorn)' : (ho.nr === 1 ? 'LH (Licht hinten)' : ('AUX' + (ho.nr - 1)));
						let hasMode = false;
						let mOpts = hwModes.map(function (hm) {
							const sel = hm.v === (ho.mode || 0);
							if (sel) hasMode = true;
							return '<option value="' + hm.v + '"' + (sel ? ' selected' : '') + '>' + escapeHtml(hm.t) + '</option>';
						}).join('');
						if (!hasMode) {
							mOpts = '<option value="' + (ho.mode || 0) + '" selected>Modus #' + (ho.mode || 0) + '</option>' + mOpts;
						}
						return '<tr>'
							+ '<td class="rc-mfxmap-col-fn"><strong>' + escapeHtml(lbl) + '</strong><span class="rc-mfxmap-cv">CV ' + ho.cv + '</span></td>'
							+ '<td><select class="rc-select rc-mfxmap-sel" id="rc-mfxhw-mode-' + ho.nr + '">' + mOpts + '</select></td>'
							+ '<td><div style="display:flex;align-items:center;gap:8px;"><input type="number" min="0" max="255" class="rc-input" style="width:82px;text-align:center;" id="rc-mfxhw-int-' + ho.nr + '" value="' + (ho.intensity || 0) + '"><span style="font-size:11px;color:var(--rc-text-muted);">0–255</span></div></td>'
							+ '<td><input type="number" min="0" max="255" class="rc-input" style="width:82px;text-align:center;" id="rc-mfxhw-per-' + ho.nr + '" value="' + (ho.period || 0) + '"></td>'
							+ '<td class="rc-mfxmap-col-act"><button type="button" class="rc-cv-btn write rc-mfxmap-write-btn" data-mfxhw-save="' + ho.nr + '">' + escapeHtml(t('cvWrite')) + '</button></td>'
							+ '</tr>';
					}).join('');
					hwOutHtml = '<div class="rc-card">'
						+ '<div class="rc-card-head-row">'
						+ '  <h2 class="rc-card-title">' + escapeHtml(L('mfx Hardware-Ausgänge (Block 0x06 · Dimmer & Effekte)', 'mfx Hardware Outputs (Block 0x06 · Dimmer & Effects)', 'Salidas mfx (Bloque 0x06)')) + '</h2>'
						+ '  <span class="rc-prog-badge safe">&#10003; ' + escapeHtml(L('Hauptgleis (mfx)', 'Main track (mfx)', 'Vía principal (mfx)')) + '</span>'
						+ '</div>'
						+ '<div class="rc-mfxmap-table-wrap"><table class="rc-mfxmap-table"><thead><tr><th>' + escapeHtml(L('Ausgang', 'Output', 'Salida')) + '</th><th>' + escapeHtml(L('Modus / Effekt', 'Mode / Effect', 'Modo')) + '</th><th>' + escapeHtml(L('Helligkeit / Dimmer', 'Brightness / Dimmer', 'Brillo')) + '</th><th>' + escapeHtml(L('Periode / Zeit', 'Period / Time', 'Período')) + '</th><th style="text-align:right;">' + escapeHtml(L('Aktion', 'Action', 'Acción')) + '</th></tr></thead><tbody>' + hwRows + '</tbody></table></div>'
						+ '</div>';
				}

				let msd3NativeHtml = '';
				const hasNativeMsd3 = !!(cfg && cfg.cached && Array.isArray(cfg.msd3Mappings) && cfg.msd3Mappings.length > 0);
				if (hasNativeMsd3) {
					const showAll = !!state.mfxMap.msd3ShowAll;
					const msd3EventLabels = {
						255: '— (Frei / Kein)',
						80: 'LV (Licht vorn)', 81: 'LH (Licht hinten)',
						82: 'AUX1', 83: 'AUX2', 84: 'AUX3', 85: 'AUX4', 86: 'AUX5', 87: 'AUX6',
						112: 'Logik: ABV aus', 113: 'Logik: Rangiergang', 114: 'Logik: Bremsenquietschen',
						117: 'Logik 6 (117)', 118: 'Logik 7 (118)', 119: 'Logik 8 (119)',
						120: 'Logik 11 (120)', 121: 'Logik 12 (121)'
					};
					for (let si = 0; si < 32; si++) {
						msd3EventLabels[128 + si] = 'SUSI F' + si + ' (' + (128 + si) + ')';
					}
					if (Array.isArray(cfg.soundSlots)) {
						cfg.soundSlots.forEach(function (ss) {
							if (ss.eventId > 0) msd3EventLabels[ss.eventId] = 'Sound ' + ss.nr + ' (' + ss.eventId + ')';
						});
					}
					const condPresets = [
						{ v: 0, t: 'Immer (0)' },
						{ v: 16, t: 'Vorwärts (16)' },
						{ v: 32, t: 'Rückwärts (32)' },
						{ v: 4, t: 'Stand (4)' },
						{ v: 8, t: 'Fahrt (8)' },
						{ v: 20, t: 'Stand Vorwärts (20)' },
						{ v: 36, t: 'Stand Rückwärts (36)' },
						{ v: 24, t: 'Fahrt Vorwärts (24)' },
						{ v: 40, t: 'Fahrt Rückwärts (40)' }
					];
					const activeRules = cfg.msd3Mappings.filter(function (r) { return r.trigger !== 255 || r.event !== 255; });
					const activeCnt = activeRules.length;
					const filterFn = (typeof state.mfxMap.msd3FilterFn === 'number') ? state.mfxMap.msd3FilterFn : null;
					// Build per-F-key occupancy map & per-event cross-reference
					const byFn = {};
					const byEvt = {};
					activeRules.forEach(function (r) {
						if (r.trigger >= 0 && r.trigger < 32) {
							if (!byFn[r.trigger]) byFn[r.trigger] = [];
							const shortEvt = (msd3EventLabels[r.event] || ('#' + r.event)).replace(/\s*\([^)]*\)/g, '');
							byFn[r.trigger].push(shortEvt);
							if (r.event !== 255) {
								if (!byEvt[r.event]) byEvt[r.event] = [];
								if (byEvt[r.event].indexOf(r.trigger) === -1) byEvt[r.event].push(r.trigger);
							}
						}
					});
					const fnChipsHtml = '<div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:10px;align-items:center;">'
						+ '<button type="button" class="rc-cv-fmt-btn' + (filterFn === null ? ' active' : '') + '" data-msd3-fnfilter="all">Alle (' + activeCnt + ')</button>'
						+ Object.keys(byFn).map(function (k) { return parseInt(k, 10); }).sort(function (a, b) { return a - b; }).map(function (fn) {
							const evList = byFn[fn];
							const preview = evList.slice(0, 2).join(', ') + (evList.length > 2 ? (' +' + (evList.length - 2)) : '');
							return '<button type="button" class="rc-cv-fmt-btn' + (filterFn === fn ? ' active' : '') + '" data-msd3-fnfilter="' + fn + '" title="F' + fn + ': ' + escapeHtml(evList.join(', ')) + '"><strong>F' + fn + '</strong> <span style="opacity:0.78;font-size:11px;">' + escapeHtml(preview) + '</span></button>';
						}).join('')
						+ '</div>';
					const firstFreeRule = cfg.msd3Mappings.find(function (r) { return r.trigger === 255 && r.event === 255; });
					let visibleRules;
					if (showAll) {
						visibleRules = cfg.msd3Mappings;
					} else if (filterFn !== null) {
						visibleRules = activeRules.filter(function (r) { return r.trigger === filterFn; });
						if (firstFreeRule) visibleRules = visibleRules.concat([firstFreeRule]);
					} else {
						visibleRules = activeRules;
					}
					const msd3RowsHtml = visibleRules.map(function (r) {
						const isFreeRow = (r.trigger === 255 && r.event === 255);
						const defaultTrig = (isFreeRow && filterFn !== null) ? filterFn : r.trigger;
						let trigOpts = '';
						let foundTrig = false;
						for (let fi = 0; fi < 32; fi++) {
							const sel = (defaultTrig === fi);
							if (sel) foundTrig = true;
							trigOpts += '<option value="' + fi + '"' + (sel ? ' selected' : '') + '>F' + fi + '</option>';
						}
						if (defaultTrig === 255) foundTrig = true;
						trigOpts += '<option value="255"' + (defaultTrig === 255 ? ' selected' : '') + '>Frei (255)</option>';
						if (!foundTrig) trigOpts = '<option value="' + defaultTrig + '" selected>Auslöser #' + defaultTrig + '</option>' + trigOpts;

						let foundCond = false;
						let condOpts = condPresets.map(function (c) {
							const sel = (r.cond === c.v);
							if (sel) foundCond = true;
							return '<option value="' + c.v + '"' + (sel ? ' selected' : '') + '>' + escapeHtml(c.t) + '</option>';
						}).join('');
						if (!foundCond) condOpts = '<option value="' + r.cond + '" selected>Bed. #' + r.cond + '</option>' + condOpts;

						let foundEvt = false;
						const evtKeys = Object.keys(msd3EventLabels).map(function (k) { return parseInt(k, 10); }).sort(function (a, b) { return a - b; });
						let evtOpts = evtKeys.map(function (evId) {
							const sel = (r.event === evId);
							if (sel) foundEvt = true;
							return '<option value="' + evId + '"' + (sel ? ' selected' : '') + '>' + escapeHtml(msd3EventLabels[evId]) + '</option>';
						}).join('');
						if (!foundEvt) evtOpts = '<option value="' + r.event + '" selected>Ereignis #' + r.event + '</option>' + evtOpts;

						const otherFns = (!isFreeRow && byEvt[r.event]) ? byEvt[r.event].filter(function (fn) { return fn !== r.trigger; }) : [];
						const dupHint = otherFns.length > 0
							? '<div style="font-size:11px;color:#fbbf24;margin-top:2px;">auch auf ' + otherFns.map(function (fn) { return 'F' + fn; }).join(', ') + '</div>'
							: (isFreeRow ? '<div style="font-size:11px;color:#38bdf8;margin-top:2px;">Freie Zeile — neu belegen ohne bestehende zu überschreiben</div>' : '');

						return '<tr' + (isFreeRow ? ' style="background:rgba(56,189,248,0.06);"' : '') + '>'
							+ '<td class="rc-mfxmap-col-fn"><strong>' + (isFreeRow ? '+ #' : '#') + (r.row + 1) + '</strong><span class="rc-mfxmap-cv">CV ' + r.cv + '[' + r.idx + ']</span></td>'
							+ '<td><select class="rc-select rc-mfxmap-sel" id="rc-msd3-trig-' + r.row + '">' + trigOpts + '</select></td>'
							+ '<td><select class="rc-select rc-mfxmap-sel" id="rc-msd3-cond-' + r.row + '">' + condOpts + '</select></td>'
							+ '<td><div style="display:flex;gap:6px;align-items:center;"><select class="rc-select rc-mfxmap-sel" style="flex:1;" id="rc-msd3-evt-' + r.row + '" data-msd3-evtsel="' + r.row + '">' + evtOpts + '</select><input type="number" min="0" max="255" class="rc-input" style="width:66px;text-align:center;" id="rc-msd3-evtnum-' + r.row + '" value="' + r.event + '"></div>' + dupHint + '</td>'
							+ '<td class="rc-mfxmap-col-act"><button type="button" class="rc-cv-btn write rc-mfxmap-write-btn" data-msd3-save="' + r.row + '">' + escapeHtml(t('cvWrite')) + '</button></td>'
							+ '</tr>';
					}).join('');
					msd3NativeHtml = '<details class="rc-card" style="padding:12px 16px;">'
						+ '<summary style="cursor:pointer;font-weight:600;color:var(--rc-text-muted);font-size:13px;list-style:none;display:flex;align-items:center;justify-content:space-between;">'
						+ '  <span>&#9881; Experten-Ansicht: Alle 80 mSD3-Rohzeilen (' + activeCnt + '/80 aktiv)</span>'
						+ '  <span style="font-size:11px;opacity:0.75;">Aufklappen</span>'
						+ '</summary>'
						+ '<div style="margin-top:12px;">'
						+ '  <div style="display:flex;justify-content:flex-end;margin-bottom:8px;"><button type="button" id="rc-msd3-toggle-all" class="rc-btn-secondary" style="width:auto;font-size:12px;padding:4px 10px;">' + (showAll ? 'Nur aktive Zeilen' : 'Alle 80 Zeilen (freie anzeigen)') + '</button></div>'
						+ fnChipsHtml
						+ '<div class="rc-mfxmap-table-wrap"><table class="rc-mfxmap-table"><thead><tr><th>Zeile</th><th>Auslöser</th><th>Bedingung</th><th>Ereignis (Ausgang / Logik / Sound)</th><th style="text-align:right;">Aktion</th></tr></thead><tbody>' + msd3RowsHtml + '</tbody></table></div>'
						+ '</div></details>';
				}

				let soundSlotsHtml = '';
				if (cfg && cfg.cached && Array.isArray(cfg.soundSlots) && cfg.soundSlots.length > 0) {
					const soundToFns = {};
					if (Array.isArray(cfg.msd3Mappings)) {
						cfg.msd3Mappings.forEach(function (r) {
							if (r.trigger >= 0 && r.trigger < 32 && r.event >= 176 && r.event < 255) {
								if (!soundToFns[r.event]) soundToFns[r.event] = [];
								if (soundToFns[r.event].indexOf(r.trigger) === -1) soundToFns[r.event].push(r.trigger);
							}
						});
					}
					const sCards = cfg.soundSlots.map(function (ss) {
						const mappedFns = soundToFns[ss.eventId];
						const fnTag = (mappedFns && mappedFns.length > 0)
							? (' <span style="color:#38bdf8;font-weight:600;">(' + mappedFns.map(function (f) { return 'F' + f; }).join(', ') + ')</span>')
							: '';
						return '<div style="padding:8px 10px;border-radius:8px;background:rgba(255,255,255,0.03);border:1px solid rgba(255,255,255,0.08);display:flex;flex-direction:column;gap:6px;">'
							+ '<div style="display:flex;justify-content:space-between;align-items:center;gap:6px;font-size:12px;">'
							+ '  <span><strong>Sound ' + ss.nr + '</strong>' + fnTag + '</span>'
							+ '  <span style="font-size:11px;color:var(--rc-text-muted);font-variant-numeric:tabular-nums;">CV ' + ss.cv + '[3]</span>'
							+ '</div>'
							+ '<div style="display:flex;gap:6px;align-items:center;">'
							+ '  <input type="number" min="0" max="255" class="rc-input" style="flex:1;min-width:0;text-align:center;padding:5px 6px;" id="rc-mfxsnd-vol-' + ss.nr + '" value="' + ss.volume + '">'
							+ '  <button type="button" class="rc-cv-btn write" style="padding:5px 10px;white-space:nowrap;" data-mfxsnd-save="' + ss.nr + '">' + escapeHtml(t('cvWrite')) + '</button>'
							+ '</div>'
							+ '</div>';
					}).join('');
					soundSlotsHtml = '<details class="rc-card" style="padding:12px 16px;">'
						+ '<summary style="cursor:pointer;list-style:none;display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;">'
						+ '  <span style="font-weight:600;font-size:14px;">' + escapeHtml(L('Einzel-Sound-Lautstärken (Block 0x06 · mfx)', 'Individual Sound Volumes (Block 0x06 · mfx)', 'Volúmenes de sonido (mfx)')) + '</span>'
						+ '  <span class="rc-prog-badge safe">&#10003; Hauptgleis (' + cfg.soundSlots.length + ' Slots · Aufklappen)</span>'
						+ '</summary>'
						+ '<div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:10px;margin-top:12px;">' + sCards + '</div>'
						+ '</details>';
				}

				let dccMapHtml = '';
				if (cfg && cfg.cached && (cfg.mappingVersion || 1) >= 2 && !hasNativeMsd3) {
					const dm = state.dccMap;
					if (!dm._initedForLoco || dm._initedForLoco !== selLoco.id) {
						dm._initedForLoco = selLoco.id;
						dm.type = (cfg.manufacturer === 151) ? 'esu' : 'msd3';
						dm.row = 0;
						dm.status = '';
						dm.msd3.loaded = false;
						dm.esu.loaded = false;
					}
					const onlineCnt = (typeof cfg.mfxOnlineCount === 'number') ? cfg.mfxOnlineCount : 0;
					const multiBlocked = onlineCnt > 1;
					const canRun = !multiBlocked && dm.confirm && !dm.busy;
					const msd3TrigOpts = (function () {
						let s = '';
						for (let i = 0; i < 32; i++) s += '<option value="' + i + '"' + (dm.msd3.trigger === i ? ' selected' : '') + '>F' + i + ' (' + i + ')</option>';
						s += '<option value="255"' + (dm.msd3.trigger === 255 ? ' selected' : '') + '>Inaktiv (255)</option>';
						if (dm.msd3.trigger > 31 && dm.msd3.trigger !== 255) s = '<option value="' + dm.msd3.trigger + '" selected>Wert ' + dm.msd3.trigger + '</option>' + s;
						return s;
					})();
					const msd3CondPresets = [
						{ v: 0, t: 'Immer (0)' }, { v: 1, t: 'Vorwärts (1)' }, { v: 2, t: 'Rückwärts (2)' },
						{ v: 4, t: 'Stand (4)' }, { v: 8, t: 'Fahrt (8)' },
						{ v: 5, t: 'Stand Vorwärts (5)' }, { v: 6, t: 'Stand Rückwärts (6)' },
						{ v: 9, t: 'Fahrt Vorwärts (9)' }, { v: 10, t: 'Fahrt Rückwärts (10)' }
					];
					let hasCond = false;
					let msd3CondOpts = msd3CondPresets.map(function (c) {
						const sel = c.v === dm.msd3.cond;
						if (sel) hasCond = true;
						return '<option value="' + c.v + '"' + (sel ? ' selected' : '') + '>' + escapeHtml(c.t) + '</option>';
					}).join('');
					if (!hasCond) msd3CondOpts = '<option value="' + dm.msd3.cond + '" selected>Bedingung #' + dm.msd3.cond + '</option>' + msd3CondOpts;

					const esuBitRow = function (field, val, labels) {
						return '<div class="rc-mfxout-bits">' + labels.map(function (lb, bi) {
							const on = ((val || 0) & (1 << bi)) !== 0;
							return '<button type="button" class="rc-mfxout-bit' + (on ? ' active' : '') + '" data-esubit="' + field + '" data-bit="' + bi + '">' + escapeHtml(lb) + '</button>';
						}).join('') + '<span class="rc-mfxout-dec">' + (val || 0) + '</span></div>';
					};

					const rowMax = dm.type === 'esu' ? 71 : 79;
					const cvInfo = dm.type === 'esu'
						? ('CV 31=16 · CV 32=' + (3 + Math.floor(dm.row / 16)) + ' · Basis-CV ' + (257 + (dm.row % 16) * 16))
						: ('CV 31=17 · CV 32=0 · CV ' + (260 + dm.row * 3) + '–' + (262 + dm.row * 3));

					const editorBody = dm.type === 'msd3'
						? '<div class="rc-mfx-params-grid" style="margin-top:10px;">'
							+ '<div class="rc-mfx-param"><div class="rc-mfx-param-head"><label>Auslöser (CV ' + (260 + dm.row * 3) + ')</label></div><div class="rc-mfx-param-ctrl"><select id="rc-dccmap-msd3-trig" class="rc-select">' + msd3TrigOpts + '</select><input type="number" id="rc-dccmap-msd3-trig-num" class="rc-input" style="width:74px;text-align:center;" min="0" max="255" value="' + dm.msd3.trigger + '"></div></div>'
							+ '<div class="rc-mfx-param"><div class="rc-mfx-param-head"><label>Bedingung (CV ' + (261 + dm.row * 3) + ')</label></div><div class="rc-mfx-param-ctrl"><select id="rc-dccmap-msd3-cond" class="rc-select">' + msd3CondOpts + '</select><input type="number" id="rc-dccmap-msd3-cond-num" class="rc-input" style="width:74px;text-align:center;" min="0" max="255" value="' + dm.msd3.cond + '"></div></div>'
							+ '<div class="rc-mfx-param"><div class="rc-mfx-param-head"><label>Ereignis / Ausgang / Sound (CV ' + (262 + dm.row * 3) + ')</label></div><div class="rc-mfx-param-ctrl"><input type="number" id="rc-dccmap-msd3-evt" class="rc-input" style="width:96px;text-align:center;" min="0" max="255" value="' + dm.msd3.event + '"><span style="font-size:11px;color:var(--rc-text-muted);">1=LV, 2=LH, 3..10=AUX1..8</span></div></div>'
							+ '</div>'
						: '<div class="rc-mfx-params-grid" style="margin-top:10px;">'
							+ '<div class="rc-mfx-param"><div class="rc-mfx-param-head"><label>Control A (Fahrt/Richt./F0/F1)</label><span class="rc-mfxmap-cv">+' + 0 + '</span></div><div class="rc-mfx-param-ctrl"><input type="number" id="rc-dccmap-esu-ctrlA" class="rc-input" min="0" max="255" value="' + dm.esu.ctrlA + '"></div></div>'
							+ '<div class="rc-mfx-param"><div class="rc-mfx-param-head"><label>Control B (F2–F5) / C (F6–F9)</label><span class="rc-mfxmap-cv">+1 / +2</span></div><div class="rc-mfx-param-ctrl"><input type="number" id="rc-dccmap-esu-ctrlB" class="rc-input" style="width:76px;" min="0" max="255" value="' + dm.esu.ctrlB + '"><input type="number" id="rc-dccmap-esu-ctrlC" class="rc-input" style="width:76px;" min="0" max="255" value="' + dm.esu.ctrlC + '"></div></div>'
							+ '<div class="rc-mfx-param"><div class="rc-mfx-param-head"><label>Sound P (LokSound 5)</label><span class="rc-mfxmap-cv">+15</span></div><div class="rc-mfx-param-ctrl"><input type="number" id="rc-dccmap-esu-soundP" class="rc-input" min="0" max="255" value="' + dm.esu.soundP + '"></div></div>'
							+ '</div>'
							+ '<div style="margin-top:10px;display:flex;flex-direction:column;gap:6px;">'
							+ '<div class="rc-mfxout-row"><span class="rc-mfxout-dir" style="min-width:86px;">Ausg. K (+10)</span>' + esuBitRow('outK', dm.esu.outK, ['LV', 'LH', 'A1', 'A2', 'A3', 'A4', 'A5', 'A6']) + '</div>'
							+ '<div class="rc-mfxout-row"><span class="rc-mfxout-dir" style="min-width:86px;">Ausg. L (+11)</span>' + esuBitRow('outL', dm.esu.outL, ['A7', 'A8', 'A9', 'A10', 'A11', 'A12', 'LV2', 'LH2']) + '</div>'
							+ '<div class="rc-mfxout-row"><span class="rc-mfxout-dir" style="min-width:86px;">Logik N (+13)</span>' + esuBitRow('logicN', dm.esu.logicN, ['ABV', 'Rang', 'Dim', 'B3', 'B4', 'B5', 'B6', 'B7']) + '</div>'
							+ '</div>';

					dccMapHtml = '<div class="rc-card">'
						+ '<div class="rc-card-head-row">'
						+ '  <h2 class="rc-card-title">' + escapeHtml(L('DCC-Programmiergleis Funktionsmapping (mSD3 & ESU LokPilot 5)', 'DCC Programming Track Mapping (mSD3 & ESU LokPilot 5)', 'Mapeo DCC (mSD3 y ESU LokPilot 5)')) + '</h2>'
						+ '  <span class="rc-prog-badge ' + (multiBlocked ? 'warn' : 'safe') + '">' + (multiBlocked ? ('&#128274; Gesperrt (' + onlineCnt + ' Loks erkannt)') : ('&#9888; Nur 1 Lok auf dem Gleis (' + onlineCnt + ' mfx erkannt)')) + '</span>'
						+ '</div>'
						+ (multiBlocked
							? '<div style="padding:10px 12px;border-radius:8px;background:rgba(239,68,68,0.14);border:1px solid rgba(239,68,68,0.45);color:#fca5a5;font-size:13px;margin-bottom:10px;display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;">'
							+ '<span><strong>&#128274; Gesperrt:</strong> Es wurden aktuell <strong>' + onlineCnt + ' mfx-Loks</strong> auf dem Gleis erkannt. Für DCC-Direktprogrammierung (CV 31/32) darf nur <strong>1 Lok</strong> auf dem Gleis stehen!</span>'
							+ '<button type="button" id="rc-dccmap-recheck" class="rc-btn-secondary" style="width:auto;white-space:nowrap;">Gleis erneut prüfen</button>'
							+ '</div>'
							: '<div style="padding:8px 12px;border-radius:8px;background:rgba(245,158,11,0.12);border:1px solid rgba(245,158,11,0.35);color:#fde68a;font-size:12px;margin-bottom:10px;display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;">'
							+ '<label style="display:flex;align-items:center;gap:8px;cursor:pointer;"><input type="checkbox" id="rc-dccmap-confirm"' + (dm.confirm ? ' checked' : '') + '> <span>Ich bestätige: Es steht <strong>nur 1 Lok</strong> auf dem Gleis (keine weiteren DCC/MM/mfx-Loks).</span></label>'
							+ '<button type="button" id="rc-dccmap-recheck" class="rc-btn-secondary" style="width:auto;white-space:nowrap;font-size:12px;padding:4px 10px;">Gleis prüfen</button>'
							+ '</div>')
						+ '<div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">'
						+ '  <select id="rc-dccmap-type" class="rc-select" style="width:auto;min-width:210px;">'
						+ '    <option value="msd3"' + (dm.type === 'msd3' ? ' selected' : '') + '>Märklin mSD3 / mLD3 (Zeile 0–79)</option>'
						+ '    <option value="esu"' + (dm.type === 'esu' ? ' selected' : '') + '>ESU LokPilot 5 / LokSound 5 (Zeile 0–71)</option>'
						+ '  </select>'
						+ '  <label style="font-size:12px;color:var(--rc-text-muted);display:flex;align-items:center;gap:6px;">Zeile:<input type="number" id="rc-dccmap-row" class="rc-input" style="width:72px;text-align:center;" min="0" max="' + rowMax + '" value="' + dm.row + '"></label>'
						+ '  <span style="font-size:11px;color:var(--rc-text-muted);font-variant-numeric:tabular-nums;">' + escapeHtml(cvInfo) + '</span>'
						+ '  <button type="button" id="rc-dccmap-read" class="rc-btn-secondary" style="width:auto;white-space:nowrap;"' + (canRun ? '' : ' disabled') + '>Zeile lesen</button>'
						+ '  <button type="button" id="rc-dccmap-write" class="rc-btn-primary" style="width:auto;white-space:nowrap;"' + (canRun ? '' : ' disabled') + '>Zeile schreiben</button>'
						+ '</div>'
						+ editorBody
						+ '<div id="rc-dccmap-status" class="rc-cv-status" style="margin-top:8px;">' + escapeHtml(dm.status || 'Zeile wählen und „Zeile lesen“ klicken (DCC-Programmiergleis).') + '</div>'
						+ '</div>';
				}

				bodyHtml = [
					'<div class="rc-card">',
					'  <div class="rc-card-head-row">',
					'    <h2 class="rc-card-title">' + escapeHtml(L('Lok-Decoder & Funktionsmapping (Desktop)', 'Loco Decoder & Function Mapping (Desktop)', 'Decodificador y mapeo (Escritorio)')) + '</h2>',
					'    <span class="rc-prog-badge safe">&#10003; ' + escapeHtml(L('100 % Lokspezifisch', '100% Loco-specific', '100% Específico de loco')) + ' (mfx SID #' + selLoco.address + ')</span>',
					'  </div>',
					'  <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-bottom:10px;">',
					'    <select id="rc-mfxmap-loco" class="rc-select" style="flex:1;min-width:220px;">' + selOpts + '</select>',
					'    <button type="button" id="rc-mfxmap-read" class="rc-btn-primary" style="width:auto;white-space:nowrap;">' + rcIcon('search') + ' ' + escapeHtml(L('Aus Decoder lesen', 'Read from decoder', 'Leer decodificador')) + '</button>',
					(cfg && cfg.cached
						? '    <button type="button" id="rc-mfxmap-export" class="rc-btn-secondary" style="width:auto;white-space:nowrap;" title="' + escapeHtml(L('Aktuelles mfx-Decoder-Profil als JSON sichern', 'Save current mfx decoder profile as JSON', 'Guardar perfil mfx como JSON')) + '">' + rcIcon('save') + ' ' + escapeHtml(L('Profil sichern', 'Save profile', 'Guardar perfil')) + '</button>'
						+ '    <input type="file" id="rc-mfxmap-import-file" accept=".json,application/json" style="display:none;">'
						+ '    <button type="button" id="rc-mfxmap-import" class="rc-btn-secondary" style="width:auto;white-space:nowrap;" title="' + escapeHtml(L('Gesichertes mfx-Profil auf diese Lok schreiben', 'Write saved mfx profile to this loco', 'Escribir perfil mfx en esta loco')) + '">' + rcIcon('wrench') + ' ' + escapeHtml(L('Profil laden', 'Load profile', 'Cargar perfil')) + '</button>'
						: ''),
					'  </div>',
					(cfg && cfg.reading && cfg.progress >= 0
						? '  <div class="rc-mfx-progress" style="margin-bottom:8px;"><div class="rc-mfx-progress-fill" style="width:' + Math.max(0, Math.min(100, cfg.progress)) + '%;"></div></div>'
						: ''),
					'  <div id="rc-mfxmap-status" class="rc-cv-status">' + escapeHtml(state.mfxMap.status || (cfg && cfg.status) || L('Klicke auf „Aus Decoder lesen“, um Parameter & Funktionsmapping sicher über mfx auszulesen.', 'Click "Read from decoder" to safely read parameters & function mapping via mfx.', 'Haz clic en «Leer decodificador» para leer parámetros y funciones por mfx.')) + '</div>',
					'</div>',
					paramsHtml,
					mapTableHtml,
					hwOutHtml,
					soundSlotsHtml,
					dccMapHtml,
					msd3NativeHtml
				].join('\n');
			} else if (selLoco && selProto === 'DCC') {
				if (state.dccDec.locoId !== selLoco.id) {
					state.dccDec = { locoId: selLoco.id, profile: 'nmra', values: {}, status: '', reading: false };
				}
				const dv = state.dccDec.values || {};
				const mfrId = dv[8];
				const mfrNames = { 62: 'Tams', 131: 'Märklin', 145: 'Zimo', 151: 'ESU', 99: 'Lenz', 141: 'Uhlenbrock', 162: 'Piko', 97: 'Doehler & Haass', 157: 'Kühn' };
				if (mfrId === 145 && state.dccDec.profile === 'nmra') state.dccDec.profile = 'zimo';
				if (mfrId === 62 && state.dccDec.profile === 'nmra') state.dccDec.profile = 'tams';
				const mfrLabel = (mfrId !== undefined) ? ((mfrNames[mfrId] || ('Hersteller #' + mfrId)) + (dv[7] !== undefined ? (' · Ver. ' + dv[7]) : '')) : '';
				const prof = state.dccDec.profile || 'nmra';
				const dccProfileParams = {
					nmra: [
						{ label: 'Anfahrverzögerung (ABV)', cv: 3 },
						{ label: 'Bremsverzögerung', cv: 4 },
						{ label: 'Mindestgeschwindigkeit (Vmin)', cv: 2 },
						{ label: 'Mittengeschwindigkeit (Vmid)', cv: 6 },
						{ label: 'Höchstgeschwindigkeit (Vmax)', cv: 5 },
						{ label: 'Gesamtlautstärke', cv: 63 }
					],
					zimo: [
						{ label: 'Anfahrverzögerung (ABV)', cv: 3 },
						{ label: 'Bremsverzögerung', cv: 4 },
						{ label: 'Mindestgeschwindigkeit (Vmin)', cv: 2 },
						{ label: 'Mittengeschwindigkeit (Vmid)', cv: 6 },
						{ label: 'Höchstgeschwindigkeit (Vmax)', cv: 5 },
						{ label: 'Referenzspannung (Zimo)', cv: 57 },
						{ label: 'Ausgänge dimmen (Zimo)', cv: 60 },
						{ label: 'Gesamtlautstärke (Zimo)', cv: 266 }
					],
					tams: [
						{ label: 'Anfahrspannung (Vmin)', cv: 2 },
						{ label: 'Anfahrverzögerung (ABV)', cv: 3 },
						{ label: 'Bremsverzögerung', cv: 4 },
						{ label: 'Höchstgeschwindigkeit (Vmax)', cv: 5 },
						{ label: 'Mittengeschwindigkeit (Vmid)', cv: 6 },
						{ label: 'Tams Konfiguration (Lastreg.)', cv: 49 },
						{ label: 'Motorregelung P-Anteil', cv: 50 },
						{ label: 'Motorregelung I-Anteil', cv: 51 }
					]
				};
				const dccParams = dccProfileParams[prof] || dccProfileParams.nmra;
				const nmraMapRows = [
					{ key: 'F0v', desc: 'F0 Vorwärts', cv: 33, def: 1 },
					{ key: 'F0r', desc: 'F0 Rückwärts', cv: 34, def: 2 },
					{ key: 'F1', desc: 'Funktion 1', cv: 35, def: 4 },
					{ key: 'F2', desc: 'Funktion 2', cv: 36, def: 8 },
					{ key: 'F3', desc: 'Funktion 3', cv: 37, def: 16 },
					{ key: 'F4', desc: 'Funktion 4', cv: 38, def: 32 },
					{ key: 'F5', desc: 'Funktion 5', cv: 39, def: 0 },
					{ key: 'F6', desc: 'Funktion 6', cv: 40, def: 0 },
					{ key: 'F7', desc: 'Funktion 7', cv: 41, def: 0 },
					{ key: 'F8', desc: 'Funktion 8', cv: 42, def: 0 },
					{ key: 'F9', desc: 'Funktion 9', cv: 43, def: 0 },
					{ key: 'F10', desc: 'Funktion 10', cv: 44, def: 0 },
					{ key: 'F11', desc: 'Funktion 11', cv: 45, def: 0 },
					{ key: 'F12', desc: 'Funktion 12', cv: 46, def: 0 }
				];
				const dccOutLabels = ['LV', 'LH', 'A1', 'A2', 'A3', 'A4', 'A5', 'A6'];
				const cv29Val = (dv[29] !== undefined) ? dv[29] : 14;
				const canReadDcc = selCaps.dccPomRead;
				const canWriteDcc = selCaps.dccPomWrite;
				const dccMapTableRows = nmraMapRows.map(function (row) {
					const curVal = (dv[row.cv] !== undefined) ? dv[row.cv] : row.def;
					const chips = dccOutLabels.map(function (lbl, bit) {
						const on = (curVal & (1 << bit)) !== 0;
						return '<button type="button" class="rc-mfx-out-bit' + (on ? ' active' : '') + '" data-dccmap-cv="' + row.cv + '" data-dccmap-bit="' + bit + '"' + (canWriteDcc ? '' : ' disabled') + '>' + lbl + '</button>';
					}).join('');
					return '<tr>'
						+ '<td class="rc-mfxmap-col-fn">' + row.key + '<div class="rc-mfxmap-col-cv">CV ' + row.cv + '</div></td>'
						+ '<td style="font-size:12px;color:var(--rc-text-muted);">' + escapeHtml(row.desc) + '</td>'
						+ '<td><div class="rc-mfx-out-row"><div class="rc-mfx-out-bits">' + chips + '</div><span class="rc-mfx-out-dec" id="rc-dccmap-dec-' + row.cv + '">' + curVal + '</span><input type="hidden" id="rc-dccmap-val-' + row.cv + '" value="' + curVal + '"></div></td>'
						+ '<td class="rc-mfxmap-col-act"><button type="button" class="rc-cv-btn write rc-mfxmap-write-btn" data-dccmap-write="' + row.cv + '"' + (canWriteDcc ? '' : ' disabled') + '>' + escapeHtml(t('cvWrite')) + '</button></td>'
						+ '</tr>';
				}).join('');
				bodyHtml = [
					'<div class="rc-card">',
					'  <div class="rc-card-head-row">',
					'    <h2 class="rc-card-title">Lok-Decoder (DCC PoM · Desktop)</h2>',
					'    <span class="rc-prog-badge safe">&#10003; 100 % Lokspezifisch (DCC #' + selLoco.address + ' · Adress-CVs gesperrt)</span>',
					'  </div>',
					'  <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;margin-bottom:10px;">',
					'    <select id="rc-mfxmap-loco" class="rc-select" style="flex:1;min-width:220px;">' + selOpts + '</select>',
					'    <div class="rc-cv-fmt-seg">',
					'      <button type="button" class="rc-cv-fmt-btn' + (prof === 'nmra' ? ' active' : '') + '" data-dccprof="nmra">Standard / ESU</button>',
					'      <button type="button" class="rc-cv-fmt-btn' + (prof === 'zimo' ? ' active' : '') + '" data-dccprof="zimo">Zimo</button>',
					'      <button type="button" class="rc-cv-fmt-btn' + (prof === 'tams' ? ' active' : '') + '" data-dccprof="tams">Tams</button>',
					'    </div>',
					'    <button type="button" id="rc-dccdec-read" class="rc-btn-primary" style="width:auto;white-space:nowrap;"' + (canReadDcc ? '' : ' disabled') + '>' + rcIcon('search') + ' Aus Decoder lesen (RailCom)</button>',
					'  </div>',
					(!canReadDcc
						? '  <div class="rc-prog-alert warn" style="margin-bottom:8px;"><strong>Auslesen blockiert:</strong> Zentrale unterstützt kein <strong>RailCom (PoM-Read)</strong>. Schreiben per <strong>DCC PoM</strong> für Lok #' + selLoco.address + ' ist 100 % lokspezifisch aktiv (Adress-CVs sind gesperrt).</div>'
						: ''),
					(!canWriteDcc
						? '  <div class="rc-prog-alert danger" style="margin-bottom:8px;"><strong>Schreiben blockiert:</strong> Zentrale unterstützt kein lokspezifisches DCC PoM-Schreiben.</div>'
						: ''),
					'  <div id="rc-dccdec-status" class="rc-cv-status">' + escapeHtml(state.dccDec.status || (mfrLabel ? ('Erkannt: ' + mfrLabel) : ('Profil: ' + prof.toUpperCase() + ' · Bereit für lokspezifisches DCC PoM an Adresse #' + selLoco.address + '.'))) + '</div>',
					'</div>',
					'<div class="rc-card">',
					'  <div class="rc-card-head-row"><h2 class="rc-card-title">DCC-Parameter (' + (prof === 'zimo' ? 'Zimo' : (prof === 'tams' ? 'Tams' : 'Standard / NMRA')) + ' · PoM #' + selLoco.address + ')</h2>' + (mfrLabel ? ('<span style="font-size:12px;color:var(--rc-text-muted);">' + escapeHtml(mfrLabel) + '</span>') : '') + '</div>',
					'  <div class="rc-mfxmap-params">',
					dccParams.map(function (p) {
						const curV = (dv[p.cv] !== undefined) ? String(dv[p.cv]) : '';
						return '<div class="rc-mfxmap-param-row">'
							+ '<div class="rc-mfxmap-param-head"><span class="rc-mfxmap-param-title">' + escapeHtml(p.label) + '</span><span class="rc-mfxmap-param-cv">CV ' + p.cv + '</span></div>'
							+ '<div class="rc-mfxmap-param-ctrl">'
							+ '<input type="number" class="rc-cv-input rc-mfxmap-param-input" id="rc-dccp-val-' + p.cv + '" min="0" max="255" placeholder="—" value="' + curV + '"' + (canWriteDcc ? '' : ' disabled') + '>'
							+ '<button type="button" class="rc-cv-btn write rc-mfxmap-write-btn" data-dccp-write="' + p.cv + '"' + (canWriteDcc ? '' : ' disabled') + '>' + escapeHtml(t('cvWrite')) + '</button>'
							+ '</div>'
							+ '</div>';
					}).join(''),
					'  </div>',
					'</div>',
					'<div class="rc-card">',
					'  <div class="rc-card-head-row"><h2 class="rc-card-title">Konfiguration (CV 29 · Adress-Bit geschützt)</h2><span class="rc-mfxmap-param-cv">Aktuell: ' + (dv[29] !== undefined ? ('DEC ' + dv[29] + ' · 0x' + dv[29].toString(16).toUpperCase().padStart(2, '0')) : 'nicht gelesen') + '</span></div>',
					'  <div class="rc-dcc-cv29-grid">',
					'    <label class="rc-dcc-cv29-opt"><input type="checkbox" id="rc-dcc-cv29-b0"' + ((cv29Val & 1) ? ' checked' : '') + '><span>Bit 0: Fahrtrichtung invers</span></label>',
					'    <label class="rc-dcc-cv29-opt"><input type="checkbox" id="rc-dcc-cv29-b1"' + ((cv29Val & 2) ? ' checked' : '') + '><span>Bit 1: 28 / 128 Fahrstufen</span></label>',
					'    <label class="rc-dcc-cv29-opt"><input type="checkbox" id="rc-dcc-cv29-b2"' + ((cv29Val & 4) ? ' checked' : '') + '><span>Bit 2: Analogbetrieb erlauben</span></label>',
					'    <label class="rc-dcc-cv29-opt"><input type="checkbox" id="rc-dcc-cv29-b3"' + ((cv29Val & 8) ? ' checked' : '') + '><span>Bit 3: RailCom aktivieren</span></label>',
					'  </div>',
					'  <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;margin-top:10px;">',
					'    <span style="font-size:11px;color:var(--rc-text-muted);">Bit 5 (kurze/lange Adresse) wird automatisch beibehalten und nie verändert.</span>',
					'    <button type="button" id="rc-dcc-cv29-write" class="rc-cv-btn write rc-mfxmap-write-btn"' + (canWriteDcc ? '' : ' disabled') + '>CV 29 schreiben</button>',
					'  </div>',
					'</div>',
					'<div class="rc-card">',
					'  <div class="rc-card-head-row"><h2 class="rc-card-title">NMRA Funktionsmapping-Tabelle (CV 33–46 · Tams / Zimo / Standard)</h2><span style="font-size:12px;color:var(--rc-text-muted);">Direkt per PoM schreibbar</span></div>',
					'  <div class="rc-mfxmap-table-wrap"><table class="rc-mfxmap-table"><colgroup><col style="width:82px;"><col style="width:150px;"><col><col style="width:104px;"></colgroup><thead><tr><th>Taste</th><th>Beschreibung</th><th>Ausgänge (LV · LH · A1–A6)</th><th style="text-align:right;">Aktion</th></tr></thead><tbody>' + dccMapTableRows + '</tbody></table></div>',
					'</div>'
				].join('\n');
			} else {
				bodyHtml = [
					'<div class="rc-card">',
					'  <div class="rc-card-head-row">',
					'    <h2 class="rc-card-title">Lok-Decoder (Desktop)</h2>',
					'    <span class="rc-prog-alert danger" style="margin:0;padding:4px 10px;font-size:11px;">&#9940; Nicht lokspezifisch – blockiert</span>',
					'  </div>',
					(allSingleLocos.length === 0
						? '<div style="color:var(--rc-text-muted);font-size:13px;">Keine Loks in RailControl angelegt.</div>'
						: [
							'  <div style="display:flex;gap:8px;align-items:center;margin-bottom:10px;">',
							'    <select id="rc-mfxmap-loco" class="rc-select" style="flex:1;">' + selOpts + '</select>',
							'  </div>',
							'  <div class="rc-prog-alert danger"><strong>&#9940; Lesen &amp; Schreiben blockiert:</strong> Das Protokoll <strong>' + escapeHtml(selProto || 'MM') + '</strong> unterstützt kein 100 % lokspezifisches Programmieren auf dem Hauptgleis. Um nicht versehentlich andere Loks auf der Anlage umzuprogrammieren, ist diese Lok hier gesperrt.</div>'
						].join('\n')),
					'</div>'
				].join('\n');
			}
		} else {
			const isDeskCv = isDesktopOrTablet();
			if (!isDeskCv) {
				state.cv.mode = 2; // Smartphone: ausschliesslich lokspezifisches PoM (Hauptgleis)
			}
			const onlineLocos = state.locos.filter(function (l) { return !l.isMultipleUnit && l.mfxOnline === 1; });
			const isBroadcastMode = isDeskCv && (state.cv.mode === 1 || state.cv.mode === 4);
			const progTooMany = isBroadcastMode && onlineLocos.length > 1;
			const progNeedsConfirm = isBroadcastMode && !progTooMany && !state.cv.singleLocoConfirmed;
			const progBlocked = progTooMany || progNeedsConfirm;
			const cvCaps = getControlCapabilities(getDefaultControlId(state.slots.left));
			const pomReadBlocked = (state.cv.mode === 2 && !cvCaps.dccPomRead);
			const pomWriteBlocked = (state.cv.mode === 2 && !cvCaps.dccPomWrite);
			const visibleStdCvs = (state.cv.mode === 2)
				? (isDeskCv
					? STANDARD_CVS.filter(function (it) { return it.cv !== 1; })
					: STANDARD_CVS.filter(function (it) { return it.cv === 2 || it.cv === 3 || it.cv === 4 || it.cv === 5; }))
				: STANDARD_CVS;
			let safetyBannerHtml = '';
			if (progTooMany) {
				const names = onlineLocos.map(function (l) { return l.name; }).join(', ');
				safetyBannerHtml = '<div class="rc-prog-alert danger"><strong>' + escapeHtml(L('Programmiergleis komplett gesperrt:', 'Programming track locked:', 'Vía de programación bloqueada:')) + '</strong> '
					+ escapeHtml(L('Es sind aktuell ', 'Currently ', 'Actualmente hay ')) + '<strong>' + onlineLocos.length + ' ' + escapeHtml(L('Loks', 'locos', 'locomotoras')) + '</strong> '
					+ escapeHtml(L('auf dem Gleis erkannt', 'detected on the track', 'detectadas en la vía')) + ' (' + escapeHtml(names) + '). '
					+ escapeHtml(L('Bitte andere Loks vom Gleis nehmen oder PoM / Lok-Decoder nutzen.', 'Please remove other locos or use PoM / Loco Decoder.', 'Retira las demás locomotoras o usa PoM / Decodificador.')) + '</div>';
			} else if (isBroadcastMode) {
				safetyBannerHtml = '<div class="rc-prog-alert warn">'
					+ '<div><strong>' + escapeHtml(L('Programmiergleis (nicht lokspezifisch):', 'Programming track (not loco-specific):', 'Vía de programación (no específica):')) + '</strong> ' + escapeHtml(L('Änderungen betreffen alle Loks auf dem Gleis! Lesen & Schreiben bleiben gesperrt, bis bestätigt ist:', 'Changes affect ALL locos on the track! Read & Write stay locked until confirmed:', '¡Los cambios afectan a TODAS las locomotoras! Lectura y escritura bloqueadas hasta confirmar:')) + '</div>'
					+ '<label class="rc-prog-confirm"><input type="checkbox" id="rc-cv-single-confirm"' + (state.cv.singleLocoConfirmed ? ' checked' : '') + '><span>' + escapeHtml(L('Ich bestätige: Es steht wirklich NUR EINE Lok auf dem Gleis.', 'I confirm: ONLY ONE loco is on the track.', 'Confirmo: SOLO hay UNA locomotora en la vía.')) + '</span></label>'
					+ '</div>';
			} else {
				safetyBannerHtml = '<div class="rc-prog-alert safe"><strong>' + escapeHtml(L('100 % Lokspezifisch (PoM Hauptgleis):', '100% Loco-specific (PoM Main Track):', '100% Específico (PoM vía principal):')) + '</strong> '
					+ escapeHtml(L('Nur Lok #' + state.cv.address + ' wird angepasst (Fahrverhalten · keine Adress-Änderung).', 'Only loco #' + state.cv.address + ' is modified (driving CVs · no address change).', 'Solo se modifica la loco #' + state.cv.address + ' (conducción · sin cambio de dirección).'))
					+ (pomReadBlocked ? (' <span style="color:#fde68a;">(' + escapeHtml(L('Auslesen gesperrt: Zentrale ohne RailCom', 'Read disabled: central without RailCom', 'Lectura desactivada: central sin RailCom')) + ')</span>') : (' (' + escapeHtml(L('RailCom-Lesen aktiv', 'RailCom read active', 'Lectura RailCom activa')) + ')'))
					+ '</div>';
			}

			const cvFmt = state.cv.format || 'dec';
			function fmtCvVal(v) {
				if (v === undefined || v === null || v === '') return '';
				const n = Math.max(0, Math.min(255, parseInt(v, 10) || 0));
				if (cvFmt === 'hex') return n.toString(16).toUpperCase().padStart(2, '0');
				return String(n);
			}
			const curManVal = Math.max(0, Math.min(255, parseInt(state.cv.manualVal, 10) || 0));
			const curHexStr = '0x' + curManVal.toString(16).toUpperCase().padStart(2, '0');
			const bitsGridHtml = '<div class="rc-cv-bits-grid">'
				+ [7, 6, 5, 4, 3, 2, 1, 0].map(function (bit) {
					const mask = 1 << bit;
					const isOn = (curManVal & mask) !== 0;
					return '<button type="button" class="rc-cv-bit-btn' + (isOn ? ' active' : '') + '" data-cvbit="' + bit + '"' + (progBlocked ? ' disabled' : '') + '>'
						+ '<span class="rc-cv-bit-nr">B' + bit + '</span>'
						+ '<span class="rc-cv-bit-val">' + (isOn ? '1' : '0') + '</span>'
						+ '<span class="rc-cv-bit-w">' + mask + '</span>'
						+ '</button>';
				}).join('')
				+ '</div>';

			bodyHtml = [
				'<div class="rc-card rc-cv-window">',
				'  <div class="rc-card-head-row">',
				'    <h2 class="rc-card-title">' + escapeHtml(t('cvTitle')) + '</h2>',
				'    <div style="display:flex;align-items:center;gap:8px;">',
				'      <div class="rc-cv-fmt-seg">',
				'        <button type="button" class="rc-cv-fmt-btn' + (cvFmt === 'dec' ? ' active' : '') + '" data-cvfmt="dec">DEC</button>',
				'        <button type="button" class="rc-cv-fmt-btn' + (cvFmt === 'hex' ? ' active' : '') + '" data-cvfmt="hex">HEX</button>',
				'        <button type="button" class="rc-cv-fmt-btn' + (cvFmt === 'bits' ? ' active' : '') + '" data-cvfmt="bits">BITS</button>',
				'      </div>',
				'      <button type="button" class="rc-cv-btn" data-popup="program">' + escapeHtml(t('btnNativeProg')) + '</button>',
				'    </div>',
				'  </div>',
				(isDeskCv
					? [
						'  <div class="rc-proto-grid">',
						'    <button type="button" class="rc-proto-btn' + (state.cv.mode === 1 ? ' active' : '') + '" data-cvmode="1">' + escapeHtml(t('cvModeDcc')) + '</button>',
						'    <button type="button" class="rc-proto-btn' + (state.cv.mode === 2 ? ' active' : '') + '" data-cvmode="2">' + escapeHtml(t('cvModePom')) + '</button>',
						'    <button type="button" class="rc-proto-btn' + (state.cv.mode === 4 ? ' active' : '') + '" data-cvmode="4">' + escapeHtml(t('cvModeMm')) + '</button>',
						'  </div>'
					].join('\n')
					: ''),
				'  ' + safetyBannerHtml,
				(!isDeskCv
					? '  <div style="margin-bottom:10px;"><div class="rc-section-label">' + escapeHtml(t('cvPomAddr')) + '</div><input type="number" id="rc-cv-pom-addr" class="rc-input" inputmode="numeric" min="1" max="10239" value="' + state.cv.address + '"></div>'
					: ''),
				'  <div class="rc-cv-split">',
				'    <div class="rc-cv-col">',
				'      <div class="rc-section-label">' + escapeHtml(isDeskCv ? t('cvQuickLabel') : 'Fahrverhalten (PoM Hauptgleis)') + '</div>',
				'      <div id="rc-cv-quick-list">' + visibleStdCvs.map(function (item) {
					const rawV = state.cv.values[item.cv];
					const dispV = fmtCvVal(rawV);
					const canRead = ((state.cv.mode === 1 && !progBlocked) || (state.cv.mode === 2 && !pomReadBlocked));
					const canWrite = (!progBlocked && !pomWriteBlocked);
					return '<div class="rc-cv-row rc-cv-row-compact">'
						+ '<button type="button" class="rc-cv-info rc-cv-pick" data-cv-pick="' + item.cv + '" title="In Editor übernehmen"><div class="rc-cv-num">CV ' + item.cv + '</div><div class="rc-cv-desc">' + escapeHtml(cvNames[item.cv] || '') + '</div></button>'
						+ '<input type="' + (cvFmt === 'hex' ? 'text' : 'number') + '" class="rc-cv-input" id="rc-cv-val-' + item.cv + '" placeholder="—" value="' + dispV + '"' + (canWrite ? '' : ' disabled') + '>'
						+ '<button type="button" class="rc-cv-btn" data-cv-read="' + item.cv + '"' + (canRead ? '' : ' disabled') + '>' + escapeHtml(t('cvRead')) + '</button>'
						+ '<button type="button" class="rc-cv-btn write" data-cv-write="' + item.cv + '"' + (canWrite ? '' : ' disabled') + '>' + escapeHtml(t('cvWrite')) + '</button>'
						+ '</div>';
				}).join('') + '</div>',
				'    </div>',
				(isDeskCv
					? [
						'    <div class="rc-cv-col">',
						(state.cv.mode === 2
							? '      <div style="margin-bottom:8px;"><div class="rc-section-label">' + escapeHtml(t('cvPomAddr')) + '</div><input type="number" id="rc-cv-pom-addr" class="rc-input" inputmode="numeric" min="1" max="10239" value="' + state.cv.address + '"></div>'
							: ''),
						'      <div class="rc-section-label">' + escapeHtml(t('cvManualLabel')) + ' <span style="color:#38bdf8;font-weight:700;margin-left:6px;">DEC ' + curManVal + ' · ' + curHexStr + '</span></div>',
						'      <div class="rc-cv-manual-grid">',
						'        <div><div class="rc-cv-desc" style="margin-bottom:4px;">' + escapeHtml(t('cvNumber')) + '</div><input type="number" id="rc-cv-manual-num" class="rc-input" inputmode="numeric" min="1" max="1024" value="' + state.cv.manualCv + '"' + (progBlocked ? ' disabled' : '') + '></div>',
						'        <div><div class="rc-cv-desc" style="margin-bottom:4px;">' + (cvFmt === 'hex' ? 'Wert (Hex 00–FF)' : escapeHtml(t('cvValue'))) + '</div><input type="' + (cvFmt === 'hex' ? 'text' : 'number') + '" id="rc-cv-manual-val" class="rc-input" value="' + fmtCvVal(curManVal) + '"' + (progBlocked ? ' disabled' : '') + '></div>',
						'      </div>',
						'      <div class="rc-section-label" style="margin-top:8px;">Bits (Bit 7 = 128 … Bit 0 = 1)</div>',
						'      ' + bitsGridHtml,
						'      <div class="rc-dir-grid" style="margin-top:10px;margin-bottom:6px;">',
						'        <button type="button" id="rc-cv-manual-read" class="rc-btn-secondary" style="text-align:center;"' + (((state.cv.mode === 1 && !progBlocked) || (state.cv.mode === 2 && !pomReadBlocked)) ? '' : ' disabled') + '>' + escapeHtml(t('cvReadBtn')) + '</button>',
						'        <button type="button" id="rc-cv-manual-write" class="rc-btn-primary"' + ((!progBlocked && !pomWriteBlocked) ? '' : ' disabled') + '>' + escapeHtml(t('cvWriteBtn')) + '</button>',
						'      </div>',
						'      <div id="rc-cv-status" class="rc-cv-status">' + escapeHtml(state.cv.status || t('cvReady')) + '</div>',
						'    </div>'
					].join('\n')
					: '    <div id="rc-cv-status" class="rc-cv-status" style="margin-top:8px;">' + escapeHtml(state.cv.status || t('cvReady')) + '</div>'),
				'  </div>',
				'</div>'
			].join('\n');
		}

		panel.innerHTML = subTabsHtml + '\n' + bodyHtml;
		if (wasLogOpen) {
			const nextLogDetails = document.getElementById('rc-log-details');
			if (nextLogDetails) nextLogDetails.open = true;
		}

		panel.querySelectorAll('[data-moretab]').forEach(function (btn) {
			btn.addEventListener('click', function () {
				state.moreTab = btn.getAttribute('data-moretab') || 'overview';
				if (state.moreTab === 'mfxmap' && state.mfxMap.locoId > 0) {
					fetchMfxConfig(state.mfxMap.locoId, false);
				}
				renderMorePane();
			});
		});

		function parseJsonFromHtml(text) {
			const s = text.indexOf('{');
			const e = text.lastIndexOf('}');
			if (s === -1 || e === -1 || e < s) return null;
			try { return JSON.parse(text.slice(s, e + 1)); } catch (err) { return null; }
		}

		function fetchMfxConfig(locoId, keepPolling) {
			if (!locoId) return;
			fetch('/?cmd=mfxconfigget&loco=' + locoId, { cache: 'no-store' })
				.then(function (r) { return r.text(); })
				.then(function (text) {
					const data = parseJsonFromHtml(text);
					if (!data || !data.ok) return;
					state.mfxMap.data = data;
					if (data.status) state.mfxMap.status = data.status;
					if (state.moreTab === 'mfxmap') renderMorePane();
					if ((keepPolling || data.reading) && state.moreTab === 'mfxmap') {
						if (state.mfxMap.pollTimer) clearTimeout(state.mfxMap.pollTimer);
						state.mfxMap.pollTimer = setTimeout(function () { fetchMfxConfig(locoId, data.reading); }, 1000);
					}
				})
				.catch(function () {});
		}

		function writeMfxCvValue(locoId, cvNum, cvIdx, val) {
			return fetch('/?cmd=mfxconfigwrite&loco=' + locoId + '&cv=' + cvNum + '&index=' + cvIdx + '&value=' + val, { cache: 'no-store' })
				.then(function (r) { return r.text(); })
				.then(function (text) { return parseJsonFromHtml(text); });
		}

		const mfxMapLocoSel = document.getElementById('rc-mfxmap-loco');
		if (mfxMapLocoSel) {
			mfxMapLocoSel.addEventListener('change', function () {
				state.mfxMap.locoId = parseInt(mfxMapLocoSel.value, 10) || 0;
				state.mfxMap.data = null;
				state.mfxMap.status = '';
				const chosen = state.locos.find(function (l) { return !l.isMultipleUnit && l.id === state.mfxMap.locoId; });
				if (chosen && chosen.protocolName === 'mfx') {
					fetchMfxConfig(state.mfxMap.locoId, false);
				} else if (chosen && chosen.protocolName === 'DCC') {
					state.dccDec = { locoId: chosen.id, values: {}, status: '', reading: false };
				}
				renderMorePane();
			});
		}

		const dccDecReadBtn = document.getElementById('rc-dccdec-read');
		if (dccDecReadBtn) {
			dccDecReadBtn.addEventListener('click', function () {
				const l = state.locos.find(function (x) { return !x.isMultipleUnit && x.id === state.mfxMap.locoId; });
				if (!l || l.protocolName !== 'DCC') return;
				const cid = l.controlId || getDefaultControlId(state.slots.left);
				if (!cid || !getControlCapabilities(cid).dccPomRead) return;
				const cvsToRead = [8, 7, 2, 3, 4, 5, 6, 29, 63];
				state.dccDec.reading = true;
				state.dccDec.status = 'Lese DCC-Decoder #' + l.address + ' per RailCom (PoM)…';
				const stEl = document.getElementById('rc-dccdec-status');
				if (stEl) stEl.textContent = state.dccDec.status;
				cvsToRead.forEach(function (cvNum, idx) {
					setTimeout(function () {
						sendCmd('/?cmd=programread&control=' + cid + '&mode=2&address=' + l.address + '&cv=' + cvNum);
						if (idx === cvsToRead.length - 1) {
							setTimeout(function () {
								state.dccDec.reading = false;
								state.dccDec.status = 'RailCom-Auslesen für DCC #' + l.address + ' abgeschlossen.';
								if (state.moreTab === 'mfxmap') renderMorePane();
							}, 800);
						}
					}, idx * 320);
				});
			});
		}

		function showWriteToast(msg, isErr) {
			pushModernNotification(isErr ? 'e' : 'i', msg);
		}

		function markWriteBtn(btn, rowEl, ok, toastMsg) {
			if (btn) {
				if (!btn._origText) btn._origText = btn.textContent;
				btn.disabled = false;
				btn.classList.remove('rc-write-btn-ok', 'rc-write-btn-err');
				btn.classList.add(ok ? 'rc-write-btn-ok' : 'rc-write-btn-err');
				btn.textContent = ok ? '✓ Gespeichert' : 'Fehler';
				if (btn._resetTimer) clearTimeout(btn._resetTimer);
				btn._resetTimer = setTimeout(function () {
					btn.classList.remove('rc-write-btn-ok', 'rc-write-btn-err');
					btn.textContent = btn._origText || t('cvWrite');
				}, 2400);
			}
			if (rowEl && ok) {
				rowEl.classList.add('rc-write-row-ok');
				setTimeout(function () { rowEl.classList.remove('rc-write-row-ok'); }, 1800);
			}
			if (toastMsg) showWriteToast(toastMsg, !ok);
		}

		panel.querySelectorAll('[data-dccprof]').forEach(function (btn) {
			btn.addEventListener('click', function () {
				state.dccDec.profile = btn.getAttribute('data-dccprof') || 'nmra';
				renderMorePane();
			});
		});

		panel.querySelectorAll('[data-dccmap-bit]').forEach(function (btn) {
			btn.addEventListener('click', function () {
				const cvNum = parseInt(btn.getAttribute('data-dccmap-cv'), 10);
				const bit = parseInt(btn.getAttribute('data-dccmap-bit'), 10);
				const hidden = document.getElementById('rc-dccmap-val-' + cvNum);
				if (!hidden) return;
				const cur = Math.max(0, Math.min(255, parseInt(hidden.value, 10) || 0));
				const next = cur ^ (1 << bit);
				hidden.value = String(next);
				btn.classList.toggle('active', (next & (1 << bit)) !== 0);
				const decEl = document.getElementById('rc-dccmap-dec-' + cvNum);
				if (decEl) decEl.textContent = String(next);
				state.dccDec.values[cvNum] = next;
			});
		});

		panel.querySelectorAll('[data-dccmap-write]').forEach(function (btn) {
			btn.addEventListener('click', function () {
				const cvNum = parseInt(btn.getAttribute('data-dccmap-write'), 10);
				const l = state.locos.find(function (x) { return !x.isMultipleUnit && x.id === state.mfxMap.locoId; });
				if (!l || l.protocolName !== 'DCC') return;
				const cid = l.controlId || getDefaultControlId(state.slots.left);
				if (!cid || !getControlCapabilities(cid).dccPomWrite) return;
				const hidden = document.getElementById('rc-dccmap-val-' + cvNum);
				const val = Math.max(0, Math.min(255, parseInt(hidden ? hidden.value : '0', 10) || 0));
				state.dccDec.values[cvNum] = val;
				state.dccDec.status = '✓ CV ' + cvNum + ' = ' + val + ' per DCC PoM an Lok #' + l.address + ' gesendet.';
				const stEl = document.getElementById('rc-dccdec-status');
				if (stEl) stEl.textContent = state.dccDec.status;
				sendCmd('/?cmd=programwrite&control=' + cid + '&mode=2&address=' + l.address + '&cv=' + cvNum + '&value=' + val);
				markWriteBtn(btn, btn.closest('tr'), true, '✓ CV ' + cvNum + ' = ' + val + ' geschrieben (DCC #' + l.address + ')');
			});
		});

		panel.querySelectorAll('[data-dccp-write]').forEach(function (btn) {
			btn.addEventListener('click', function () {
				const cvNum = parseInt(btn.getAttribute('data-dccp-write'), 10);
				const l = state.locos.find(function (x) { return !x.isMultipleUnit && x.id === state.mfxMap.locoId; });
				if (!l || l.protocolName !== 'DCC') return;
				const cid = l.controlId || getDefaultControlId(state.slots.left);
				if (!cid || !getControlCapabilities(cid).dccPomWrite) return;
				const inp = document.getElementById('rc-dccp-val-' + cvNum);
				if (!inp || inp.value === '') return;
				const val = Math.max(0, Math.min(255, parseInt(inp.value, 10) || 0));
				inp.value = String(val);
				state.dccDec.values[cvNum] = val;
				state.dccDec.status = '✓ CV ' + cvNum + ' = ' + val + ' per DCC PoM an Lok #' + l.address + ' gesendet.';
				const stEl = document.getElementById('rc-dccdec-status');
				if (stEl) stEl.textContent = state.dccDec.status;
				sendCmd('/?cmd=programwrite&control=' + cid + '&mode=2&address=' + l.address + '&cv=' + cvNum + '&value=' + val);
				markWriteBtn(btn, btn.closest('.rc-mfxmap-param-row'), true, '✓ CV ' + cvNum + ' = ' + val + ' geschrieben (DCC #' + l.address + ')');
			});
		});

		const dccCv29Btn = document.getElementById('rc-dcc-cv29-write');
		if (dccCv29Btn) {
			dccCv29Btn.addEventListener('click', function () {
				const l = state.locos.find(function (x) { return !x.isMultipleUnit && x.id === state.mfxMap.locoId; });
				if (!l || l.protocolName !== 'DCC') return;
				const cid = l.controlId || getDefaultControlId(state.slots.left);
				if (!cid || !getControlCapabilities(cid).dccPomWrite) return;
				const prev = (state.dccDec.values[29] !== undefined) ? state.dccDec.values[29] : (l.address > 127 ? 32 : 0);
				let next = prev & ~0x0F;
				if (document.getElementById('rc-dcc-cv29-b0') && document.getElementById('rc-dcc-cv29-b0').checked) next |= 1;
				if (document.getElementById('rc-dcc-cv29-b1') && document.getElementById('rc-dcc-cv29-b1').checked) next |= 2;
				if (document.getElementById('rc-dcc-cv29-b2') && document.getElementById('rc-dcc-cv29-b2').checked) next |= 4;
				if (document.getElementById('rc-dcc-cv29-b3') && document.getElementById('rc-dcc-cv29-b3').checked) next |= 8;
				state.dccDec.values[29] = next;
				state.dccDec.status = '✓ CV 29 = ' + next + ' (0x' + next.toString(16).toUpperCase().padStart(2, '0') + ') per PoM an Lok #' + l.address + ' gesendet (Adress-Bit geschützt).';
				const stEl = document.getElementById('rc-dccdec-status');
				if (stEl) stEl.textContent = state.dccDec.status;
				sendCmd('/?cmd=programwrite&control=' + cid + '&mode=2&address=' + l.address + '&cv=29&value=' + next);
				markWriteBtn(dccCv29Btn, null, true, '✓ CV 29 = ' + next + ' geschrieben (DCC #' + l.address + ')');
			});
		}

		panel.querySelectorAll('.rc-mfxmap-param-row, .rc-mfxmap-table tr').forEach(function (row) {
			const writeBtn = row.querySelector('.rc-mfxmap-write-btn, .rc-cv-btn.write');
			if (!writeBtn) return;
			row.querySelectorAll('input, select').forEach(function (ctrl) {
				ctrl.addEventListener('input', function () { writeBtn.classList.add('is-dirty'); });
				ctrl.addEventListener('change', function () { writeBtn.classList.add('is-dirty'); });
			});
			row.querySelectorAll('.rc-mfx-out-bit').forEach(function (bitBtn) {
				bitBtn.addEventListener('click', function () { writeBtn.classList.add('is-dirty'); });
			});
			writeBtn.addEventListener('click', function () { writeBtn.classList.remove('is-dirty'); });
		});

		const mfxMapReadBtn = document.getElementById('rc-mfxmap-read');
		if (mfxMapReadBtn) {
			mfxMapReadBtn.addEventListener('click', function () {
				const lid = state.mfxMap.locoId;
				if (!lid) return;
				state.mfxMap.status = 'Lese mfx-Decoder aus…';
				renderMorePane();
				fetch('/?cmd=mfxconfigread&loco=' + lid, { cache: 'no-store' })
					.then(function (r) { return r.text(); })
					.then(function (text) {
						const res = parseJsonFromHtml(text);
						if (!res || !res.ok) {
							state.mfxMap.status = 'Fehler: ' + ((res && res.error) || 'Gleisspannung eingeschaltet?');
							renderMorePane();
							return;
						}
						setTimeout(function () { fetchMfxConfig(lid, true); }, 1200);
					})
					.catch(function () {});
			});
		}

		const mfxNameWriteBtn = document.getElementById('rc-mfx-name-write');
		if (mfxNameWriteBtn) {
			mfxNameWriteBtn.addEventListener('click', function () {
				const inp = document.getElementById('rc-mfx-name-input');
				const stEl = document.getElementById('rc-mfxmap-status');
				if (!inp) return;
				const cvNum = parseInt(mfxNameWriteBtn.getAttribute('data-cv'), 10);
				if (!(cvNum > 0)) return;
				const rawName = String(inp.value || '').replace(/[^\x20-\x7E]/g, '').trim().slice(0, 16);
				if (!rawName) {
					state.mfxMap.status = 'Bitte einen gültigen Loknamen (1–16 ASCII-Zeichen) eingeben.';
					if (stEl) stEl.textContent = state.mfxMap.status;
					return;
				}
				inp.value = rawName;
				const oldName = String((state.mfxMap.data && state.mfxMap.data.name) || '');
				const bytes = [];
				for (let i = 0; i < 16; i++) {
					const ch = i < rawName.length ? rawName.charCodeAt(i) : 0;
					const oldCh = i < oldName.length ? oldName.charCodeAt(i) : -1;
					if (i >= rawName.length || ch !== oldCh) {
						bytes.push({ idx: i + 1, val: ch, isClear: i >= rawName.length });
					}
				}
				if (bytes.length === 0) {
					state.mfxMap.status = 'Lokname im Decoder ist bereits identisch.';
					if (stEl) stEl.textContent = state.mfxMap.status;
					return;
				}
				if (!mfxNameWriteBtn._origText) mfxNameWriteBtn._origText = mfxNameWriteBtn.textContent;
				mfxNameWriteBtn.disabled = true;
				let done = 0;
				let verified = 0;
				let failed = 0;
				let useSpacePad = false;
				function writeNextByte() {
					if (done >= bytes.length) {
						mfxNameWriteBtn.disabled = false;
						if (failed === 0) {
							if (state.mfxMap.data) state.mfxMap.data.name = rawName;
							mfxNameWriteBtn.textContent = '✓ Gespeichert';
							state.mfxMap.status = '✓ Lokname „' + rawName + '“ im mfx-Decoder gespeichert & verifiziert (' + verified + '/' + bytes.length + ' Bytes).';
							showWriteToast('✓ mfx-Lokname gespeichert', false);
							refreshUiStatus();
						} else {
							mfxNameWriteBtn.textContent = '! Prüfen';
							state.mfxMap.status = '! Lokname teilweise geschrieben (' + verified + ' ok, ' + failed + ' Abweichung/Timeout).';
							showWriteToast('! mfx-Lokname: Abweichung/Timeout', true);
						}
						if (stEl) stEl.textContent = state.mfxMap.status;
						setTimeout(function () { mfxNameWriteBtn.textContent = mfxNameWriteBtn._origText || t('cvWrite'); }, 2600);
						return;
					}
					const b = bytes[done];
					const valToWrite = (b.isClear && useSpacePad) ? 0x20 : b.val;
					mfxNameWriteBtn.textContent = (done + 1) + '/' + bytes.length + '…';
					state.mfxMap.status = 'Schreibe Lokname-Byte ' + (done + 1) + '/' + bytes.length + ' (CV ' + cvNum + '[' + b.idx + '])…';
					if (stEl) stEl.textContent = state.mfxMap.status;
					fetch('/?cmd=mfxconfigwrite&loco=' + encodeURIComponent(state.mfxMap.locoId) + '&cv=' + cvNum + '&index=' + b.idx + '&value=' + valToWrite + '&verify=1', { cache: 'no-store' })
						.then(function (r) { return r.text(); })
						.then(function (txt) {
							const res = parseJsonFromHtml(txt);
							if (res && res.verified) {
								verified++;
								done++;
								writeNextByte();
							} else if (b.isClear && !useSpacePad && valToWrite === 0) {
								// Some decoders (e.g. ESU LokPilot/LokSound M4) reject 0x00 in name CVs; fall back to ASCII space (0x20).
								useSpacePad = true;
								writeNextByte();
							} else {
								failed++;
								done++;
								writeNextByte();
							}
						})
						.catch(function () {
							failed++;
							done++;
							writeNextByte();
						});
				}
				writeNextByte();
			});
		}

		panel.querySelectorAll('[data-mfxp-write]').forEach(function (btn) {
			btn.addEventListener('click', function () {
				const pi = btn.getAttribute('data-mfxp-write');
				const cvNum = parseInt(btn.getAttribute('data-cv'), 10);
				const cvIdx = parseInt(btn.getAttribute('data-idx'), 10);
				const inp = document.getElementById('rc-mfxp-val-' + pi);
				if (!inp) return;
				const val = Math.max(0, Math.min(255, parseInt(inp.value, 10) || 0));
				inp.value = String(val);
				if (!btn._origText) btn._origText = btn.textContent;
				btn.disabled = true;
				btn.textContent = 'Prüfe…';
				state.mfxMap.status = 'Schreibe & prüfe CV ' + cvNum + '[' + cvIdx + '] = ' + val + '…';
				const stEl = document.getElementById('rc-mfxmap-status');
				if (stEl) stEl.textContent = state.mfxMap.status;
				writeMfxCvValue(state.mfxMap.locoId, cvNum, cvIdx, val).then(function (res) {
					const verified = !!(res && res.ok && res.verified);
					const mismatch = !!(res && res.ok && res.mismatch);
					const timeout = !!(res && res.ok && res.timeout);
					if (verified) {
						state.mfxMap.status = '✓ Verifiziert: CV ' + cvNum + '[' + cvIdx + '] = ' + val + ' vom mfx-Decoder bestätigt.';
						if (stEl) stEl.textContent = state.mfxMap.status;
						markWriteBtn(btn, btn.closest('.rc-mfxmap-param-row'), true, state.mfxMap.status);
						btn.textContent = '✓ Verifiziert';
					} else if (mismatch) {
						state.mfxMap.status = '! Abweichung: CV ' + cvNum + '[' + cvIdx + '] geschrieben=' + val + ', Decoder meldet ' + res.actual + ' (evtl. schreibgeschützt).';
						if (stEl) stEl.textContent = state.mfxMap.status;
						markWriteBtn(btn, btn.closest('.rc-mfxmap-param-row'), false, state.mfxMap.status);
						btn.textContent = '! Ist ' + res.actual;
					} else if (timeout) {
						state.mfxMap.status = '✕ Keine Antwort vom mfx-Decoder bei Rücklese-Prüfung (CV ' + cvNum + '[' + cvIdx + ']).';
						if (stEl) stEl.textContent = state.mfxMap.status;
						markWriteBtn(btn, btn.closest('.rc-mfxmap-param-row'), false, state.mfxMap.status);
						btn.textContent = '✕ Keine Antw.';
					} else {
						const ok = !!(res && res.ok);
						state.mfxMap.status = ok
							? ('✓ CV ' + cvNum + '[' + cvIdx + '] = ' + val + ' gesendet.')
							: ('Fehler: ' + ((res && res.error) || 'Schreiben fehlgeschlagen'));
						if (stEl) stEl.textContent = state.mfxMap.status;
						markWriteBtn(btn, btn.closest('.rc-mfxmap-param-row'), ok, state.mfxMap.status);
					}
				}).catch(function () {
					markWriteBtn(btn, btn.closest('.rc-mfxmap-param-row'), false, 'Fehler beim Schreiben von CV ' + cvNum);
				});
			});
		});

		panel.querySelectorAll('[data-mfxoutview]').forEach(function (btn) {
			btn.addEventListener('click', function () {
				state.mfxMap.outView = btn.getAttribute('data-mfxoutview') || 'both';
				renderMorePane();
			});
		});

		panel.querySelectorAll('[data-mfxout-bit]').forEach(function (btn) {
			btn.addEventListener('click', function () {
				const fnNr = parseInt(btn.getAttribute('data-mfxout-fn'), 10);
				const dirKey = btn.getAttribute('data-mfxout-dir');
				const byteIdx = parseInt(btn.getAttribute('data-mfxout-idx'), 10) || 1;
				const bit = parseInt(btn.getAttribute('data-mfxout-bit'), 10);
				const hidden = document.getElementById('rc-mfx-' + dirKey + byteIdx + '-' + fnNr);
				if (!hidden) return;
				const cur = Math.max(0, Math.min(255, parseInt(hidden.value, 10) || 0));
				const next = cur ^ (1 << bit);
				hidden.value = String(next);
				btn.classList.toggle('active', (next & (1 << bit)) !== 0);
				const decEl = document.getElementById('rc-mfx-' + dirKey + byteIdx + 'dec-' + fnNr);
				if (decEl) decEl.textContent = String(next);
				const cfg = state.mfxMap.data;
				if (cfg && cfg.mappings) {
					const m = cfg.mappings.find(function (x) { return x.nr === fnNr; });
					if (m) {
						m[dirKey + byteIdx] = next;
					}
				}
			});
		});

		panel.querySelectorAll('[data-mfxmap-save]').forEach(function (btn) {
			btn.addEventListener('click', function () {
				const nr = parseInt(btn.getAttribute('data-mfxmap-save'), 10);
				const cfg = state.mfxMap.data;
				if (!cfg || !cfg.mappings) return;
				const m = cfg.mappings.find(function (x) { return x.nr === nr; });
				if (!m) return;
				const typeSel = document.getElementById('rc-mfx-type-' + nr);
				const symSel = document.getElementById('rc-mfx-sym-' + nr);
				const isMoment = typeSel && typeSel.value === '1';
				const symParts = (symSel ? symSel.value : (m.symbol1 + ',' + m.symbol2)).split(',');
				const s1 = Math.max(0, Math.min(255, parseInt(symParts[0], 10) || 0));
				const s2 = Math.max(0, Math.min(255, parseInt(symParts[1], 10) || 0));
				const writes = [];
				if (m.symbolCv > 0) {
					const b1 = (isMoment ? 0x80 : 0) | (m.group & 0x7F);
					writes.push({ cv: m.symbolCv, idx: 1, val: b1 });
					writes.push({ cv: m.symbolCv, idx: 2, val: s1 });
					writes.push({ cv: m.symbolCv, idx: 3, val: s2 });
				}
				[1, 2, 3].forEach(function (bi) {
					const fEl = document.getElementById('rc-mfx-fwd' + bi + '-' + nr);
					if (fEl && m.forwardCv > 0) {
						writes.push({ cv: m.forwardCv, idx: bi, val: Math.max(0, Math.min(255, parseInt(fEl.value, 10) || 0)) });
					}
					const rEl = document.getElementById('rc-mfx-rev' + bi + '-' + nr);
					if (rEl && m.reverseCv > 0) {
						writes.push({ cv: m.reverseCv, idx: bi, val: Math.max(0, Math.min(255, parseInt(rEl.value, 10) || 0)) });
					}
				});
				const stEl = document.getElementById('rc-mfxmap-status');
				if (!btn._origText) btn._origText = btn.textContent;
				btn.disabled = true;
				btn.textContent = 'Prüfe…';
				state.mfxMap.status = 'Schreibe & prüfe F' + nr + ' (' + writes.length + ' CVs)…';
				if (stEl) stEl.textContent = state.mfxMap.status;
				let verifiedCount = 0;
				let mismatchCount = 0;
				let timeoutCount = 0;
				let errCount = 0;
				let chain = Promise.resolve();
				writes.forEach(function (w) {
					chain = chain.then(function () {
						return writeMfxCvValue(state.mfxMap.locoId, w.cv, w.idx, w.val).then(function (res) {
							if (!res || !res.ok) errCount++;
							else if (res.verified) verifiedCount++;
							else if (res.mismatch) mismatchCount++;
							else if (res.timeout) timeoutCount++;
						}).catch(function () { errCount++; });
					});
				});
				chain.then(function () {
					const allVerified = (verifiedCount === writes.length && writes.length > 0);
					if (allVerified) {
						state.mfxMap.status = '✓ Verifiziert: F' + nr + ' (' + verifiedCount + '/' + writes.length + ' CVs) vom mfx-Decoder bestätigt.';
						if (stEl) stEl.textContent = state.mfxMap.status;
						markWriteBtn(btn, btn.closest('tr'), true, state.mfxMap.status);
						btn.textContent = '✓ Verifiziert';
						refreshUiStatus();
					} else if (mismatchCount > 0) {
						state.mfxMap.status = '! F' + nr + ': ' + verifiedCount + ' verifiziert, ' + mismatchCount + ' Abweichung(en) vom Decoder gemeldet.';
						if (stEl) stEl.textContent = state.mfxMap.status;
						markWriteBtn(btn, btn.closest('tr'), false, state.mfxMap.status);
						btn.textContent = '! Abweichung';
					} else if (timeoutCount > 0) {
						state.mfxMap.status = '✕ F' + nr + ': Keine Antwort bei ' + timeoutCount + '/' + writes.length + ' CV-Prüfungen.';
						if (stEl) stEl.textContent = state.mfxMap.status;
						markWriteBtn(btn, btn.closest('tr'), false, state.mfxMap.status);
						btn.textContent = '✕ Keine Antw.';
					} else {
						state.mfxMap.status = 'Fehler beim Schreiben von F' + nr + '.';
						if (stEl) stEl.textContent = state.mfxMap.status;
						markWriteBtn(btn, btn.closest('tr'), false, state.mfxMap.status);
					}
				});
			});
		});

		panel.querySelectorAll('[data-mfxhw-save]').forEach(function (btn) {
			btn.addEventListener('click', function () {
				const nr = parseInt(btn.getAttribute('data-mfxhw-save'), 10);
				const cfg = state.mfxMap.data;
				if (!cfg || !Array.isArray(cfg.hardwareOutputs)) return;
				const ho = cfg.hardwareOutputs.find(function (x) { return x.nr === nr; });
				if (!ho || !ho.cv) return;
				const modeVal = Math.max(0, Math.min(255, parseInt((document.getElementById('rc-mfxhw-mode-' + nr) || {}).value, 10) || 0));
				const intVal = Math.max(0, Math.min(255, parseInt((document.getElementById('rc-mfxhw-int-' + nr) || {}).value, 10) || 0));
				const perVal = Math.max(0, Math.min(255, parseInt((document.getElementById('rc-mfxhw-per-' + nr) || {}).value, 10) || 0));
				const writes = [
					{ cv: ho.cv, idx: ho.modeIdx || 1, val: modeVal },
					{ cv: ho.cv, idx: ho.intensityIdx || 2, val: intVal },
					{ cv: ho.cv, idx: ho.periodIdx || 3, val: perVal }
				];
				const stEl = document.getElementById('rc-mfxmap-status');
				if (!btn._origText) btn._origText = btn.textContent;
				btn.disabled = true;
				btn.textContent = 'Prüfe…';
				let verifiedCount = 0;
				let chain = Promise.resolve();
				writes.forEach(function (w) {
					chain = chain.then(function () {
						return writeMfxCvValue(state.mfxMap.locoId, w.cv, w.idx, w.val).then(function (res) {
							if (res && res.ok && res.verified) verifiedCount++;
						}).catch(function () {});
					});
				});
				chain.then(function () {
					ho.mode = modeVal; ho.intensity = intVal; ho.period = perVal;
					const ok = verifiedCount === writes.length;
					state.mfxMap.status = ok
						? ('✓ Ausgang CV ' + ho.cv + ' (Modus ' + modeVal + ', Helligkeit ' + intVal + ', Periode ' + perVal + ') verifiziert.')
						: ('Ausgang CV ' + ho.cv + ': ' + verifiedCount + '/' + writes.length + ' Werte verifiziert.');
					if (stEl) stEl.textContent = state.mfxMap.status;
					markWriteBtn(btn, btn.closest('tr'), ok, state.mfxMap.status);
					btn.textContent = ok ? '✓ OK' : '! Prüfen';
				});
			});
		});

		panel.querySelectorAll('[data-msd3-add-toggle]').forEach(function (btn) {
			btn.addEventListener('click', function () {
				const fn = parseInt(btn.getAttribute('data-msd3-add-toggle'), 10);
				state.mfxMap.msd3AddForFn = (state.mfxMap.msd3AddForFn === fn) ? null : fn;
				renderMorePane();
			});
		});
		panel.querySelectorAll('[data-msd3-add-save]').forEach(function (btn) {
			btn.addEventListener('click', function () {
				const fn = parseInt(btn.getAttribute('data-msd3-add-save'), 10);
				const cfg = state.mfxMap.data;
				if (!cfg || !Array.isArray(cfg.msd3Mappings)) return;
				const freeRule = cfg.msd3Mappings.find(function (r) { return r.trigger === 255 && r.event === 255; });
				const stEl = document.getElementById('rc-mfxmap-status');
				if (!freeRule) {
					state.mfxMap.status = '✕ Alle 80 mSD3-Mapping-Zeilen sind bereits belegt.';
					if (stEl) stEl.textContent = state.mfxMap.status;
					return;
				}
				const condVal = Math.max(0, Math.min(255, parseInt((document.getElementById('rc-msd3-add-cond-' + fn) || {}).value, 10) || 0));
				const evtVal = Math.max(0, Math.min(255, parseInt((document.getElementById('rc-msd3-add-evt-' + fn) || {}).value, 10) || 0));
				btn.disabled = true;
				btn.textContent = 'Prüfe…';
				const writes = [
					{ cv: freeRule.cv, idx: freeRule.idx, val: fn },
					{ cv: freeRule.cv, idx: freeRule.idx + 1, val: condVal },
					{ cv: freeRule.cv, idx: freeRule.idx + 2, val: evtVal }
				];
				let okCnt = 0;
				let chain = Promise.resolve();
				writes.forEach(function (w) {
					chain = chain.then(function () {
						return writeMfxCvValue(state.mfxMap.locoId, w.cv, w.idx, w.val).then(function (res) {
							if (res && res.ok && res.verified) okCnt++;
						}).catch(function () {});
					});
				});
				chain.then(function () {
					freeRule.trigger = fn; freeRule.cond = condVal; freeRule.event = evtVal;
					state.mfxMap.msd3AddForFn = null;
					state.mfxMap.status = (okCnt === 3)
						? ('✓ F' + fn + ' erweitert (freie Zeile #' + (freeRule.row + 1) + ', CV ' + freeRule.cv + '[' + freeRule.idx + ']) & verifiziert.')
						: ('F' + fn + ' geschrieben (' + okCnt + '/3 Bytes verifiziert).');
					renderMorePane();
				});
			});
		});
		panel.querySelectorAll('[data-msd3-del-row]').forEach(function (btn) {
			btn.addEventListener('click', function () {
				const row = parseInt(btn.getAttribute('data-msd3-del-row'), 10);
				const cfg = state.mfxMap.data;
				if (!cfg || !Array.isArray(cfg.msd3Mappings)) return;
				const r = cfg.msd3Mappings.find(function (x) { return x.row === row; });
				if (!r || !r.cv) return;
				btn.disabled = true;
				const writes = [
					{ cv: r.cv, idx: r.idx, val: 255 },
					{ cv: r.cv, idx: r.idx + 1, val: 0 },
					{ cv: r.cv, idx: r.idx + 2, val: 255 }
				];
				let okCnt = 0;
				let chain = Promise.resolve();
				writes.forEach(function (w) {
					chain = chain.then(function () {
						return writeMfxCvValue(state.mfxMap.locoId, w.cv, w.idx, w.val).then(function (res) {
							if (res && res.ok && res.verified) okCnt++;
						}).catch(function () {});
					});
				});
				chain.then(function () {
					r.trigger = 255; r.cond = 0; r.event = 255;
					state.mfxMap.status = (okCnt === 3)
						? ('✓ Zeile #' + (row + 1) + ' entfernt (freigegeben) & verifiziert.')
						: ('Zeile #' + (row + 1) + ' freigegeben (' + okCnt + '/3 verifiziert).');
					renderMorePane();
				});
			});
		});

		const msd3ToggleAllBtn = document.getElementById('rc-msd3-toggle-all');
		if (msd3ToggleAllBtn) {
			msd3ToggleAllBtn.addEventListener('click', function () {
				state.mfxMap.msd3ShowAll = !state.mfxMap.msd3ShowAll;
				renderMorePane();
			});
		}
		panel.querySelectorAll('[data-msd3-fnfilter]').forEach(function (btn) {
			btn.addEventListener('click', function () {
				const v = btn.getAttribute('data-msd3-fnfilter');
				state.mfxMap.msd3ShowAll = false;
				state.mfxMap.msd3FilterFn = (v === 'all') ? null : parseInt(v, 10);
				renderMorePane();
			});
		});
		panel.querySelectorAll('[data-msd3-evtsel]').forEach(function (sel) {
			sel.addEventListener('change', function () {
				const row = sel.getAttribute('data-msd3-evtsel');
				const num = document.getElementById('rc-msd3-evtnum-' + row);
				if (num) num.value = sel.value;
			});
		});
		panel.querySelectorAll('[data-msd3-save]').forEach(function (btn) {
			btn.addEventListener('click', function () {
				const row = parseInt(btn.getAttribute('data-msd3-save'), 10);
				const cfg = state.mfxMap.data;
				if (!cfg || !Array.isArray(cfg.msd3Mappings)) return;
				const r = cfg.msd3Mappings.find(function (x) { return x.row === row; });
				if (!r || !r.cv) return;
				const trigVal = Math.max(0, Math.min(255, parseInt((document.getElementById('rc-msd3-trig-' + row) || {}).value, 10) || 0));
				const condVal = Math.max(0, Math.min(255, parseInt((document.getElementById('rc-msd3-cond-' + row) || {}).value, 10) || 0));
				const evtVal = Math.max(0, Math.min(255, parseInt((document.getElementById('rc-msd3-evtnum-' + row) || {}).value, 10) || 0));
				const writes = [
					{ cv: r.cv, idx: r.idx, val: trigVal },
					{ cv: r.cv, idx: r.idx + 1, val: condVal },
					{ cv: r.cv, idx: r.idx + 2, val: evtVal }
				];
				const stEl = document.getElementById('rc-mfxmap-status');
				if (!btn._origText) btn._origText = btn.textContent;
				btn.disabled = true;
				btn.textContent = 'Prüfe…';
				let verifiedCount = 0;
				let chain = Promise.resolve();
				writes.forEach(function (w) {
					chain = chain.then(function () {
						return writeMfxCvValue(state.mfxMap.locoId, w.cv, w.idx, w.val).then(function (res) {
							if (res && res.ok && res.verified) verifiedCount++;
						}).catch(function () {});
					});
				});
				chain.then(function () {
					r.trigger = trigVal; r.cond = condVal; r.event = evtVal;
					const ok = verifiedCount === writes.length;
					state.mfxMap.status = ok
						? ('✓ mSD3 Zeile #' + (row + 1) + ' (CV ' + r.cv + '[' + r.idx + '..' + (r.idx + 2) + ']) verifiziert.')
						: ('mSD3 Zeile #' + (row + 1) + ': ' + verifiedCount + '/' + writes.length + ' Bytes verifiziert.');
					if (stEl) stEl.textContent = state.mfxMap.status;
					markWriteBtn(btn, btn.closest('tr'), ok, state.mfxMap.status);
					btn.textContent = ok ? '✓ OK' : '! Prüfen';
				});
			});
		});
		panel.querySelectorAll('[data-mfxsnd-save]').forEach(function (btn) {
			btn.addEventListener('click', function () {
				const nr = parseInt(btn.getAttribute('data-mfxsnd-save'), 10);
				const cfg = state.mfxMap.data;
				if (!cfg || !Array.isArray(cfg.soundSlots)) return;
				const ss = cfg.soundSlots.find(function (x) { return x.nr === nr; });
				if (!ss || !ss.cv) return;
				const vol = Math.max(0, Math.min(255, parseInt((document.getElementById('rc-mfxsnd-vol-' + nr) || {}).value, 10) || 0));
				if (!btn._origText) btn._origText = btn.textContent;
				btn.disabled = true;
				btn.textContent = 'Prüfe…';
				writeMfxCvValue(state.mfxMap.locoId, ss.cv, 3, vol).then(function (res) {
					ss.volume = vol;
					const ok = !!(res && res.ok && res.verified);
					state.mfxMap.status = ok ? ('✓ Sound ' + nr + ' Lautstärke ' + vol + ' verifiziert.') : ('Sound ' + nr + ' geschrieben.');
					const stEl = document.getElementById('rc-mfxmap-status');
					if (stEl) stEl.textContent = state.mfxMap.status;
					markWriteBtn(btn, btn.closest('.rc-mfx-param'), ok, state.mfxMap.status);
					btn.textContent = ok ? '✓ OK' : '! Prüfen';
				}).catch(function () {
					btn.disabled = false;
					btn.textContent = btn._origText;
				});
			});
		});

		const dccRecheckBtn = document.getElementById('rc-dccmap-recheck');
		if (dccRecheckBtn) {
			dccRecheckBtn.addEventListener('click', function () {
				dccRecheckBtn.disabled = true;
				dccRecheckBtn.textContent = 'Prüfe Gleis…';
				fetch('/?cmd=mfxverify').catch(function () {});
				setTimeout(function () {
					fetchMfxConfig(state.mfxMap.locoId);
				}, 2500);
			});
		}
		const dccConfirmCb = document.getElementById('rc-dccmap-confirm');
		if (dccConfirmCb) {
			dccConfirmCb.addEventListener('change', function () {
				state.dccMap.confirm = !!dccConfirmCb.checked;
				renderMorePane();
			});
		}
		const dccTypeSel = document.getElementById('rc-dccmap-type');
		if (dccTypeSel) {
			dccTypeSel.addEventListener('change', function () {
				state.dccMap.type = dccTypeSel.value === 'esu' ? 'esu' : 'msd3';
				const maxR = state.dccMap.type === 'esu' ? 71 : 79;
				if (state.dccMap.row > maxR) state.dccMap.row = 0;
				renderMorePane();
			});
		}
		const dccRowInp = document.getElementById('rc-dccmap-row');
		if (dccRowInp) {
			dccRowInp.addEventListener('change', function () {
				const maxR = state.dccMap.type === 'esu' ? 71 : 79;
				state.dccMap.row = Math.max(0, Math.min(maxR, parseInt(dccRowInp.value, 10) || 0));
				renderMorePane();
			});
		}
		const msd3TrigSel = document.getElementById('rc-dccmap-msd3-trig');
		const msd3TrigNum = document.getElementById('rc-dccmap-msd3-trig-num');
		if (msd3TrigSel && msd3TrigNum) {
			msd3TrigSel.addEventListener('change', function () { state.dccMap.msd3.trigger = parseInt(msd3TrigSel.value, 10) || 0; msd3TrigNum.value = String(state.dccMap.msd3.trigger); });
			msd3TrigNum.addEventListener('input', function () { state.dccMap.msd3.trigger = Math.max(0, Math.min(255, parseInt(msd3TrigNum.value, 10) || 0)); });
		}
		const msd3CondSel = document.getElementById('rc-dccmap-msd3-cond');
		const msd3CondNum = document.getElementById('rc-dccmap-msd3-cond-num');
		if (msd3CondSel && msd3CondNum) {
			msd3CondSel.addEventListener('change', function () { state.dccMap.msd3.cond = parseInt(msd3CondSel.value, 10) || 0; msd3CondNum.value = String(state.dccMap.msd3.cond); });
			msd3CondNum.addEventListener('input', function () { state.dccMap.msd3.cond = Math.max(0, Math.min(255, parseInt(msd3CondNum.value, 10) || 0)); });
		}
		const msd3EvtInp = document.getElementById('rc-dccmap-msd3-evt');
		if (msd3EvtInp) {
			msd3EvtInp.addEventListener('input', function () { state.dccMap.msd3.event = Math.max(0, Math.min(255, parseInt(msd3EvtInp.value, 10) || 0)); });
		}
		['ctrlA', 'ctrlB', 'ctrlC', 'soundP'].forEach(function (k) {
			const el = document.getElementById('rc-dccmap-esu-' + k);
			if (el) el.addEventListener('input', function () { state.dccMap.esu[k] = Math.max(0, Math.min(255, parseInt(el.value, 10) || 0)); });
		});
		panel.querySelectorAll('[data-esubit]').forEach(function (btn) {
			btn.addEventListener('click', function () {
				const field = btn.getAttribute('data-esubit');
				const bit = parseInt(btn.getAttribute('data-bit'), 10);
				state.dccMap.esu[field] = ((state.dccMap.esu[field] || 0) ^ (1 << bit)) & 0xFF;
				renderMorePane();
			});
		});
		const dccReadBtn = document.getElementById('rc-dccmap-read');
		if (dccReadBtn) {
			dccReadBtn.addEventListener('click', function () {
				const dm = state.dccMap;
				dm.busy = true;
				dm.status = 'Lese DCC-Mapping-Zeile ' + dm.row + ' (' + dm.type.toUpperCase() + ')…';
				renderMorePane();
				fetch('/?cmd=dccmappingread&loco=' + encodeURIComponent(state.mfxMap.locoId) + '&type=' + encodeURIComponent(dm.type) + '&row=' + encodeURIComponent(dm.row) + '&confirm=1')
					.then(function (r) { return r.json(); })
					.then(function (d) {
						dm.busy = false;
						if (!d || !d.ok) {
							dm.status = (d && d.error) ? ('✕ ' + d.error) : '✕ Fehler beim Lesen.';
							if (d && d.blocked && typeof d.onlineCount === 'number' && state.mfxMap.data) {
								state.mfxMap.data.mfxOnlineCount = d.onlineCount;
							}
						} else if (dm.type === 'msd3') {
							dm.msd3 = { trigger: d.trigger || 0, cond: d.cond || 0, event: d.event || 0, loaded: true };
							dm.status = '✓ Zeile ' + dm.row + ' gelesen (Auslöser=' + d.trigger + ', Bedingung=' + d.cond + ', Ereignis=' + d.event + ').';
						} else {
							dm.esu = { ctrlA: d.ctrlA || 0, ctrlB: d.ctrlB || 0, ctrlC: d.ctrlC || 0, outK: d.outK || 0, outL: d.outL || 0, logicN: d.logicN || 0, soundP: d.soundP || 0, loaded: true };
							dm.status = '✓ ESU Zeile ' + dm.row + ' gelesen (K=' + d.outK + ', L=' + d.outL + ', N=' + d.logicN + ').';
						}
						renderMorePane();
					}).catch(function () {
						dm.busy = false;
						dm.status = '✕ Netzwerkfehler beim DCC-Lesen.';
						renderMorePane();
					});
			});
		}
		const dccWriteBtn = document.getElementById('rc-dccmap-write');
		if (dccWriteBtn) {
			dccWriteBtn.addEventListener('click', function () {
				const dm = state.dccMap;
				dm.busy = true;
				dm.status = 'Schreibe & prüfe DCC-Mapping-Zeile ' + dm.row + '…';
				renderMorePane();
				let url = '/?cmd=dccmappingwrite&loco=' + encodeURIComponent(state.mfxMap.locoId) + '&type=' + encodeURIComponent(dm.type) + '&row=' + encodeURIComponent(dm.row) + '&confirm=1';
				if (dm.type === 'msd3') {
					url += '&trigger=' + encodeURIComponent(dm.msd3.trigger) + '&cond=' + encodeURIComponent(dm.msd3.cond) + '&event=' + encodeURIComponent(dm.msd3.event);
				} else {
					url += '&ctrlA=' + encodeURIComponent(dm.esu.ctrlA) + '&ctrlB=' + encodeURIComponent(dm.esu.ctrlB) + '&ctrlC=' + encodeURIComponent(dm.esu.ctrlC)
						+ '&outK=' + encodeURIComponent(dm.esu.outK) + '&outL=' + encodeURIComponent(dm.esu.outL) + '&logicN=' + encodeURIComponent(dm.esu.logicN) + '&soundP=' + encodeURIComponent(dm.esu.soundP);
				}
				fetch(url)
					.then(function (r) { return r.json(); })
					.then(function (d) {
						dm.busy = false;
						if (!d || !d.ok) {
							dm.status = (d && d.error) ? ('✕ ' + d.error) : '✕ Fehler beim Schreiben.';
							if (d && d.blocked && typeof d.onlineCount === 'number' && state.mfxMap.data) {
								state.mfxMap.data.mfxOnlineCount = d.onlineCount;
							}
						} else {
							dm.status = d.verified
								? ('✓ Zeile ' + dm.row + ' geschrieben & verifiziert!')
								: ('! Zeile ' + dm.row + ' geschrieben, aber Rücklese-Prüfung nicht vollständig bestätigt.');
						}
						renderMorePane();
					}).catch(function () {
						dm.busy = false;
						dm.status = '✕ Netzwerkfehler beim DCC-Schreiben.';
						renderMorePane();
					});
			});
		}

		const mfxExportBtn = document.getElementById('rc-mfxmap-export');
		if (mfxExportBtn) {
			mfxExportBtn.addEventListener('click', function () {
				const cfg = state.mfxMap.data;
				if (!cfg || !cfg.cached) return;
				const profile = {
					format: 'railcontrol-mfx-profile',
					version: 1,
					exportedAt: new Date().toISOString(),
					locoName: cfg.name || ('mfx_' + cfg.sid),
					manufacturer: cfg.manufacturer,
					product: cfg.product,
					mappingVersion: cfg.mappingVersion || 1,
					params: {
						accel: cfg.accel,
						brake: cfg.brake,
						vmin: cfg.vmin,
						vmax: cfg.vmax,
						trimFwd: cfg.trimFwd,
						trimRev: cfg.trimRev,
						volume: cfg.volume
					},
					mappings: (cfg.mappings || []).map(function (m) {
						return {
							nr: m.nr,
							moment: !!m.moment,
							group: m.group || 0,
							symbol1: m.symbol1 || 0,
							symbol2: m.symbol2 || 0,
							fwd1: m.fwd1 || 0,
							fwd2: m.fwd2 || 0,
							fwd3: m.fwd3 || 0,
							rev1: m.rev1 || 0,
							rev2: m.rev2 || 0,
							rev3: m.rev3 || 0
						};
					})
				};
				const safeName = String(profile.locoName || 'mfx-decoder').replace(/[^a-zA-Z0-9_-]+/g, '_');
				const blob = new Blob([JSON.stringify(profile, null, 2) + '\n'], { type: 'application/json;charset=utf-8' });
				const url = URL.createObjectURL(blob);
				const a = document.createElement('a');
				a.href = url;
				a.download = safeName + '.mfx-profile.json';
				document.body.appendChild(a);
				a.click();
				setTimeout(function () { a.remove(); URL.revokeObjectURL(url); }, 300);
				const stEl = document.getElementById('rc-mfxmap-status');
				state.mfxMap.status = '✓ mfx-Profil „' + safeName + '.mfx-profile.json“ gesichert.';
				if (stEl) stEl.textContent = state.mfxMap.status;
				showWriteToast('✓ mfx-Profil gesichert', false);
			});
		}

		const mfxImportBtn = document.getElementById('rc-mfxmap-import');
		const mfxImportFile = document.getElementById('rc-mfxmap-import-file');
		if (mfxImportBtn && mfxImportFile) {
			mfxImportBtn.addEventListener('click', function () { mfxImportFile.click(); });
			mfxImportFile.addEventListener('change', function () {
				const file = mfxImportFile.files && mfxImportFile.files[0];
				if (!file) return;
				const cfg = state.mfxMap.data;
				const stEl = document.getElementById('rc-mfxmap-status');
				if (!cfg || !cfg.cached) {
					if (stEl) stEl.textContent = 'Bitte Ziel-Decoder zuerst auslesen, bevor ein Profil geschrieben wird.';
					mfxImportFile.value = '';
					return;
				}
				const reader = new FileReader();
				reader.onload = function () {
					let prof = null;
					try { prof = JSON.parse(String(reader.result || '')); } catch (e) { prof = null; }
					if (!prof || prof.format !== 'railcontrol-mfx-profile') {
						if (stEl) stEl.textContent = 'Ungültige Datei: Kein gültiges RailControl mfx-Profil (.mfx-profile.json).';
						mfxImportFile.value = '';
						return;
					}
					const sameType = (prof.manufacturer === cfg.manufacturer)
						&& (prof.product === cfg.product)
						&& ((prof.mappingVersion || 1) === (cfg.mappingVersion || 1));

					function computeProfileWrites(mode, includeName) {
						const list = [];
						const p = prof.params || {};
						if (includeName && cfg.nameCv > 0 && prof.locoName) {
							const cleanName = String(prof.locoName).replace(/[^\x20-\x7E]/g, '').trim().slice(0, 16);
							const oldName = String(cfg.name || '');
							if (cleanName) {
								for (let i = 0; i < 16; i++) {
									const ch = i < cleanName.length ? cleanName.charCodeAt(i) : 0;
									const oldCh = i < oldName.length ? oldName.charCodeAt(i) : 0;
									if (ch !== oldCh || (i === cleanName.length && cleanName.length < 16 && oldCh !== 0)) {
										list.push({ cv: cfg.nameCv, idx: i + 1, val: ch });
									}
									if (ch === 0) break;
								}
							}
						}
						if (cfg.accelBrakeCv > 0) {
							if (typeof p.accel === 'number' && p.accel !== cfg.accel) list.push({ cv: cfg.accelBrakeCv, idx: 1, val: p.accel });
							if (typeof p.brake === 'number' && p.brake !== cfg.brake) list.push({ cv: cfg.accelBrakeCv, idx: 2, val: p.brake });
						}
						if (cfg.speedCv > 0) {
							if (typeof p.vmin === 'number' && p.vmin !== cfg.vmin) list.push({ cv: cfg.speedCv, idx: 1, val: p.vmin });
							if (typeof p.vmax === 'number' && p.vmax !== cfg.vmax) list.push({ cv: cfg.speedCv, idx: 2, val: p.vmax });
						}
						if (cfg.trimCv > 0) {
							if (typeof p.trimFwd === 'number' && p.trimFwd !== cfg.trimFwd) list.push({ cv: cfg.trimCv, idx: 1, val: p.trimFwd });
							if (typeof p.trimRev === 'number' && p.trimRev !== cfg.trimRev) list.push({ cv: cfg.trimCv, idx: 2, val: p.trimRev });
						}
						if (mode === 'full' && cfg.volumeCv > 0 && typeof p.volume === 'number' && p.volume !== cfg.volume) {
							list.push({ cv: cfg.volumeCv, idx: 1, val: p.volume });
						}
						if (mode === 'active' || mode === 'full') {
							(prof.mappings || []).forEach(function (pm) {
								const isActiveInProf = ((pm.symbol1 || 0) !== 0) || ((pm.symbol2 || 0) !== 0)
									|| ((pm.fwd1 || 0) !== 0) || ((pm.fwd2 || 0) !== 0) || ((pm.fwd3 || 0) !== 0)
									|| ((pm.rev1 || 0) !== 0) || ((pm.rev2 || 0) !== 0) || ((pm.rev3 || 0) !== 0);
								if (mode === 'active' && !isActiveInProf) return;
								const tm = (cfg.mappings || []).find(function (x) { return x.nr === pm.nr; });
								if (!tm) return;
								if (tm.symbolCv > 0) {
									const b1 = (pm.moment ? 0x80 : 0) | ((pm.group || 0) & 0x7F);
									const curB1 = (tm.moment ? 0x80 : 0) | ((tm.group || 0) & 0x7F);
									if (b1 !== curB1) list.push({ cv: tm.symbolCv, idx: 1, val: b1 });
									if ((pm.symbol1 || 0) !== (tm.symbol1 || 0)) list.push({ cv: tm.symbolCv, idx: 2, val: pm.symbol1 || 0 });
									if ((pm.symbol2 || 0) !== (tm.symbol2 || 0)) list.push({ cv: tm.symbolCv, idx: 3, val: pm.symbol2 || 0 });
								}
								if (tm.forwardCv > 0) {
									[1, 2, 3].forEach(function (bi) {
										const nv = pm['fwd' + bi] || 0;
										if (nv !== (tm['fwd' + bi] || 0)) list.push({ cv: tm.forwardCv, idx: bi, val: nv });
									});
								}
								if (tm.reverseCv > 0) {
									[1, 2, 3].forEach(function (bi) {
										const nv = pm['rev' + bi] || 0;
										if (nv !== (tm['rev' + bi] || 0)) list.push({ cv: tm.reverseCv, idx: bi, val: nv });
									});
								}
							});
						}
						return list;
					}

					const oldModal = document.getElementById('rc-mfxprof-modal');
					if (oldModal) oldModal.remove();
					const defMode = sameType ? 'full' : 'active';
					const canCopyName = (cfg.nameCv > 0 && !!(prof.locoName && String(prof.locoName).trim()));
					const overlay = document.createElement('div');
					overlay.id = 'rc-mfxprof-modal';
					overlay.style.cssText = 'position:fixed;inset:0;z-index:2200;background:rgba(0,0,0,0.72);display:flex;align-items:center;justify-content:center;padding:16px;';
					overlay.innerHTML = [
						'<div style="background:var(--rc-surface,#161b22);border:1px solid var(--rc-border,#30363d);border-radius:14px;max-width:520px;width:100%;padding:18px;box-shadow:0 16px 40px rgba(0,0,0,0.6);color:var(--rc-text,#e6edf3);">',
						'  <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">',
						'    <h3 style="margin:0;font-size:16px;">mfx-Profil übertragen</h3>',
						'    <button type="button" id="rc-mfxprof-close" style="background:none;border:none;color:var(--rc-text-muted);font-size:20px;cursor:pointer;padding:2px 6px;">&times;</button>',
						'  </div>',
						'  <div style="font-size:12px;color:var(--rc-text-muted);margin-bottom:10px;line-height:1.5;">',
						'    <div><strong>Quelle:</strong> ' + escapeHtml(prof.locoName || file.name) + ' · Hersteller ' + escapeHtml(String(prof.manufacturer)) + ' · Produkt ' + escapeHtml(String(prof.product)) + ' (Block v' + (prof.mappingVersion || 1) + ')</div>',
						'    <div><strong>Ziel:</strong> ' + escapeHtml(cfg.name || ('#' + cfg.sid)) + ' (#' + cfg.sid + ') · Hersteller ' + escapeHtml(String(cfg.manufacturer)) + ' · Produkt ' + escapeHtml(String(cfg.product)) + ' (Block v' + (cfg.mappingVersion || 1) + ')</div>',
						'  </div>',
						(!sameType ? '  <div class="rc-prog-alert warn" style="margin-bottom:12px;font-size:12px;"><strong>Anderer Decoder-Typ</strong> (z. B. LokPilot &rarr; LokSound): Die Parameter werden automatisch auf die Ziel-CVs gemappt. Bestehende Sound-Tasten bleiben im Modus „Belegte Funktionen“ geschützt.</div>' : ''),
						'  <div style="display:flex;flex-direction:column;gap:8px;margin-bottom:12px;">',
						'    <label style="display:flex;gap:10px;align-items:flex-start;padding:10px;border-radius:10px;border:1px solid var(--rc-border);background:rgba(255,255,255,0.03);cursor:pointer;">',
						'      <input type="radio" name="rc-mfxprof-mode" value="driving" style="margin-top:3px;">',
						'      <span><strong style="display:block;font-size:13px;">Nur Fahreigenschaften</strong><span style="font-size:12px;color:var(--rc-text-muted);">ABV, Bremsen, Vmin/Vmax &amp; Trimmung. Funktionen &amp; Soundprojekt bleiben unangetastet.</span></span>',
						'    </label>',
						'    <label style="display:flex;gap:10px;align-items:flex-start;padding:10px;border-radius:10px;border:1px solid var(--rc-border);background:rgba(255,255,255,0.03);cursor:pointer;">',
						'      <input type="radio" name="rc-mfxprof-mode" value="active"' + (defMode === 'active' ? ' checked' : '') + ' style="margin-top:3px;">',
						'      <span><strong style="display:block;font-size:13px;">Fahreigenschaften + belegte Funktionen</strong><span style="font-size:12px;color:var(--rc-text-muted);">Überträgt nur aktive Tasten aus dem Profil; freie Plätze überschreiben keine vorhandenen Sound-Tasten.</span></span>',
						'    </label>',
						'    <label style="display:flex;gap:10px;align-items:flex-start;padding:10px;border-radius:10px;border:1px solid var(--rc-border);background:rgba(255,255,255,0.03);cursor:pointer;">',
						'      <input type="radio" name="rc-mfxprof-mode" value="full"' + (defMode === 'full' ? ' checked' : '') + ' style="margin-top:3px;">',
						'      <span><strong style="display:block;font-size:13px;">Komplett-Klon (1:1)</strong><span style="font-size:12px;color:var(--rc-text-muted);">Alle Parameter inkl. Lautstärke und alle F-Tasten (inkl. Leeren freier Plätze).</span></span>',
						'    </label>',
						'  </div>',
						(canCopyName
							? '  <label style="display:flex;gap:8px;align-items:center;font-size:12px;margin-bottom:12px;cursor:pointer;"><input type="checkbox" id="rc-mfxprof-name"> Loknamen („' + escapeHtml(String(prof.locoName).trim().slice(0, 16)) + '“) mit übernehmen</label>'
							: ''),
						'  <div id="rc-mfxprof-summary" style="font-size:12px;color:var(--rc-accent,#38bdf8);margin-bottom:14px;"></div>',
						'  <div style="display:flex;justify-content:flex-end;gap:8px;">',
						'    <button type="button" id="rc-mfxprof-cancel" class="rc-cv-btn" style="padding:8px 14px;">Abbrechen</button>',
						'    <button type="button" id="rc-mfxprof-apply" class="rc-btn-primary" style="width:auto;padding:8px 16px;">Jetzt übertragen &amp; verifizieren</button>',
						'  </div>',
						'</div>'
					].join('');
					document.body.appendChild(overlay);

					function getSelMode() {
						const r = overlay.querySelector('input[name="rc-mfxprof-mode"]:checked');
						return r ? r.value : defMode;
					}
					function getCopyName() {
						const cb = overlay.querySelector('#rc-mfxprof-name');
						return !!(cb && cb.checked);
					}
					function updateSummary() {
						const w = computeProfileWrites(getSelMode(), getCopyName());
						const sumEl = overlay.querySelector('#rc-mfxprof-summary');
						const applyBtn = overlay.querySelector('#rc-mfxprof-apply');
						if (sumEl) {
							sumEl.textContent = w.length === 0
								? '✓ Alle gewählten Werte sind bereits identisch (0 CVs zu schreiben).'
								: (w.length + ' abweichende CV-Werte werden geschrieben & einzeln verifiziert.');
						}
						if (applyBtn) applyBtn.disabled = (w.length === 0);
					}
					overlay.querySelectorAll('input[name="rc-mfxprof-mode"], #rc-mfxprof-name').forEach(function (el) {
						el.addEventListener('change', updateSummary);
					});
					updateSummary();

					function closeModal() {
						overlay.remove();
						mfxImportFile.value = '';
					}
					overlay.querySelector('#rc-mfxprof-close').addEventListener('click', closeModal);
					overlay.querySelector('#rc-mfxprof-cancel').addEventListener('click', closeModal);
					overlay.addEventListener('click', function (ev) { if (ev.target === overlay) closeModal(); });

					overlay.querySelector('#rc-mfxprof-apply').addEventListener('click', function () {
						const writes = computeProfileWrites(getSelMode(), getCopyName());
						overlay.remove();
						if (writes.length === 0) {
							mfxImportFile.value = '';
							return;
						}
						mfxImportBtn.disabled = true;
						let done = 0;
						let verified = 0;
						let failed = 0;
						let chain = Promise.resolve();
						writes.forEach(function (w) {
							chain = chain.then(function () {
								if (stEl) stEl.textContent = 'Übertrage Profil: CV ' + (done + 1) + ' / ' + writes.length + ' (CV ' + w.cv + '[' + w.idx + '] = ' + w.val + ')…';
								return writeMfxCvValue(state.mfxMap.locoId, w.cv, w.idx, w.val).then(function (res) {
									done++;
									if (res && res.ok && res.verified) verified++;
									else failed++;
								}).catch(function () { done++; failed++; });
							});
						});
						chain.then(function () {
							mfxImportBtn.disabled = false;
							mfxImportFile.value = '';
							state.mfxMap.status = failed === 0
								? ('✓ Profil übertragen & verifiziert (' + verified + '/' + writes.length + ' CVs).')
								: ('! Profil übertragen: ' + verified + ' verifiziert, ' + failed + ' Abweichung/Timeout.');
							if (stEl) stEl.textContent = state.mfxMap.status;
							showWriteToast(state.mfxMap.status, failed > 0);
							fetchMfxConfig(state.mfxMap.locoId, false);
							refreshUiStatus();
						});
					});
				};
				reader.readAsText(file);
			});
		}

		const qrThumb = document.getElementById('rc-qr-thumb');
		const qrOpenBtn = document.getElementById('rc-qr-open-btn');
		if (qrThumb) qrThumb.addEventListener('click', openQrModal);
		if (qrOpenBtn) qrOpenBtn.addEventListener('click', openQrModal);

		const planXmlExportBtn = document.getElementById('rc-planxml-export-btn');
		if (planXmlExportBtn) {
			planXmlExportBtn.addEventListener('click', function () {
				const stEl = document.getElementById('rc-planxml-status');
				if (stEl) stEl.textContent = 'Exportiere Gleisplan als plan.xml…';
				fetch('/?cmd=planxmlexport', { cache: 'no-store' })
					.then(function (r) { return r.text(); })
					.then(function (text) {
						const s = text.indexOf('<?xml');
						const e = text.lastIndexOf('</plan>');
						if (s === -1 || e === -1) {
							if (stEl) stEl.textContent = 'Fehler beim Exportieren der plan.xml.';
							return;
						}
						const xml = text.slice(s, e + 7) + '\n';
						const blob = new Blob([xml], { type: 'application/xml;charset=utf-8' });
						const url = URL.createObjectURL(blob);
						const a = document.createElement('a');
						a.href = url;
						a.download = 'plan.xml';
						document.body.appendChild(a);
						a.click();
						setTimeout(function () { a.remove(); URL.revokeObjectURL(url); }, 300);
						if (stEl) stEl.textContent = '✓ plan.xml erfolgreich heruntergeladen.';
						showWriteToast('✓ Gleisplan als plan.xml exportiert', false);
					})
					.catch(function () {
						if (stEl) stEl.textContent = 'Fehler beim Export.';
					});
			});
		}

		function parsePlanXmlDoc(raw, fallbackName) {
			const doc = new DOMParser().parseFromString(raw, 'application/xml');
			const planEl = doc.querySelector('plan');
			if (!planEl) return null;
			function oriToRot(ori) {
				const o = String(ori || 'west').toLowerCase();
				if (o === 'north') return 0;
				if (o === 'west') return 1;
				if (o === 'south') return 2;
				if (o === 'east') return 3;
				return 1;
			}
			const title = planEl.getAttribute('title') || String(fallbackName || 'Import').replace(/\.xml$/i, '') || 'Import';
			const zNames = {};
			Array.from(doc.querySelectorAll('zlevel')).forEach(function (zl) {
				const z = parseInt(zl.getAttribute('z') || '0', 10) || 0;
				zNames[z] = zl.getAttribute('title') || ('Ebene ' + (z + 1));
			});
			const tracks = [];
			Array.from(doc.querySelectorAll('tk')).forEach(function (el, idx) {
				const ttypeRaw = (el.getAttribute('type') || 'straight').toLowerCase();
				const ttype = ttypeRaw === 'curve' ? 1
					: (ttypeRaw === 'buffer' ? 2
						: (ttypeRaw === 'bridge' ? 3
							: (ttypeRaw === 'tunnel' ? 4
								: (ttypeRaw === 'tunnelend' ? 5
									: (ttypeRaw === 'connector' ? 6
										: (ttypeRaw === 'crossingleft' ? 7
											: (ttypeRaw === 'crossingright' ? 8
												: (ttypeRaw === 'crossingsym' ? 9
													: (ttypeRaw === 'dcurve' ? 10
														: (ttypeRaw === 'crossing' ? 11
															: (ttypeRaw === 'turntable' ? 12
																: (ttypeRaw === 'transfertable' ? 13 : 0))))))))))));
				const is1x2 = (ttype === 7 || ttype === 8 || ttype === 9);
				tracks.push({
					idx: idx,
					name: el.getAttribute('id') || ('T' + (idx + 1)),
					z: parseInt(el.getAttribute('z') || '0', 10) || 0,
					x: Math.max(0, parseInt(el.getAttribute('x') || '0', 10) || 0),
					y: Math.max(0, parseInt(el.getAttribute('y') || '0', 10) || 0),
					rot: oriToRot(el.getAttribute('ori')),
					ttype: ttype,
					size: (ttype === 12 || ttype === 13) ? 3 : (is1x2 ? 2 : 1)
				});
			});
			Array.from(doc.querySelectorAll('tt')).forEach(function (el, idx) {
				tracks.push({
					idx: tracks.length,
					name: el.getAttribute('id') || ('DS' + (idx + 1)),
					z: parseInt(el.getAttribute('z') || '0', 10) || 0,
					x: Math.max(0, parseInt(el.getAttribute('x') || '0', 10) || 0),
					y: Math.max(0, parseInt(el.getAttribute('y') || '0', 10) || 0),
					rot: 0,
					ttype: 12,
					size: 3
				});
			});
			Array.from(doc.querySelectorAll('seltab')).forEach(function (el, idx) {
				tracks.push({
					idx: tracks.length,
					name: el.getAttribute('id') || ('SB' + (idx + 1)),
					z: parseInt(el.getAttribute('z') || '0', 10) || 0,
					x: Math.max(0, parseInt(el.getAttribute('x') || '0', 10) || 0),
					y: Math.max(0, parseInt(el.getAttribute('y') || '0', 10) || 0),
					rot: 0,
					ttype: 13,
					size: 3
				});
			});
			const switches = Array.from(doc.querySelectorAll('sw')).map(function (el, idx) {
				const st = (el.getAttribute('type') || 'left').toLowerCase();
				const dkwDir = (el.getAttribute('dir') || '').toLowerCase() === 'true';
				const swType = st === 'right' ? 1 : (st === 'threeway' ? 2 : (st === 'dcrossing' ? (dkwDir ? 4 : 3) : 0));
				return {
					idx: idx,
					name: el.getAttribute('id') || ('W' + (idx + 1)),
					z: parseInt(el.getAttribute('z') || '0', 10) || 0,
					x: Math.max(0, parseInt(el.getAttribute('x') || '0', 10) || 0),
					y: Math.max(0, parseInt(el.getAttribute('y') || '0', 10) || 0),
					rot: oriToRot(el.getAttribute('ori')),
					swType: swType,
					addr: Math.max(1, parseInt(el.getAttribute('addr1') || '0', 10) || (idx + 1)),
					prot: (el.getAttribute('prot') || '').toUpperCase() === 'N' ? 5 : 9,
					inv: (el.getAttribute('inv') || '').toLowerCase() === 'true'
				};
			});
			const signals = Array.from(doc.querySelectorAll('sg')).map(function (el, idx) {
				return {
					idx: idx,
					name: el.getAttribute('id') || ('S' + (idx + 1)),
					z: parseInt(el.getAttribute('z') || '0', 10) || 0,
					x: parseInt(el.getAttribute('x') || '0', 10) || 0,
					y: parseInt(el.getAttribute('y') || '0', 10) || 0,
					rot: oriToRot(el.getAttribute('ori')),
					addr: Math.max(1, parseInt(el.getAttribute('addr') || '0', 10) || (idx + 1)),
					prot: (el.getAttribute('prot') || '').toUpperCase() === 'N' ? 5 : 9
				};
			});
			const feedbacks = Array.from(doc.querySelectorAll('fb')).map(function (el, idx) {
				return {
					idx: idx,
					name: el.getAttribute('id') || ('RM' + (idx + 1)),
					z: parseInt(el.getAttribute('z') || '0', 10) || 0,
					x: parseInt(el.getAttribute('x') || '0', 10) || 0,
					y: parseInt(el.getAttribute('y') || '0', 10) || 0,
					rot: oriToRot(el.getAttribute('ori')),
					addr: Math.max(1, parseInt(el.getAttribute('addr') || '0', 10) || (idx + 1))
				};
			});
			const allItems = tracks.concat(switches, signals, feedbacks);
			// Shift per-layer coordinates if an external Rocrail plan.xml uses negative x/y.
			const minByZ = {};
			allItems.forEach(function (item) {
				if (!minByZ[item.z]) minByZ[item.z] = { x: item.x, y: item.y };
				if (item.x < minByZ[item.z].x) minByZ[item.z].x = item.x;
				if (item.y < minByZ[item.z].y) minByZ[item.z].y = item.y;
			});
			allItems.forEach(function (item) {
				const ox = minByZ[item.z].x < 0 ? (1 - minByZ[item.z].x) : 0;
				const oy = minByZ[item.z].y < 0 ? (1 - minByZ[item.z].y) : 0;
				item.x = Math.max(0, item.x + ox);
				item.y = Math.max(0, item.y + oy);
			});
			const usedZs = {};
			allItems.forEach(function (item) { usedZs[item.z] = true; });
			const zList = Object.keys(usedZs).map(function (k) { return parseInt(k, 10); }).sort(function (a, b) { return a - b; });
			return { title: title, zNames: zNames, zList: zList, tracks: tracks, switches: switches, signals: signals, feedbacks: feedbacks };
		}

		function buildPlanPreviewSvg(parsed, activeZ, selectedSwIdx) {
			const edge = 36;
			let maxX = 12;
			let maxY = 6;
			const layerTracks = parsed.tracks.filter(function (t) { return t.z === activeZ; });
			const layerSwitches = parsed.switches.filter(function (s) { return s.z === activeZ; });
			const layerSignals = parsed.signals.filter(function (s) { return s.z === activeZ; });
			const layerFeedbacks = (parsed.feedbacks || []).filter(function (f) { return f.z === activeZ; });
			layerTracks.forEach(function (t) { maxX = Math.max(maxX, t.x + t.size + 1); maxY = Math.max(maxY, t.y + t.size + 1); });
			layerSwitches.forEach(function (s) { maxX = Math.max(maxX, s.x + 2); maxY = Math.max(maxY, s.y + 2); });
			layerFeedbacks.forEach(function (f) { maxX = Math.max(maxX, f.x + 2); maxY = Math.max(maxY, f.y + 2); });
			const W = maxX * edge;
			const H = maxY * edge;
			const parts = [
				'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" height="' + H + '">',
				'<rect width="100%" height="100%" fill="#0b1220"/>',
				'<g stroke="#1e293b" stroke-width="1">'
			];
			for (let gx = 0; gx <= W; gx += edge) parts.push('<line x1="' + gx + '" y1="0" x2="' + gx + '" y2="' + H + '"/>');
			for (let gy = 0; gy <= H; gy += edge) parts.push('<line x1="0" y1="' + gy + '" x2="' + W + '" y2="' + gy + '"/>');
			parts.push('</g>');

			function trackShape(tt) {
				if (tt === 1) return '<polygon fill="#e2e8f0" points="0,21 0,15 21,36 15,36"/>';
				if (tt === 2) return '<polygon fill="#e2e8f0" points="15,5 21,5 21,36 15,36"/><polygon fill="#e2e8f0" points="4,10 4,5 32,5 32,10"/>';
				if (tt === 3) return '<polygon fill="#e2e8f0" points="15,0 21,0 21,36 15,36"/><line x1="7" y1="2" x2="7" y2="34" stroke="#94a3b8" stroke-width="2"/><line x1="29" y1="2" x2="29" y2="34" stroke="#94a3b8" stroke-width="2"/>';
				if (tt === 4 || tt === 5) return '<polygon fill="#94a3b8" points="15,0 21,0 21,36 15,36" opacity="0.65"/>';
				if (tt === 6) return '<polygon fill="#38bdf8" points="15,22 21,22 21,36 15,36"/><polygon fill="#38bdf8" points="18,1 6,22 30,22"/>';
				if (tt === 7) return '<polygon fill="#e2e8f0" points="15,0 21,0 21,36 36,51 36,57 21,42 21,72 15,72 15,36 0,21 0,15 15,30"/>';
				if (tt === 8) return '<polygon fill="#e2e8f0" points="15,0 21,0 21,30 36,15 36,21 21,36 21,72 15,72 15,42 0,57 0,51 15,36"/>';
				if (tt === 9) return '<polygon fill="#e2e8f0" points="36,15 36,21 21,36 36,51 36,57 18,39 0,57 0,51 15,36 0,21 0,15 18,33"/>';
				if (tt === 10) return '<polygon fill="#e2e8f0" points="0,21 0,15 21,36 15,36"/><polygon fill="#e2e8f0" points="15,0 21,0 36,15 36,21"/>';
				if (tt === 11) return '<polygon fill="#e2e8f0" points="15,0 21,0 21,36 15,36"/><polygon fill="#e2e8f0" points="0,15 36,15 36,21 0,21"/>';
				if (tt === 12) return '<circle cx="54" cy="54" r="48" fill="none" stroke="#94a3b8" stroke-width="3"/><circle cx="54" cy="54" r="40" fill="none" stroke="#64748b" stroke-width="1" stroke-dasharray="4,4"/><line x1="54" y1="0" x2="54" y2="8" stroke="#94a3b8" stroke-width="6"/><line x1="100" y1="54" x2="108" y2="54" stroke="#94a3b8" stroke-width="6"/><line x1="54" y1="100" x2="54" y2="108" stroke="#94a3b8" stroke-width="6"/><line x1="0" y1="54" x2="8" y2="54" stroke="#94a3b8" stroke-width="6"/><polygon fill="#e2e8f0" points="51,6 57,6 57,102 51,102"/><rect x="57" y="46" width="8" height="16" fill="#94a3b8"/>';
				if (tt === 13) return '<rect x="22" y="4" width="64" height="100" fill="none" stroke="#94a3b8" stroke-width="2"/><line x1="34" y1="4" x2="34" y2="104" stroke="#94a3b8" stroke-width="2"/><line x1="74" y1="4" x2="74" y2="104" stroke="#94a3b8" stroke-width="2"/><polygon fill="#e2e8f0" points="0,15 22,15 22,21 0,21"/><polygon fill="#e2e8f0" points="0,51 22,51 22,57 0,57"/><polygon fill="#e2e8f0" points="0,87 22,87 22,93 0,93"/><polygon fill="#e2e8f0" points="86,15 108,15 108,21 86,21"/><polygon fill="#e2e8f0" points="86,51 108,51 108,57 86,57"/><polygon fill="#e2e8f0" points="86,87 108,87 108,93 86,93"/><polygon fill="#e2e8f0" points="22,51 86,51 86,57 22,57"/><rect x="46" y="40" width="16" height="11" fill="#94a3b8"/>';
				return '<polygon fill="#e2e8f0" points="15,0 21,0 21,36 15,36"/>';
			}

			function switchShape(st, isSel) {
				const straightCol = isSel ? '#fde047' : '#38bdf8';
				const branchCol = isSel ? '#f59e0b' : '#94a3b8';
				if (st === 1) return '<polygon fill="' + branchCol + '" points="21,30 36,15 36,21 21,36"/><polygon fill="' + straightCol + '" points="15,0 21,0 21,30 15,36"/>';
				if (st === 2) return '<polygon fill="' + branchCol + '" points="0,15 15,30 15,36 0,21"/><polygon fill="' + straightCol + '" points="15,0 21,0 21,36 15,36"/><polygon fill="' + branchCol + '" points="21,30 36,15 36,21 21,36"/>';
				if (st === 3) return '<polygon fill="' + straightCol + '" points="0,15 9,24 9,30 0,21"/><polygon fill="' + straightCol + '" points="15,0 21,0 21,24 15,18"/><polygon fill="' + straightCol + '" points="27,42 36,51 36,57 27,48"/><polygon fill="' + straightCol + '" points="15,48 21,54 21,72 15,72"/><polygon fill="' + branchCol + '" points="3,24 9,30 9,42 15,48 15,54 3,42"/><polygon fill="' + branchCol + '" points="21,18 33,30 33,48 27,42 27,30 21,24"/><polygon fill="' + straightCol + '" points="9,24 15,30 15,18 21,24 21,36 27,42 27,48 21,42 21,54 15,48 15,36 9,30"/>';
				if (st === 4) return '<polygon fill="' + straightCol + '" points="0,51 9,42 9,48 0,57"/><polygon fill="' + straightCol + '" points="15,0 21,0 21,18 15,24"/><polygon fill="' + straightCol + '" points="27,24 36,15 36,21 27,30"/><polygon fill="' + straightCol + '" points="15,54 21,48 21,72 15,72"/><polygon fill="' + branchCol + '" points="3,48 3,30 15,18 15,24 9,30 9,42"/><polygon fill="' + branchCol + '" points="21,48 27,42 27,30 33,24 33,42 21,54"/><polygon fill="' + straightCol + '" points="9,42 15,36 15,24 21,18 21,30 27,24 27,30 21,36 21,48 15,54 15,42 9,48"/>';
				return '<polygon fill="' + branchCol + '" points="0,15 15,30 15,36 0,21"/><polygon fill="' + straightCol + '" points="15,0 21,0 21,36 15,30"/>';
			}

			function buildRectTransform(xCells, yCells, wCells, hCells, rot) {
				const deg = (rot % 4) * 90;
				const cx = (wCells * edge) / 2;
				const cy = (hCells * edge) / 2;
				const isHorizSwap = (wCells !== hCells) && (rot % 2 === 1);
				const tx = xCells * edge + (isHorizSwap ? ((hCells - wCells) * edge) / 2 : 0);
				const ty = yCells * edge - (isHorizSwap ? ((hCells - wCells) * edge) / 2 : 0);
				return 'translate(' + tx + ',' + ty + ')' + (deg ? (' rotate(' + deg + ',' + cx + ',' + cy + ')') : '');
			}

			layerTracks.forEach(function (t) {
				const is1x2 = (t.ttype === 7 || t.ttype === 8 || t.ttype === 9);
				const wC = is1x2 ? 1 : t.size;
				const hC = is1x2 ? 2 : t.size;
				const tf = buildRectTransform(t.x, t.y, wC, hC, t.rot);
				parts.push('<g transform="' + tf + '">' + trackShape(t.ttype) + '</g>');
			});

			layerSignals.forEach(function (sg) {
				const sx = sg.x * edge + 18;
				const sy = sg.y * edge + 18;
				parts.push('<circle cx="' + sx + '" cy="' + sy + '" r="6" fill="#22c55e" stroke="#0f172a" stroke-width="1.5"/>');
			});

			layerFeedbacks.forEach(function (fb) {
				const fx = fb.x * edge + 11;
				const fy = fb.y * edge + 11;
				parts.push('<rect x="' + fx + '" y="' + fy + '" width="14" height="14" rx="3" fill="#f59e0b" stroke="#0f172a" stroke-width="1.5"/>');
			});

			layerSwitches.forEach(function (sw) {
				const isSel = (sw.idx === selectedSwIdx);
				const isDkw = (sw.swType === 3 || sw.swType === 4);
				const x0 = sw.x * edge;
				const y0 = sw.y * edge;
				const wPx = (isDkw && (sw.rot % 2 === 1)) ? 72 : 36;
				const hPx = (isDkw && (sw.rot % 2 === 0)) ? 72 : 36;
				const tf = buildRectTransform(sw.x, sw.y, 1, isDkw ? 2 : 1, sw.rot);
				parts.push('<g class="rc-pi-sw-hit" data-pi-sw="' + sw.idx + '">');
				if (isSel) {
					parts.push('<rect x="' + (x0 - 4) + '" y="' + (y0 - 4) + '" width="' + (wPx + 8) + '" height="' + (hPx + 8) + '" rx="7" fill="rgba(245,158,11,0.22)" stroke="#f59e0b" stroke-width="2.5"/>');
				} else {
					parts.push('<rect x="' + x0 + '" y="' + y0 + '" width="' + wPx + '" height="' + hPx + '" fill="transparent"/>');
				}
				parts.push('<g transform="' + tf + '">' + switchShape(sw.swType, isSel) + '</g>');
				const labelY = Math.max(12, y0 - 6);
				if (isSel) {
					parts.push('<rect x="' + (x0 - 6) + '" y="' + (labelY - 12) + '" width="78" height="16" rx="4" fill="#f59e0b"/>');
					parts.push('<text x="' + (x0 - 2) + '" y="' + labelY + '" fill="#0f172a" font-family="sans-serif" font-size="10" font-weight="800">' + escapeHtml(sw.name) + ' #' + sw.addr + '</text>');
				}
				parts.push('</g>');
			});

			parts.push('</svg>');
			return parts.join('');
		}

		function openPlanXmlImportModal(parsed, stEl, fromPreload, fileInputToClear) {
			if (!parsed || parsed.zList.length === 0) {
				if (stEl) stEl.textContent = 'Keine Gleis-, Weichen- oder Signal-Elemente in der XML gefunden.';
				return;
			}
			const existing = document.getElementById('rc-planimport-modal');
			if (existing) existing.remove();

			let activeZ = parsed.switches.length > 0 ? parsed.switches[0].z : parsed.zList[0];
			let selectedSwIdx = parsed.switches.length > 0 ? parsed.switches[0].idx : -1;

			const backdrop = document.createElement('div');
			backdrop.id = 'rc-planimport-modal';
			backdrop.className = 'rc-modal-backdrop';
			const box = document.createElement('div');
			box.className = 'rc-modal-box rc-planimport-modal';
			backdrop.appendChild(box);
			(document.getElementById('rc-modern-app') || document.body).appendChild(backdrop);

			function closeModal() {
				backdrop.remove();
				if (fileInputToClear) fileInputToClear.value = '';
			}

			const tabsHtml = parsed.zList.map(function (z) {
				return '<button type="button" class="rc-planimport-tab' + (z === activeZ ? ' active' : '') + '" data-pi-z="' + z + '">' + escapeHtml(parsed.zNames[z] || ('Ebene ' + (z + 1))) + '</button>';
			}).join('');

			const rowsHtml = parsed.switches.length > 0
				? parsed.switches.map(function (sw) {
					const lname = parsed.zNames[sw.z] || ('Ebene ' + (sw.z + 1));
					return '<div class="rc-planimport-row' + (sw.idx === selectedSwIdx ? ' active' : '') + '" data-pi-row="' + sw.idx + '">'
						+ '<div class="rc-planimport-row-left">'
						+ '  <span class="rc-planimport-sw-name">' + escapeHtml(sw.name) + '</span>'
						+ '  <span class="rc-planimport-layer-badge">' + escapeHtml(lname) + '</span>'
						+ '  <select data-pi-type="' + sw.idx + '">'
						+ '    <option value="0"' + (sw.swType === 0 ? ' selected' : '') + '>Linksweiche</option>'
						+ '    <option value="1"' + (sw.swType === 1 ? ' selected' : '') + '>Rechtsweiche</option>'
						+ '    <option value="2"' + (sw.swType === 2 ? ' selected' : '') + '>Dreiwegweiche</option>'
						+ '    <option value="3"' + (sw.swType === 3 ? ' selected' : '') + '>DKW links</option>'
						+ '    <option value="4"' + (sw.swType === 4 ? ' selected' : '') + '>DKW rechts</option>'
						+ '  </select>'
						+ '  <button type="button" class="rc-btn-secondary" data-pi-rot="' + sw.idx + '" title="Weiche um 90° drehen" style="padding:4px 8px;font-size:12px;">&#8635; 90&deg;</button>'
						+ '  <label class="rc-planimport-inv"><input type="checkbox" data-pi-inv="' + sw.idx + '"' + (sw.inv ? ' checked' : '') + '> Inv.</label>'
						+ '</div>'
						+ '<div class="rc-planimport-row-right">'
						+ '  <select data-pi-prot="' + sw.idx + '">'
						+ '    <option value="5"' + (sw.prot === 5 ? ' selected' : '') + '>DCC</option>'
						+ '    <option value="9"' + (sw.prot === 9 ? ' selected' : '') + '>MM</option>'
						+ '  </select>'
						+ '  <input type="number" min="1" max="2048" data-pi-addr="' + sw.idx + '" value="' + sw.addr + '" aria-label="Adresse ' + escapeHtml(sw.name) + '">'
						+ '</div>'
						+ '</div>';
				}).join('')
				: '<div style="font-size:12px;color:var(--rc-text-muted);padding:12px;text-align:center;">Keine Weichen in dieser plan.xml enthalten.</div>';

			box.innerHTML = [
				'<div class="rc-planimport-head">',
				'  <div>',
				'    <h3 class="rc-planimport-title">Gleisplan importieren: ' + escapeHtml(parsed.title) + '</h3>',
				'    <div style="font-size:12px;color:var(--rc-text-muted);">' + parsed.zList.length + ' Ebene(n) · ' + parsed.tracks.length + ' Gleise · ' + parsed.switches.length + ' Weichen · ' + parsed.signals.length + ' Signale · ' + (parsed.feedbacks ? parsed.feedbacks.length : 0) + ' Rückmelder</div>',
				'  </div>',
				'  <div class="rc-planimport-tabs">' + tabsHtml + '</div>',
				'</div>',
				'<div id="rc-pi-preview" class="rc-planimport-preview"></div>',
				'<div class="rc-planimport-list-head"><span>Links: Weiche &amp; Typ</span><span>Rechts: Protokoll &amp; Adresse</span></div>',
				'<div id="rc-pi-list" class="rc-planimport-list">' + rowsHtml + '</div>',
				'<div class="rc-planimport-footer">',
				'  <span id="rc-pi-status" style="font-size:12px;color:var(--rc-text-muted);">Klicke oben auf eine Weiche oder unten in die Liste zum Highlighten.</span>',
				'  <div class="rc-planimport-actions">',
				'    <button type="button" id="rc-pi-cancel" class="rc-btn-secondary">Abbrechen</button>',
				'    <button type="button" id="rc-pi-confirm" class="rc-btn-primary">Jetzt importieren</button>',
				'  </div>',
				'</div>'
			].join('\n');

			function updatePreview() {
				const prevEl = document.getElementById('rc-pi-preview');
				if (prevEl) {
					prevEl.innerHTML = buildPlanPreviewSvg(parsed, activeZ, selectedSwIdx);
					prevEl.querySelectorAll('[data-pi-sw]').forEach(function (g) {
						g.addEventListener('click', function () {
							const idx = parseInt(g.getAttribute('data-pi-sw'), 10);
							selectSwitch(idx, true);
						});
					});
				}
				box.querySelectorAll('[data-pi-z]').forEach(function (tb) {
					tb.classList.toggle('active', parseInt(tb.getAttribute('data-pi-z'), 10) === activeZ);
				});
				box.querySelectorAll('[data-pi-row]').forEach(function (row) {
					row.classList.toggle('active', parseInt(row.getAttribute('data-pi-row'), 10) === selectedSwIdx);
				});
			}

			function selectSwitch(idx, focusAddr) {
				const sw = parsed.switches.find(function (s) { return s.idx === idx; });
				if (!sw) return;
				selectedSwIdx = idx;
				activeZ = sw.z;
				updatePreview();
				const row = box.querySelector('[data-pi-row="' + idx + '"]');
				if (row) {
					row.scrollIntoView({ block: 'nearest' });
					if (focusAddr) {
						const inp = row.querySelector('[data-pi-addr]');
						if (inp) { inp.focus(); inp.select(); }
					}
				}
			}

			box.querySelectorAll('[data-pi-z]').forEach(function (tb) {
				tb.addEventListener('click', function () {
					activeZ = parseInt(tb.getAttribute('data-pi-z'), 10);
					updatePreview();
				});
			});
			box.querySelectorAll('[data-pi-row]').forEach(function (row) {
				const idx = parseInt(row.getAttribute('data-pi-row'), 10);
				row.addEventListener('click', function (ev) {
					if (ev.target && (ev.target.tagName === 'SELECT' || ev.target.tagName === 'INPUT')) return;
					selectSwitch(idx, true);
				});
				row.addEventListener('focusin', function () {
					if (selectedSwIdx !== idx) selectSwitch(idx, false);
				});
			});
			box.querySelectorAll('[data-pi-type]').forEach(function (sel) {
				const idx = parseInt(sel.getAttribute('data-pi-type'), 10);
				sel.addEventListener('change', function () {
					const sw = parsed.switches.find(function (s) { return s.idx === idx; });
					if (sw) { sw.swType = parseInt(sel.value, 10) || 0; selectSwitch(idx, false); }
				});
			});
			box.querySelectorAll('[data-pi-rot]').forEach(function (btn) {
				const idx = parseInt(btn.getAttribute('data-pi-rot'), 10);
				btn.addEventListener('click', function () {
					const sw = parsed.switches.find(function (s) { return s.idx === idx; });
					if (sw) { sw.rot = (sw.rot + 1) % 4; selectSwitch(idx, false); }
				});
			});
			box.querySelectorAll('[data-pi-inv]').forEach(function (chk) {
				const idx = parseInt(chk.getAttribute('data-pi-inv'), 10);
				chk.addEventListener('change', function () {
					const sw = parsed.switches.find(function (s) { return s.idx === idx; });
					if (sw) { sw.inv = !!chk.checked; selectSwitch(idx, false); }
				});
			});
			box.querySelectorAll('[data-pi-prot]').forEach(function (sel) {
				const idx = parseInt(sel.getAttribute('data-pi-prot'), 10);
				sel.addEventListener('change', function () {
					const sw = parsed.switches.find(function (s) { return s.idx === idx; });
					if (sw) { sw.prot = parseInt(sel.value, 10) || 9; selectSwitch(idx, false); }
				});
			});
			box.querySelectorAll('[data-pi-addr]').forEach(function (inp) {
				const idx = parseInt(inp.getAttribute('data-pi-addr'), 10);
				inp.addEventListener('input', function () {
					const sw = parsed.switches.find(function (s) { return s.idx === idx; });
					if (sw) { sw.addr = Math.max(1, parseInt(inp.value, 10) || 1); updatePreview(); }
				});
			});

			document.getElementById('rc-pi-cancel').addEventListener('click', closeModal);
			backdrop.addEventListener('click', function (ev) { if (ev.target === backdrop) closeModal(); });

			document.getElementById('rc-pi-confirm').addEventListener('click', function () {
				const confirmBtn = document.getElementById('rc-pi-confirm');
				const piSt = document.getElementById('rc-pi-status');
				confirmBtn.disabled = true;
				const cid = getDefaultControlId(state.slots.left) || 0;
				const zToLayerId = {};
				let chain = Promise.resolve();
				if (piSt) piSt.textContent = 'Lege ' + parsed.zList.length + ' neue Ebene(n) an…';
				parsed.zList.forEach(function (z) {
					const lname = parsed.title + (parsed.zList.length > 1 ? (' · ' + (parsed.zNames[z] || ('Ebene ' + (z + 1)))) : '');
					chain = chain.then(function () {
						return fetch('/?cmd=layercreatejson&name=' + encodeURIComponent(lname), { cache: 'no-store' })
							.then(function (r) { return r.text(); })
							.then(function (txt) {
								const res = parseJsonFromHtml(txt);
								if (res && res.ok && res.id > 0) zToLayerId[z] = res.id;
							});
					});
				});
				const tasks = [];
				parsed.tracks.forEach(function (t) {
					tasks.push(function () {
						const lid = zToLayerId[t.z] || 1;
						return fetch('/?cmd=tracksave&track=0&name=' + encodeURIComponent(t.name) + '&showname=0&posx=' + t.x + '&posy=' + t.y + '&posz=' + lid + '&rotation=' + t.rot + '&tracktype=' + t.ttype + '&length=' + t.size, { cache: 'no-store' });
					});
				});
				parsed.switches.forEach(function (sw) {
					const inv = sw.inv ? '&inverted=1' : '';
					tasks.push(function () {
						const lid = zToLayerId[sw.z] || 1;
						return fetch('/?cmd=switchsave&switch=0&name=' + encodeURIComponent(sw.name) + '&type=' + sw.swType + '&control=' + cid + '&protocol=' + sw.prot + '&address=' + sw.addr + '&posx=' + sw.x + '&posy=' + sw.y + '&posz=' + lid + '&rotation=' + sw.rot + '&duration=250' + inv, { cache: 'no-store' });
					});
				});
				parsed.signals.forEach(function (sg) {
					tasks.push(function () {
						const lid = zToLayerId[sg.z] || 1;
						return fetch('/?cmd=signalsave&signal=0&name=' + encodeURIComponent(sg.name) + '&control=' + cid + '&protocol=' + sg.prot + '&address=' + sg.addr + '&posx=' + sg.x + '&posy=' + sg.y + '&posz=' + lid + '&rotation=' + sg.rot + '&duration=250', { cache: 'no-store' });
					});
				});
				(parsed.feedbacks || []).forEach(function (fb) {
					tasks.push(function () {
						const lid = zToLayerId[fb.z] || 1;
						return fetch('/?cmd=feedbacksave&feedback=0&name=' + encodeURIComponent(fb.name) + '&control=' + cid + '&pin=' + fb.addr + '&visible=1&posx=' + fb.x + '&posy=' + fb.y + '&posz=' + lid + '&rotation=' + fb.rot, { cache: 'no-store' });
					});
				});
				let done = 0;
				tasks.forEach(function (fn) {
					chain = chain.then(function () {
						return fn().then(function () {
							done++;
							if (piSt) piSt.textContent = 'Importiere ' + done + ' / ' + tasks.length + ' Elemente…';
						}).catch(function () {});
					});
				});
				chain.then(function () {
					if (fromPreload) {
						fetch('/?cmd=planxmlpreloadclear', { cache: 'no-store' }).catch(function () {});
					}
					closeModal();
					if (stEl) stEl.textContent = '✓ Import abgeschlossen: ' + done + ' Elemente auf ' + parsed.zList.length + ' neuer Ebene angelegt.';
					showWriteToast('✓ plan.xml importiert (' + done + ' Elemente)', false);
					const firstNewLayerId = zToLayerId[parsed.zList[0]];
					setTimeout(function () {
						refreshUiStatus();
						updateLayerSlotVisibility();
						if (firstNewLayerId > 0) {
							const entry = document.querySelector('#d_s_layer .dropdownentry[key="' + firstNewLayerId + '"]');
							if (entry) entry.click();
							else if (typeof window.loadLayout === 'function') window.loadLayout(firstNewLayerId);
						}
						renderMorePane();
					}, 450);
				});
			});

			updatePreview();
		}

		// Desktop: Preload-Banner prüfen
		const preloadBanner = document.getElementById('rc-planxml-preload-banner');
		if (preloadBanner && isDesktopOrTablet()) {
			fetch('/?cmd=planxmlpreloadget', { cache: 'no-store' })
				.then(function (r) { return r.text(); })
				.then(function (txt) {
					const info = parseJsonFromHtml(txt);
					if (!info || !info.ok || !info.hasPreload) return;
					preloadBanner.style.display = 'flex';
					preloadBanner.className = 'rc-planimport-preload-banner';
					preloadBanner.innerHTML = '<span>Vorgeladene Datei: <strong>' + escapeHtml(info.name || 'plan.xml') + '</strong> (' + Math.round((info.size || 0) / 1024) + ' KB)</span>'
						+ '<div style="display:flex;gap:6px;">'
						+ '  <button type="button" id="rc-preload-open-btn" class="rc-cv-btn write">Öffnen &amp; anpassen</button>'
						+ '  <button type="button" id="rc-preload-clear-btn" class="rc-cv-btn">Verwerfen</button>'
						+ '</div>';
					const openBtn = document.getElementById('rc-preload-open-btn');
					if (openBtn) {
						openBtn.addEventListener('click', function () {
							fetch('/?cmd=planxmlpreloadget&raw=1', { cache: 'no-store' })
								.then(function (r) { return r.text(); })
								.then(function (xmlText) {
									const s = xmlText.indexOf('<?xml');
									const pIdx = xmlText.indexOf('<plan');
									const start = (s !== -1) ? s : pIdx;
									const end = xmlText.lastIndexOf('</plan>');
									const clean = (start !== -1 && end !== -1) ? xmlText.slice(start, end + 7) : xmlText;
									const parsed = parsePlanXmlDoc(clean, info.name || 'plan.xml');
									openPlanXmlImportModal(parsed, document.getElementById('rc-planxml-status'), true, null);
								});
						});
					}
					const clrBtn = document.getElementById('rc-preload-clear-btn');
					if (clrBtn) {
						clrBtn.addEventListener('click', function () {
							fetch('/?cmd=planxmlpreloadclear', { cache: 'no-store' }).then(function () {
								preloadBanner.style.display = 'none';
							});
						});
					}
				})
				.catch(function () {});
		}

		// Smartphone: nur Preload auf Server
		const planPreloadBtn = document.getElementById('rc-planxml-preload-btn');
		const planPreloadFile = document.getElementById('rc-planxml-preload-file');
		if (planPreloadBtn && planPreloadFile) {
			planPreloadBtn.addEventListener('click', function () { planPreloadFile.click(); });
			planPreloadFile.addEventListener('change', function () {
				const file = planPreloadFile.files && planPreloadFile.files[0];
				if (!file) return;
				const stEl = document.getElementById('rc-planxml-status');
				if (stEl) stEl.textContent = 'Lade „' + file.name + '“ für den PC vor…';
				const fd = new FormData();
				fd.append('file', file, file.name);
				fetch('/?cmd=planxmlpreloadsave&name=' + encodeURIComponent(file.name), { method: 'POST', body: fd })
					.then(function (r) { return r.text(); })
					.then(function (txt) {
						const res = parseJsonFromHtml(txt);
						if (res && res.ok) {
							if (stEl) stEl.textContent = '✓ „' + file.name + '“ vorgeladen. Jetzt am PC unter „Mehr → Übersicht“ öffnen.';
							showWriteToast('✓ plan.xml für PC vorgeladen', false);
						} else {
							if (stEl) stEl.textContent = 'Fehler: ' + ((res && res.error) || 'Vorladen fehlgeschlagen.');
						}
						planPreloadFile.value = '';
					})
					.catch(function () {
						if (stEl) stEl.textContent = 'Fehler beim Hochladen.';
						planPreloadFile.value = '';
					});
			});
		}

		// Desktop: Direkter Import mit Vorschau-Modal (persistentes File-Input auf body, damit Re-Renders den File-Dialog nicht abbrechen)
		const planXmlImportBtn = document.getElementById('rc-planxml-import-btn');
		if (planXmlImportBtn) {
			let globalFile = document.getElementById('rc-planxml-file-global');
			if (!globalFile) {
				globalFile = document.createElement('input');
				globalFile.type = 'file';
				globalFile.id = 'rc-planxml-file-global';
				globalFile.accept = '.xml,text/xml,application/xml';
				globalFile.style.display = 'none';
				document.body.appendChild(globalFile);
			}
			globalFile.onchange = function () {
				const file = globalFile.files && globalFile.files[0];
				if (!file) return;
				const stEl = document.getElementById('rc-planxml-status');
				const reader = new FileReader();
				reader.onload = function () {
					const raw = String(reader.result || '');
					const parsed = parsePlanXmlDoc(raw, file.name);
					if (!parsed) {
						if (stEl) stEl.textContent = 'Ungültige Datei: Kein <plan>-Element gefunden.';
						globalFile.value = '';
						return;
					}
					openPlanXmlImportModal(parsed, stEl, false, globalFile);
				};
				reader.readAsText(file);
			};
			planXmlImportBtn.addEventListener('click', function () {
				globalFile.value = '';
				globalFile.click();
			});
		}

		const moreCamOpenBtn = document.getElementById('rc-more-cam-open-btn');
		if (moreCamOpenBtn) {
			moreCamOpenBtn.addEventListener('click', function () {
				state.centerView = 'camera';
				try { localStorage.setItem('rc_center_view', 'camera'); } catch (e) { /* ignore */ }
				if (!isDesktopOrTablet()) {
					state.activeTab = 'camera';
				}
				applyLayout();
			});
		}
		const moreCamWinBtn = document.getElementById('rc-more-cam-win-btn');
		if (moreCamWinBtn) {
			moreCamWinBtn.addEventListener('click', function () {
				const win = window.open('', 'railcontrol_cameras', 'width=1024,height=640,resizable=yes');
				if (!win) return;
				const cols = state.cameras.length > 1 ? 2 : 1;
				const tiles = state.cameras.map(function (c) {
					const rot = c.rot ? ('transform:rotate(' + c.rot + 'deg);') : '';
					return '<div class="tile"><div class="lbl">' + escapeHtml(c.name) + '</div><img src="' + escapeHtml(c.url) + '" style="' + rot + '"></div>';
				}).join('');
				win.document.open();
				win.document.write('<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>RailControl Kameras</title><style>body{margin:0;background:#090b10;color:#e5e7eb;font-family:system-ui,sans-serif;height:100vh;display:grid;grid-template-columns:repeat(' + cols + ',1fr);gap:8px;padding:8px;box-sizing:border-box;}.tile{position:relative;background:#000;border-radius:10px;overflow:hidden;border:1px solid #1f2937;display:flex;align-items:center;justify-content:center;}.tile img{width:100%;height:100%;object-fit:contain;}.lbl{position:absolute;top:8px;left:8px;background:rgba(0,0,0,.65);padding:4px 8px;border-radius:6px;font-size:12px;font-weight:700;z-index:2;}</style></head><body>' + tiles + '</body></html>');
				win.document.close();
			});
		}

		const restartBtn = document.getElementById('rc-restart-btn');
		if (restartBtn) restartBtn.addEventListener('click', openRestartModal);

		const shutdownBtn = document.getElementById('rc-shutdown-btn');
		if (shutdownBtn) shutdownBtn.addEventListener('click', openShutdownModal);

		const logCopyBtn = document.getElementById('rc-log-copy-btn');
		if (logCopyBtn) {
			logCopyBtn.addEventListener('click', function () {
				const box = document.getElementById('rc-log-box');
				const txt = box ? box.innerText : '';
				if (navigator.clipboard && navigator.clipboard.writeText) {
					navigator.clipboard.writeText(txt).then(function () {
						logCopyBtn.textContent = t('logCopied');
						setTimeout(function () { logCopyBtn.textContent = t('logCopy'); }, 1500);
					}).catch(function () {});
				}
			});
		}
		const logRefreshBtn = document.getElementById('rc-log-refresh-btn');
		if (logRefreshBtn) {
			logRefreshBtn.addEventListener('click', function () {
				fetchServerLog(true);
			});
		}
		const logClearBtn = document.getElementById('rc-log-clear-btn');
		if (logClearBtn) {
			logClearBtn.addEventListener('click', function () {
				const st = document.getElementById('status');
				if (st) st.innerHTML = '';
				state.logLines = [];
				fetch('/?cmd=getlog&clear=1', { cache: 'no-store' }).catch(function () {});
				renderLogBox(false);
			});
		}
		panel.querySelectorAll('[data-logfilter]').forEach(function (btn) {
			btn.addEventListener('click', function () {
				state.logFilter = btn.getAttribute('data-logfilter') || 'all';
				panel.querySelectorAll('[data-logfilter]').forEach(function (b) {
					b.classList.toggle('active', b === btn);
				});
				renderLogBox(true);
			});
		});
		const logSearch = document.getElementById('rc-log-search');
		if (logSearch) {
			logSearch.addEventListener('keydown', function (ev) { ev.stopPropagation(); });
			logSearch.addEventListener('input', function () {
				state.logQuery = logSearch.value || '';
				renderLogBox(false);
			});
		}
		if (activeSub === 'log') {
			if (!state.logLoaded) {
				fetchServerLog(true);
			} else {
				renderLogBox(true);
			}
		}

		panel.querySelectorAll('[data-uilang]').forEach(function (btn) {
			btn.addEventListener('click', function () {
				const mode = btn.getAttribute('data-uilang');
				state.langMode = (mode === 'auto' || mode === 'de' || mode === 'en' || mode === 'es') ? mode : 'auto';
				try { localStorage.setItem(STORAGE_LANG_MODE, state.langMode); } catch (e) { /* ignore */ }
				state.lang = (state.langMode === 'auto') ? detectBrowserLang() : state.langMode;
				state.cv.status = '';
				updateChromeTexts();
				applyLayout();
				if (state.langMode !== 'auto') {
					sendCmd('/?cmd=uilanguage&language=' + encodeURIComponent(state.lang));
				}
			});
		});

		const legacyToggle = document.getElementById('rc-legacy-toggle');
		if (legacyToggle) {
			legacyToggle.addEventListener('change', function (e) {
				setUiMode(e.target.checked ? 'legacy' : 'modern');
			});
		}

		const showTelemetryToggle = document.getElementById('rc-show-telemetry-toggle');
		if (showTelemetryToggle) {
			showTelemetryToggle.addEventListener('change', function (e) {
				state.showTelemetry = !!e.target.checked;
				try { localStorage.setItem('rc_show_telemetry', state.showTelemetry ? '1' : '0'); } catch (err) { /* ignore */ }
				updateTelemetryHeader();
			});
		}

		const showClockToggle = document.getElementById('rc-show-clock-toggle');
		if (showClockToggle) {
			showClockToggle.addEventListener('change', function (e) {
				state.showClock = !!e.target.checked;
				try { localStorage.setItem('rc_show_clock', state.showClock ? '1' : '0'); } catch (err) { /* ignore */ }
				updateStationClockVisibility();
				renderMorePane();
			});
		}

		panel.querySelectorAll('[data-clock-style]').forEach(function (btn) {
			btn.addEventListener('click', function () {
				setClockStyle(btn.getAttribute('data-clock-style'));
			});
		});

		const showCameraTabToggle = document.getElementById('rc-show-camera-tab-toggle');
		if (showCameraTabToggle) {
			showCameraTabToggle.addEventListener('change', function (e) {
				state.showCameraTab = !!e.target.checked;
				try { localStorage.setItem('rc_show_camera_tab', state.showCameraTab ? '1' : '0'); } catch (err) { /* ignore */ }
				updateCameraButtonsVisibility();
				renderLayoutControls();
				applyLayout();
			});
		}

		const httpsToggle = document.getElementById('rc-https-toggle');
		if (httpsToggle) {
			if (!state.httpsStatus.loaded) {
				fetch('/?cmd=httpsconfig', { cache: 'no-store' })
					.then(function (r) { return r.text(); })
					.then(function (txt) {
						const d = parseJsonFromHtml(txt);
						if (d && typeof d.supported === 'boolean') {
							state.httpsStatus = {
								loaded: true,
								supported: !!d.supported,
								enabled: !!d.enabled,
								port: d.port || 8443,
								hasCaCert: !!d.hasCaCert,
								error: d.error || ''
							};
							renderMorePane();
						}
					})
					.catch(function () {});
			}
			httpsToggle.addEventListener('change', function (e) {
				const wantHttps = !!e.target.checked;
				httpsToggle.disabled = true;
				const infoEl = document.getElementById('rc-https-info');
				if (infoEl) infoEl.textContent = wantHttps
					? (state.lang === 'en' ? 'Starting HTTPS & checking certificate…' : 'Starte HTTPS & prüfe Zertifikat…')
					: (state.lang === 'en' ? 'Stopping HTTPS server…' : 'Stoppe HTTPS-Server…');
				fetch('/?cmd=httpsconfig&enable=' + (wantHttps ? '1' : '0'), { cache: 'no-store' })
					.then(function (r) { return r.text(); })
					.then(function (txt) {
						const d = parseJsonFromHtml(txt);
						if (d && typeof d.supported === 'boolean') {
							state.httpsStatus = {
								loaded: true,
								supported: !!d.supported,
								enabled: !!d.enabled,
								port: d.port || 8443,
								hasCaCert: !!d.hasCaCert,
								error: d.error || ''
							};
						}
						renderMorePane();
					})
					.catch(function () {
						httpsToggle.disabled = false;
						renderMorePane();
					});
			});
		}

		const shortcutsEl = document.getElementById('rc-shortcuts-editor');
		if (shortcutsEl && window.rcKeymap) {
			window.rcKeymap.renderEditor(shortcutsEl, { theme: 'modern', lang: state.lang });
		}

		const mfxToggle = document.getElementById('rc-mfx-master-toggle');
		if (mfxToggle) {
			mfxToggle.addEventListener('change', function (e) {
				state.mfxMasterEnabled = !!e.target.checked;
				sendCmd('/?cmd=mfxmaster&on=' + (state.mfxMasterEnabled ? '1' : '0'));
			});
		}

		const mfxVerifyBtn = document.getElementById('rc-mfx-verify-btn');
		if (mfxVerifyBtn) {
			mfxVerifyBtn.addEventListener('click', function () {
				mfxVerifyBtn.disabled = true;
				mfxVerifyBtn.textContent = t('mfxRenumberDone');
				sendCmd('/?cmd=mfxverify');
				setTimeout(function () {
					fetchStatus();
					mfxVerifyBtn.disabled = false;
					mfxVerifyBtn.textContent = t('mfxVerifyBtn');
				}, 2500);
			});
		}

		const mfxRenumberBtn = document.getElementById('rc-mfx-renumber-btn');
		if (mfxRenumberBtn) {
			mfxRenumberBtn.addEventListener('click', function () {
				mfxRenumberBtn.disabled = true;
				mfxRenumberBtn.textContent = t('mfxRenumberDone');
				sendCmd('/?cmd=mfxrenumber');
				setTimeout(function () {
					fetchStatus();
					mfxRenumberBtn.disabled = false;
					mfxRenumberBtn.textContent = t('mfxRenumberBtn');
				}, 1500);
			});
		}

		const camUsePi = document.getElementById('rc-cam-use-pi');
		const camNameInput = document.getElementById('rc-cam-name-input');
		const camUrlInput = document.getElementById('rc-cam-url-input');
		if (camUsePi && camUrlInput) {
			camUsePi.addEventListener('click', function () {
				camUrlInput.value = '/camera/stream';
				if (camNameInput && !camNameInput.value.trim()) camNameInput.value = 'Pi Kamera';
			});
		}
		panel.querySelectorAll('[data-camrot]').forEach(function (btn) {
			btn.addEventListener('click', function () {
				state.newCamRot = parseInt(btn.getAttribute('data-camrot'), 10) || 0;
				panel.querySelectorAll('[data-camrot]').forEach(function (b) {
					b.classList.toggle('active', parseInt(b.getAttribute('data-camrot'), 10) === state.newCamRot);
				});
			});
		});
		panel.querySelectorAll('[data-cam-rot-idx]').forEach(function (btn) {
			btn.addEventListener('click', function () {
				const idx = parseInt(btn.getAttribute('data-cam-rot-idx'), 10);
				if (state.cameras[idx]) {
					const nextRot = (state.cameras[idx].rot + 90) % 360;
					state.cameras[idx].rot = nextRot;
					sendCmd('/?cmd=camerasettings&action=rotate&index=' + idx + '&rot=' + nextRot);
					renderMorePane();
				}
			});
		});
		panel.querySelectorAll('[data-cam-del-idx]').forEach(function (btn) {
			btn.addEventListener('click', function () {
				const idx = parseInt(btn.getAttribute('data-cam-del-idx'), 10);
				if (idx >= 0 && idx < state.cameras.length) {
					state.cameras.splice(idx, 1);
					sendCmd('/?cmd=camerasettings&action=delete&index=' + idx);
					updateCameraButtonsVisibility();
					renderLayoutControls();
					renderMorePane();
				}
			});
		});
		panel.querySelectorAll('[data-cam-detect-idx]').forEach(function (btn) {
			btn.addEventListener('click', function () {
				const idx = parseInt(btn.getAttribute('data-cam-detect-idx'), 10);
				const dc = (state.detectedCameras && state.detectedCameras[idx]) ? state.detectedCameras[idx] : null;
				if (!dc) return;
				state.cameras.push({ name: dc.name, url: dc.suggestedUrl, rot: 0 });
				sendCmd('/?cmd=camerasettings&action=add&name=' + encodeURIComponent(dc.name) + '&url=' + encodeURIComponent(dc.suggestedUrl) + '&rot=0');
				updateCameraButtonsVisibility();
				renderLayoutControls();
				renderMorePane();
			});
		});
		const camAddBtn = document.getElementById('rc-cam-add-btn');
		if (camAddBtn && camUrlInput) {
			camAddBtn.addEventListener('click', function () {
				const url = (camUrlInput.value || '').trim();
				if (!url) return;
				const name = (camNameInput && camNameInput.value.trim()) || ('Kamera ' + (state.cameras.length + 1));
				state.cameras.push({ name: name, url: url, rot: state.newCamRot });
				sendCmd('/?cmd=camerasettings&action=add&name=' + encodeURIComponent(name) + '&url=' + encodeURIComponent(url) + '&rot=' + state.newCamRot);
				updateCameraButtonsVisibility();
				renderLayoutControls();
				renderMorePane();
			});
		}

		panel.querySelectorAll('[data-popup]').forEach(function (btn) {
			btn.addEventListener('click', function () {
				const cmd = btn.getAttribute('data-popup');
				if (typeof window.loadPopup === 'function') window.loadPopup('/?cmd=' + cmd);
			});
		});

		function parseCvInputValue(raw) {
			const s = String(raw == null ? '' : raw).trim();
			if (!s) return NaN;
			const isHex = (state.cv.format === 'hex') || /^0x/i.test(s);
			const n = parseInt(s.replace(/^0x/i, ''), isHex ? 16 : 10);
			return isNaN(n) ? NaN : Math.max(0, Math.min(255, n));
		}

		panel.querySelectorAll('[data-cvfmt]').forEach(function (btn) {
			btn.addEventListener('click', function () {
				state.cv.format = btn.getAttribute('data-cvfmt') || 'dec';
				renderMorePane();
			});
		});

		panel.querySelectorAll('[data-cv-pick]').forEach(function (btn) {
			btn.addEventListener('click', function () {
				const cvNum = parseInt(btn.getAttribute('data-cv-pick'), 10) || 1;
				state.cv.manualCv = cvNum;
				if (state.cv.values[cvNum] !== undefined) {
					state.cv.manualVal = state.cv.values[cvNum];
				}
				renderMorePane();
			});
		});

		panel.querySelectorAll('[data-cvbit]').forEach(function (btn) {
			btn.addEventListener('click', function () {
				const bit = parseInt(btn.getAttribute('data-cvbit'), 10);
				if (isNaN(bit) || bit < 0 || bit > 7) return;
				const cur = Math.max(0, Math.min(255, parseInt(state.cv.manualVal, 10) || 0));
				state.cv.manualVal = cur ^ (1 << bit);
				renderMorePane();
			});
		});

		const cvSingleConfirm = document.getElementById('rc-cv-single-confirm');
		if (cvSingleConfirm) {
			cvSingleConfirm.addEventListener('change', function () {
				state.cv.singleLocoConfirmed = !!cvSingleConfirm.checked;
				renderMorePane();
			});
		}

		panel.querySelectorAll('[data-cvmode]').forEach(function (btn) {
			btn.addEventListener('click', function () {
				state.cv.mode = parseInt(btn.getAttribute('data-cvmode'), 10) || 2;
				state.cv.singleLocoConfirmed = false;
				renderMorePane();
			});
		});

		const pomAddrInput = document.getElementById('rc-cv-pom-addr');
		if (pomAddrInput) {
			pomAddrInput.addEventListener('change', function () {
				state.cv.address = Math.max(1, Math.min(10239, parseInt(pomAddrInput.value, 10) || 1));
				pomAddrInput.value = String(state.cv.address);
			});
		}

		panel.querySelectorAll('[data-cv-read]').forEach(function (btn) {
			btn.addEventListener('click', function () {
				sendCvRead(parseInt(btn.getAttribute('data-cv-read'), 10));
			});
		});

		panel.querySelectorAll('[data-cv-write]').forEach(function (btn) {
			btn.addEventListener('click', function () {
				const cvNum = parseInt(btn.getAttribute('data-cv-write'), 10);
				const input = document.getElementById('rc-cv-val-' + cvNum);
				const parsed = input ? parseCvInputValue(input.value) : NaN;
				if (isNaN(parsed)) {
					setCvStatus(t('cvEnterValue') + ' ' + cvNum);
					return;
				}
				if (state.cv.mode === 2 && (cvNum === 1 || cvNum === 17 || cvNum === 18)) {
					setCvStatus('Adress-CV ' + cvNum + ' ist im PoM-Modus geschützt.');
					markWriteBtn(btn, btn.closest('.rc-cv-row'), false, 'Adress-CV ' + cvNum + ' im PoM gesperrt');
					return;
				}
				if ((state.cv.mode === 1 || state.cv.mode === 4) && !window.confirm('Programmiergleis-Modus (nicht lokspezifisch): Ist wirklich nur EINE Lok auf dem Gleis?\n\nCV ' + cvNum + ' = ' + parsed + ' (0x' + parsed.toString(16).toUpperCase().padStart(2, '0') + ') schreiben?')) {
					return;
				}
				sendCvWrite(cvNum, parsed);
				markWriteBtn(btn, btn.closest('.rc-cv-row'), true, '✓ CV ' + cvNum + ' = ' + parsed + ' geschrieben');
			});
		});

		const mNum = document.getElementById('rc-cv-manual-num');
		const mVal = document.getElementById('rc-cv-manual-val');
		if (mNum) {
			mNum.addEventListener('change', function () {
				state.cv.manualCv = Math.max(1, Math.min(1024, parseInt(mNum.value, 10) || 1));
				mNum.value = String(state.cv.manualCv);
			});
		}
		if (mVal) {
			mVal.addEventListener('change', function () {
				const parsed = parseCvInputValue(mVal.value);
				state.cv.manualVal = isNaN(parsed) ? 0 : parsed;
				renderMorePane();
			});
		}
		const mRead = document.getElementById('rc-cv-manual-read');
		if (mRead) {
			mRead.addEventListener('click', function () {
				state.cv.manualCv = Math.max(1, Math.min(1024, parseInt(mNum.value, 10) || 1));
				sendCvRead(state.cv.manualCv);
			});
		}
		const mWrite = document.getElementById('rc-cv-manual-write');
		if (mWrite) {
			mWrite.addEventListener('click', function () {
				state.cv.manualCv = Math.max(1, Math.min(1024, parseInt(mNum.value, 10) || 1));
				const parsed = mVal ? parseCvInputValue(mVal.value) : state.cv.manualVal;
				const val = isNaN(parsed) ? 0 : parsed;
				state.cv.manualVal = val;
				if (state.cv.mode === 2 && (state.cv.manualCv === 1 || state.cv.manualCv === 17 || state.cv.manualCv === 18)) {
					setCvStatus('Adress-CV ' + state.cv.manualCv + ' ist im PoM-Modus geschützt.');
					markWriteBtn(mWrite, null, false, 'Adress-CV ' + state.cv.manualCv + ' im PoM gesperrt');
					return;
				}
				if ((state.cv.mode === 1 || state.cv.mode === 4) && !window.confirm('Programmiergleis-Modus (nicht lokspezifisch): Ist wirklich nur EINE Lok auf dem Gleis?\n\nCV ' + state.cv.manualCv + ' = ' + val + ' (0x' + val.toString(16).toUpperCase().padStart(2, '0') + ') schreiben?')) {
					return;
				}
				sendCvWrite(state.cv.manualCv, val);
				markWriteBtn(mWrite, null, true, '✓ CV ' + state.cv.manualCv + ' = ' + val + ' geschrieben');
			});
		}
	}

	function getClientId() {
		try {
			let cid = sessionStorage.getItem('rc_client_id');
			if (!cid) {
				cid = 'c_' + Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
				sessionStorage.setItem('rc_client_id', cid);
			}
			return cid;
		} catch (e) {
			return 'c_mem';
		}
	}

	const CLIENT_ID = getClientId();

	function getSelectedLocoIdsParam() {
		if (state.uiMode !== 'modern' || document.hidden) return '';
		const ids = [];
		if (isDesktopOrTablet()) {
			if (!state.cockpitMoreOpen) {
				if (state.cockpit.left && state.slots.left.mode === 'loco' && state.slots.left.locoId) ids.push(state.slots.left.locoId);
				if (state.cockpit.right && state.slots.right.mode === 'loco' && state.slots.right.locoId) ids.push(state.slots.right.locoId);
			}
		} else {
			if (state.activeTab === 'control' && state.slots.left.locoId) ids.push(state.slots.left.locoId);
		}
		return ids.join(',');
	}

	function buildUiStatusUrl() {
		return '/?cmd=uistatus&client=' + encodeURIComponent(CLIENT_ID) + '&selected=' + encodeURIComponent(getSelectedLocoIdsParam());
	}

	function sendPresenceLeave() {
		const url = '/?cmd=uistatus&client=' + encodeURIComponent(CLIENT_ID) + '&leave=1';
		if (navigator.sendBeacon) {
			try { navigator.sendBeacon(url); return; } catch (e) { /* ignore */ }
		}
		fetch(url, { cache: 'no-store', keepalive: true }).catch(function () {});
	}

	function syncRemotePresence(allowRerender) {
		if (state.uiMode !== 'modern' || document.hidden) return;
		fetch(buildUiStatusUrl(), { cache: 'no-store' })
			.then(function (r) { return r.text(); })
			.then(function (text) {
				const start = text.indexOf('{');
				const end = text.lastIndexOf('}');
				if (start === -1 || end === -1 || end < start) return;
				const data = JSON.parse(text.slice(start, end + 1));
				const nextRemote = (data.remoteLocos && typeof data.remoteLocos === 'object') ? data.remoteLocos : {};
				const changed = JSON.stringify(nextRemote) !== JSON.stringify(state.remoteLocos || {});
				state.remoteLocos = nextRemote;
				if (changed && allowRerender) {
					const ae = document.activeElement;
					const isTyping = ae && (ae.tagName === 'INPUT' || ae.tagName === 'TEXTAREA');
					if (!isTyping) {
						if (isDesktopOrTablet()) {
							if (state.cockpit.left && state.slots.left.mode === 'loco') renderLocoPane('left');
							if (state.cockpit.right && state.slots.right.mode === 'loco') renderLocoPane('right');
						} else if (state.activeTab === 'control') {
							renderLocoPane('left');
						}
					}
				}
			})
			.catch(function () {});
	}

	let mfxProgressPollTimer = null;

	function updateMfxProgressDom() {
		const st = state.mfxStatus || { active: false, progress: -1, text: '' };
		const show = !!(st.active || st.progress >= 0);
		const pct = st.progress >= 0 ? Math.max(0, Math.min(100, Math.round(st.progress))) : 0;
		document.querySelectorAll('[data-mfx-prog-wrap]').forEach(function (w) {
			w.style.display = show ? '' : 'none';
		});
		document.querySelectorAll('[data-mfx-prog-fill]').forEach(function (f) {
			f.style.width = pct + '%';
			f.classList.toggle('is-active', !!st.active && pct < 100);
			f.classList.toggle('is-done', !st.active && pct >= 100);
		});
		document.querySelectorAll('[data-mfx-prog-pct]').forEach(function (p) {
			p.textContent = pct + '%';
		});
		if (st.text) {
			['left-discover-fb', 'right-discover-fb'].forEach(function (id) {
				const fb = document.getElementById(id);
				if (fb) {
					fb.textContent = st.text;
					fb.style.display = '';
				}
			});
		}
	}

	function startMfxProgressPoll(initialText) {
		if (mfxProgressPollTimer) {
			clearInterval(mfxProgressPollTimer);
			mfxProgressPollTimer = null;
		}
		const prevSeq = (state.mfxStatus && typeof state.mfxStatus.seq === 'number') ? state.mfxStatus.seq : 0;
		state.mfxStatus = { seq: prevSeq, active: true, progress: 8, text: initialText || '' };
		updateMfxProgressDom();

		let ticks = 0;
		mfxProgressPollTimer = setInterval(function () {
			ticks++;
			fetch('/?cmd=uistatus', { cache: 'no-store' })
				.then(function (r) { return r.text(); })
				.then(function (text) {
					const s = text.indexOf('{');
					const e = text.lastIndexOf('}');
					if (s === -1 || e === -1 || e < s) return;
					const data = JSON.parse(text.slice(s, e + 1));
					if (data.mfxStatus && typeof data.mfxStatus.seq === 'number' && data.mfxStatus.seq !== prevSeq) {
						state.mfxStatus = data.mfxStatus;
						if (data.mfxStatus.text) state.discoverStatus = data.mfxStatus.text;
						updateMfxProgressDom();
						if (!data.mfxStatus.active) {
							clearInterval(mfxProgressPollTimer);
							mfxProgressPollTimer = null;
							refreshUiStatus();
							return;
						}
					} else if (state.mfxStatus && state.mfxStatus.active && state.mfxStatus.progress < 30) {
						state.mfxStatus.progress = Math.min(30, state.mfxStatus.progress + 2);
						updateMfxProgressDom();
					}
					if (ticks >= 70) {
						clearInterval(mfxProgressPollTimer);
						mfxProgressPollTimer = null;
						if (state.mfxStatus && state.mfxStatus.active) {
							state.mfxStatus.active = false;
							updateMfxProgressDom();
						}
					}
				})
				.catch(function () {});
		}, 650);
	}

	function refreshUiStatus(callback) {
		fetch(buildUiStatusUrl(), { cache: 'no-store' })
			.then(function (r) { return r.text(); })
			.then(function (text) {
				const start = text.indexOf('{');
				const end = text.lastIndexOf('}');
				if (start === -1 || end === -1 || end < start) return;
				const data = JSON.parse(text.slice(start, end + 1));
				state.booster = !!data.booster;
				if (state.langMode === 'auto') {
					const autoLang = detectBrowserLang();
					if (state.lang !== autoLang) {
						state.lang = autoLang;
						updateChromeTexts();
					}
				} else if (data.language && I18N[data.language] && state.langMode !== state.lang) {
					state.lang = data.language;
					updateChromeTexts();
				}
				if (typeof data.lanIp === 'string' && data.lanIp !== state.lanIp) {
					state.lanIp = data.lanIp;
					if (state.uiMode === 'modern' && (state.activeTab === 'more' || state.centerView === 'more')) {
						renderMorePane();
					}
				}
				if (typeof data.canPowerOff === 'boolean') {
					state.canPowerOff = data.canPowerOff;
				}
				if (Array.isArray(data.cameras)) {
					const nextSig = JSON.stringify(data.cameras);
					if (nextSig !== getCamerasSignature()) {
						state.cameras = data.cameras;
						updateCameraButtonsVisibility();
						renderLayoutControls();
					}
				}
				if (Array.isArray(data.detectedCameras)) {
					state.detectedCameras = data.detectedCameras;
				}
				if (typeof data.globalMute === 'boolean') {
					state.globalMute = data.globalMute;
				}
				if (typeof data.mfxMasterEnabled === 'boolean') {
					state.mfxMasterEnabled = data.mfxMasterEnabled;
				}
				if (typeof data.trackProtocols === 'number' && data.trackProtocols >= 1 && data.trackProtocols <= 7) {
					state.trackProtocols = data.trackProtocols;
				}
				if (data.telemetry) {
					state.telemetry = data.telemetry;
					updateTelemetryHeader();
				}
				if (data.discovered && data.discovered.seq > state.lastDiscoverSeq) {
					state.lastDiscoverSeq = data.discovered.seq;
				}
				if (data.mfxStatus && typeof data.mfxStatus.seq === 'number' && data.mfxStatus.seq !== state.mfxStatus.seq) {
					state.mfxStatus = data.mfxStatus;
					if (data.mfxStatus.text) {
						state.discoverStatus = data.mfxStatus.text;
					}
					updateMfxProgressDom();
				}
				state.controls = Array.isArray(data.controls) ? data.controls : [];
				state.locos = Array.isArray(data.locos) ? data.locos : [];
				state.switches = Array.isArray(data.switches) ? data.switches : [];
				state.signals = Array.isArray(data.signals) ? data.signals : [];
				state.accessories = Array.isArray(data.accessories) ? data.accessories : [];
				state.routes = Array.isArray(data.routes) ? data.routes : [];
				state.tracks = Array.isArray(data.tracks) ? data.tracks : [];
				state.anyAutoMode = !!data.anyAutoMode;
				state.remoteLocos = (data.remoteLocos && typeof data.remoteLocos === 'object') ? data.remoteLocos : {};
				updateConnectionHeader();
				updateBoosterButtons();
				if (state.uiMode === 'modern') {
					applyLayout();
					if (isDesktopOrTablet()) {
						const curPP = getDesktopFuncPerPage(32);
						if (curPP !== state.lastDeskFuncPerPage) {
							state.lastDeskFuncPerPage = curPP;
							renderLocoPane('left');
							renderLocoPane('right');
						}
					}
					updateLayoutAddressBadges();
				}
				if (typeof callback === 'function') callback();
			})
			.catch(function () {});
	}

	function matchesLogFilter(line, filter) {
		const s = line.toLowerCase();
		if (filter === 'all') return true;
		if (filter === 'mfx') {
			return s.indexOf('mfx') !== -1 || s.indexOf('bind') !== -1 || s.indexOf('verify') !== -1
				|| s.indexOf('discovery') !== -1 || s.indexOf('neuanmelde') !== -1 || s.indexOf('uid=') !== -1;
		}
		if (filter === 'power') {
			return s.indexOf('kurzschluss') !== -1 || s.indexOf('overload') !== -1 || s.indexOf('überlast') !== -1
				|| s.indexOf('ueberlast') !== -1 || s.indexOf('short') !== -1 || s.indexOf('booster') !== -1
				|| s.indexOf('gleisspannung') !== -1 || s.indexOf('strom') !== -1 || s.indexOf('stop') !== -1;
		}
		if (filter === 'cmd') {
			return s.indexOf('setze ') !== -1 || s.indexOf('kommando') !== -1 || s.indexOf('geschwindigkeit') !== -1
				|| s.indexOf('speed') !== -1 || s.indexOf('fahrtrichtung') !== -1 || s.indexOf('direction') !== -1
				|| s.indexOf('funktion') !== -1 || s.indexOf('function') !== -1 || s.indexOf('weiche') !== -1
				|| s.indexOf('switch') !== -1 || s.indexOf('signal') !== -1 || s.indexOf('cv ') !== -1
				|| s.indexOf('mute') !== -1 || s.indexOf('booster') !== -1;
		}
		if (filter === 'warn') {
			return s.indexOf('error:') !== -1 || s.indexOf('fehler') !== -1 || s.indexOf('warning:') !== -1
				|| s.indexOf('warnung') !== -1 || s.indexOf('timeout') !== -1 || s.indexOf('kurzschluss') !== -1
				|| s.indexOf('overload') !== -1 || s.indexOf('abgebrochen') !== -1;
		}
		return true;
	}

	function logLineClass(line) {
		const s = line.toLowerCase();
		if (s.indexOf('error:') !== -1 || s.indexOf('kurzschluss') !== -1 || s.indexOf('overload') !== -1 || s.indexOf('überlast') !== -1) {
			return 'rc-log-line rc-log-err';
		}
		if (s.indexOf('warning:') !== -1 || s.indexOf('warnung') !== -1 || s.indexOf('timeout') !== -1) {
			return 'rc-log-line rc-log-warn';
		}
		if (s.indexOf('mfx') !== -1 || s.indexOf('bind') !== -1 || s.indexOf('verify') !== -1 || s.indexOf('discovery') !== -1) {
			return 'rc-log-line rc-log-mfx';
		}
		return 'rc-log-line';
	}

	function renderLogBox(forceScrollBottom) {
		const box = document.getElementById('rc-log-box');
		if (!box) return;
		const wasAtBottom = forceScrollBottom || ((box.scrollHeight - box.scrollTop - box.clientHeight) < 36);
		const prevScrollTop = box.scrollTop;
		const filter = state.logFilter || 'all';
		const q = (state.logQuery || '').trim().toLowerCase();
		const filtered = state.logLines.filter(function (line) {
			if (!matchesLogFilter(line, filter)) return false;
			if (q && line.toLowerCase().indexOf(q) === -1) return false;
			return true;
		});
		if (!filtered.length) {
			box.innerHTML = '<div class="rc-log-empty">' + escapeHtml(t('logEmpty')) + '</div>';
			return;
		}
		box.innerHTML = filtered.map(function (line) {
			return '<div class="' + logLineClass(line) + '">' + escapeHtml(line) + '</div>';
		}).join('');
		if (wasAtBottom) {
			box.scrollTop = box.scrollHeight;
		} else {
			box.scrollTop = prevScrollTop;
		}
	}

	function fetchServerLog(scrollToBottom) {
		fetch('/?cmd=getlog', { cache: 'no-store' })
			.then(function (r) { return r.text(); })
			.then(function (txt) {
				state.logLines = txt.split(/\r?\n/).filter(function (l) { return l.trim().length > 0; });
				state.logLoaded = true;
				renderLogBox(!!scrollToBottom);
			})
			.catch(function () {});
	}

	function observeNativeUpdates() {
		const layoutEl = document.getElementById('layout');
		if (layoutEl && typeof MutationObserver !== 'undefined') {
			let layoutFitTimer = null;
			new MutationObserver(function () {
				if (state.uiMode !== 'modern' || state.centerView !== 'layout' || state.layoutManualZoom) return;
				if (layoutFitTimer) clearTimeout(layoutFitTimer);
				layoutFitTimer = setTimeout(function () {
					fitLayoutToHost();
				}, 80);
			}).observe(layoutEl, { childList: true });
		}

		const boosterBtn = document.getElementById('skip_booster');
		if (boosterBtn && typeof MutationObserver !== 'undefined') {
			new MutationObserver(function () {
				state.booster = boosterBtn.classList.contains('button_on');
				updateBoosterButtons();
			}).observe(boosterBtn, { attributes: true, attributeFilter: ['class'] });
		}

		const legacyMuteBtn = document.getElementById('skip_globalmute');
		if (legacyMuteBtn && typeof MutationObserver !== 'undefined') {
			new MutationObserver(function () {
				state.globalMute = legacyMuteBtn.classList.contains('button_on');
				updateBoosterButtons();
			}).observe(legacyMuteBtn, { attributes: true, attributeFilter: ['class'] });
		}

		const statusEl = document.getElementById('status');
		if (statusEl && typeof MutationObserver !== 'undefined') {
			let logSyncTimer = null;
			new MutationObserver(function () {
				const logBox = document.getElementById('rc-log-box');
				if (!logBox) return;
				if (logSyncTimer) clearTimeout(logSyncTimer);
				logSyncTimer = setTimeout(function () {
					fetchServerLog(false);
				}, 350);
			}).observe(statusEl, { childList: true, subtree: true, characterData: true });
		}

		const popupEl = document.getElementById('popup');
		if (popupEl && typeof MutationObserver !== 'undefined') {
			function wrapPopupFooterButtons() {
				if (state.uiMode !== 'modern') return;
				if (popupEl.querySelector(':scope > .rc-popup-footer')) return;
				const directButtons = Array.prototype.slice.call(popupEl.children).filter(function (el) {
					return el.tagName === 'BUTTON';
				});
				if (directButtons.length === 0) return;
				const footer = document.createElement('div');
				footer.className = 'rc-popup-footer';
				directButtons.forEach(function (btn) { footer.appendChild(btn); });
				popupEl.appendChild(footer);
			}

			function injectTrackProtocolsInControlPopup() {
				if (state.uiMode !== 'modern') return;
				const isControlPopup = !!popupEl.querySelector('#b_controledit_0, input[name="cmd"][value="controlsave"]');
				if (!isControlPopup) return;
				const contentBox = popupEl.querySelector('.popup_content');
				if (!contentBox || contentBox.querySelector('#rc-popup-trackprotos')) return;

				const wrap = document.createElement('div');
				wrap.id = 'rc-popup-trackprotos';
				wrap.style.cssText = 'margin-top:16px;padding-top:12px;border-top:1px solid var(--rc-border);';
				wrap.innerHTML = [
					'<div style="font-weight:700;font-size:14px;color:#fff;margin-bottom:2px;">' + escapeHtml(t('trackProtoTitle')) + '</div>',
					'<div style="font-size:12px;color:var(--rc-text-muted);margin-bottom:8px;">' + escapeHtml(t('trackProtoDesc')) + '</div>',
					'<div class="rc-proto-grid" style="margin-bottom:0;">',
					'  <button type="button" class="rc-proto-btn' + ((state.trackProtocols & 1) ? ' active' : '') + '" data-popup-trackproto="1">MM2</button>',
					'  <button type="button" class="rc-proto-btn' + ((state.trackProtocols & 2) ? ' active' : '') + '" data-popup-trackproto="2">mfx</button>',
					'  <button type="button" class="rc-proto-btn' + ((state.trackProtocols & 4) ? ' active' : '') + '" data-popup-trackproto="4">DCC</button>',
					'</div>'
				].join('');
				contentBox.appendChild(wrap);

				wrap.querySelectorAll('[data-popup-trackproto]').forEach(function (btn) {
					btn.addEventListener('click', function () {
						const bit = parseInt(btn.getAttribute('data-popup-trackproto'), 10) || 0;
						const nextMask = state.trackProtocols ^ bit;
						if (nextMask === 0) return;
						state.trackProtocols = nextMask;
						wrap.querySelectorAll('[data-popup-trackproto]').forEach(function (b) {
							const bBit = parseInt(b.getAttribute('data-popup-trackproto'), 10) || 0;
							b.classList.toggle('active', !!(state.trackProtocols & bBit));
						});
						sendCmd('/?cmd=trackprotocols&mask=' + nextMask);
					});
				});
			}

			function openImageCropModal(img, fileInput) {
				const existing = document.getElementById('rc-crop-modal');
				if (existing) existing.remove();

				const targetW = 235;
				const targetH = 100;
				let rotDeg = 0;
				let zoom = 1;
				let panX = 0;
				let panY = 0;

				const modal = document.createElement('div');
				modal.id = 'rc-crop-modal';
				modal.className = 'rc-modal-backdrop';
				modal.style.zIndex = '1800';
				modal.innerHTML = [
					'<div class="rc-modal-box" style="width:min(440px,95vw);">',
					'  <h3 class="rc-modal-title">' + escapeHtml(t('cropTitle')) + '</h3>',
					'  <div class="rc-modal-sub">' + escapeHtml(t('cropHint')) + '</div>',
					'  <div class="rc-crop-stage">',
					'    <canvas id="rc-crop-canvas" width="' + (targetW * 2) + '" height="' + (targetH * 2) + '"></canvas>',
					'  </div>',
					'  <div class="rc-crop-controls">',
					'    <span class="rc-crop-lbl">' + escapeHtml(t('cropZoom')) + '</span>',
					'    <input type="range" id="rc-crop-zoom" class="rc-crop-slider" min="100" max="400" value="100">',
					'    <button type="button" id="rc-crop-rot" class="rc-sb-act-btn" title="90°">' + rcIcon('rotate') + '</button>',
					'  </div>',
					'  <div class="rc-dir-grid" style="margin-bottom:0;">',
					'    <button type="button" id="rc-crop-cancel" class="rc-btn-secondary" style="justify-content:center;">' + escapeHtml(t('cancelBtn')) + '</button>',
					'    <button type="button" id="rc-crop-apply" class="rc-btn-primary">' + escapeHtml(t('cropApply')) + '</button>',
					'  </div>',
					'</div>'
				].join('\n');
				document.body.appendChild(modal);

				modal.addEventListener('keydown', function (ev) {
					if (ev.key === 'Escape') { modal.remove(); return; }
					ev.stopPropagation();
				});

				const canvas = document.getElementById('rc-crop-canvas');
				const ctx = canvas.getContext('2d');
				const zoomInput = document.getElementById('rc-crop-zoom');

				function drawToCanvas(outCanvas, outW, outH) {
					const c = outCanvas.getContext('2d');
					if (!c) return;
					c.clearRect(0, 0, outW, outH);
					const swapped = (rotDeg % 180) !== 0;
					const srcW = swapped ? img.height : img.width;
					const srcH = swapped ? img.width : img.height;
					const baseScale = Math.max(outW / srcW, outH / srcH);
					const scale = baseScale * zoom;
					const ratio = outW / (targetW * 2);

					c.save();
					c.translate(outW / 2 + panX * ratio, outH / 2 + panY * ratio);
					c.rotate((rotDeg * Math.PI) / 180);
					c.scale(scale, scale);
					c.drawImage(img, -img.width / 2, -img.height / 2);
					c.restore();
				}

				function redraw() {
					drawToCanvas(canvas, canvas.width, canvas.height);
				}
				redraw();

				let dragging = false;
				let lastX = 0;
				let lastY = 0;
				canvas.addEventListener('pointerdown', function (ev) {
					dragging = true;
					lastX = ev.clientX;
					lastY = ev.clientY;
					if (canvas.setPointerCapture) {
						try { canvas.setPointerCapture(ev.pointerId); } catch (e) { /* ignore */ }
					}
				});
				canvas.addEventListener('pointermove', function (ev) {
					if (!dragging) return;
					const rect = canvas.getBoundingClientRect();
					const factor = rect.width > 0 ? (canvas.width / rect.width) : 1;
					panX += (ev.clientX - lastX) * factor;
					panY += (ev.clientY - lastY) * factor;
					lastX = ev.clientX;
					lastY = ev.clientY;
					redraw();
				});
				function stopDrag() { dragging = false; }
				canvas.addEventListener('pointerup', stopDrag);
				canvas.addEventListener('pointercancel', stopDrag);
				canvas.addEventListener('wheel', function (ev) {
					ev.preventDefault();
					const next = Math.max(100, Math.min(400, Math.round(zoom * 100) + (ev.deltaY < 0 ? 15 : -15)));
					zoom = next / 100;
					zoomInput.value = String(next);
					redraw();
				}, { passive: false });

				zoomInput.addEventListener('input', function () {
					zoom = (parseInt(zoomInput.value, 10) || 100) / 100;
					redraw();
				});

				document.getElementById('rc-crop-rot').addEventListener('click', function () {
					rotDeg = (rotDeg + 90) % 360;
					panX = 0;
					panY = 0;
					redraw();
				});

				document.getElementById('rc-crop-cancel').addEventListener('click', function () {
					modal.remove();
				});

				document.getElementById('rc-crop-apply').addEventListener('click', function () {
					const outCanvas = document.createElement('canvas');
					outCanvas.width = targetW;
					outCanvas.height = targetH;
					drawToCanvas(outCanvas, targetW, targetH);
					outCanvas.toBlob(function (blob) {
						if (blob && typeof DataTransfer !== 'undefined') {
							const pngFile = new File([blob], 'loco.png', { type: 'image/png' });
							const dt = new DataTransfer();
							dt.items.add(pngFile);
							fileInput.files = dt.files;
						}
						let prev = popupEl.querySelector('#rc-img-preview');
						if (!prev) {
							prev = document.createElement('img');
							prev.id = 'rc-img-preview';
							prev.style.cssText = 'display:block;margin-top:8px;max-width:235px;max-height:100px;border-radius:6px;border:1px solid var(--rc-border);background:#090a0d;';
							fileInput.insertAdjacentElement('afterend', prev);
						}
						prev.src = outCanvas.toDataURL('image/png');
						modal.remove();
					}, 'image/png');
				});
			}

			function attachClientImageResizer() {
				if (state.uiMode !== 'modern') return;
				const fileInput = popupEl.querySelector('input[type="file"][name="image"]');
				if (!fileInput || fileInput.getAttribute('data-rc-resizer') === '1') return;
				fileInput.setAttribute('data-rc-resizer', '1');
				fileInput.addEventListener('change', function () {
					const file = fileInput.files && fileInput.files[0];
					if (!file) return;
					const reader = new FileReader();
					reader.onload = function () {
						const img = new Image();
						img.onload = function () {
							openImageCropModal(img, fileInput);
						};
						img.src = reader.result;
					};
					reader.readAsDataURL(file);
				});
			}

			new MutationObserver(function () {
				if (state.uiMode === 'modern') {
					if (popupEl.style.display === 'none') {
						refreshUiStatus();
					} else {
						wrapPopupFooterButtons();
						injectTrackProtocolsInControlPopup();
						attachClientImageResizer();
					}
				}
			}).observe(popupEl, { attributes: true, attributeFilter: ['style', 'class'], childList: true });
		}

		if (window.updater && typeof window.updater.addEventListener === 'function') {
			window.updater.addEventListener('message', function (event) {
				if (!event || !event.data) return;
				const map = {};
				event.data.split(';').forEach(function (pair) {
					const idx = pair.indexOf('=');
					if (idx > 0) map[pair.slice(0, idx)] = pair.slice(idx + 1);
				});

				// Live-Telemetrie per SSE (ersetzt 3s HTTP-Polling!)
				if (map.command === 'telemetry') {
					state.telemetry = {
						hasVoltage: map.v !== undefined,
						voltage: map.v !== undefined ? parseFloat(map.v) : 0,
						hasCurrent: map.c !== undefined,
						current: map.c !== undefined ? parseFloat(map.c) : 0,
						hasTemp: map.t !== undefined,
						temp: map.t !== undefined ? parseFloat(map.t) : 0
					};
					updateTelemetryHeader();
					return;
				}

				// Automatisch neue/geaenderte Loks, Weichen, Signale, Zubehoer & Fahrstrassen sofort laden
				if (map.command === 'locosettings' || map.command === 'locodelete'
					|| map.command === 'multipleunitsettings' || map.command === 'multipleunitdelete'
					|| map.command === 'switchsettings' || map.command === 'switchdelete'
					|| map.command === 'signalsettings' || map.command === 'signaldelete'
					|| map.command === 'accessorysettings' || map.command === 'accessorydelete'
					|| map.command === 'routesettings' || map.command === 'routedelete') {
					refreshUiStatus();
					return;
				}

				// Live-Sync fuer Schaltpult (Weichen, Signale, Zubehoer)
				if (map.command === 'switchstate' && map.switch !== undefined) {
					const swId = parseInt(map.switch, 10);
					const sw = state.switches.find(function (s) { return s.id === swId; });
					if (sw) {
						sw.state = (map.state === 'turnout' || map.state === '0') ? 0 : ((map.state === 'third' || map.state === '2') ? 2 : 1);
						if (state.uiMode === 'modern' && state.centerView === 'switchboard') renderSwitchboard();
					}
					return;
				}
				if (map.command === 'signalstate' && map.signal !== undefined) {
					const sigId = parseInt(map.signal, 10);
					const sig = state.signals.find(function (s) { return s.id === sigId; });
					if (sig) {
						sig.state = (map.state === 'stop' || map.state === '0') ? 0 : 1;
						if (state.uiMode === 'modern' && state.centerView === 'switchboard') renderSwitchboard();
					}
					return;
				}
				if (map.command === 'accessorystate' && map.accessory !== undefined) {
					const accId = parseInt(map.accessory, 10);
					const acc = state.accessories.find(function (a) { return a.id === accId; });
					if (acc) {
						acc.state = (map.state === 'off' || map.state === '0') ? 0 : 1;
						if (state.uiMode === 'modern' && state.centerView === 'switchboard') renderSwitchboard();
					}
					return;
				}

				// Live-Sync fuer Geschwindigkeit, Richtung & Funktionen mit gezielten DOM-Updates (ohne komplettes Re-Render)
				if (map.command === 'locospeed' || map.command === 'locoorientation' || map.command === 'locofunction') {
					const locoId = parseInt(map.loco, 10);
					const loco = state.locos.find(function (l) { return l.id === locoId; });
					if (loco) {
						if (map.command === 'locospeed' && map.speed !== undefined) {
							loco.speed = parseInt(map.speed, 10) || 0;
						} else if (map.command === 'locoorientation' && map.orientation !== undefined) {
							loco.orientation = (map.orientation === 'right' || map.orientation === '1' || map.orientation === 'true') ? 1 : 0;
						} else if (map.command === 'locofunction' && map.function !== undefined) {
							const fnNr = parseInt(map.function, 10);
							const fnOn = (map.on === 'true' || map.on === '1');
							const fnObj = (loco.functions || []).find(function (f) { return f.nr === fnNr; });
							if (fnObj) fnObj.state = fnOn;
						}
						if (state.uiMode === 'modern') {
							['left', 'right'].forEach(function (slotName) {
								if (state.slots[slotName].mode !== 'loco' || state.slots[slotName].locoId !== locoId) return;
								const prefix = 'rc-' + slotName + '-';
								const pane = document.getElementById('rc-pane-' + slotName);
								if (!pane) return;
								if (map.command === 'locospeed') {
									const maxS = loco.maxSpeed || 1000;
									const pct = Math.round((loco.speed / maxS) * 100);
									const sl = document.getElementById(prefix + 'slider');
									if (sl) { sl.value = String(loco.speed); sl.style.setProperty('--rc-pct', pct + '%'); }
									const pEl = document.getElementById(prefix + 'pct');
									if (pEl) pEl.textContent = pct + '%';
									const rEl = document.getElementById(prefix + 'raw');
									if (rEl) rEl.textContent = String(loco.speed);
									pane.querySelectorAll('.rc-step-btn, .rc-mt-step-btn').forEach(function (b) {
										const sv = parseInt(b.getAttribute('data-speed'), 10);
										b.classList.toggle('active', (sv === 0 && loco.speed === 0) || (sv > 0 && Math.abs(loco.speed - sv) <= 15));
									});
								} else if (map.command === 'locoorientation') {
									const rev = document.getElementById(prefix + 'rev');
									const fwd = document.getElementById(prefix + 'fwd');
									if (rev) rev.classList.toggle('active', loco.orientation === 0);
									if (fwd) fwd.classList.toggle('active', loco.orientation === 1);
									const dirBtn = document.getElementById(prefix + 'dir-toggle');
									if (dirBtn) dirBtn.innerHTML = loco.orientation === 1 ? (escapeHtml(t('forward')) + ' &#9654;') : ('&#9664; ' + escapeHtml(t('reverse')));
								} else if (map.command === 'locofunction' && map.function !== undefined) {
									const fnBtn = pane.querySelector('.rc-func-btn[data-fn="' + parseInt(map.function, 10) + '"]');
									if (fnBtn) {
										fnBtn.classList.toggle('active', map.on === 'true' || map.on === '1');
										refreshLocoBankDots(pane);
									}
								}
							});
							if (!isDesktopOrTablet() && state.slots.left.mode === 'loco' && state.slots.left.locoId === locoId && (map.command === 'locospeed' || map.command === 'locoorientation')) {
								renderMiniThrottle();
							}
						}
					}
					return;
				}

				if (map.command === 'program' && map.cv !== undefined && map.value !== undefined) {
					const cvNum = parseInt(map.cv, 10);
					const cvVal = parseInt(map.value, 10);
					if (!isNaN(cvNum) && !isNaN(cvVal)) {
						state.cv.values[cvNum] = cvVal;
						state.cv.manualCv = cvNum;
						state.cv.manualVal = cvVal;
						state.dccDec.values[cvNum] = cvVal;
						const dccInp = document.getElementById('rc-dccp-val-' + cvNum);
						if (dccInp) dccInp.value = String(cvVal);
						if (state.moreTab === 'mfxmap' && (cvNum === 8 || cvNum === 7 || cvNum === 29)) {
							renderMorePane();
						}
						const qInput = document.getElementById('rc-cv-val-' + cvNum);
						if (qInput) qInput.value = String(cvVal);
						const mNumEl = document.getElementById('rc-cv-manual-num');
						const mValEl = document.getElementById('rc-cv-manual-val');
						if (mNumEl) mNumEl.value = String(cvNum);
						if (mValEl) mValEl.value = String(cvVal);
						setCvStatus('CV ' + cvNum + ' ' + t('cvReadResult') + ': ' + cvVal + ' (0x' + cvVal.toString(16).toUpperCase().padStart(2, '0') + ')');
					}
				}
			});
		}
	}

	function init() {
		buildShell();
		const modernApp = document.getElementById('rc-modern-app');
		if (modernApp) {
			modernApp.addEventListener('keydown', function (ev) {
				const tag = ev.target && ev.target.tagName;
				if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (ev.target && ev.target.isContentEditable)) {
					ev.stopPropagation();
				}
			});
		}
		document.addEventListener('keydown', function (ev) {
			if (state.uiMode !== 'modern' || ev.ctrlKey || ev.altKey || ev.metaKey || ev.repeat) return;
			if (window.rcKeymap && window.rcKeymap.isCapturing()) return;
			const tag = ev.target && ev.target.tagName;
			if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || (ev.target && ev.target.isContentEditable)) return;
			const action = window.rcKeymap ? window.rcKeymap.matchAction(ev) : ((ev.key === 'm' || ev.key === 'M') ? 'globalMute' : null);
			if (!action) return;

			if (action === 'globalMute') {
				const muteBtn = document.getElementById('rc-btn-mute');
				if (muteBtn) { ev.preventDefault(); muteBtn.click(); }
				return;
			}
			if (action === 'boosterToggle') {
				const btn = document.getElementById(state.booster ? 'rc-btn-stop' : 'rc-btn-go');
				if (btn) { ev.preventDefault(); btn.click(); }
				return;
			}
			if (action === 'stopAll') {
				const stopBtn = document.getElementById('rc-btn-stop');
				if (stopBtn) { ev.preventDefault(); stopBtn.click(); }
				return;
			}

			const slotLocoId = state.slots && state.slots.left ? state.slots.left.locoId : 0;
			const loco = slotLocoId ? state.locos.find(function (l) { return l.id === slotLocoId; }) : null;
			if (!loco) return;
			const maxSpeed = loco.maxSpeed || 1000;
			const adjustSpeed = function (delta) {
				const next = Math.max(0, Math.min(maxSpeed, (loco.speed || 0) + delta));
				loco.speed = next;
				sendCmd('/?cmd=locospeed&loco=' + loco.id + '&speed=' + next);
				syncCoupledPartnersSpeed(loco, next, maxSpeed);
				renderLocoSlot('left');
			};
			if (action === 'speedUp') { ev.preventDefault(); adjustSpeed(30); }
			else if (action === 'speedDown') { ev.preventDefault(); adjustSpeed(-30); }
			else if (action === 'speedFastUp') { ev.preventDefault(); adjustSpeed(120); }
			else if (action === 'speedFastDown') { ev.preventDefault(); adjustSpeed(-120); }
			else if (action === 'speedStop') { ev.preventDefault(); adjustSpeed(-maxSpeed); }
			else if (action === 'dirLeft' || action === 'dirRight') {
				ev.preventDefault();
				const dir = action === 'dirRight' ? 1 : 0;
				loco.orientation = dir;
				sendCmd('/?cmd=locoorientation&loco=' + loco.id + '&on=' + dir);
				syncCoupledPartnersOrientation(loco, dir);
				renderLocoSlot('left');
			}
			else if (action.indexOf('fn') === 0) {
				const fnNr = parseInt(action.substring(2), 10);
				if (!isNaN(fnNr) && Array.isArray(loco.functions)) {
					const fnObj = loco.functions.find(function (f) { return f.nr === fnNr; });
					if (fnObj) {
						ev.preventDefault();
						const nextState = !fnObj.state;
						fnObj.state = nextState;
						sendCmd('/?cmd=locofunction&loco=' + loco.id + '&function=' + fnNr + '&on=' + (nextState ? '1' : '0'));
						renderLocoSlot('left');
					}
				}
			}
		});
		function showDesktopUiWelcome() {
			if (document.getElementById('rc-ui-welcome-modal')) return;
			const isDe = (state.lang === 'de');
			const isEs = (state.lang === 'es');
			const title = isDe ? 'Ansicht wählen' : (isEs ? 'Elegir vista' : 'Choose your view');
			const desc = isDe
				? 'Du kannst jederzeit unter „Mehr → Optionen“ (oder oben rechts in der klassischen Leiste) wechseln.'
				: (isEs ? 'Puedes cambiar en cualquier momento en Más → Opciones (o arriba a la derecha en la barra clásica).'
					: 'You can switch anytime under More → Options (or top-right in the classic toolbar).');
			const rememberTxt = isDe ? 'Auswahl für dieses Gerät merken' : (isEs ? 'Recordar selección en este dispositivo' : 'Remember choice for this device');
			const modernLabel = isDe ? 'Moderne Ansicht' : (isEs ? 'Vista moderna' : 'Modern View');
			const modernSub = isDe ? 'Dark-Mode Cockpit · Touch & Desktop' : (isEs ? 'Cockpit oscuro · Táctil y PC' : 'Dark cockpit · Touch & Desktop');
			const keepTxt = isDe ? 'Moderne Ansicht nutzen' : (isEs ? 'Usar vista moderna' : 'Use Modern View');
			const legacyLabel = isDe ? 'Klassische Ansicht' : (isEs ? 'Vista clásica' : 'Classic Legacy UI');
			const legacySub = isDe ? 'Gewohntes RailControl-Layout' : (isEs ? 'Diseño clásico de RailControl' : 'Original RailControl layout');
			const legacyTxt = isDe ? 'Klassische Ansicht nutzen' : (isEs ? 'Usar vista clásica' : 'Use Classic View');

			const modernThumbSvg = '<svg viewBox="0 0 240 135" class="rc-welcome-svg">'
				+ '<rect width="240" height="135" rx="8" fill="#0b0f16"/>'
				+ '<rect x="6" y="6" width="228" height="14" rx="4" fill="#151b26"/>'
				+ '<rect x="10" y="9" width="28" height="8" rx="3" fill="#0284c7"/>'
				+ '<rect x="88" y="9" width="64" height="8" rx="3" fill="#1e293b"/>'
				+ '<rect x="104" y="9" width="20" height="8" rx="3" fill="#0284c7"/>'
				+ '<rect x="6" y="24" width="52" height="90" rx="5" fill="#131922" stroke="#232c3b"/>'
				+ '<rect x="10" y="29" width="44" height="14" rx="3" fill="#1e2736"/>'
				+ '<rect x="10" y="47" width="13" height="10" rx="2" fill="#1e2736"/><rect x="25" y="47" width="13" height="10" rx="2" fill="#1e2736"/><rect x="40" y="47" width="13" height="10" rx="2" fill="#1e2736"/>'
				+ '<rect x="10" y="60" width="13" height="10" rx="2" fill="#1e2736"/><rect x="25" y="60" width="13" height="10" rx="2" fill="#1e2736"/><rect x="40" y="60" width="13" height="10" rx="2" fill="#1e2736"/>'
				+ '<rect x="10" y="92" width="44" height="4" rx="2" fill="#1e293b"/><rect x="10" y="92" width="20" height="4" rx="2" fill="#0284c7"/><circle cx="30" cy="94" r="4" fill="#1e293b" stroke="#38bdf8" stroke-width="1.5"/>'
				+ '<rect x="10" y="102" width="44" height="8" rx="2" fill="#1e2736"/>'
				+ '<rect x="62" y="24" width="116" height="90" rx="5" fill="#080b10" stroke="#232c3b"/>'
				+ '<path d="M80 74 L92 52 L148 52 L160 74 L160 94 L148 102 L92 102 L80 94 Z" fill="none" stroke="#e2e8f0" stroke-width="2.5"/>'
				+ '<line x1="90" y1="74" x2="150" y2="74" stroke="#e2e8f0" stroke-width="2.2"/>'
				+ '<line x1="98" y1="74" x2="112" y2="88" stroke="#38bdf8" stroke-width="2.4"/><line x1="112" y1="88" x2="142" y2="88" stroke="#e2e8f0" stroke-width="2.2"/>'
				+ '<rect x="182" y="24" width="52" height="90" rx="5" fill="#131922" stroke="#232c3b"/>'
				+ '<rect x="186" y="29" width="44" height="14" rx="3" fill="#1e2736"/>'
				+ '<rect x="186" y="47" width="20" height="11" rx="2" fill="#0284c7"/><rect x="210" y="47" width="20" height="11" rx="2" fill="#1e2736"/>'
				+ '<rect x="186" y="62" width="44" height="10" rx="2" fill="#1e2736"/>'
				+ '<rect x="186" y="92" width="44" height="4" rx="2" fill="#1e293b"/><circle cx="194" cy="94" r="4" fill="#1e293b" stroke="#38bdf8" stroke-width="1.5"/>'
				+ '<rect x="186" y="102" width="44" height="8" rx="2" fill="#1e2736"/>'
				+ '<rect x="62" y="118" width="76" height="11" rx="4" fill="#b91c1c"/>'
				+ '<rect x="142" y="118" width="14" height="11" rx="4" fill="#334155"/>'
				+ '<rect x="160" y="118" width="22" height="11" rx="4" fill="#16a34a"/>'
				+ '</svg>';

			const legacyThumbSvg = '<svg viewBox="0 0 240 135" class="rc-welcome-svg">'
				+ '<rect width="240" height="135" rx="8" fill="#000000"/>'
				+ '<rect x="4" y="4" width="14" height="14" rx="2" fill="#aaaaaa"/><rect x="20" y="4" width="14" height="14" rx="2" fill="#ef4444"/><rect x="36" y="4" width="14" height="14" rx="2" fill="#aaaaaa"/><rect x="52" y="4" width="14" height="14" rx="2" fill="#aaaaaa"/><rect x="68" y="4" width="14" height="14" rx="2" fill="#aaaaaa"/><rect x="84" y="4" width="14" height="14" rx="2" fill="#aaaaaa"/><rect x="100" y="4" width="14" height="14" rx="2" fill="#aaaaaa"/><rect x="116" y="4" width="14" height="14" rx="2" fill="#aaaaaa"/>'
				+ '<rect x="222" y="4" width="14" height="14" rx="2" fill="#aaaaaa"/>'
				+ '<rect x="4" y="21" width="46" height="6" rx="1" fill="#ffffff"/>'
				+ '<rect x="53" y="21" width="183" height="6" rx="1" fill="#ffffff"/>'
				+ '<rect x="4" y="30" width="46" height="80" fill="#0a0a0a" stroke="#444"/>'
				+ '<rect x="53" y="30" width="132" height="66" fill="#050505" stroke="#555"/>'
				+ '<path d="M68 62 L78 44 L148 44 L158 62 L158 80 L148 86 L78 86 L68 80 Z" fill="none" stroke="#ffffff" stroke-width="2.2"/>'
				+ '<line x1="76" y1="62" x2="150" y2="62" stroke="#ffffff" stroke-width="2"/>'
				+ '<line x1="88" y1="62" x2="102" y2="74" stroke="#ffffff" stroke-width="2"/><line x1="102" y1="74" x2="136" y2="74" stroke="#ffffff" stroke-width="2"/>'
				+ '<rect x="53" y="96" width="132" height="5" fill="#d4d4d4"/>'
				+ '<rect x="185" y="30" width="5" height="66" fill="#d4d4d4"/>'
				+ '<circle cx="18" cy="121" r="10" fill="#000" stroke="#ffffff" stroke-width="1.5"/><line x1="18" y1="121" x2="18" y2="115" stroke="#fff" stroke-width="1.4"/><line x1="18" y1="121" x2="23" y2="123" stroke="#ef4444" stroke-width="1.2"/>'
				+ '<rect x="32" y="113" width="204" height="18" fill="#0a0a0a" stroke="#444"/>'
				+ '</svg>';

			const overlay = document.createElement('div');
			overlay.id = 'rc-ui-welcome-modal';
			overlay.className = 'rc-welcome-overlay';
			overlay.innerHTML = [
				'<div class="rc-welcome-dialog">',
				'  <div class="rc-welcome-head">',
				'    <div>',
				'      <h3 class="rc-welcome-title">' + escapeHtml(title) + '</h3>',
				'      <p class="rc-welcome-desc">' + escapeHtml(desc) + '</p>',
				'    </div>',
				'    <button type="button" id="rc-welcome-close" class="rc-welcome-close" aria-label="Close">&times;</button>',
				'  </div>',
				'  <div class="rc-welcome-cards">',
				'    <div class="rc-welcome-card is-primary" id="rc-welcome-card-modern">',
				'      <div class="rc-welcome-thumb">' + modernThumbSvg + '</div>',
				'      <div class="rc-welcome-card-title">' + escapeHtml(modernLabel) + '</div>',
				'      <div class="rc-welcome-card-sub">' + escapeHtml(modernSub) + '</div>',
				'      <button type="button" id="rc-welcome-modern" class="rc-welcome-btn primary">' + escapeHtml(keepTxt) + '</button>',
				'    </div>',
				'    <div class="rc-welcome-card" id="rc-welcome-card-legacy">',
				'      <div class="rc-welcome-thumb">' + legacyThumbSvg + '</div>',
				'      <div class="rc-welcome-card-title">' + escapeHtml(legacyLabel) + '</div>',
				'      <div class="rc-welcome-card-sub">' + escapeHtml(legacySub) + '</div>',
				'      <button type="button" id="rc-welcome-legacy" class="rc-welcome-btn secondary">' + escapeHtml(legacyTxt) + '</button>',
				'    </div>',
				'  </div>',
				'  <label class="rc-welcome-remember">',
				'    <input type="checkbox" id="rc-welcome-remember" checked>',
				'    <span>' + escapeHtml(rememberTxt) + '</span>',
				'  </label>',
				'</div>'
			].join('');
			const mountHost = document.getElementById('rc-modern-app') || document.body;
			mountHost.appendChild(overlay);

			function dismiss(mode) {
				const remember = !!(overlay.querySelector('#rc-welcome-remember') && overlay.querySelector('#rc-welcome-remember').checked);
				try { sessionStorage.setItem('rc_ui_welcome_closed', '1'); } catch (e) { /* ignore */ }
				if (remember) {
					try { localStorage.setItem(STORAGE_UI_WELCOME, '1'); } catch (e) { /* ignore */ }
				}
				overlay.remove();
				if (mode === 'legacy') {
					setUiMode('legacy', remember);
				} else if (remember) {
					try { localStorage.setItem(STORAGE_UI_MODE, 'modern'); } catch (e) { /* ignore */ }
				}
			}
			overlay.querySelector('#rc-welcome-close').addEventListener('click', function () { dismiss('modern'); });
			overlay.querySelector('#rc-welcome-modern').addEventListener('click', function (ev) { ev.stopPropagation(); dismiss('modern'); });
			overlay.querySelector('#rc-welcome-legacy').addEventListener('click', function (ev) { ev.stopPropagation(); dismiss('legacy'); });
			overlay.querySelector('#rc-welcome-card-modern').addEventListener('click', function () { dismiss('modern'); });
			overlay.querySelector('#rc-welcome-card-legacy').addEventListener('click', function () { dismiss('legacy'); });
			overlay.addEventListener('click', function (ev) { if (ev.target === overlay) dismiss('modern'); });
		}

		function syncLandscapeSide() {
			const appEl = document.getElementById('rc-modern-app');
			if (!appEl) return;
			let isSecondary = false;
			if (window.screen && window.screen.orientation) {
				const stype = String(window.screen.orientation.type || '');
				const sang = Number(window.screen.orientation.angle);
				isSecondary = (stype === 'landscape-secondary' || sang === 270 || sang === -90);
			} else if (typeof window.orientation === 'number') {
				isSecondary = (window.orientation === -90 || window.orientation === 270);
			}
			appEl.classList.toggle('rc-land-left', isSecondary);
		}
		syncLandscapeSide();
		window.addEventListener('orientationchange', syncLandscapeSide);
		window.addEventListener('resize', syncLandscapeSide);

		installThreeWayMenuHook();
		observeNativeUpdates();
		let hadSavedUiMode = false;
		let welcomeDone = false;
		try {
			hadSavedUiMode = !!localStorage.getItem(STORAGE_UI_MODE);
			welcomeDone = (localStorage.getItem(STORAGE_UI_WELCOME) === '1');
		} catch (e) { /* ignore */ }
		setUiMode(state.uiMode, hadSavedUiMode);
		initStationClock();
		window.addEventListener('resize', updateStationClockVisibility);
		if (!welcomeDone && isDesktopOrTablet() && state.uiMode === 'modern') {
			let closedSession = false;
			try { closedSession = (sessionStorage.getItem('rc_ui_welcome_closed') === '1'); } catch (e) { /* ignore */ }
			if (!closedSession) {
				setTimeout(showDesktopUiWelcome, 350);
			}
		}

		// iOS Safari Pinch-to-Zoom in der Modern UI unterbinden (Legacy UI bleibt unveraendert)
		document.addEventListener('gesturestart', function (ev) {
			if (state.uiMode === 'modern') ev.preventDefault();
		}, { passive: false });
		document.addEventListener('gesturechange', function (ev) {
			if (state.uiMode === 'modern') ev.preventDefault();
		}, { passive: false });

		window.addEventListener('pagehide', sendPresenceLeave);
		document.addEventListener('visibilitychange', function () {
			if (document.hidden) sendPresenceLeave();
			else syncRemotePresence(true);
		});
		setInterval(function () {
			syncRemotePresence(true);
		}, 8000);
	}

	if (document.readyState === 'loading') {
		document.addEventListener('DOMContentLoaded', init);
	} else {
		init();
	}
})();
