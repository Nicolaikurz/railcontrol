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
	const STORAGE_TAB = 'rc_active_tab';
	const STORAGE_COCKPIT = 'rc_cockpit_panels';
	const STORAGE_SLOTS = 'rc_loco_slots';
	const STORAGE_PARTNERS = 'rc_coupling_partners';
	const STORAGE_LINKS = 'rc_coupling_links';

	const I18N = {
		de: {
			modernView: 'Moderne Ansicht',
			connecting: 'Verbinde...',
			connected: 'Verbunden',
			noControl: 'Keine Zentrale aktiv',
			paneLeft: 'Lok Links',
			paneCenter: 'Gleisplan',
			paneRight: 'Lok Rechts',
			paneMore: 'Mehr / CV',
			tabControl: 'STEUERUNG',
			tabAddress: 'ADRESSE',
			tabLayout: 'GLEISPLAN',
			tabMore: 'MEHR',
			modeLoco: 'Lok',
			modeAddress: 'Adresse',
			stopAll: 'STOP (AUS)',
			powerOn: 'EIN',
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
			reverse: 'ZURÜCK',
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
			languageTitle: 'Sprache / Language / Idioma',
			languageDesc: 'Gilt für RailControl und diese Oberfläche',
			legacyTitle: 'Alte Ansicht (Legacy UI)',
			legacyDesc: 'Wird pro Gerät im Browser gespeichert',
			mfxTitle: 'mfx-Master aktivieren (Stand-alone)',
			mfxDesc: 'Automatisch passiv sobald eine MS2/CS2 am CAN-Bus erkannt wird',
			trackProtoTitle: 'Gleisprotokolle (Gleisbox)',
			trackProtoDesc: 'Aktive Digitalprotokolle am Gleis (z. B. nur mfx + DCC ohne MM2)',
			manageTitle: 'Einstellungen & Verwaltung',
			btnSettings: 'Einstellungen',
			btnControls: 'Zentralen',
			btnLocos: 'Loks verwalten',
			btnMultipleUnits: 'Mehrfachtraktionen',
			btnNativeProg: 'Nativer Programmierer',
			btnSwitches: 'Weichen',
			btnSignals: 'Signale',
			btnRoutes: 'Fahrstraßen',
			btnShutdown: 'RailControl beenden',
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
			discoverMfx: 'mfx suchen',
			discoverSearching: 'Suche läuft – bitte kurz warten...',
			discoverFound: 'Lok erkannt',
			multiUnitBadge: 'Traktion',
			coupleTitle: 'Koppeln / Steuerwagen',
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
			coupleSyncF1Short: '+F1'
		},
		en: {
			modernView: 'Modern View',
			connecting: 'Connecting...',
			connected: 'Connected',
			noControl: 'No control station active',
			paneLeft: 'Loco Left',
			paneCenter: 'Layout',
			paneRight: 'Loco Right',
			paneMore: 'More / CV',
			tabControl: 'CONTROL',
			tabAddress: 'ADDRESS',
			tabLayout: 'LAYOUT',
			tabMore: 'MORE',
			modeLoco: 'Loco',
			modeAddress: 'Address',
			stopAll: 'STOP (OFF)',
			powerOn: 'ON',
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
			languageTitle: 'Language / Sprache / Idioma',
			languageDesc: 'Applies to RailControl and this interface',
			legacyTitle: 'Legacy View (Old UI)',
			legacyDesc: 'Stored per device in this browser',
			mfxTitle: 'Enable mfx Master (Stand-alone)',
			mfxDesc: 'Automatically passive whenever an MS2/CS2 is detected on the CAN bus',
			trackProtoTitle: 'Track Protocols (Gleisbox)',
			trackProtoDesc: 'Active digital protocols on the track (e.g. mfx + DCC only, without MM2)',
			manageTitle: 'Settings & Management',
			btnSettings: 'Settings',
			btnControls: 'Controls',
			btnLocos: 'Locomotives',
			btnMultipleUnits: 'Multiple Units',
			btnNativeProg: 'Native Programmer',
			btnSwitches: 'Switches',
			btnSignals: 'Signals',
			btnRoutes: 'Routes',
			btnShutdown: 'Shut down RailControl',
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
			discoverMfx: 'Scan mfx',
			discoverSearching: 'Searching – please wait...',
			discoverFound: 'Loco detected',
			multiUnitBadge: 'Consist',
			coupleTitle: 'Coupling / Cab Car',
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
			coupleSyncF1Short: '+F1'
		},
		es: {
			modernView: 'Vista moderna',
			connecting: 'Conectando...',
			connected: 'Conectado',
			noControl: 'Sin central activa',
			paneLeft: 'Loco Izq.',
			paneCenter: 'Plano',
			paneRight: 'Loco Der.',
			paneMore: 'Más / CV',
			tabControl: 'CONTROL',
			tabAddress: 'DIRECCIÓN',
			tabLayout: 'PLANO',
			tabMore: 'MÁS',
			modeLoco: 'Loco',
			modeAddress: 'Dirección',
			stopAll: 'STOP (PARO)',
			powerOn: 'ON',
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
			mfxTitle: 'Activar maestro mfx (Autónomo)',
			mfxDesc: 'Automáticamente pasivo al detectar una MS2/CS2 en el bus CAN',
			trackProtoTitle: 'Protocolos de vía (Gleisbox)',
			trackProtoDesc: 'Protocolos digitales activos en la vía (p. ej. solo mfx + DCC sin MM2)',
			manageTitle: 'Ajustes y administración',
			btnSettings: 'Ajustes',
			btnControls: 'Centrales',
			btnLocos: 'Locomotoras',
			btnMultipleUnits: 'Tracción múltiple',
			btnNativeProg: 'Programador nativo',
			btnSwitches: 'Desvíos',
			btnSignals: 'Señales',
			btnRoutes: 'Rutas',
			btnShutdown: 'Apagar RailControl',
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
			discoverMfx: 'Buscar mfx',
			discoverSearching: 'Buscando – espera un momento...',
			discoverFound: 'Locomotora detectada',
			multiUnitBadge: 'Tracción',
			coupleTitle: 'Acoplar / Coche piloto',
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
			coupleSyncF1Short: '+F1'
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

	function getLinkedPartnerIds(masterId) {
		const key = String(masterId);
		const arr = state.links[key];
		return Array.isArray(arr) ? arr : [];
	}

	function getLinkedPartners(masterId) {
		const ids = getLinkedPartnerIds(masterId);
		return state.partners.filter(function (p) {
			if (ids.indexOf(p.id) === -1) return false;
			if (p.source === 'loco' && p.locoId === masterId) return false;
			return true;
		});
	}

	function setPartnerLinked(masterId, partnerId, linked) {
		const key = String(masterId);
		let arr = getLinkedPartnerIds(masterId).slice();
		const idx = arr.indexOf(partnerId);
		if (linked && idx === -1) arr.push(partnerId);
		if (!linked && idx !== -1) arr.splice(idx, 1);
		state.links[key] = arr;
		saveLinks();
	}

	function sendPartnerOrientation(partner, dir, slot) {
		const d = dir ? 1 : 0;
		partner.orientation = d;
		if (partner.source === 'loco' && partner.locoId > 0) {
			sendCmd('/?cmd=locoorientation&loco=' + partner.locoId + '&on=' + d);
			const targetLoco = state.locos.find(function (l) { return l.id === partner.locoId; });
			if (targetLoco) targetLoco.orientation = d;
		} else {
			const cid = getDefaultControlId(slot);
			if (!cid) return;
			sendCmd('/?cmd=locodirectorientation&control=' + cid
				+ '&protocol=' + encodeURIComponent(partner.protocol || 'DCC')
				+ '&address=' + (partner.address || 3)
				+ '&on=' + d);
		}
	}

	function sendPartnerFunction(partner, fnNr, isOn, slot) {
		const on = !!isOn;
		if (!partner.funcStates || typeof partner.funcStates !== 'object') {
			partner.funcStates = {};
		}
		partner.funcStates[fnNr] = on;
		if (fnNr === 0) partner.f0 = on;
		else if (fnNr === 1) partner.f1 = on;
		if (partner.source === 'loco' && partner.locoId > 0) {
			sendCmd('/?cmd=locofunction&loco=' + partner.locoId + '&function=' + fnNr + '&on=' + (on ? '1' : '0'));
			const targetLoco = state.locos.find(function (l) { return l.id === partner.locoId; });
			if (targetLoco && Array.isArray(targetLoco.functions)) {
				const fnObj = targetLoco.functions.find(function (f) { return f.nr === fnNr; });
				if (fnObj) fnObj.state = on;
			}
		} else {
			const cid = getDefaultControlId(slot);
			if (!cid) return;
			sendCmd('/?cmd=locodirectfunction&control=' + cid
				+ '&protocol=' + encodeURIComponent(partner.protocol || 'DCC')
				+ '&address=' + (partner.address || 3)
				+ '&function=' + fnNr
				+ '&on=' + (on ? '1' : '0'));
		}
	}

	function sendPartnerSpeed(partner, masterSpeed, masterMaxSpeed, slot) {
		if (partner.kind !== 'double') return;
		const ratio = (masterMaxSpeed > 0) ? (masterSpeed / masterMaxSpeed) : 0;
		if (partner.source === 'loco' && partner.locoId > 0) {
			const targetLoco = state.locos.find(function (l) { return l.id === partner.locoId; });
			const pMax = (targetLoco && targetLoco.maxSpeed) ? targetLoco.maxSpeed : 1000;
			const pSpeed = Math.round(ratio * pMax);
			sendCmd('/?cmd=locospeed&loco=' + partner.locoId + '&speed=' + pSpeed);
			if (targetLoco) targetLoco.speed = pSpeed;
		} else {
			const cid = getDefaultControlId(slot);
			if (!cid) return;
			const pSpeed = Math.round(ratio * 1000);
			sendCmd('/?cmd=locodirectspeed&control=' + cid
				+ '&protocol=' + encodeURIComponent(partner.protocol || 'DCC')
				+ '&address=' + (partner.address || 3)
				+ '&speed=' + pSpeed);
		}
	}

	function syncCoupledPartnersOrientation(masterLoco, dir, slot) {
		getLinkedPartners(masterLoco.id).forEach(function (partner) {
			const targetDir = partner.invertDir ? (dir ? 0 : 1) : (dir ? 1 : 0);
			sendPartnerOrientation(partner, targetDir, slot);
		});
		savePartners();
	}

	function syncCoupledPartnersFunction(masterLoco, fnNr, isOn, slot) {
		let touched = false;
		getLinkedPartners(masterLoco.id).forEach(function (partner) {
			if (fnNr === 0 || (fnNr === 1 && partner.syncF1)) {
				sendPartnerFunction(partner, fnNr, isOn, slot);
				touched = true;
			}
		});
		if (touched) savePartners();
	}

	function syncCoupledPartnersSpeed(masterLoco, val, maxSpeed, slot) {
		getLinkedPartners(masterLoco.id).forEach(function (partner) {
			if (partner.kind === 'double') {
				sendPartnerSpeed(partner, val, maxSpeed, slot);
			}
		});
	}

	const state = {
		lang: 'de',
		uiMode: localStorage.getItem(STORAGE_UI_MODE) || 'modern',
		activeTab: localStorage.getItem(STORAGE_TAB) || 'control',
		cockpit: loadCockpitPanels(),
		cockpitMoreOpen: false,
		booster: false,
		mfxMasterEnabled: true,
		trackProtocols: 7,
		telemetry: null,
		lastDiscoverSeq: 0,
		discoverSlot: null,
		discoverStatus: '',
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
		timers: { left: null, right: null },
		cv: {
			mode: 1,
			address: 3,
			manualCv: 1,
			manualVal: 0,
			values: {},
			status: ''
		},
		layoutZoom: parseFloat(localStorage.getItem('rc_layout_zoom') || '1') || 1,
		buildMode: false,
		buildTool: 'place',      // 'place' | 'rotate' | 'type' | 'move' | 'edit'
		buildPosX: 0,
		buildPosY: 0,
		buildMoveId: null,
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
		if (legacyBtn) legacyBtn.textContent = t('modernView');

		const pillMap = { left: 'paneLeft', center: 'paneCenter', right: 'paneRight', more: 'paneMore' };
		document.querySelectorAll('.rc-cockpit-pill').forEach(function (b) {
			const k = b.getAttribute('data-pane');
			if (pillMap[k]) b.textContent = t(pillMap[k]);
		});

		const tabMap = { control: 'tabControl', address: 'tabAddress', layout: 'tabLayout', more: 'tabMore' };
		document.querySelectorAll('.rc-tab-btn').forEach(function (b) {
			const k = b.getAttribute('data-tab');
			const span = b.querySelector('span');
			if (span && tabMap[k]) span.textContent = t(tabMap[k]);
		});

		const stopBtn = document.getElementById('rc-btn-stop');
		if (stopBtn) stopBtn.innerHTML = '&#9888; ' + escapeHtml(t('stopAll'));
		const goBtn = document.getElementById('rc-btn-go');
		if (goBtn) goBtn.innerHTML = '<span>&#9211;</span><span>' + escapeHtml(t('powerOn')) + '</span>';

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
		legacyBtn.type = 'button';
		legacyBtn.textContent = t('modernView');
		legacyBtn.addEventListener('click', function () {
			setUiMode('modern');
		});
		document.body.appendChild(legacyBtn);

		const app = document.createElement('div');
		app.id = 'rc-modern-app';
		app.innerHTML = [
			'<header class="rc-header"><div class="rc-header-inner">',
			'  <div class="rc-topbar">',
			'    <div class="rc-conn-status">',
			'      <span id="rc-conn-dot" class="rc-conn-dot"></span>',
			'      <span id="rc-conn-text" class="rc-conn-text">' + escapeHtml(t('connecting')) + '</span>',
			'      <span id="rc-power-pill" class="rc-power-pill"></span>',
			'      <span id="rc-telemetry-pill" class="rc-telemetry-pill"></span>',
			'    </div>',
			'    <div class="rc-cockpit-bar" id="rc-cockpit-bar">',
			'      <button type="button" class="rc-cockpit-pill" data-pane="left"></button>',
			'      <button type="button" class="rc-cockpit-pill" data-pane="center"></button>',
			'      <button type="button" class="rc-cockpit-pill" data-pane="right"></button>',
			'      <button type="button" class="rc-cockpit-pill" data-pane="more"></button>',
			'    </div>',
			'    <div class="rc-brand">RailControl</div>',
			'  </div>',
			'  <nav class="rc-tabs" role="tablist">',
			'    <button type="button" class="rc-tab-btn" data-tab="control">',
			'      <svg viewBox="0 0 24 24"><line x1="4" y1="6" x2="20" y2="6"/><circle cx="9" cy="6" r="2"/><line x1="4" y1="12" x2="20" y2="12"/><circle cx="15" cy="12" r="2"/><line x1="4" y1="18" x2="20" y2="18"/><circle cx="11" cy="18" r="2"/></svg>',
			'      <span></span>',
			'    </button>',
			'    <button type="button" class="rc-tab-btn" data-tab="address">',
			'      <svg viewBox="0 0 24 24"><rect x="4" y="4" width="16" height="16" rx="2"/><path d="M9 15V9l6 6V9"/></svg>',
			'      <span></span>',
			'    </button>',
			'    <button type="button" class="rc-tab-btn" data-tab="layout">',
			'      <svg viewBox="0 0 24 24"><circle cx="6" cy="6" r="2"/><circle cx="18" cy="18" r="2"/><path d="M8 6h5a4 4 0 0 1 4 4v6"/><path d="M6 8v6a4 4 0 0 0 4 4h6"/></svg>',
			'      <span></span>',
			'    </button>',
			'    <button type="button" class="rc-tab-btn" data-tab="more">',
			'      <svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h.01a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51h.01a1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v.01a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>',
			'      <span></span>',
			'    </button>',
			'  </nav>',
			'</div></header>',
			'<main class="rc-main">',
			'  <div id="rc-workspace" class="rc-workspace">',
			'    <section id="rc-pane-left" class="rc-pane"></section>',
			'    <section id="rc-pane-center" class="rc-pane rc-pane-layout">',
			'      <div id="rc-layout-toolbar" class="rc-layout-toolbar">',
			'        <div id="rc-layer-slot"></div>',
			'        <div id="rc-layout-controls" class="rc-layout-controls"></div>',
			'      </div>',
			'      <div id="rc-build-bar" class="rc-build-bar"></div>',
			'      <div id="rc-layout-host" class="rc-layout-host"></div>',
			'    </section>',
			'    <section id="rc-pane-right" class="rc-pane"></section>',
			'    <section id="rc-pane-more" class="rc-pane"></section>',
			'  </div>',
			'</main>',
			'<footer class="rc-bottom-bar"><div class="rc-bottom-inner">',
			'  <button type="button" id="rc-btn-stop" class="rc-stop-btn"></button>',
			'  <button type="button" id="rc-btn-go" class="rc-go-btn"></button>',
			'</div></footer>'
		].join('\n');

		document.body.appendChild(app);
		updateChromeTexts();

		app.querySelectorAll('.rc-tab-btn').forEach(function (btn) {
			btn.addEventListener('click', function () {
				const tab = btn.getAttribute('data-tab');
				if (tab === 'control') state.slots.left.mode = 'loco';
				else if (tab === 'address') state.slots.left.mode = 'direct';
				saveSlots();
				setActiveTab(tab);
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
				// Wenn wir aus "Mehr / CV" zurueckwechseln: nur die Ansicht wiederherstellen,
				// ohne die aktiven Spalten (Lok Links / Gleisplan / Lok Rechts) zu veraendern!
				if (state.cockpitMoreOpen) {
					state.cockpitMoreOpen = false;
					applyLayout();
					return;
				}
				state.cockpit.custom = true;
				state.cockpit[pane] = !state.cockpit[pane];
				if (!state.cockpit.left && !state.cockpit.center && !state.cockpit.right) {
					state.cockpit[pane] = true;
				}
				saveCockpitPanels();
				applyLayout();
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

		let resizeTimer = null;
		window.addEventListener('resize', function () {
			if (resizeTimer) clearTimeout(resizeTimer);
			resizeTimer = setTimeout(function () {
				if (!state.cockpit.custom) {
					state.cockpit = getAutoCockpitPanels();
				}
				if (state.uiMode === 'modern') {
					applyLayout();
				}
			}, 100);
		});
	}

	function setUiMode(mode) {
		state.uiMode = (mode === 'legacy') ? 'legacy' : 'modern';
		try { localStorage.setItem(STORAGE_UI_MODE, state.uiMode); } catch (e) { /* ignore */ }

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

	function mountLayoutIntoModern() {
		if (state.layoutMountedInModern) return;
		const layerSel = document.getElementById('layer_selector');
		const layout = document.getElementById('layout');
		const layerSlot = document.getElementById('rc-layer-slot');
		const host = document.getElementById('rc-layout-host');
		if (layerSel && layerSlot) layerSlot.appendChild(layerSel);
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

	function applyLayoutZoom() {
		const layout = document.getElementById('layout');
		if (!layout) return;
		const z = Math.max(0.6, Math.min(1.8, state.layoutZoom));
		state.layoutZoom = Math.round(z * 100) / 100;
		try { localStorage.setItem('rc_layout_zoom', String(state.layoutZoom)); } catch (e) { /* ignore */ }
		layout.style.transformOrigin = '0 0';
		layout.style.transform = (state.layoutZoom === 1) ? '' : ('scale(' + state.layoutZoom + ')');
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

	function clearMoveSelection() {
		if (state.buildMoveId) {
			const prev = document.getElementById(state.buildMoveId);
			if (prev) prev.classList.remove('rc-build-moving');
			state.buildMoveId = null;
		}
	}

	function renderLayoutControls() {
		const ctrl = document.getElementById('rc-layout-controls');
		const bar = document.getElementById('rc-build-bar');
		const host = document.getElementById('rc-layout-host');
		if (!ctrl || !bar) return;

		const zoomPct = Math.round(state.layoutZoom * 100);
		ctrl.innerHTML = [
			'<div class="rc-zoom-group">',
			'  <button type="button" id="rc-zoom-out" class="rc-zoom-btn" title="Zoom -">&minus;</button>',
			'  <button type="button" id="rc-zoom-reset" class="rc-zoom-btn" title="100%">' + zoomPct + '%</button>',
			'  <button type="button" id="rc-zoom-in" class="rc-zoom-btn" title="Zoom +">+</button>',
			'</div>',
			'<button type="button" id="rc-build-toggle" class="rc-build-toggle' + (state.buildMode ? ' active' : '') + '">&#128296; ' + escapeHtml(t('buildMode')) + '</button>'
		].join('');

		document.getElementById('rc-zoom-out').addEventListener('click', function () {
			state.layoutZoom = Math.max(0.6, state.layoutZoom - 0.15);
			applyLayoutZoom();
			renderLayoutControls();
		});
		document.getElementById('rc-zoom-reset').addEventListener('click', function () {
			state.layoutZoom = 1;
			applyLayoutZoom();
			renderLayoutControls();
		});
		document.getElementById('rc-zoom-in').addEventListener('click', function () {
			state.layoutZoom = Math.min(1.8, state.layoutZoom + 0.15);
			applyLayoutZoom();
			renderLayoutControls();
		});
		document.getElementById('rc-build-toggle').addEventListener('click', function () {
			state.buildMode = !state.buildMode;
			if (!state.buildMode) clearMoveSelection();
			renderLayoutControls();
			updateGridCursor();
		});

		if (host) host.classList.toggle('build-active', state.buildMode);
		bar.classList.toggle('active', state.buildMode);

		if (!state.buildMode) {
			bar.innerHTML = '';
			return;
		}

		let hint = t('buildHintPlace') + ' (X:' + state.buildPosX + ', Y:' + state.buildPosY + ')';
		if (state.buildTool === 'rotate') hint = t('buildHintRotate');
		else if (state.buildTool === 'type') hint = t('buildHintType');
		else if (state.buildTool === 'move') hint = state.buildMoveId ? t('buildHintMoveDrop') : t('buildHintMovePick');
		else if (state.buildTool === 'edit') hint = t('buildHintEdit');
		else if (state.buildTool === 'delete') hint = t('buildHintDelete');

		bar.innerHTML = [
			'<div class="rc-build-row">',
			'  <button type="button" class="rc-tool-btn' + (state.buildTool === 'place' ? ' active' : '') + '" data-btool="place">&#128070; ' + escapeHtml(t('toolPlace')) + '</button>',
			'  <button type="button" class="rc-tool-btn' + (state.buildTool === 'rotate' ? ' active' : '') + '" data-btool="rotate">&#8635; ' + escapeHtml(t('toolRotate')) + '</button>',
			'  <button type="button" class="rc-tool-btn' + (state.buildTool === 'type' ? ' active' : '') + '" data-btool="type">&#10227; ' + escapeHtml(t('toolType')) + '</button>',
			'  <button type="button" class="rc-tool-btn' + (state.buildTool === 'move' ? ' active' : '') + '" data-btool="move">&#10019; ' + escapeHtml(t('toolMove')) + '</button>',
			'  <button type="button" class="rc-tool-btn' + (state.buildTool === 'edit' ? ' active' : '') + '" data-btool="edit">&#9998; ' + escapeHtml(t('toolEdit')) + '</button>',
			'  <button type="button" class="rc-tool-btn' + (state.buildTool === 'delete' ? ' active' : '') + '" data-btool="delete">&#128465; ' + escapeHtml(t('toolDelete')) + '</button>',
			'  <span class="rc-build-hint">' + escapeHtml(hint) + '</span>',
			'</div>',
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

		layout.addEventListener('click', function (event) {
			if (state.uiMode !== 'modern') return;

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
				if (item && item.id && typeof window.parseObjectIdentifier === 'function' && typeof window.loadPopup === 'function') {
					const parsed = window.parseObjectIdentifier(item.id);
					const eq = parsed.indexOf('=');
					if (eq > 0) {
						const typeName = parsed.slice(0, eq);
						window.loadPopup('/?cmd=' + typeName + 'askdelete&' + parsed);
					}
				}
				return;
			}

			if (state.buildTool === 'move') {
				if (!state.buildMoveId) {
					if (item && item.id) {
						state.buildMoveId = item.id;
						item.classList.add('rc-build-moving');
						renderLayoutControls();
					}
				} else {
					const movingEl = document.getElementById(state.buildMoveId);
					if (movingEl && typeof window.parseObjectIdentifier === 'function') {
						const curX = Math.round((parseFloat(movingEl.style.left) || 0) / 36);
						const curY = Math.round((parseFloat(movingEl.style.top) || 0) / 36);
						const dx = gx - curX;
						const dy = gy - curY;
						// movegroup erwartet z.B. "track1" (ohne '='), siehe html/javascript.js
						const objId = window.parseObjectIdentifier(state.buildMoveId).replace('=', '');
						clearMoveSelection();
						renderLayoutControls();
						if (dx !== 0 || dy !== 0) {
							fetch('/?cmd=movegroup&ids=' + encodeURIComponent(objId) + '&dx=' + dx + '&dy=' + dy, { cache: 'no-store' })
								.then(function () {
									if (typeof window.loadLayout === 'function') window.loadLayout();
								})
								.catch(function () {});
						}
					} else {
						clearMoveSelection();
						renderLayoutControls();
					}
				}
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
		if (layout) {
			layout.style.transform = '';
			layout.style.transformOrigin = '';
		}
		if (layerSel) document.body.insertBefore(layerSel, anchor || null);
		if (layout) document.body.insertBefore(layout, anchor || null);
		state.layoutMountedInModern = false;
	}

	function setActiveTab(tab) {
		if (['control', 'address', 'layout', 'more'].indexOf(tab) === -1) tab = 'control';
		state.activeTab = tab;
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
			app.querySelectorAll('.rc-cockpit-pill').forEach(function (b) {
				const k = b.getAttribute('data-pane');
				if (k === 'more') b.classList.toggle('active', state.cockpitMoreOpen);
				else b.classList.toggle('active', !state.cockpitMoreOpen && !!state.cockpit[k]);
			});

			if (state.cockpitMoreOpen) {
				ws.setAttribute('data-layout', 'MORE');
				pMore.classList.add('cockpit-visible');
				renderMorePane();
			} else {
				const parts = [];
				if (state.cockpit.left) { parts.push('L'); pLeft.classList.add('cockpit-visible'); renderLocoPane('left'); }
				if (state.cockpit.center) { parts.push('C'); pCenter.classList.add('cockpit-visible'); }
				if (state.cockpit.right) { parts.push('R'); pRight.classList.add('cockpit-visible'); renderLocoPane('right'); }
				ws.setAttribute('data-layout', parts.join('-') || 'L');
			}
		} else {
			ws.removeAttribute('data-layout');
			app.querySelectorAll('.rc-tab-btn').forEach(function (b) {
				b.classList.toggle('active', b.getAttribute('data-tab') === state.activeTab);
			});

			if (state.activeTab === 'control' || state.activeTab === 'address') {
				state.slots.left.mode = (state.activeTab === 'address') ? 'direct' : 'loco';
				pLeft.classList.add('mobile-active');
				renderLocoPane('left');
			} else if (state.activeTab === 'layout') {
				pCenter.classList.add('mobile-active');
			} else if (state.activeTab === 'more') {
				pMore.classList.add('mobile-active');
				renderMorePane();
			}
		}
	}

	function updateBoosterButtons() {
		const isOn = !!state.booster;
		const goBtn = document.getElementById('rc-btn-go');
		const stopBtn = document.getElementById('rc-btn-stop');
		const pill = document.getElementById('rc-power-pill');
		if (goBtn) goBtn.classList.toggle('active', isOn);
		if (stopBtn) stopBtn.classList.toggle('active', !isOn);
		if (pill) {
			pill.classList.toggle('on', isOn);
			pill.textContent = (isOn ? '● ' : '○ ') + (isOn ? t('trackPowerOn') : t('trackPowerOff'));
		}
	}

	function updateTelemetryHeader() {
		const el = document.getElementById('rc-telemetry-pill');
		if (!el) return;
		const tm = state.telemetry;
		if (!tm || (!tm.hasVoltage && !tm.hasCurrent && !tm.hasTemp)) {
			el.classList.remove('has-data');
			el.textContent = '';
			return;
		}
		const parts = [];
		if (tm.hasVoltage) parts.push(Number(tm.voltage).toFixed(1) + ' V');
		if (tm.hasCurrent) parts.push(Number(tm.current).toFixed(2) + ' A');
		if (tm.hasTemp) parts.push(Math.round(Number(tm.temp)) + ' °C');
		el.textContent = '⚡ ' + parts.join(' · ');
		el.classList.add('has-data');
	}

	function updateConnectionHeader() {
		const dot = document.getElementById('rc-conn-dot');
		const text = document.getElementById('rc-conn-text');
		if (!dot || !text) return;
		if (state.controls.length > 0) {
			dot.classList.remove('offline');
			text.textContent = state.controls[0].name + ' (' + t('connected') + ')';
		} else {
			dot.classList.add('offline');
			text.textContent = t('noControl');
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
		const titleText = slotName === 'left' ? t('paneLeft') : t('paneRight');

		const paneHeaderHtml = isDesktopOrTablet()
			? [
				'<div class="rc-pane-header">',
				'  <span class="rc-pane-label">' + escapeHtml(titleText) + '</span>',
				'  <div class="rc-mode-pills">',
				'    <button type="button" class="rc-mode-pill' + (slot.mode === 'loco' ? ' active' : '') + '" data-slot-mode="loco">' + escapeHtml(t('modeLoco')) + '</button>',
				'    <button type="button" class="rc-mode-pill' + (slot.mode === 'direct' ? ' active' : '') + '" data-slot-mode="direct">' + escapeHtml(t('modeAddress')) + '</button>',
				'  </div>',
				'</div>'
			].join('\n')
			: '';

		if (slot.mode === 'direct') {
			container.classList.remove('rc-has-saved-loco');
			renderDirectSlot(container, slotName, slot, prefix, paneHeaderHtml);
		} else {
			container.classList.add('rc-has-saved-loco');
			renderSavedLocoSlot(container, slotName, slot, prefix, paneHeaderHtml);
		}

		container.querySelectorAll('[data-slot-mode]').forEach(function (btn) {
			btn.addEventListener('click', function () {
				slot.mode = btn.getAttribute('data-slot-mode');
				saveSlots();
				renderLocoPane(slotName);
			});
		});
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
				return '<span class="rc-coupled-badge">&#128279; ' + escapeHtml(p.name) + (p.invertDir ? ' &#8644;' : '') + '</span>';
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
				+ '<button type="button" class="rc-func-tab' + (activeTargetId === 'master' ? ' active' : '') + '" data-ftarget="master">&#128642; ' + escapeHtml(loco.name) + '</button>'
				+ linkedPartners.map(function (p) {
					return '<button type="button" class="rc-func-tab' + (activeTargetId === p.id ? ' active' : '') + '" data-ftarget="' + escapeHtml(p.id) + '">&#128279; ' + escapeHtml(p.name) + '</button>';
				}).join('')
				+ '</div>';
		}

		let activePartnerBarHtml = '';
		let funcsHtml = '';
		if (!activePartner) {
			const funcs = (loco.functions && loco.functions.length > 0)
				? loco.functions
				: [0, 1, 2, 3, 4, 5].map(function (nr) { return { nr: nr, type: 1, state: false }; });

			funcs.forEach(function (fn) {
				const lbl = getFuncLabel(fn);
				const iconHtml = (fn.svg && fn.svg.indexOf('<svg') === 0)
					? '<span class="rc-func-icon">' + fn.svg + '</span>'
					: '';
				funcsHtml += '<button type="button" class="rc-func-btn' + (fn.state ? ' active' : '') + '" data-fn="' + fn.nr + '" data-type="' + (fn.type || 1) + '">'
					+ '<span class="rc-func-head">' + iconHtml + '<span>F' + fn.nr + '</span></span>'
					+ '<span class="rc-func-sub">' + escapeHtml(lbl) + '</span>'
					+ '</button>';
			});
		} else {
			let pDir = activePartner.orientation !== undefined ? activePartner.orientation : 1;
			let pFuncs = [];
			if (activePartner.source === 'loco') {
				const foundL = state.locos.find(function (l) { return l.id === activePartner.locoId; });
				if (foundL) {
					pDir = foundL.orientation;
					pFuncs = (foundL.functions && foundL.functions.length > 0)
						? foundL.functions
						: [0, 1, 2, 3, 4, 5].map(function (nr) { return { nr: nr, type: 1, state: false }; });
				}
			}
			if (pFuncs.length === 0) {
				const fCount = Math.max(1, Math.min(32, activePartner.funcCount || 6));
				const fStates = activePartner.funcStates || {};
				for (let nr = 0; nr < fCount; nr++) {
					const st = (fStates[nr] !== undefined) ? !!fStates[nr] : (nr === 0 ? !!activePartner.f0 : (nr === 1 ? !!activePartner.f1 : false));
					pFuncs.push({ nr: nr, type: 1, state: st });
				}
			}

			activePartnerBarHtml = '<div class="rc-partner-func-bar">'
				+ '<button type="button" class="rc-mini-sync-btn" data-csingle-dir="' + escapeHtml(activePartner.id) + '">' + (pDir ? '&rsaquo;' : '&lsaquo;') + ' &#8644; ' + escapeHtml(t('coupleDirFlip')) + '</button>'
				+ '<button type="button" class="rc-mini-sync-btn' + (activePartner.invertDir ? ' flag-active' : '') + '" data-cinv="' + escapeHtml(activePartner.id) + '">&#8644; ' + escapeHtml(t('coupleInvShort')) + '</button>'
				+ (activePartner.source === 'direct'
					? '<button type="button" class="rc-mini-sync-btn" data-pfunc-add="' + escapeHtml(activePartner.id) + '">+ F</button>'
					  + ((activePartner.funcCount || 6) > 1 ? '<button type="button" class="rc-mini-sync-btn" data-pfunc-sub="' + escapeHtml(activePartner.id) + '">&minus; F</button>' : '')
					: '')
				+ '</div>';

			pFuncs.forEach(function (fn) {
				const lbl = getFuncLabel(fn);
				const iconHtml = (fn.svg && fn.svg.indexOf('<svg') === 0)
					? '<span class="rc-func-icon">' + fn.svg + '</span>'
					: '';
				funcsHtml += '<button type="button" class="rc-func-btn' + (fn.state ? ' active' : '') + '" data-pfn="' + fn.nr + '" data-ptype="' + (fn.type || 1) + '" data-ppid="' + escapeHtml(activePartner.id) + '">'
					+ '<span class="rc-func-head">' + iconHtml + '<span>F' + fn.nr + '</span></span>'
					+ '<span class="rc-func-sub">' + escapeHtml(lbl) + '</span>'
					+ '</button>';
			});
		}

		const cForm = state.coupleForm[slotName];
		const availablePartners = state.partners.filter(function (p) {
			return !(p.source === 'loco' && p.locoId === loco.id);
		});

		let partnerListHtml = '';
		if (availablePartners.length === 0) {
			partnerListHtml = '<p style="color:var(--rc-text-muted);font-size:12px;margin:0 0 10px;">' + escapeHtml(t('coupleEmpty')) + '</p>';
		} else {
			partnerListHtml = '<div class="rc-partner-list">' + availablePartners.map(function (p) {
				const isCoupled = linkedIds.indexOf(p.id) !== -1;
				const kindLbl = p.kind === 'double' ? t('coupleKindShortDouble') : t('coupleKindShortCabcar');
				let targetDesc = (p.protocol || 'DCC') + ' #' + (p.address || 3);
				let f0State = !!p.f0;
				let f1State = !!p.f1;
				let dirState = p.orientation !== undefined ? p.orientation : 1;
				if (p.source === 'loco') {
					const foundL = state.locos.find(function (l) { return l.id === p.locoId; });
					if (foundL) {
						targetDesc = foundL.protocolName + ' #' + foundL.address;
						dirState = foundL.orientation;
						const lf0 = (foundL.functions || []).find(function (f) { return f.nr === 0; });
						const lf1 = (foundL.functions || []).find(function (f) { return f.nr === 1; });
						if (lf0) f0State = !!lf0.state;
						if (lf1) f1State = !!lf1.state;
					}
				}
				return [
					'<div class="rc-partner-item' + (isCoupled ? ' coupled' : '') + '" data-partner-id="' + escapeHtml(p.id) + '">',
					'  <div class="rc-partner-top">',
					'    <div class="rc-partner-info">',
					'      <div class="rc-partner-name">' + escapeHtml(p.name) + '</div>',
					'      <div class="rc-partner-meta">' + escapeHtml(kindLbl) + ' &middot; ' + escapeHtml(targetDesc) + '</div>',
					'    </div>',
					'    <div class="rc-partner-top-actions">',
					'      <button type="button" class="rc-couple-toggle-btn' + (isCoupled ? ' coupled' : '') + '" data-ctoggle="' + escapeHtml(p.id) + '">' + (isCoupled ? ('&#10003; ' + escapeHtml(t('coupledBtn'))) : ('&#128279; ' + escapeHtml(t('coupleBtn')))) + '</button>',
					'      <button type="button" class="rc-partner-del-btn" data-cdel="' + escapeHtml(p.id) + '" title="Delete">&times;</button>',
					'    </div>',
					'  </div>',
					'  <div class="rc-partner-sync-row">',
					'    <span class="rc-partner-sync-lbl">' + escapeHtml(t('coupleSingleHint')) + '</span>',
					'    <button type="button" class="rc-mini-sync-btn" data-csingle-dir="' + escapeHtml(p.id) + '" title="' + escapeHtml(t('coupleDirFlip')) + '">' + (dirState ? '&rsaquo;' : '&lsaquo;') + ' &#8644; ' + escapeHtml(t('coupleDirFlip')) + '</button>',
					'    <button type="button" class="rc-mini-sync-btn' + (f0State ? ' active' : '') + '" data-csingle-fn="0" data-cpid="' + escapeHtml(p.id) + '">&#128161; F0</button>',
					'    <button type="button" class="rc-mini-sync-btn' + (f1State ? ' active' : '') + '" data-csingle-fn="1" data-cpid="' + escapeHtml(p.id) + '">F1</button>',
					'    <button type="button" class="rc-mini-sync-btn' + (p.invertDir ? ' flag-active' : '') + '" data-cinv="' + escapeHtml(p.id) + '" title="' + escapeHtml(t('coupleInvertLabel')) + '">&#8644; ' + escapeHtml(t('coupleInvShort')) + '</button>',
					'  </div>',
					'</div>'
				].join('\n');
			}).join('') + '</div>';
		}

		const otherSavedLocos = state.locos.filter(function (l) { return !l.isMultipleUnit && l.id !== loco.id; });
		let savedLocoOpts = '';
		otherSavedLocos.forEach(function (l) {
			const sel = (cForm.locoId === l.id) ? ' selected' : '';
			savedLocoOpts += '<option value="' + l.id + '"' + sel + '>' + escapeHtml(l.name) + ' (#' + l.address + ' ' + escapeHtml(l.protocolName) + ')</option>';
		});

		const coupleCardHtml = [
			'<div class="rc-card rc-couple-card" id="' + prefix + 'couple-card">',
			'  <div class="rc-couple-card-head">',
			'    <h2 class="rc-card-title">&#128279; ' + escapeHtml(t('coupleTitle')) + '</h2>',
			(linkedPartners.length > 0 ? '    <span class="rc-couple-count">' + linkedPartners.length + ' ' + escapeHtml(t('coupledBtn')) + '</span>' : ''),
			'  </div>',
			partnerListHtml,
			'  <div class="rc-couple-add-box">',
			'    <details class="rc-log-details" id="' + prefix + 'couple-add-details"' + (cForm.open ? ' open' : '') + '>',
			'      <summary><span>' + escapeHtml(t('coupleAddTitle')) + '</span><span style="color:var(--rc-text-muted);">&#9662;</span></summary>',
			'      <div style="margin-top:10px;">',
			'        <div class="rc-couple-add-grid">',
			'          <button type="button" class="rc-proto-btn' + (cForm.kind === 'cabcar' ? ' active' : '') + '" data-ckind="cabcar">' + escapeHtml(t('coupleKindCabcar')) + '</button>',
			'          <button type="button" class="rc-proto-btn' + (cForm.kind === 'double' ? ' active' : '') + '" data-ckind="double">' + escapeHtml(t('coupleKindDouble')) + '</button>',
			'        </div>',
			'        <div class="rc-couple-add-grid">',
			'          <button type="button" class="rc-proto-btn' + (cForm.source === 'direct' ? ' active' : '') + '" data-csource="direct">' + escapeHtml(t('coupleSourceDirect')) + '</button>',
			'          <button type="button" class="rc-proto-btn' + (cForm.source === 'loco' ? ' active' : '') + '" data-csource="loco"' + (otherSavedLocos.length === 0 ? ' disabled' : '') + '>' + escapeHtml(t('coupleSourceLoco')) + '</button>',
			'        </div>',
			'        <input type="text" id="' + prefix + 'c-name" class="rc-input" placeholder="' + escapeHtml(t('coupleNamePlaceholder')) + '" value="' + escapeHtml(cForm.name) + '" style="margin-bottom:8px;">',
			(cForm.source === 'direct'
				? [
					'        <div class="rc-proto-grid" style="margin-bottom:8px;">',
					'          <button type="button" class="rc-proto-btn' + (cForm.protocol === 'MM' ? ' active' : '') + '" data-cproto="MM">MM</button>',
					'          <button type="button" class="rc-proto-btn' + (cForm.protocol === 'DCC' ? ' active' : '') + '" data-cproto="DCC">DCC</button>',
					'          <button type="button" class="rc-proto-btn' + (cForm.protocol === 'mfx' ? ' active' : '') + '" data-cproto="mfx">mfx</button>',
					'        </div>',
					'        <input type="number" id="' + prefix + 'c-addr" class="rc-input" inputmode="numeric" min="1" max="10239" value="' + cForm.address + '">'
				].join('\n')
				: '        <select id="' + prefix + 'c-loco" class="rc-select">' + savedLocoOpts + '</select>'),
			'        <label class="rc-couple-check-row">',
			'          <input type="checkbox" id="' + prefix + 'c-inv"' + (cForm.invertDir ? ' checked' : '') + '>',
			'          <span>' + escapeHtml(t('coupleInvertLabel')) + '</span>',
			'        </label>',
			'        <button type="button" id="' + prefix + 'c-save" class="rc-btn-primary">' + escapeHtml(t('coupleSaveAndLink')) + '</button>',
			'      </div>',
			'    </details>',
			'  </div>',
			'</div>'
		].join('\n');

		const shortcutHtml = '';

		const showHero = isDesktopOrTablet() || loco.hasImage || linkedPartners.length > 0;
		const heroHtml = showHero
			? [
				'  <div class="rc-loco-hero' + (!isDesktopOrTablet() ? ' rc-loco-hero-compact' : '') + '">',
				'    <div>',
				(isDesktopOrTablet() ? '      <h2 class="rc-loco-name">' + escapeHtml(loco.name) + '</h2>' : ''),
				(isDesktopOrTablet() ? '      <div class="rc-loco-meta">' + escapeHtml(metaText) + '</div>' : ''),
				'      ' + coupledBadgesHtml,
				'    </div>',
				(loco.hasImage || isDesktopOrTablet() ? '    ' + thumbHtml : ''),
				'  </div>'
			].join('\n')
			: '';

		const showCouplePanel = cForm.panelOpen;

		container.innerHTML = paneHeaderHtml + [
			'<div class="rc-loco-bar">',
			'  <select id="' + prefix + 'loco-select" class="rc-select">' + optionsHtml + '</select>',
			'  <button type="button" id="' + prefix + 'loco-couple-jump" class="rc-icon-btn' + ((linkedPartners.length > 0 || showCouplePanel) ? ' has-coupled' : '') + '" title="' + escapeHtml(t('coupleTitle')) + '">&#128279;' + (linkedPartners.length > 0 ? '<span class="rc-couple-dot">' + linkedPartners.length + '</span>' : '') + '</button>',
			'  <button type="button" id="' + prefix + 'loco-edit" class="rc-icon-btn" title="' + escapeHtml(t('editLoco')) + '">&#9881;</button>',
			'</div>',
			(showCouplePanel ? coupleCardHtml : ''),
			'<div class="rc-card rc-loco-card">',
			heroHtml,
			'  <div class="rc-speed-header">',
			'    <div class="rc-speed-pct">' + escapeHtml(t('speed')) + ': <span id="' + prefix + 'pct">' + pct + '%</span></div>',
			'    <div class="rc-speed-raw"><span id="' + prefix + 'raw">' + speed + '</span> / ' + maxSpeed + '</div>',
			'  </div>',
			'  <input type="range" id="' + prefix + 'slider" class="rc-slider" min="0" max="' + maxSpeed + '" value="' + speed + '" style="--rc-pct:' + pct + '%;">',
			'  <div class="rc-steps-grid">' + stepsHtml + '</div>',
			'  <div class="rc-dir-grid">',
			'    <button type="button" id="' + prefix + 'rev" class="rc-dir-btn' + (loco.orientation === 0 ? ' active' : '') + '">&lsaquo; ' + escapeHtml(t('reverse')) + '</button>',
			'    <button type="button" id="' + prefix + 'fwd" class="rc-dir-btn' + (loco.orientation === 1 ? ' active' : '') + '">' + escapeHtml(t('forward')) + ' &rsaquo;</button>',
			'  </div>',
			funcTabsHtml,
			activePartnerBarHtml,
			'  <div class="rc-func-scroll"><div class="rc-func-grid">' + funcsHtml + '</div></div>',
			'</div>',
			shortcutHtml
		].join('\n');

		document.getElementById(prefix + 'loco-select').addEventListener('change', function (e) {
			slot.locoId = parseInt(e.target.value, 10) || 0;
			saveSlots();
			renderLocoPane(slotName);
		});

		document.getElementById(prefix + 'loco-couple-jump').addEventListener('click', function () {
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

			container.querySelectorAll('.rc-step-btn').forEach(function (b) {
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

		slider.addEventListener('input', function () { applySpeed(parseInt(slider.value, 10) || 0, false); });
		slider.addEventListener('change', function () { applySpeed(parseInt(slider.value, 10) || 0, true); });

		container.querySelectorAll('.rc-step-btn').forEach(function (btn) {
			btn.addEventListener('click', function () {
				applySpeed(parseInt(btn.getAttribute('data-speed'), 10) || 0, true);
			});
		});

		document.getElementById(prefix + 'rev').addEventListener('click', function () {
			loco.orientation = 0; loco.speed = 0;
			sendCmd('/?cmd=locoorientation&loco=' + loco.id + '&on=0');
			syncCoupledPartnersOrientation(loco, 0, slot);
			renderLocoPane(slotName);
		});
		document.getElementById(prefix + 'fwd').addEventListener('click', function () {
			loco.orientation = 1; loco.speed = 0;
			sendCmd('/?cmd=locoorientation&loco=' + loco.id + '&on=1');
			syncCoupledPartnersOrientation(loco, 1, slot);
			renderLocoPane(slotName);
		});

		container.querySelectorAll('.rc-func-btn[data-fn]').forEach(function (btn) {
			const fnNr = parseInt(btn.getAttribute('data-fn'), 10);
			const fnType = parseInt(btn.getAttribute('data-type'), 10);
			if (fnType === 2) {
				btn.addEventListener('pointerdown', function () {
					btn.classList.add('active');
					sendCmd('/?cmd=locofunction&loco=' + loco.id + '&function=' + fnNr + '&on=1');
				});
				btn.addEventListener('pointerup', function () {
					btn.classList.remove('active');
					sendCmd('/?cmd=locofunction&loco=' + loco.id + '&function=' + fnNr + '&on=0');
				});
			} else {
				btn.addEventListener('click', function () {
					const next = !btn.classList.contains('active');
					btn.classList.toggle('active', next);
					const fnObj = (loco.functions || []).find(function (f) { return f.nr === fnNr; });
					if (fnObj) fnObj.state = next;
					sendCmd('/?cmd=locofunction&loco=' + loco.id + '&function=' + fnNr + '&on=' + (next ? '1' : '0'));
				});
			}
		});

		// Separate Funktionen fuer gekoppelte Partner (Lok oder Direkt-Adresse)
		container.querySelectorAll('.rc-func-btn[data-pfn]').forEach(function (btn) {
			const fnNr = parseInt(btn.getAttribute('data-pfn'), 10);
			const fnType = parseInt(btn.getAttribute('data-ptype'), 10);
			const pid = btn.getAttribute('data-ppid');
			const partner = state.partners.find(function (p) { return p.id === pid; });
			if (!partner) return;
			if (fnType === 2) {
				btn.addEventListener('pointerdown', function () {
					btn.classList.add('active');
					sendPartnerFunction(partner, fnNr, true, slot);
				});
				btn.addEventListener('pointerup', function () {
					btn.classList.remove('active');
					sendPartnerFunction(partner, fnNr, false, slot);
				});
			} else {
				btn.addEventListener('click', function () {
					const next = !btn.classList.contains('active');
					btn.classList.toggle('active', next);
					sendPartnerFunction(partner, fnNr, next, slot);
					savePartners();
				});
			}
		});

		container.querySelectorAll('[data-ftarget]').forEach(function (btn) {
			btn.addEventListener('click', function () {
				state.activeFuncTarget[slotName] = btn.getAttribute('data-ftarget') || 'master';
				renderLocoPane(slotName);
			});
		});

		container.querySelectorAll('[data-pfunc-add]').forEach(function (btn) {
			btn.addEventListener('click', function () {
				const pid = btn.getAttribute('data-pfunc-add');
				const partner = state.partners.find(function (p) { return p.id === pid; });
				if (!partner) return;
				partner.funcCount = Math.min(32, (partner.funcCount || 6) + 2);
				savePartners();
				renderLocoPane(slotName);
			});
		});

		container.querySelectorAll('[data-pfunc-sub]').forEach(function (btn) {
			btn.addEventListener('click', function () {
				const pid = btn.getAttribute('data-pfunc-sub');
				const partner = state.partners.find(function (p) { return p.id === pid; });
				if (!partner) return;
				partner.funcCount = Math.max(1, (partner.funcCount || 6) - 2);
				savePartners();
				renderLocoPane(slotName);
			});
		});

		// Event-Handler für Koppeln / Steuerwagen & Einzel-Licht-Sync
		container.querySelectorAll('[data-ctoggle]').forEach(function (btn) {
			btn.addEventListener('click', function () {
				const pid = btn.getAttribute('data-ctoggle');
				const currentlyCoupled = getLinkedPartnerIds(loco.id).indexOf(pid) !== -1;
				setPartnerLinked(loco.id, pid, !currentlyCoupled);
				renderLocoPane(slotName);
			});
		});

		container.querySelectorAll('[data-cdel]').forEach(function (btn) {
			btn.addEventListener('click', function () {
				const pid = btn.getAttribute('data-cdel');
				state.partners = state.partners.filter(function (p) { return p.id !== pid; });
				Object.keys(state.links).forEach(function (k) {
					if (Array.isArray(state.links[k])) {
						state.links[k] = state.links[k].filter(function (id) { return id !== pid; });
					}
				});
				savePartners();
				saveLinks();
				renderLocoPane(slotName);
			});
		});

		container.querySelectorAll('[data-csingle-dir]').forEach(function (btn) {
			btn.addEventListener('click', function () {
				const pid = btn.getAttribute('data-csingle-dir');
				const partner = state.partners.find(function (p) { return p.id === pid; });
				if (!partner) return;
				let curDir = partner.orientation !== undefined ? partner.orientation : 1;
				if (partner.source === 'loco') {
					const foundL = state.locos.find(function (l) { return l.id === partner.locoId; });
					if (foundL) curDir = foundL.orientation;
				}
				const nextDir = curDir ? 0 : 1;
				sendPartnerOrientation(partner, nextDir, slot);
				savePartners();
				renderLocoPane(slotName);
			});
		});

		container.querySelectorAll('[data-csingle-fn]').forEach(function (btn) {
			btn.addEventListener('click', function () {
				const fnNr = parseInt(btn.getAttribute('data-csingle-fn'), 10);
				const pid = btn.getAttribute('data-cpid');
				const partner = state.partners.find(function (p) { return p.id === pid; });
				if (!partner) return;
				const next = !btn.classList.contains('active');
				sendPartnerFunction(partner, fnNr, next, slot);
				savePartners();
				renderLocoPane(slotName);
			});
		});

		container.querySelectorAll('[data-cinv]').forEach(function (btn) {
			btn.addEventListener('click', function () {
				const pid = btn.getAttribute('data-cinv');
				const partner = state.partners.find(function (p) { return p.id === pid; });
				if (!partner) return;
				partner.invertDir = !partner.invertDir;
				savePartners();
				renderLocoPane(slotName);
			});
		});

		container.querySelectorAll('[data-csyncf1]').forEach(function (btn) {
			btn.addEventListener('click', function () {
				const pid = btn.getAttribute('data-csyncf1');
				const partner = state.partners.find(function (p) { return p.id === pid; });
				if (!partner) return;
				partner.syncF1 = !partner.syncF1;
				savePartners();
				renderLocoPane(slotName);
			});
		});

		const addDetails = document.getElementById(prefix + 'couple-add-details');
		if (addDetails) {
			addDetails.addEventListener('toggle', function () {
				cForm.open = addDetails.open;
			});
		}

		const cNameInput = document.getElementById(prefix + 'c-name');
		if (cNameInput) {
			cNameInput.addEventListener('input', function () { cForm.name = cNameInput.value; });
		}
		const cAddrInput = document.getElementById(prefix + 'c-addr');
		if (cAddrInput) {
			cAddrInput.addEventListener('change', function () {
				cForm.address = Math.max(1, Math.min(10239, parseInt(cAddrInput.value, 10) || 1));
				cAddrInput.value = String(cForm.address);
			});
		}
		const cLocoSel = document.getElementById(prefix + 'c-loco');
		if (cLocoSel) {
			cLocoSel.addEventListener('change', function () {
				cForm.locoId = parseInt(cLocoSel.value, 10) || 0;
			});
		}
		const cInvInput = document.getElementById(prefix + 'c-inv');
		if (cInvInput) {
			cInvInput.addEventListener('change', function () { cForm.invertDir = !!cInvInput.checked; });
		}

		container.querySelectorAll('[data-ckind]').forEach(function (btn) {
			btn.addEventListener('click', function () {
				cForm.kind = btn.getAttribute('data-ckind');
				cForm.open = true;
				renderLocoPane(slotName);
			});
		});
		container.querySelectorAll('[data-csource]').forEach(function (btn) {
			btn.addEventListener('click', function () {
				cForm.source = btn.getAttribute('data-csource');
				if (cForm.source === 'loco' && !cForm.locoId && otherSavedLocos.length > 0) {
					cForm.locoId = otherSavedLocos[0].id;
				}
				cForm.open = true;
				renderLocoPane(slotName);
			});
		});
		container.querySelectorAll('[data-cproto]').forEach(function (btn) {
			btn.addEventListener('click', function () {
				cForm.protocol = btn.getAttribute('data-cproto');
				cForm.open = true;
				renderLocoPane(slotName);
			});
		});

		const cSaveBtn = document.getElementById(prefix + 'c-save');
		if (cSaveBtn) {
			cSaveBtn.addEventListener('click', function () {
				const chosenLoco = (cForm.source === 'loco')
					? (otherSavedLocos.find(function (l) { return l.id === (cForm.locoId || (cLocoSel ? parseInt(cLocoSel.value, 10) : 0)); }) || otherSavedLocos[0])
					: null;
				const rawName = (cNameInput ? cNameInput.value : cForm.name || '').trim();
				const fallbackName = chosenLoco
					? chosenLoco.name
					: ((cForm.kind === 'double' ? t('coupleKindShortDouble') : t('coupleKindShortCabcar')) + ' #' + cForm.address);
				const newPartner = {
					id: 'p_' + Date.now() + '_' + Math.floor(Math.random() * 1000),
					name: rawName || fallbackName,
					kind: cForm.kind,
					source: (chosenLoco ? 'loco' : 'direct'),
					protocol: cForm.protocol || 'DCC',
					address: cForm.address || 50,
					locoId: chosenLoco ? chosenLoco.id : 0,
					invertDir: !!cForm.invertDir,
					funcCount: cForm.funcCount || 6,
					funcStates: {},
					orientation: 1,
					f0: false,
					f1: false
				};
				state.partners.push(newPartner);
				savePartners();
				setPartnerLinked(loco.id, newPartner.id, true);
				cForm.name = '';
				cForm.open = false;
				renderLocoPane(slotName);
			});
		}

		const scBtn = document.getElementById(prefix + 'shortcut-addr');
		if (scBtn) scBtn.addEventListener('click', function () { setActiveTab('address'); });
	}

	function renderDirectSlot(container, slotName, slot, prefix, paneHeaderHtml) {
		const cid = getDefaultControlId(slot);
		const pct = Math.round((slot.speed / 1000) * 100);

		let controlRowHtml = '';
		if (state.controls.length > 1) {
			let opts = '';
			state.controls.forEach(function (c) {
				opts += '<option value="' + c.id + '"' + (c.id === cid ? ' selected' : '') + '>' + escapeHtml(c.name) + '</option>';
			});
			controlRowHtml = '<div style="margin-bottom:10px;"><div class="rc-section-label">' + escapeHtml(t('controlStation')) + '</div><select id="' + prefix + 'dctrl" class="rc-select">' + opts + '</select></div>';
		}

		const funcLabels = t('funcs');
		let funcsHtml = '';
		for (let i = 0; i < 6; i++) {
			funcsHtml += '<button type="button" class="rc-func-btn' + (slot.functions[i] ? ' active' : '') + '" data-dfn="' + i + '">'
				+ '<span class="rc-func-head">F' + i + '</span>'
				+ '<span class="rc-func-sub">' + escapeHtml(funcLabels[i] || (t('funcPrefix') + ' ' + i)) + '</span>'
				+ '</button>';
		}

		container.innerHTML = paneHeaderHtml + [
			'<div class="rc-card">',
			'  <h2 class="rc-card-title">' + escapeHtml(t('directTitle')) + '</h2>',
			controlRowHtml,
			'  <div class="rc-section-label">' + escapeHtml(t('protocol')) + '</div>',
			'  <div class="rc-proto-grid">',
			'    <button type="button" class="rc-proto-btn' + (slot.protocol === 'MM' ? ' active' : '') + '" data-proto="MM">MM</button>',
			'    <button type="button" class="rc-proto-btn' + (slot.protocol === 'DCC' ? ' active' : '') + '" data-proto="DCC">DCC</button>',
			'    <button type="button" class="rc-proto-btn' + (slot.protocol === 'mfx' ? ' active' : '') + '" data-proto="mfx">mfx</button>',
			'  </div>',
			'  <div class="rc-section-label">' + escapeHtml(t('locoAddress')) + '</div>',
			'  <div class="rc-addr-row">',
			'    <button type="button" id="' + prefix + 'addr-minus" class="rc-icon-btn">&minus;</button>',
			'    <input type="number" id="' + prefix + 'addr-input" class="rc-input" inputmode="numeric" min="1" max="10239" value="' + slot.address + '">',
			'    <button type="button" id="' + prefix + 'addr-plus" class="rc-icon-btn">+</button>',
			'  </div>',
			'  <div class="rc-speed-header"><div class="rc-speed-pct">' + escapeHtml(t('speed')) + ': <span id="' + prefix + 'dpct">' + pct + '%</span></div></div>',
			'  <div class="rc-speed-raw"><span id="' + prefix + 'draw">' + slot.speed + '</span> / 1000</div>',
			'  <input type="range" id="' + prefix + 'dslider" class="rc-slider" min="0" max="1000" value="' + slot.speed + '" style="--rc-pct:' + pct + '%;">',
			'  <div class="rc-slider-scale"><span>0</span><span>1000</span></div>',
			'  <div class="rc-steps-grid">',
			'    <button type="button" class="rc-step-btn" data-step="0" data-dspeed="0"><span class="rc-step-num">0</span><span class="rc-step-lbl">' + escapeHtml(t('step0')) + '</span></button>',
			'    <button type="button" class="rc-step-btn" data-dspeed="150"><span class="rc-step-num">I</span><span class="rc-step-lbl">' + escapeHtml(t('step1')) + '</span></button>',
			'    <button type="button" class="rc-step-btn" data-dspeed="350"><span class="rc-step-num">II</span><span class="rc-step-lbl">' + escapeHtml(t('step2')) + '</span></button>',
			'    <button type="button" class="rc-step-btn" data-dspeed="700"><span class="rc-step-num">III</span><span class="rc-step-lbl">' + escapeHtml(t('step3')) + '</span></button>',
			'    <button type="button" class="rc-step-btn" data-dspeed="1000"><span class="rc-step-num">IV</span><span class="rc-step-lbl">' + escapeHtml(t('step4')) + '</span></button>',
			'  </div>',
			'  <div class="rc-dir-grid">',
			'    <button type="button" id="' + prefix + 'drev" class="rc-dir-btn' + (slot.orientation === 0 ? ' active' : '') + '">&lsaquo; ' + escapeHtml(t('reverse')) + '</button>',
			'    <button type="button" id="' + prefix + 'dfwd" class="rc-dir-btn' + (slot.orientation === 1 ? ' active' : '') + '">' + escapeHtml(t('forward')) + ' &rsaquo;</button>',
			'  </div>',
			'  <div class="rc-func-grid">' + funcsHtml + '</div>',
			'</div>',
			'<div class="rc-card">',
			'  <h2 class="rc-card-title">&#128269; ' + escapeHtml(t('discoverTitle')) + '</h2>',
			'  <div class="rc-discover-warn">&#9888; ' + escapeHtml(t('discoverWarn')) + '</div>',
			'  <div class="rc-proto-grid" style="margin-bottom:4px;">',
			'    <button type="button" class="rc-proto-btn" data-discover="DCC">' + escapeHtml(t('discoverDcc')) + '</button>',
			'    <button type="button" class="rc-proto-btn" data-discover="MM">' + escapeHtml(t('discoverMm')) + '</button>',
			'    <button type="button" class="rc-proto-btn" data-discover="mfx">' + escapeHtml(t('discoverMfx')) + '</button>',
			'  </div>',
			'  <div id="' + prefix + 'discover-fb" class="rc-feedback-msg">' + escapeHtml(state.discoverStatus) + '</div>',
			'</div>',
			'<div class="rc-card">',
			'  <h2 class="rc-card-title">' + escapeHtml(t('saveLocoTitle')) + '</h2>',
			'  <input type="text" id="' + prefix + 'save-name" class="rc-input" placeholder="' + escapeHtml(t('saveLocoPlaceholder')) + '" style="margin-bottom:10px;">',
			'  <button type="button" id="' + prefix + 'save-btn" class="rc-btn-primary">' + escapeHtml(t('saveLocoBtn')) + '</button>',
			'  <div id="' + prefix + 'save-fb" class="rc-feedback-msg"></div>',
			'</div>',
			'<button type="button" id="' + prefix + 'goto-cv" class="rc-shortcut-banner">',
			'  <span>' + escapeHtml(t('openCv')) + '</span>',
			'  <span style="font-size:18px;color:var(--rc-text-muted);">&rsaquo;</span>',
			'</button>'
		].join('\n');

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

		const addrInput = document.getElementById(prefix + 'addr-input');
		function updateAddr(val) {
			const n = Math.max(1, Math.min(10239, parseInt(val, 10) || 1));
			slot.address = n;
			addrInput.value = String(n);
			saveSlots();
		}
		addrInput.addEventListener('change', function () { updateAddr(addrInput.value); });
		document.getElementById(prefix + 'addr-minus').addEventListener('click', function () { updateAddr(slot.address - 1); });
		document.getElementById(prefix + 'addr-plus').addEventListener('click', function () { updateAddr(slot.address + 1); });

		const dSlider = document.getElementById(prefix + 'dslider');
		function applyDirectSpeed(val, immediate) {
			slot.speed = val;
			const p = Math.round((val / 1000) * 100);
			dSlider.value = String(val);
			dSlider.style.setProperty('--rc-pct', p + '%');
			document.getElementById(prefix + 'dpct').textContent = p + '%';
			document.getElementById(prefix + 'draw').textContent = String(val);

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

		dSlider.addEventListener('input', function () { applyDirectSpeed(parseInt(dSlider.value, 10) || 0, false); });
		dSlider.addEventListener('change', function () { applyDirectSpeed(parseInt(dSlider.value, 10) || 0, true); });

		container.querySelectorAll('[data-dspeed]').forEach(function (btn) {
			btn.addEventListener('click', function () {
				applyDirectSpeed(parseInt(btn.getAttribute('data-dspeed'), 10) || 0, true);
			});
		});

		document.getElementById(prefix + 'drev').addEventListener('click', function () {
			slot.orientation = 0; slot.speed = 0;
			sendCmd('/?cmd=locodirectorientation&control=' + getDefaultControlId(slot) + '&protocol=' + encodeURIComponent(slot.protocol) + '&address=' + slot.address + '&on=0');
			renderLocoPane(slotName);
		});
		document.getElementById(prefix + 'dfwd').addEventListener('click', function () {
			slot.orientation = 1; slot.speed = 0;
			sendCmd('/?cmd=locodirectorientation&control=' + getDefaultControlId(slot) + '&protocol=' + encodeURIComponent(slot.protocol) + '&address=' + slot.address + '&on=1');
			renderLocoPane(slotName);
		});

		container.querySelectorAll('[data-dfn]').forEach(function (btn) {
			btn.addEventListener('click', function () {
				const fn = parseInt(btn.getAttribute('data-dfn'), 10);
				const next = !slot.functions[fn];
				slot.functions[fn] = next;
				btn.classList.toggle('active', next);
				sendCmd('/?cmd=locodirectfunction&control=' + getDefaultControlId(slot)
					+ '&protocol=' + encodeURIComponent(slot.protocol)
					+ '&address=' + slot.address
					+ '&function=' + fn
					+ '&on=' + (next ? '1' : '0'));
			});
		});

		container.querySelectorAll('[data-discover]').forEach(function (btn) {
			btn.addEventListener('click', function () {
				const proto = btn.getAttribute('data-discover');
				const controlId = getDefaultControlId(slot);
				const fb = document.getElementById(prefix + 'discover-fb');
				if (!controlId) {
					state.discoverStatus = t('needControl');
					if (fb) fb.textContent = state.discoverStatus;
					return;
				}
				state.discoverSlot = slotName;
				state.discoverStatus = t('discoverSearching') + ' (' + proto + ')';
				if (fb) fb.textContent = state.discoverStatus;
				sendCmd('/?cmd=locodiscover&control=' + controlId + '&protocol=' + encodeURIComponent(proto));
				// Kurzfristig alle 1s pollen bis Ergebnis kommt (max 10s)
				let polls = 0;
				const pollTimer = setInterval(function () {
					polls += 1;
					if (polls > 10) {
						clearInterval(pollTimer);
						return;
					}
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
								slot.protocol = data.discovered.protocol || proto;
								slot.address = data.discovered.address;
								saveSlots();
								state.discoverStatus = t('discoverFound') + ': ' + slot.protocol + ' #' + slot.address;
								renderLocoPane(slotName);
							}
						})
						.catch(function () {});
				}, 1000);
			});
		});

		document.getElementById(prefix + 'save-btn').addEventListener('click', function () {
			const controlId = getDefaultControlId(slot);
			const fb = document.getElementById(prefix + 'save-fb');
			if (!controlId) {
				fb.textContent = t('needControl');
				return;
			}
			const rawName = (document.getElementById(prefix + 'save-name').value || '').trim();
			const name = rawName || ('Loco ' + slot.address + ' (' + slot.protocol + ')');
			const protoId = protocolNameToId(slot.protocol);
			const url = '/?cmd=locosave&loco=0'
				+ '&name=' + encodeURIComponent(name)
				+ '&control=' + controlId
				+ '&protocol=' + protoId
				+ '&address=' + slot.address
				+ '&f0_type=1&f0_icon=1&f1_type=1&f1_icon=2&f2_type=1&f2_icon=3&f3_type=1&f3_icon=4&f4_type=1&f4_icon=5&f5_type=1&f5_icon=6';
			fb.textContent = t('saving');
			fetch(url, { cache: 'no-store' })
				.then(function () {
					fb.textContent = t('saved') + ': ' + name;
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
					fb.textContent = t('saveError');
				});
		});

		document.getElementById(prefix + 'goto-cv').addEventListener('click', function () {
			state.cv.address = slot.address;
			if (isDesktopOrTablet()) {
				state.cockpitMoreOpen = true;
				applyLayout();
			} else {
				setActiveTab('more');
			}
			const cvDetails = document.getElementById('rc-cv-details');
			if (cvDetails) {
				cvDetails.open = true;
				cvDetails.scrollIntoView({ behavior: 'smooth', block: 'start' });
			}
		});
	}

	function setCvStatus(msg) {
		state.cv.status = msg;
		const el = document.getElementById('rc-cv-status');
		if (el) el.textContent = msg;
	}

	function sendCvRead(cvNum) {
		const cid = getDefaultControlId(state.slots.left);
		if (!cid) { setCvStatus(t('cvNoControl')); return; }
		if (state.cv.mode !== 1) { setCvStatus(t('cvReadOnlyProg')); return; }
		setCvStatus(t('cvReading') + ' ' + cvNum + '...');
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

	function renderMorePane() {
		const panel = document.getElementById('rc-pane-more');
		if (!panel) return;
		const statusEl = document.getElementById('status');
		const logText = statusEl ? statusEl.innerText : '';
		const cvNames = t('cvNames');

		const cockpitCardHtml = isDesktopOrTablet()
			? [
				'<div class="rc-card">',
				'  <div class="rc-toggle-row">',
				'    <div>',
				'      <div style="font-weight:700;font-size:15px;">' + escapeHtml(t('cockpitTitle')) + '</div>',
				'      <div style="font-size:12px;color:var(--rc-text-muted);margin-top:2px;">' + escapeHtml(t('cockpitDesc')) + '</div>',
				'    </div>',
				'    <button type="button" id="rc-cockpit-auto-btn" class="rc-cv-btn write">' + escapeHtml(t('autoLayout')) + '</button>',
				'  </div>',
				'</div>'
			].join('\n')
			: '';

		panel.innerHTML = [
			cockpitCardHtml,
			'<div class="rc-card">',
			'  <div style="margin-bottom:14px;padding-bottom:12px;border-bottom:1px solid var(--rc-border);">',
			'    <div style="font-weight:700;font-size:15px;margin-bottom:2px;">' + escapeHtml(t('languageTitle')) + '</div>',
			'    <div style="font-size:12px;color:var(--rc-text-muted);margin-bottom:8px;">' + escapeHtml(t('languageDesc')) + '</div>',
			'    <div class="rc-proto-grid" style="margin-bottom:0;">',
			'      <button type="button" class="rc-proto-btn' + (state.lang === 'de' ? ' active' : '') + '" data-uilang="de">Deutsch</button>',
			'      <button type="button" class="rc-proto-btn' + (state.lang === 'en' ? ' active' : '') + '" data-uilang="en">English</button>',
			'      <button type="button" class="rc-proto-btn' + (state.lang === 'es' ? ' active' : '') + '" data-uilang="es">Espa&ntilde;ol</button>',
			'    </div>',
			'  </div>',
			'  <div class="rc-toggle-row">',
			'    <div>',
			'      <div style="font-weight:700;font-size:15px;">' + escapeHtml(t('legacyTitle')) + '</div>',
			'      <div style="font-size:12px;color:var(--rc-text-muted);margin-top:2px;">' + escapeHtml(t('legacyDesc')) + '</div>',
			'    </div>',
			'    <label class="rc-switch">',
			'      <input type="checkbox" id="rc-legacy-toggle"' + (state.uiMode === 'legacy' ? ' checked' : '') + '>',
			'      <span class="rc-switch-slider"></span>',
			'    </label>',
			'  </div>',
			'  <div class="rc-toggle-row" style="margin-top:14px;padding-top:12px;border-top:1px solid var(--rc-border);">',
			'    <div>',
			'      <div style="font-weight:700;font-size:15px;">' + escapeHtml(t('mfxTitle')) + '</div>',
			'      <div style="font-size:12px;color:var(--rc-text-muted);margin-top:2px;">' + escapeHtml(t('mfxDesc')) + '</div>',
			'    </div>',
			'    <label class="rc-switch">',
			'      <input type="checkbox" id="rc-mfx-master-toggle"' + (state.mfxMasterEnabled ? ' checked' : '') + '>',
			'      <span class="rc-switch-slider"></span>',
			'    </label>',
			'  </div>',
			'  <div style="margin-top:14px;padding-top:12px;border-top:1px solid var(--rc-border);">',
			'    <div style="font-weight:700;font-size:15px;margin-bottom:2px;">' + escapeHtml(t('trackProtoTitle')) + '</div>',
			'    <div style="font-size:12px;color:var(--rc-text-muted);margin-bottom:8px;">' + escapeHtml(t('trackProtoDesc')) + '</div>',
			'    <div class="rc-proto-grid" style="margin-bottom:0;">',
			'      <button type="button" class="rc-proto-btn' + ((state.trackProtocols & 1) ? ' active' : '') + '" data-trackproto="1">MM2</button>',
			'      <button type="button" class="rc-proto-btn' + ((state.trackProtocols & 2) ? ' active' : '') + '" data-trackproto="2">mfx</button>',
			'      <button type="button" class="rc-proto-btn' + ((state.trackProtocols & 4) ? ' active' : '') + '" data-trackproto="4">DCC</button>',
			'    </div>',
			'  </div>',
			'</div>',
			'<div class="rc-card">',
			'  <h2 class="rc-card-title">' + escapeHtml(t('manageTitle')) + '</h2>',
			'  <div class="rc-actions-grid">',
			'    <button type="button" class="rc-btn-secondary" data-popup="settingsedit">&#9881; ' + escapeHtml(t('btnSettings')) + '</button>',
			'    <button type="button" class="rc-btn-secondary" data-popup="controllist">&#128268; ' + escapeHtml(t('btnControls')) + '</button>',
			'    <button type="button" class="rc-btn-secondary" data-popup="locolist">&#128642; ' + escapeHtml(t('btnLocos')) + '</button>',
			'    <button type="button" class="rc-btn-secondary" data-popup="multipleunitlist">&#128279; ' + escapeHtml(t('btnMultipleUnits')) + '</button>',
			'    <button type="button" class="rc-btn-secondary" data-popup="program">&#128295; ' + escapeHtml(t('btnNativeProg')) + '</button>',
			'    <button type="button" class="rc-btn-secondary" data-popup="switchlist">&#8621; ' + escapeHtml(t('btnSwitches')) + '</button>',
			'    <button type="button" class="rc-btn-secondary" data-popup="signallist">&#128678; ' + escapeHtml(t('btnSignals')) + '</button>',
			'    <button type="button" class="rc-btn-secondary" data-popup="routelist">&#128256; ' + escapeHtml(t('btnRoutes')) + '</button>',
			'    <button type="button" class="rc-btn-secondary" data-popup="askshutdown">&#9211; ' + escapeHtml(t('btnShutdown')) + '</button>',
			'  </div>',
			'</div>',
			'<div class="rc-card">',
			'  <details class="rc-log-details" id="rc-cv-details">',
			'    <summary><span>&#128295; ' + escapeHtml(t('cvTitle')) + '</span><span style="color:var(--rc-text-muted);">&#9662;</span></summary>',
			'    <div style="margin-top:12px;">',
			'      <div class="rc-section-label">' + escapeHtml(t('cvModeLabel')) + '</div>',
			'      <div class="rc-proto-grid">',
			'        <button type="button" class="rc-proto-btn' + (state.cv.mode === 1 ? ' active' : '') + '" data-cvmode="1">' + escapeHtml(t('cvModeDcc')) + '</button>',
			'        <button type="button" class="rc-proto-btn' + (state.cv.mode === 2 ? ' active' : '') + '" data-cvmode="2">' + escapeHtml(t('cvModePom')) + '</button>',
			'        <button type="button" class="rc-proto-btn' + (state.cv.mode === 4 ? ' active' : '') + '" data-cvmode="4">' + escapeHtml(t('cvModeMm')) + '</button>',
			'      </div>',
			(state.cv.mode === 2
				? '      <div style="margin-bottom:12px;"><div class="rc-section-label">' + escapeHtml(t('cvPomAddr')) + '</div><input type="number" id="rc-cv-pom-addr" class="rc-input" inputmode="numeric" min="1" max="10239" value="' + state.cv.address + '"></div>'
				: ''),
			'      <div class="rc-section-label">' + escapeHtml(t('cvQuickLabel')) + '</div>',
			'      <div id="rc-cv-quick-list">' + STANDARD_CVS.map(function (item) {
				const v = (state.cv.values[item.cv] !== undefined) ? state.cv.values[item.cv] : '';
				const canRead = state.cv.mode === 1;
				return '<div class="rc-cv-row">'
					+ '<div class="rc-cv-info"><div class="rc-cv-num">CV ' + item.cv + '</div><div class="rc-cv-desc">' + escapeHtml(cvNames[item.cv] || '') + '</div></div>'
					+ '<input type="number" class="rc-cv-input" id="rc-cv-val-' + item.cv + '" inputmode="numeric" min="' + item.min + '" max="' + item.max + '" placeholder="—" value="' + v + '">'
					+ '<button type="button" class="rc-cv-btn" data-cv-read="' + item.cv + '"' + (canRead ? '' : ' disabled') + '>' + escapeHtml(t('cvRead')) + '</button>'
					+ '<button type="button" class="rc-cv-btn write" data-cv-write="' + item.cv + '">' + escapeHtml(t('cvWrite')) + '</button>'
					+ '</div>';
			}).join('') + '</div>',
			'      <div class="rc-section-label" style="margin-top:14px;">' + escapeHtml(t('cvManualLabel')) + '</div>',
			'      <div class="rc-cv-manual-grid">',
			'        <div><div class="rc-cv-desc" style="margin-bottom:4px;">' + escapeHtml(t('cvNumber')) + '</div><input type="number" id="rc-cv-manual-num" class="rc-input" inputmode="numeric" min="1" max="1024" value="' + state.cv.manualCv + '"></div>',
			'        <div><div class="rc-cv-desc" style="margin-bottom:4px;">' + escapeHtml(t('cvValue')) + '</div><input type="number" id="rc-cv-manual-val" class="rc-input" inputmode="numeric" min="0" max="255" value="' + state.cv.manualVal + '"></div>',
			'      </div>',
			'      <div class="rc-dir-grid" style="margin-bottom:4px;">',
			'        <button type="button" id="rc-cv-manual-read" class="rc-btn-secondary" style="text-align:center;"' + (state.cv.mode === 1 ? '' : ' disabled') + '>' + escapeHtml(t('cvReadBtn')) + '</button>',
			'        <button type="button" id="rc-cv-manual-write" class="rc-btn-primary">' + escapeHtml(t('cvWriteBtn')) + '</button>',
			'      </div>',
			'      <div id="rc-cv-status" class="rc-cv-status">' + escapeHtml(state.cv.status || t('cvReady')) + '</div>',
			'    </div>',
			'  </details>',
			'</div>',
			'<div class="rc-card">',
			'  <details class="rc-log-details" id="rc-log-details">',
			'    <summary><span>' + escapeHtml(t('logTitle')) + '</span><span style="color:var(--rc-text-muted);">&#9662;</span></summary>',
			'    <div id="rc-log-box" class="rc-log-box">' + escapeHtml(logText || t('logEmpty')) + '</div>',
			'  </details>',
			'</div>'
		].join('\n');

		const autoBtn = document.getElementById('rc-cockpit-auto-btn');
		if (autoBtn) {
			autoBtn.addEventListener('click', function () {
				state.cockpit = getAutoCockpitPanels();
				state.cockpitMoreOpen = false;
				saveCockpitPanels();
				applyLayout();
			});
		}

		panel.querySelectorAll('[data-uilang]').forEach(function (btn) {
			btn.addEventListener('click', function () {
				const lang = btn.getAttribute('data-uilang');
				state.lang = lang;
				state.cv.status = '';
				updateChromeTexts();
				applyLayout();
				sendCmd('/?cmd=uilanguage&language=' + encodeURIComponent(lang));
			});
		});

		document.getElementById('rc-legacy-toggle').addEventListener('change', function (e) {
			setUiMode(e.target.checked ? 'legacy' : 'modern');
		});

		const mfxToggle = document.getElementById('rc-mfx-master-toggle');
		if (mfxToggle) {
			mfxToggle.addEventListener('change', function (e) {
				state.mfxMasterEnabled = !!e.target.checked;
				sendCmd('/?cmd=mfxmaster&on=' + (state.mfxMasterEnabled ? '1' : '0'));
			});
		}

		panel.querySelectorAll('[data-trackproto]').forEach(function (btn) {
			btn.addEventListener('click', function () {
				const bit = parseInt(btn.getAttribute('data-trackproto'), 10) || 0;
				const nextMask = state.trackProtocols ^ bit;
				if (nextMask === 0) return; // mindestens 1 Protokoll aktiv lassen
				state.trackProtocols = nextMask;
				renderMorePane();
				sendCmd('/?cmd=trackprotocols&mask=' + nextMask);
			});
		});

		panel.querySelectorAll('[data-popup]').forEach(function (btn) {
			btn.addEventListener('click', function () {
				const cmd = btn.getAttribute('data-popup');
				if (typeof window.loadPopup === 'function') window.loadPopup('/?cmd=' + cmd);
			});
		});

		panel.querySelectorAll('[data-cvmode]').forEach(function (btn) {
			btn.addEventListener('click', function () {
				state.cv.mode = parseInt(btn.getAttribute('data-cvmode'), 10) || 1;
				const wasOpen = document.getElementById('rc-cv-details') && document.getElementById('rc-cv-details').open;
				renderMorePane();
				if (wasOpen && document.getElementById('rc-cv-details')) document.getElementById('rc-cv-details').open = true;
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
				if (!input || input.value === '') {
					setCvStatus(t('cvEnterValue') + ' ' + cvNum);
					return;
				}
				sendCvWrite(cvNum, input.value);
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
				state.cv.manualVal = Math.max(0, Math.min(255, parseInt(mVal.value, 10) || 0));
				mVal.value = String(state.cv.manualVal);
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
				state.cv.manualVal = Math.max(0, Math.min(255, parseInt(mVal.value, 10) || 0));
				sendCvWrite(state.cv.manualCv, state.cv.manualVal);
			});
		}
	}

	function refreshUiStatus(callback) {
		fetch('/?cmd=uistatus', { cache: 'no-store' })
			.then(function (r) { return r.text(); })
			.then(function (text) {
				const start = text.indexOf('{');
				const end = text.lastIndexOf('}');
				if (start === -1 || end === -1 || end < start) return;
				const data = JSON.parse(text.slice(start, end + 1));
				state.booster = !!data.booster;
				if (data.language && I18N[data.language]) {
					state.lang = data.language;
					updateChromeTexts();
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
				state.controls = Array.isArray(data.controls) ? data.controls : [];
				state.locos = Array.isArray(data.locos) ? data.locos : [];
				updateConnectionHeader();
				updateBoosterButtons();
				if (state.uiMode === 'modern') {
					applyLayout();
				}
				if (typeof callback === 'function') callback();
			})
			.catch(function () {});
	}

	function observeNativeUpdates() {
		const boosterBtn = document.getElementById('skip_booster');
		if (boosterBtn && typeof MutationObserver !== 'undefined') {
			new MutationObserver(function () {
				state.booster = boosterBtn.classList.contains('button_on');
				updateBoosterButtons();
			}).observe(boosterBtn, { attributes: true, attributeFilter: ['class'] });
		}

		const statusEl = document.getElementById('status');
		if (statusEl && typeof MutationObserver !== 'undefined') {
			new MutationObserver(function () {
				const logBox = document.getElementById('rc-log-box');
				if (logBox) {
					logBox.textContent = statusEl.innerText;
					logBox.scrollTop = logBox.scrollHeight;
				}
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

			new MutationObserver(function () {
				if (state.uiMode === 'modern') {
					if (popupEl.style.display === 'none') {
						refreshUiStatus();
					} else {
						wrapPopupFooterButtons();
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

				// Automatisch neue/geaenderte Loks (inkl. neu erkannter mfx-Loks!) & Mehrfachtraktionen sofort laden
				if (map.command === 'locosettings' || map.command === 'locodelete' || map.command === 'multipleunitsettings' || map.command === 'multipleunitdelete') {
					refreshUiStatus();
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
									pane.querySelectorAll('.rc-step-btn').forEach(function (b) {
										const sv = parseInt(b.getAttribute('data-speed'), 10);
										b.classList.toggle('active', (sv === 0 && loco.speed === 0) || (sv > 0 && Math.abs(loco.speed - sv) <= 15));
									});
								} else if (map.command === 'locoorientation') {
									const rev = document.getElementById(prefix + 'rev');
									const fwd = document.getElementById(prefix + 'fwd');
									if (rev) rev.classList.toggle('active', loco.orientation === 0);
									if (fwd) fwd.classList.toggle('active', loco.orientation === 1);
								} else if (map.command === 'locofunction' && map.function !== undefined) {
									const fnBtn = pane.querySelector('.rc-func-btn[data-fn="' + parseInt(map.function, 10) + '"]');
									if (fnBtn) fnBtn.classList.toggle('active', map.on === 'true' || map.on === '1');
								}
							});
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
		observeNativeUpdates();
		setUiMode(state.uiMode);
	}

	if (document.readyState === 'loading') {
		document.addEventListener('DOMContentLoaded', init);
	} else {
		init();
	}
})();
