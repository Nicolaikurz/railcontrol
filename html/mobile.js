/* RailControl Modern Responsive Smartphone & Tablet UI (Phase 1)
 * - 4 Tabs: STEUERUNG, ADRESSE, GLEISPLAN, MEHR
 * - Feste untere Not-Aus-Leiste (STOP / EIN)
 * - Umschaltbar zur Legacy-UI via localStorage ('rc_ui_mode')
 */
(function () {
	'use strict';

	const STORAGE_UI_MODE = 'rc_ui_mode';      // 'modern' | 'legacy'
	const STORAGE_TAB = 'rc_active_tab';       // 'control' | 'address' | 'layout' | 'more'
	const STORAGE_LOCO = 'rc_selected_loco';
	const STORAGE_DIRECT = 'rc_direct_state';

	const DEFAULT_FUNC_LABELS = [
		'Licht',
		'Sound / Dampf',
		'Rauch / F2',
		'Kupplung / F3',
		'Rangiergang',
		'Funktion F5'
	];

	const STANDARD_CVS = [
		{ cv: 1, name: 'Kurze Lokadresse', min: 1, max: 127 },
		{ cv: 2, name: 'Anfahrspannung', min: 0, max: 255 },
		{ cv: 3, name: 'Anfahrverzoegerung', min: 0, max: 255 },
		{ cv: 4, name: 'Bremsverzoegerung', min: 0, max: 255 },
		{ cv: 5, name: 'Hoechstgeschwindigkeit', min: 0, max: 255 },
		{ cv: 29, name: 'Konfiguration', min: 0, max: 255 }
	];

	const state = {
		uiMode: localStorage.getItem(STORAGE_UI_MODE) || 'modern',
		activeTab: localStorage.getItem(STORAGE_TAB) || 'control',
		booster: false,
		mfxMasterEnabled: true,
		controls: [],
		locos: [],
		selectedLocoId: parseInt(localStorage.getItem(STORAGE_LOCO) || '0', 10) || 0,
		direct: loadDirectState(),
		cv: {
			mode: 1,         // 1 = DCC Programmiergleis, 2 = PoM Lok, 4 = MM Programmiergleis
			address: 3,
			manualCv: 1,
			manualVal: 0,
			values: {},
			status: 'Bereit (Programmiergleis: Lesen & Schreiben, PoM: Schreiben auf Hauptgleis).'
		},
		speedTimer: null,
		directSpeedTimer: null,
		layoutMountedInModern: false
	};

	function loadDirectState() {
		try {
			const saved = JSON.parse(localStorage.getItem(STORAGE_DIRECT) || '{}');
			return {
				controlId: saved.controlId || 0,
				protocol: saved.protocol || 'MM',
				address: saved.address || 4,
				speed: 0,
				orientation: 1,
				functions: [false, false, false, false, false, false]
			};
		} catch (e) {
			return { controlId: 0, protocol: 'MM', address: 4, speed: 0, orientation: 1, functions: [false, false, false, false, false, false] };
		}
	}

	function saveDirectState() {
		try {
			localStorage.setItem(STORAGE_DIRECT, JSON.stringify({
				controlId: state.direct.controlId,
				protocol: state.direct.protocol,
				address: state.direct.address
			}));
		} catch (e) { /* ignore */ }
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

	function buildShell() {
		if (document.getElementById('rc-modern-app')) {
			return;
		}

		// Floating Rueckschalter fuer Legacy-Ansicht
		const legacyBtn = document.createElement('button');
		legacyBtn.id = 'rc-legacy-switch-btn';
		legacyBtn.type = 'button';
		legacyBtn.textContent = 'Moderne Ansicht';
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
			'      <span id="rc-conn-text" class="rc-conn-text">Verbinde...</span>',
			'    </div>',
			'    <div class="rc-brand">RailControl</div>',
			'  </div>',
			'  <nav class="rc-tabs" role="tablist">',
			'    <button type="button" class="rc-tab-btn" data-tab="control">',
			'      <svg viewBox="0 0 24 24"><line x1="4" y1="6" x2="20" y2="6"/><circle cx="9" cy="6" r="2"/><line x1="4" y1="12" x2="20" y2="12"/><circle cx="15" cy="12" r="2"/><line x1="4" y1="18" x2="20" y2="18"/><circle cx="11" cy="18" r="2"/></svg>',
			'      <span>STEUERUNG</span>',
			'    </button>',
			'    <button type="button" class="rc-tab-btn" data-tab="address">',
			'      <svg viewBox="0 0 24 24"><rect x="4" y="4" width="16" height="16" rx="2"/><path d="M9 15V9l6 6V9"/></svg>',
			'      <span>ADRESSE</span>',
			'    </button>',
			'    <button type="button" class="rc-tab-btn" data-tab="layout">',
			'      <svg viewBox="0 0 24 24"><circle cx="6" cy="6" r="2"/><circle cx="18" cy="18" r="2"/><path d="M8 6h5a4 4 0 0 1 4 4v6"/><path d="M6 8v6a4 4 0 0 0 4 4h6"/></svg>',
			'      <span>GLEISPLAN</span>',
			'    </button>',
			'    <button type="button" class="rc-tab-btn" data-tab="more">',
			'      <svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h.01a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51h.01a1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v.01a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>',
			'      <span>MEHR</span>',
			'    </button>',
			'  </nav>',
			'</div></header>',
			'<main class="rc-main">',
			'  <section id="rc-panel-control" class="rc-tab-panel"></section>',
			'  <section id="rc-panel-address" class="rc-tab-panel"></section>',
			'  <section id="rc-panel-layout" class="rc-tab-panel rc-panel-layout">',
			'    <div id="rc-layout-toolbar" class="rc-layout-toolbar"></div>',
			'    <div id="rc-layout-host" class="rc-layout-host"></div>',
			'  </section>',
			'  <section id="rc-panel-more" class="rc-tab-panel"></section>',
			'</main>',
			'<footer class="rc-bottom-bar"><div class="rc-bottom-inner">',
			'  <button type="button" id="rc-btn-stop" class="rc-stop-btn">&#9888; STOP (AUS)</button>',
			'  <button type="button" id="rc-btn-go" class="rc-go-btn"><span>&#9211;</span><span>EIN</span></button>',
			'</div></footer>'
		].join('\n');

		document.body.appendChild(app);

		app.querySelectorAll('.rc-tab-btn').forEach(function (btn) {
			btn.addEventListener('click', function () {
				setActiveTab(btn.getAttribute('data-tab'));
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
	}

	function setUiMode(mode) {
		state.uiMode = (mode === 'legacy') ? 'legacy' : 'modern';
		try {
			localStorage.setItem(STORAGE_UI_MODE, state.uiMode);
		} catch (e) { /* ignore */ }

		if (state.uiMode === 'modern') {
			document.body.classList.add('rc-modern-ui');
			mountLayoutIntoModern();
			setActiveTab(state.activeTab);
			refreshUiStatus();
		} else {
			restoreLayoutToLegacy();
			document.body.classList.remove('rc-modern-ui');
		}
	}

	function mountLayoutIntoModern() {
		if (state.layoutMountedInModern) {
			return;
		}
		const layerSel = document.getElementById('layer_selector');
		const layout = document.getElementById('layout');
		const toolbar = document.getElementById('rc-layout-toolbar');
		const host = document.getElementById('rc-layout-host');
		if (layerSel && toolbar) {
			toolbar.appendChild(layerSel);
		}
		if (layout && host) {
			host.appendChild(layout);
		}
		state.layoutMountedInModern = true;
	}

	function restoreLayoutToLegacy() {
		if (!state.layoutMountedInModern) {
			return;
		}
		const layerSel = document.getElementById('layer_selector');
		const layout = document.getElementById('layout');
		const anchor = document.getElementById('reduce_locos');
		if (layerSel) {
			document.body.insertBefore(layerSel, anchor || null);
		}
		if (layout) {
			document.body.insertBefore(layout, anchor || null);
		}
		state.layoutMountedInModern = false;
	}

	function setActiveTab(tab) {
		if (['control', 'address', 'layout', 'more'].indexOf(tab) === -1) {
			tab = 'control';
		}
		state.activeTab = tab;
		try {
			localStorage.setItem(STORAGE_TAB, tab);
		} catch (e) { /* ignore */ }

		const app = document.getElementById('rc-modern-app');
		if (!app) {
			return;
		}
		app.querySelectorAll('.rc-tab-btn').forEach(function (b) {
			b.classList.toggle('active', b.getAttribute('data-tab') === tab);
		});
		app.querySelectorAll('.rc-tab-panel').forEach(function (p) {
			p.classList.toggle('active', p.id === 'rc-panel-' + tab);
		});

		if (tab === 'control') {
			renderControlTab();
		} else if (tab === 'address') {
			renderAddressTab();
		} else if (tab === 'more') {
			renderMoreTab();
		}
	}

	function updateBoosterButtons() {
		const goBtn = document.getElementById('rc-btn-go');
		if (goBtn) {
			goBtn.classList.toggle('active', !!state.booster);
		}
	}

	function updateConnectionHeader() {
		const dot = document.getElementById('rc-conn-dot');
		const text = document.getElementById('rc-conn-text');
		if (!dot || !text) {
			return;
		}
		if (state.controls.length > 0) {
			dot.classList.remove('offline');
			text.textContent = state.controls[0].name + ' (Verbunden)';
		} else {
			dot.classList.add('offline');
			text.textContent = 'Keine Zentrale aktiv';
		}
	}

	function getSelectedLoco() {
		if (state.locos.length === 0) {
			return null;
		}
		let found = state.locos.find(function (l) { return l.id === state.selectedLocoId; });
		if (!found) {
			found = state.locos[0];
			state.selectedLocoId = found.id;
		}
		return found;
	}

	function renderControlTab() {
		const panel = document.getElementById('rc-panel-control');
		if (!panel) {
			return;
		}
		const loco = getSelectedLoco();
		if (!loco) {
			panel.innerHTML = [
				'<div class="rc-card">',
				'  <h2 class="rc-card-title">Keine Lok angelegt</h2>',
				'  <p style="color:var(--rc-text-muted);font-size:14px;margin:0 0 12px;">Lege eine Lok an oder fahre direkt ueber den Tab ADRESSE.</p>',
				'  <button type="button" class="rc-btn-primary" id="rc-goto-addr-empty">Zur Direkt-Adresse</button>',
				'</div>'
			].join('');
			const btn = document.getElementById('rc-goto-addr-empty');
			if (btn) {
				btn.addEventListener('click', function () { setActiveTab('address'); });
			}
			return;
		}

		const maxSpeed = loco.maxSpeed || 1000;
		const speed = Math.max(0, Math.min(maxSpeed, loco.speed || 0));
		const pct = Math.round((speed / maxSpeed) * 100);
		const stepValues = [
			{ key: '0', label: 'Halt', val: 0 },
			{ key: 'I', label: 'Rangieren', val: loco.creepingSpeed || 100 },
			{ key: 'II', label: 'Langsam', val: loco.reducedSpeed || 350 },
			{ key: 'III', label: 'Reise', val: loco.travelSpeed || 700 },
			{ key: 'IV', label: 'Vollfahrt', val: maxSpeed }
		];

		let optionsHtml = '';
		state.locos.forEach(function (l) {
			const sel = l.id === loco.id ? ' selected' : '';
			optionsHtml += '<option value="' + l.id + '"' + sel + '>' + escapeHtml(l.name) + ' (#' + l.address + ' ' + escapeHtml(l.protocolName) + ')</option>';
		});

		const thumbHtml = loco.hasImage
			? '<img class="rc-loco-thumb" src="/images/locos/' + loco.id + '/" alt="' + escapeHtml(loco.name) + '">'
			: '<div class="rc-loco-thumb" style="display:flex;align-items:center;justify-content:center;color:#38bdf8;font-weight:700;font-size:13px;">#' + loco.address + '</div>';

		let stepsHtml = '';
		stepValues.forEach(function (s) {
			const isActive = (s.val === 0 && speed === 0) || (s.val > 0 && Math.abs(speed - s.val) <= 15);
			stepsHtml += '<button type="button" class="rc-step-btn' + (isActive ? ' active' : '') + '" data-step="' + s.key + '" data-speed="' + s.val + '">'
				+ '<span class="rc-step-num">' + s.key + '</span>'
				+ '<span class="rc-step-lbl">' + s.label + '</span>'
				+ '</button>';
		});

		// Funktionen F0-F5 (oder alle konfigurierten Funktionen der Lok)
		const funcs = (loco.functions && loco.functions.length > 0)
			? loco.functions
			: [0, 1, 2, 3, 4, 5].map(function (nr) { return { nr: nr, type: 1, state: false }; });

		let funcsHtml = '';
		funcs.forEach(function (fn) {
			const lbl = DEFAULT_FUNC_LABELS[fn.nr] || ('Funktion ' + fn.nr);
			funcsHtml += '<button type="button" class="rc-func-btn' + (fn.state ? ' active' : '') + '" data-fn="' + fn.nr + '" data-type="' + (fn.type || 1) + '">'
				+ '<span class="rc-func-head">F' + fn.nr + '</span>'
				+ '<span class="rc-func-sub">' + escapeHtml(lbl) + '</span>'
				+ '</button>';
		});

		panel.innerHTML = [
			'<div class="rc-loco-bar">',
			'  <select id="rc-loco-select" class="rc-select">' + optionsHtml + '</select>',
			'  <button type="button" id="rc-loco-edit-btn" class="rc-icon-btn" title="Lok bearbeiten">&#9881;</button>',
			'</div>',
			'<div class="rc-card">',
			'  <div class="rc-loco-hero">',
			'    <div>',
			'      <h2 class="rc-loco-name">' + escapeHtml(loco.name) + '</h2>',
			'      <div class="rc-loco-meta">Adresse ' + loco.address + ' , ' + escapeHtml(loco.protocolName) + '</div>',
			'    </div>',
			'    ' + thumbHtml,
			'  </div>',
			'  <div class="rc-speed-header">',
			'    <div class="rc-speed-pct">Geschwindigkeit: <span id="rc-speed-pct">' + pct + '%</span></div>',
			'  </div>',
			'  <div class="rc-speed-raw"><span id="rc-speed-raw">' + speed + '</span> / ' + maxSpeed + '</div>',
			'  <input type="range" id="rc-speed-slider" class="rc-slider" min="0" max="' + maxSpeed + '" value="' + speed + '" style="--rc-pct:' + pct + '%;">',
			'  <div class="rc-slider-scale"><span>0</span><span>' + maxSpeed + '</span></div>',
			'  <div class="rc-section-label">Fahrstufen</div>',
			'  <div class="rc-steps-grid">' + stepsHtml + '</div>',
			'  <div class="rc-dir-grid">',
			'    <button type="button" id="rc-dir-rev" class="rc-dir-btn' + (loco.orientation === 0 ? ' active' : '') + '">&lsaquo; ZUR&Uuml;CK</button>',
			'    <button type="button" id="rc-dir-fwd" class="rc-dir-btn' + (loco.orientation === 1 ? ' active' : '') + '">VORW&Auml;RTS &rsaquo;</button>',
			'  </div>',
			'  <div class="rc-func-grid">' + funcsHtml + '</div>',
			'</div>',
			'<button type="button" id="rc-shortcut-addr" class="rc-shortcut-banner">',
			'  <span>Schnell-Adresse im Tab &bdquo;ADRESSE&ldquo; eingeben &amp; speichern</span>',
			'  <span style="font-size:18px;color:var(--rc-text-muted);">&rsaquo;</span>',
			'</button>'
		].join('\n');

		document.getElementById('rc-loco-select').addEventListener('change', function (e) {
			state.selectedLocoId = parseInt(e.target.value, 10) || 0;
			try { localStorage.setItem(STORAGE_LOCO, String(state.selectedLocoId)); } catch (err) { /* ignore */ }
			renderControlTab();
		});

		document.getElementById('rc-loco-edit-btn').addEventListener('click', function () {
			if (typeof window.loadPopup === 'function') {
				window.loadPopup('/?cmd=locoedit&loco=' + loco.id);
			}
		});

		const slider = document.getElementById('rc-speed-slider');
		function applyLocoSpeed(val, immediate) {
			loco.speed = val;
			const p = Math.round((val / maxSpeed) * 100);
			slider.value = String(val);
			slider.style.setProperty('--rc-pct', p + '%');
			const pctEl = document.getElementById('rc-speed-pct');
			const rawEl = document.getElementById('rc-speed-raw');
			if (pctEl) pctEl.textContent = p + '%';
			if (rawEl) rawEl.textContent = String(val);

			panel.querySelectorAll('.rc-step-btn').forEach(function (b) {
				const sv = parseInt(b.getAttribute('data-speed'), 10);
				b.classList.toggle('active', (sv === 0 && val === 0) || (sv > 0 && Math.abs(val - sv) <= 15));
			});

			if (state.speedTimer) {
				clearTimeout(state.speedTimer);
				state.speedTimer = null;
			}
			if (immediate) {
				sendCmd('/?cmd=locospeed&loco=' + loco.id + '&speed=' + val);
			} else {
				state.speedTimer = setTimeout(function () {
					sendCmd('/?cmd=locospeed&loco=' + loco.id + '&speed=' + val);
				}, 60);
			}
		}

		slider.addEventListener('input', function () {
			applyLocoSpeed(parseInt(slider.value, 10) || 0, false);
		});
		slider.addEventListener('change', function () {
			applyLocoSpeed(parseInt(slider.value, 10) || 0, true);
		});

		panel.querySelectorAll('.rc-step-btn').forEach(function (btn) {
			btn.addEventListener('click', function () {
				applyLocoSpeed(parseInt(btn.getAttribute('data-speed'), 10) || 0, true);
			});
		});

		document.getElementById('rc-dir-rev').addEventListener('click', function () {
			loco.orientation = 0;
			loco.speed = 0;
			sendCmd('/?cmd=locoorientation&loco=' + loco.id + '&on=0');
			renderControlTab();
		});
		document.getElementById('rc-dir-fwd').addEventListener('click', function () {
			loco.orientation = 1;
			loco.speed = 0;
			sendCmd('/?cmd=locoorientation&loco=' + loco.id + '&on=1');
			renderControlTab();
		});

		panel.querySelectorAll('.rc-func-btn').forEach(function (btn) {
			const fnNr = parseInt(btn.getAttribute('data-fn'), 10);
			const fnType = parseInt(btn.getAttribute('data-type'), 10);
			if (fnType === 2) {
				// Moment-Funktion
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

		document.getElementById('rc-shortcut-addr').addEventListener('click', function () {
			setActiveTab('address');
		});
	}

	function getDirectControlId() {
		if (state.direct.controlId && state.controls.some(function (c) { return c.id === state.direct.controlId; })) {
			return state.direct.controlId;
		}
		return state.controls.length > 0 ? state.controls[0].id : 0;
	}

	function protocolNameToId(protoName) {
		const map = { MM: 9, DCC: 5, mfx: 4 };
		return map[protoName] || 9;
	}

	function renderAddressTab() {
		const panel = document.getElementById('rc-panel-address');
		if (!panel) {
			return;
		}
		const d = state.direct;
		const controlId = getDirectControlId();
		const pct = Math.round((d.speed / 1000) * 100);

		let controlRowHtml = '';
		if (state.controls.length > 1) {
			let opts = '';
			state.controls.forEach(function (c) {
				opts += '<option value="' + c.id + '"' + (c.id === controlId ? ' selected' : '') + '>' + escapeHtml(c.name) + '</option>';
			});
			controlRowHtml = '<div style="margin-bottom:10px;"><div class="rc-section-label">Zentrale</div><select id="rc-direct-control" class="rc-select">' + opts + '</select></div>';
		}

		let funcsHtml = '';
		for (let i = 0; i < 6; i++) {
			funcsHtml += '<button type="button" class="rc-func-btn' + (d.functions[i] ? ' active' : '') + '" data-dfn="' + i + '">'
				+ '<span class="rc-func-head">F' + i + '</span>'
				+ '<span class="rc-func-sub">' + escapeHtml(DEFAULT_FUNC_LABELS[i]) + '</span>'
				+ '</button>';
		}

		panel.innerHTML = [
			'<div class="rc-card">',
			'  <h2 class="rc-card-title">Direkt-Adresse fahren (ohne Anlegen)</h2>',
			controlRowHtml,
			'  <div class="rc-section-label">Protokoll</div>',
			'  <div class="rc-proto-grid">',
			'    <button type="button" class="rc-proto-btn' + (d.protocol === 'MM' ? ' active' : '') + '" data-proto="MM">MM</button>',
			'    <button type="button" class="rc-proto-btn' + (d.protocol === 'DCC' ? ' active' : '') + '" data-proto="DCC">DCC</button>',
			'    <button type="button" class="rc-proto-btn' + (d.protocol === 'mfx' ? ' active' : '') + '" data-proto="mfx">mfx</button>',
			'  </div>',
			'  <div class="rc-section-label">Lok-Adresse</div>',
			'  <div class="rc-addr-row">',
			'    <button type="button" id="rc-addr-minus" class="rc-icon-btn" style="font-size:20px;">&minus;</button>',
			'    <input type="number" id="rc-addr-input" class="rc-input" inputmode="numeric" min="1" max="10239" value="' + d.address + '">',
			'    <button type="button" id="rc-addr-plus" class="rc-icon-btn" style="font-size:20px;">+</button>',
			'  </div>',
			'  <div class="rc-speed-header"><div class="rc-speed-pct">Geschwindigkeit: <span id="rc-dspeed-pct">' + pct + '%</span></div></div>',
			'  <div class="rc-speed-raw"><span id="rc-dspeed-raw">' + d.speed + '</span> / 1000</div>',
			'  <input type="range" id="rc-dspeed-slider" class="rc-slider" min="0" max="1000" value="' + d.speed + '" style="--rc-pct:' + pct + '%;">',
			'  <div class="rc-slider-scale"><span>0</span><span>1000</span></div>',
			'  <div class="rc-steps-grid">',
			'    <button type="button" class="rc-step-btn" data-dspeed="0"><span class="rc-step-num">0</span><span class="rc-step-lbl">Halt</span></button>',
			'    <button type="button" class="rc-step-btn" data-dspeed="150"><span class="rc-step-num">I</span><span class="rc-step-lbl">Rangieren</span></button>',
			'    <button type="button" class="rc-step-btn" data-dspeed="350"><span class="rc-step-num">II</span><span class="rc-step-lbl">Langsam</span></button>',
			'    <button type="button" class="rc-step-btn" data-dspeed="700"><span class="rc-step-num">III</span><span class="rc-step-lbl">Reise</span></button>',
			'    <button type="button" class="rc-step-btn" data-dspeed="1000"><span class="rc-step-num">IV</span><span class="rc-step-lbl">Vollfahrt</span></button>',
			'  </div>',
			'  <div class="rc-dir-grid">',
			'    <button type="button" id="rc-ddir-rev" class="rc-dir-btn' + (d.orientation === 0 ? ' active' : '') + '">&lsaquo; ZUR&Uuml;CK</button>',
			'    <button type="button" id="rc-ddir-fwd" class="rc-dir-btn' + (d.orientation === 1 ? ' active' : '') + '">VORW&Auml;RTS &rsaquo;</button>',
			'  </div>',
			'  <div class="rc-func-grid">' + funcsHtml + '</div>',
			'</div>',
			'<div class="rc-card">',
			'  <h2 class="rc-card-title">Als Lok in RailControl speichern</h2>',
			'  <input type="text" id="rc-save-name" class="rc-input" placeholder="Name (z. B. BR 41)" style="margin-bottom:10px;">',
			'  <button type="button" id="rc-save-loco-btn" class="rc-btn-primary">Lok speichern</button>',
			'  <div id="rc-save-feedback" class="rc-feedback-msg"></div>',
			'</div>',
			'<button type="button" id="rc-goto-cv-from-addr" class="rc-shortcut-banner">',
			'  <span>CV-Programmierung (Programmiergleis / PoM) &ouml;ffnen</span>',
			'  <span style="font-size:18px;color:var(--rc-text-muted);">&rsaquo;</span>',
			'</button>'
		].join('\n');

		const ctrlSel = document.getElementById('rc-direct-control');
		if (ctrlSel) {
			ctrlSel.addEventListener('change', function () {
				d.controlId = parseInt(ctrlSel.value, 10) || 0;
				saveDirectState();
			});
		}

		panel.querySelectorAll('.rc-proto-btn').forEach(function (btn) {
			btn.addEventListener('click', function () {
				d.protocol = btn.getAttribute('data-proto');
				saveDirectState();
				renderAddressTab();
			});
		});

		const addrInput = document.getElementById('rc-addr-input');
		function updateAddr(val) {
			const n = Math.max(1, Math.min(10239, parseInt(val, 10) || 1));
			d.address = n;
			addrInput.value = String(n);
			saveDirectState();
		}
		addrInput.addEventListener('change', function () { updateAddr(addrInput.value); });
		document.getElementById('rc-addr-minus').addEventListener('click', function () { updateAddr(d.address - 1); });
		document.getElementById('rc-addr-plus').addEventListener('click', function () { updateAddr(d.address + 1); });

		const dSlider = document.getElementById('rc-dspeed-slider');
		function applyDirectSpeed(val, immediate) {
			d.speed = val;
			const p = Math.round((val / 1000) * 100);
			dSlider.value = String(val);
			dSlider.style.setProperty('--rc-pct', p + '%');
			document.getElementById('rc-dspeed-pct').textContent = p + '%';
			document.getElementById('rc-dspeed-raw').textContent = String(val);

			const url = '/?cmd=locodirectspeed&control=' + getDirectControlId()
				+ '&protocol=' + encodeURIComponent(d.protocol)
				+ '&address=' + d.address
				+ '&speed=' + val;

			if (state.directSpeedTimer) {
				clearTimeout(state.directSpeedTimer);
				state.directSpeedTimer = null;
			}
			if (immediate) {
				sendCmd(url);
			} else {
				state.directSpeedTimer = setTimeout(function () { sendCmd(url); }, 60);
			}
		}

		dSlider.addEventListener('input', function () { applyDirectSpeed(parseInt(dSlider.value, 10) || 0, false); });
		dSlider.addEventListener('change', function () { applyDirectSpeed(parseInt(dSlider.value, 10) || 0, true); });

		panel.querySelectorAll('[data-dspeed]').forEach(function (btn) {
			btn.addEventListener('click', function () {
				applyDirectSpeed(parseInt(btn.getAttribute('data-dspeed'), 10) || 0, true);
			});
		});

		document.getElementById('rc-ddir-rev').addEventListener('click', function () {
			d.orientation = 0;
			d.speed = 0;
			sendCmd('/?cmd=locodirectorientation&control=' + getDirectControlId() + '&protocol=' + encodeURIComponent(d.protocol) + '&address=' + d.address + '&on=0');
			renderAddressTab();
		});
		document.getElementById('rc-ddir-fwd').addEventListener('click', function () {
			d.orientation = 1;
			d.speed = 0;
			sendCmd('/?cmd=locodirectorientation&control=' + getDirectControlId() + '&protocol=' + encodeURIComponent(d.protocol) + '&address=' + d.address + '&on=1');
			renderAddressTab();
		});

		panel.querySelectorAll('[data-dfn]').forEach(function (btn) {
			btn.addEventListener('click', function () {
				const fn = parseInt(btn.getAttribute('data-dfn'), 10);
				const next = !d.functions[fn];
				d.functions[fn] = next;
				btn.classList.toggle('active', next);
				sendCmd('/?cmd=locodirectfunction&control=' + getDirectControlId()
					+ '&protocol=' + encodeURIComponent(d.protocol)
					+ '&address=' + d.address
					+ '&function=' + fn
					+ '&on=' + (next ? '1' : '0'));
			});
		});

		document.getElementById('rc-save-loco-btn').addEventListener('click', function () {
			const cid = getDirectControlId();
			const fb = document.getElementById('rc-save-feedback');
			if (!cid) {
				fb.textContent = 'Bitte zuerst eine Zentrale unter MEHR -> Zentralen anlegen.';
				return;
			}
			const rawName = (document.getElementById('rc-save-name').value || '').trim();
			const name = rawName || ('Lok ' + d.address + ' (' + d.protocol + ')');
			const protoId = protocolNameToId(d.protocol);
			const url = '/?cmd=locosave&loco=0'
				+ '&name=' + encodeURIComponent(name)
				+ '&control=' + cid
				+ '&protocol=' + protoId
				+ '&address=' + d.address
				+ '&f0_type=1&f0_icon=1&f1_type=1&f1_icon=2&f2_type=1&f2_icon=3&f3_type=1&f3_icon=4&f4_type=1&f4_icon=5&f5_type=1&f5_icon=6';
			fb.textContent = 'Speichere...';
			fetch(url, { cache: 'no-store' })
				.then(function () {
					fb.textContent = 'Gespeichert: ' + name;
					refreshUiStatus(function () {
						const created = state.locos.find(function (l) {
							return l.address === d.address && l.controlId === cid;
						});
						if (created) {
							state.selectedLocoId = created.id;
							try { localStorage.setItem(STORAGE_LOCO, String(created.id)); } catch (err) { /* ignore */ }
						}
					});
				})
				.catch(function () {
					fb.textContent = 'Fehler beim Speichern.';
				});
		});

		const cvJumpBtn = document.getElementById('rc-goto-cv-from-addr');
		if (cvJumpBtn) {
			cvJumpBtn.addEventListener('click', function () {
				state.cv.address = d.address;
				setActiveTab('more');
				const cvDetails = document.getElementById('rc-cv-details');
				if (cvDetails) {
					cvDetails.open = true;
					cvDetails.scrollIntoView({ behavior: 'smooth', block: 'start' });
				}
			});
		}
	}

	function setCvStatus(msg) {
		state.cv.status = msg;
		const el = document.getElementById('rc-cv-status');
		if (el) {
			el.textContent = msg;
		}
	}

	function sendCvRead(cvNum) {
		const cid = getDirectControlId();
		if (!cid) {
			setCvStatus('Fehler: Keine Zentrale konfiguriert.');
			return;
		}
		if (state.cv.mode !== 1) {
			setCvStatus('Hinweis: Lesen wird im Modus Programmiergleis (DCC) unterstuetzt.');
			return;
		}
		setCvStatus('Lese CV ' + cvNum + ' (Programmiergleis)...');
		sendCmd('/?cmd=programread&control=' + cid + '&mode=' + state.cv.mode + '&address=' + state.cv.address + '&cv=' + cvNum);
	}

	function sendCvWrite(cvNum, cvVal) {
		const cid = getDirectControlId();
		if (!cid) {
			setCvStatus('Fehler: Keine Zentrale konfiguriert.');
			return;
		}
		const val = Math.max(0, Math.min(255, parseInt(cvVal, 10) || 0));
		state.cv.values[cvNum] = val;
		const modeLabel = state.cv.mode === 2 ? ('PoM Adresse ' + state.cv.address) : (state.cv.mode === 4 ? 'MM Programmiergleis' : 'DCC Programmiergleis');
		setCvStatus('Schreibe CV ' + cvNum + ' = ' + val + ' (0x' + val.toString(16).toUpperCase().padStart(2, '0') + ') [' + modeLabel + ']...');
		sendCmd('/?cmd=programwrite&control=' + cid + '&mode=' + state.cv.mode + '&address=' + state.cv.address + '&cv=' + cvNum + '&value=' + val);
	}

	function renderMoreTab() {
		const panel = document.getElementById('rc-panel-more');
		if (!panel) {
			return;
		}
		const statusEl = document.getElementById('status');
		const logText = statusEl ? statusEl.innerText : '';

		panel.innerHTML = [
			'<div class="rc-card">',
			'  <div class="rc-toggle-row">',
			'    <div>',
			'      <div style="font-weight:700;font-size:15px;">Alte Ansicht (Legacy UI)</div>',
			'      <div style="font-size:12px;color:var(--rc-text-muted);margin-top:2px;">Wird pro Geraet im Browser gespeichert</div>',
			'    </div>',
			'    <label class="rc-switch">',
			'      <input type="checkbox" id="rc-legacy-toggle"' + (state.uiMode === 'legacy' ? ' checked' : '') + '>',
			'      <span class="rc-switch-slider"></span>',
			'    </label>',
			'  </div>',
			'  <div class="rc-toggle-row" style="margin-top:14px;padding-top:12px;border-top:1px solid var(--rc-border);">',
			'    <div>',
			'      <div style="font-weight:700;font-size:15px;">mfx-Master aktivieren (Stand-alone)</div>',
			'      <div style="font-size:12px;color:var(--rc-text-muted);margin-top:2px;">Automatisch passiv sobald eine MS2/CS2 am CAN-Bus erkannt wird</div>',
			'    </div>',
			'    <label class="rc-switch">',
			'      <input type="checkbox" id="rc-mfx-master-toggle"' + (state.mfxMasterEnabled ? ' checked' : '') + '>',
			'      <span class="rc-switch-slider"></span>',
			'    </label>',
			'  </div>',
			'</div>',
			'<div class="rc-card">',
			'  <h2 class="rc-card-title">Einstellungen &amp; Verwaltung</h2>',
			'  <div class="rc-actions-grid">',
			'    <button type="button" class="rc-btn-secondary" data-popup="settingsedit">&#9881; Einstellungen</button>',
			'    <button type="button" class="rc-btn-secondary" data-popup="controllist">&#128268; Zentralen</button>',
			'    <button type="button" class="rc-btn-secondary" data-popup="locolist">&#128642; Loks verwalten</button>',
			'    <button type="button" class="rc-btn-secondary" data-popup="program">&#128295; CV-Programmierer</button>',
			'    <button type="button" class="rc-btn-secondary" data-popup="switchlist">&#8621; Weichen</button>',
			'    <button type="button" class="rc-btn-secondary" data-popup="signallist">&#128678; Signale</button>',
			'    <button type="button" class="rc-btn-secondary" data-popup="routelist">&#128256; Fahrstra&szlig;en</button>',
			'    <button type="button" class="rc-btn-secondary" data-popup="askshutdown">&#9211; RailControl beenden</button>',
			'  </div>',
			'</div>',
			'<div class="rc-card">',
			'  <details class="rc-log-details" id="rc-cv-details">',
			'    <summary><span>&#128295; CV-Programmierung (Basis)</span><span style="color:var(--rc-text-muted);">&#9662;</span></summary>',
			'    <div style="margin-top:12px;">',
			'      <div class="rc-section-label">Programmier-Modus</div>',
			'      <div class="rc-proto-grid">',
			'        <button type="button" class="rc-proto-btn' + (state.cv.mode === 1 ? ' active' : '') + '" data-cvmode="1">Prog-Gleis (DCC)</button>',
			'        <button type="button" class="rc-proto-btn' + (state.cv.mode === 2 ? ' active' : '') + '" data-cvmode="2">PoM (Hauptgleis)</button>',
			'        <button type="button" class="rc-proto-btn' + (state.cv.mode === 4 ? ' active' : '') + '" data-cvmode="4">Prog-Gleis (MM)</button>',
			'      </div>',
			(state.cv.mode === 2
				? '      <div style="margin-bottom:12px;"><div class="rc-section-label">PoM Lok-Adresse</div><input type="number" id="rc-cv-pom-addr" class="rc-input" inputmode="numeric" min="1" max="10239" value="' + state.cv.address + '"></div>'
				: ''),
			'      <div class="rc-section-label">Standard-CVs (Schnellzugriff)</div>',
			'      <div id="rc-cv-quick-list">' + STANDARD_CVS.map(function (item) {
				const v = (state.cv.values[item.cv] !== undefined) ? state.cv.values[item.cv] : '';
				const canRead = state.cv.mode === 1;
				return '<div class="rc-cv-row">'
					+ '<div class="rc-cv-info"><div class="rc-cv-num">CV ' + item.cv + '</div><div class="rc-cv-desc">' + escapeHtml(item.name) + '</div></div>'
					+ '<input type="number" class="rc-cv-input" id="rc-cv-val-' + item.cv + '" inputmode="numeric" min="' + item.min + '" max="' + item.max + '" placeholder="—" value="' + v + '">'
					+ '<button type="button" class="rc-cv-btn" data-cv-read="' + item.cv + '"' + (canRead ? '' : ' disabled') + '>Lesen</button>'
					+ '<button type="button" class="rc-cv-btn write" data-cv-write="' + item.cv + '">Schreiben</button>'
					+ '</div>';
			}).join('') + '</div>',
			'      <div class="rc-section-label" style="margin-top:14px;">Manuelle CV-Eingabe</div>',
			'      <div class="rc-cv-manual-grid">',
			'        <div><div class="rc-cv-desc" style="margin-bottom:4px;">CV-Nummer (1–1024)</div><input type="number" id="rc-cv-manual-num" class="rc-input" inputmode="numeric" min="1" max="1024" value="' + state.cv.manualCv + '"></div>',
			'        <div><div class="rc-cv-desc" style="margin-bottom:4px;">Wert (0–255)</div><input type="number" id="rc-cv-manual-val" class="rc-input" inputmode="numeric" min="0" max="255" value="' + state.cv.manualVal + '"></div>',
			'      </div>',
			'      <div class="rc-dir-grid" style="margin-bottom:4px;">',
			'        <button type="button" id="rc-cv-manual-read" class="rc-btn-secondary" style="text-align:center;"' + (state.cv.mode === 1 ? '' : ' disabled') + '>CV Lesen</button>',
			'        <button type="button" id="rc-cv-manual-write" class="rc-btn-primary">CV Schreiben</button>',
			'      </div>',
			'      <div id="rc-cv-status" class="rc-cv-status">' + escapeHtml(state.cv.status) + '</div>',
			'    </div>',
			'  </details>',
			'</div>',
			'<div class="rc-card">',
			'  <details class="rc-log-details" id="rc-log-details">',
			'    <summary><span>System-Log anzeigen / ausblenden</span><span style="color:var(--rc-text-muted);">&#9662;</span></summary>',
			'    <div id="rc-log-box" class="rc-log-box">' + escapeHtml(logText || 'Noch keine Log-Eintraege.') + '</div>',
			'  </details>',
			'</div>'
		].join('\n');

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

		panel.querySelectorAll('[data-popup]').forEach(function (btn) {
			btn.addEventListener('click', function () {
				const cmd = btn.getAttribute('data-popup');
				if (typeof window.loadPopup === 'function') {
					window.loadPopup('/?cmd=' + cmd);
				}
			});
		});

		// Phase 3: CV-Programmierung Event-Handler
		panel.querySelectorAll('[data-cvmode]').forEach(function (btn) {
			btn.addEventListener('click', function () {
				state.cv.mode = parseInt(btn.getAttribute('data-cvmode'), 10) || 1;
				const wasOpen = document.getElementById('rc-cv-details') && document.getElementById('rc-cv-details').open;
				renderMoreTab();
				if (wasOpen && document.getElementById('rc-cv-details')) {
					document.getElementById('rc-cv-details').open = true;
				}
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
					setCvStatus('Bitte zuerst einen Wert (0–255) fuer CV ' + cvNum + ' eingeben.');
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
				if (start === -1 || end === -1 || end < start) {
					return;
				}
				const data = JSON.parse(text.slice(start, end + 1));
				state.booster = !!data.booster;
				if (typeof data.mfxMasterEnabled === 'boolean') {
					state.mfxMasterEnabled = data.mfxMasterEnabled;
				}
				state.controls = Array.isArray(data.controls) ? data.controls : [];
				state.locos = Array.isArray(data.locos) ? data.locos : [];
				updateConnectionHeader();
				updateBoosterButtons();
				if (state.uiMode === 'modern') {
					if (state.activeTab === 'control') renderControlTab();
					if (state.activeTab === 'address') renderAddressTab();
				}
				if (typeof callback === 'function') {
					callback();
				}
			})
			.catch(function () {});
	}

	function observeNativeUpdates() {
		// Booster-Button & Status-Log von RailControls nativem SSE mitbeobachten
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

		// Bei Schliessen eines Popups (z. B. Lok/Zentrale bearbeitet) UI-Status aktualisieren
		const popupEl = document.getElementById('popup');
		if (popupEl && typeof MutationObserver !== 'undefined') {
			new MutationObserver(function () {
				if (state.uiMode === 'modern' && popupEl.style.display === 'none') {
					refreshUiStatus();
				}
			}).observe(popupEl, { attributes: true, attributeFilter: ['style', 'class'] });
		}

		// SSE-Antworten fuer CV-Lesen (command=program;cv=...;value=...) live uebernehmen
		if (window.updater && typeof window.updater.addEventListener === 'function') {
			window.updater.addEventListener('message', function (event) {
				if (!event || !event.data || event.data.indexOf('command=program') === -1) {
					return;
				}
				const map = {};
				event.data.split(';').forEach(function (pair) {
					const idx = pair.indexOf('=');
					if (idx > 0) {
						map[pair.slice(0, idx)] = pair.slice(idx + 1);
					}
				});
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
						setCvStatus('CV ' + cvNum + ' gelesen: ' + cvVal + ' (0x' + cvVal.toString(16).toUpperCase().padStart(2, '0') + ')');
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
