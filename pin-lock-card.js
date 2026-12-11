// Bootstrap: pull Lit from HA frontend globals so the card can render without imports
const _haPanel = customElements.get("ha-panel-lovelace");
const _Base = _haPanel ? Object.getPrototypeOf(_haPanel) : undefined;
// Fallbacks from HA globals
const LitElement = window.LitElement || (_Base ? _Base : class {});
const html = (window.litHtml && window.litHtml.html) || window.html || (_Base?.prototype?.html);
const css  = (window.litHtml && window.litHtml.css)  || window.css  || (_Base?.prototype?.css);

if (!html || !css) {
  throw new Error("pin-lock-card: Lit html/css not found in the frontend environment");
}

const CARD_VERSION = "1.2.0";

// Helpers
const sleep = (ms) => new Promise((res) => setTimeout(res, ms));

// Built-in i18n (single-file). Extend with more languages as needed
const I18N = {
  en: {
    'editor.title_label': 'Title',
    'editor.codes_label': 'Codes (comma-separated)',
    'editor.code_entity_label': 'PIN entity (e.g. input_number.pin)',
    'editor.relock_label': 'Auto-lock after (seconds)',
    'editor.mask_pin': 'Mask PIN (•)',
    'editor.max_width_label': 'Max width for PIN (number; empty = unlimited)',
    'editor.hint_label': 'Hint (optional)',
    'editor.section_card_behind': 'Card behind the lock',
    'editor.section_card_help': 'Configure the card behind the lock in YAML under card:',
    'editor.could_not_load': 'Could not load card editor.',

    'card.title_default': 'PIN Lock',
    'card.enter_code': 'Enter code',
    'card.lock_now': 'Lock now',
    'card.select_card_placeholder': 'Select a card in the editor…',
    'card.time_to_autolock': 'Time to auto-lock',
  },
  da: {
    'editor.title_label': 'Titel',
    'editor.codes_label': 'Koder (kommasepareret)',
    'editor.code_entity_label': 'PIN-entitet (f.eks. input_number.pin)',
    'editor.relock_label': 'Autolås efter (sekunder)',
    'editor.mask_pin': 'Skjul PIN (•)',
    'editor.max_width_label': 'Maks bredde for PIN (tal; tom = ubegrænset)',
    'editor.hint_label': 'Tip (valgfri)',
    'editor.section_card_behind': 'Kort bag låsen',
    'editor.section_card_help': 'Konfigurer kortet bag låsen i YAML under card:',
    'editor.could_not_load': 'Kunne ikke indlæse korteditor.',

    'card.title_default': 'PIN-lås',
    'card.enter_code': 'Indtast kode',
    'card.lock_now': 'Lås nu',
    'card.select_card_placeholder': 'Vælg et kort i editoren…',
    'card.time_to_autolock': 'Tid til autolås',
  },
  sv: {
    'editor.title_label': 'Titel',
    'editor.codes_label': 'Koder (kommaseparerade)',
    'editor.code_entity_label': 'PIN-entitet (t.ex. input_number.pin)',
    'editor.relock_label': 'Autolås efter (sekunder)',
    'editor.mask_pin': 'Maskera PIN (•)',
    'editor.max_width_label': 'Maxbredd för PIN (nummer; tom = obegränsad)',
    'editor.hint_label': 'Tips (valfritt)',
    'editor.section_card_behind': 'Kort bakom låset',
    'editor.section_card_help': 'Konfigurera kortet bakom låset i YAML under card:',
    'editor.could_not_load': 'Kunde inte läsa in kortredigeraren.',

    'card.title_default': 'PIN-lås',
    'card.enter_code': 'Ange kod',
    'card.lock_now': 'Lås nu',
    'card.select_card_placeholder': 'Välj ett kort i redigeraren…',
    'card.time_to_autolock': 'Tid till autolås',
  },
  nb: {
    'editor.title_label': 'Tittel',
    'editor.codes_label': 'Koder (kommaseparert)',
    'editor.code_entity_label': 'PIN-entitet (f.eks. input_number.pin)',
    'editor.relock_label': 'Autolås etter (sekunder)',
    'editor.mask_pin': 'Skjul PIN (•)',
    'editor.max_width_label': 'Maks bredde for PIN (tall; tom = ubegrenset)',
    'editor.hint_label': 'Hint (valgfritt)',
    'editor.section_card_behind': 'Kort bak låsen',
    'editor.section_card_help': 'Konfigurer kortet bak låsen i YAML under card:',
    'editor.could_not_load': 'Kunne ikke laste inn kortredigerer.',

    'card.title_default': 'PIN-lås',
    'card.enter_code': 'Skriv inn kode',
    'card.lock_now': 'Lås nå',
    'card.select_card_placeholder': 'Velg et kort i redigereren…',
    'card.time_to_autolock': 'Tid til autolås',
  },
  de: {
    'editor.title_label': 'Titel',
    'editor.codes_label': 'Codes (durch Komma getrennt)',
    'editor.code_entity_label': 'PIN-Entität (z. B. input_number.pin)',
    'editor.relock_label': 'Automatisch sperren nach (Sekunden)',
    'editor.mask_pin': 'PIN ausblenden (•)',
    'editor.max_width_label': 'Maximale Breite für PIN (Zahl; leer = unbegrenzt)',
    'editor.hint_label': 'Hinweis (optional)',
    'editor.section_card_behind': 'Karte hinter der Sperre',
    'editor.section_card_help': 'Konfigurieren Sie die Karte hinter der Sperre in YAML unter card:',
    'editor.could_not_load': 'Karten-Editor konnte nicht geladen werden.',

    'card.title_default': 'PIN-Sperre',
    'card.enter_code': 'Code eingeben',
    'card.lock_now': 'Jetzt sperren',
    'card.select_card_placeholder': 'Wählen Sie eine Karte im Editor aus…',
    'card.time_to_autolock': 'Zeit bis Autosperre',
  },
  es: {
    'editor.title_label': 'Título',
    'editor.codes_label': 'Códigos (separados por comas)',
    'editor.code_entity_label': 'Entidad PIN (p. ej. input_number.pin)',
    'editor.relock_label': 'Bloqueo automático tras (segundos)',
    'editor.mask_pin': 'Ocultar PIN (•)',
    'editor.max_width_label': 'Ancho máximo para PIN (número; vacío = ilimitado)',
    'editor.hint_label': 'Pista (opcional)',
    'editor.section_card_behind': 'Tarjeta detrás del bloqueo',
    'editor.section_card_help': 'Configura la tarjeta detrás del bloqueo en YAML bajo card:',
    'editor.could_not_load': 'No se pudo cargar el editor de tarjetas.',

    'card.title_default': 'Bloqueo PIN',
    'card.enter_code': 'Introduce el código',
    'card.lock_now': 'Bloquear ahora',
    'card.select_card_placeholder': 'Selecciona una tarjeta en el editor…',
    'card.time_to_autolock': 'Tiempo hasta el autobloqueo',
  },
  fr: {
    'editor.title_label': 'Titre',
    'editor.codes_label': 'Codes (séparés par des virgules)',
    'editor.code_entity_label': 'Entité PIN (ex. input_number.pin)',
    'editor.relock_label': 'Verrouillage automatique après (secondes)',
    'editor.mask_pin': 'Masquer le PIN (•)',
    'editor.max_width_label': 'Largeur max du PIN (nombre; vide = illimité)',
    'editor.hint_label': 'Indice (facultatif)',
    'editor.section_card_behind': 'Carte derrière le verrou',
    'editor.section_card_help': 'Configurer la carte derrière le verrou dans YAML sous card:',
    'editor.could_not_load': 'Impossible de charger l’éditeur de carte.',

    'card.title_default': 'Verrou PIN',
    'card.enter_code': 'Saisir le code',
    'card.lock_now': 'Verrouiller maintenant',
    'card.select_card_placeholder': 'Sélectionnez une carte dans l’éditeur…',
    'card.time_to_autolock': 'Temps jusqu’au verrouillage auto',
  },
  fi: {
    'editor.title_label': 'Otsikko',
    'editor.codes_label': 'Koodit (pilkuin eroteltu)',
    'editor.code_entity_label': 'PIN-entiteetti (esim. input_number.pin)',
    'editor.relock_label': 'Automaattinen lukitus (sekunteina)',
    'editor.mask_pin': 'Piilota PIN (•)',
    'editor.max_width_label': 'PIN:n enimmäisleveys (numero; tyhjä = rajoittamaton)',
    'editor.hint_label': 'Vihje (valinnainen)',
    'editor.section_card_behind': 'Kortti lukituksen takana',
    'editor.section_card_help': 'Määritä lukituksen takana oleva kortti YAML:issa kohdassa card:',
    'editor.could_not_load': 'Kortin editoria ei voitu ladata.',

    'card.title_default': 'PIN-lukitus',
    'card.enter_code': 'Syötä koodi',
    'card.lock_now': 'Lukitse nyt',
    'card.select_card_placeholder': 'Valitse kortti editorissa…',
    'card.time_to_autolock': 'Aika automaattiseen lukitukseen',
  },
  it: {
    'editor.title_label': 'Titolo',
    'editor.codes_label': 'Codici (separati da virgole)',
    'editor.code_entity_label': 'Entità PIN (es. input_number.pin)',
    'editor.relock_label': 'Blocco automatico dopo (secondi)',
    'editor.mask_pin': 'Nascondi PIN (•)',
    'editor.max_width_label': 'Larghezza massima per PIN (numero; vuoto = illimitato)',
    'editor.hint_label': 'Suggerimento (opzionale)',
    'editor.section_card_behind': 'Scheda dietro il blocco',
    'editor.section_card_help': 'Configura la scheda dietro il blocco in YAML sotto card:',
    'editor.could_not_load': 'Impossibile caricare l\'editor della scheda.',

    'card.title_default': 'Blocco PIN',
    'card.enter_code': 'Inserisci codice',
    'card.lock_now': 'Blocca ora',
    'card.select_card_placeholder': 'Seleziona una scheda nell\'editor…',
    'card.time_to_autolock': 'Tempo al blocco automatico',
  },
};

function getLangFromHass(hass) {
  const raw = hass?.locale?.language || hass?.language || navigator.language || 'en';
  return String(raw).toLowerCase();
}

function localize(key, langOrHass) {
  const raw = typeof langOrHass === 'string' ? langOrHass : getLangFromHass(langOrHass);
  const lang = String(raw).toLowerCase();
  const alias = { no: 'nb' }; // language aliases
  const parts = lang.split('-');
  const candidates = [
    lang,
    parts[0],
    alias[lang],
    alias[parts[0]],
    'en',
  ].filter(Boolean);
  for (const c of candidates) {
    const dict = I18N[c];
    if (dict && dict[key]) return dict[key];
  }
  return I18N.en[key] || key;
}

// ---------------------------------
// Card Editor (Plain HTMLElement to avoid frontend component deps)
// ---------------------------------
class PinLockCardEditor extends HTMLElement {
  setConfig(config) {
    const type = config?.type || 'custom:pin-lock-card';
    const hasCodeEntity = typeof config?.code_entity === 'string' && config.code_entity.trim() !== '';
    this._config = {
      type,
      relock_seconds: 60,
      ...(hasCodeEntity ? {} : { codes: ["1234"] }),
      mask_input: true,
      max_width: "360px",
      ...(config || {}),
    };
    this._render();
    // Immediately expose the initial config so YAML is prefilled and GUI mode doesn't fall back to manual
    this._fireChange();
  }

  set hass(hass) {
    const hadHass = !!this._hass;
    this._hass = hass;
    this._lang = getLangFromHass(hass);
    const child = this.shadowRoot?.querySelector('hui-card-element-editor');
    if (child) child.hass = hass;
    if (!hadHass && hass && this.shadowRoot) {
      this._populateEntityDatalist();
    }
  }

  connectedCallback() {
    if (!this.shadowRoot) {
      this.attachShadow({ mode: 'open' });
    }
    this._render();
  }

  _mountChildEditor() {
    const container = this.shadowRoot?.getElementById('child-container');
    if (!container) return;
    container.innerHTML = '';

    const mount = async () => {
      try {
        if (!customElements.get('hui-card-element-editor')) {
          await customElements.whenDefined('hui-card-element-editor');
        }
        const el = document.createElement('hui-card-element-editor');
        el.hass = this._hass;
        const lovelace = (document.querySelector('hui-view')?.lovelace || window.lovelace);
        if (lovelace) el.lovelace = lovelace;
        const childCfg = this._config?.card || { type: 'entities', entities: [] };
        el.config = childCfg;
        el.addEventListener('config-changed', (ev) => {
          ev.stopPropagation();
          this._config = { ...this._config, card: ev.detail?.config };
          this._fireChange();
        });
        container.appendChild(el);
      } catch (err) {
        const p = document.createElement('p');
        p.className = 'muted';
        p.textContent = localize('editor.could_not_load', this._lang);
        container.appendChild(p);
        console.warn('pin-lock-card: unable to mount child editor', err);
      }
    };
    mount();
  }

  _fireChange() {
    try {
      this.dispatchEvent(new CustomEvent('config-changed', { detail: { config: this._config }, bubbles: true, composed: true }));
    } catch (e) {
      // eslint-disable-next-line no-console
      console.warn('pin-lock-card editor: fireChange failed', e);
    }
  }

  _populateEntityDatalist() {
    const datalist = this.shadowRoot?.getElementById('code-entity-list');
    if (!datalist) return;
    datalist.innerHTML = '';
    const states = this._hass?.states || {};
    const entities = Object.keys(states).filter((id) => id.startsWith('input_number.')).sort();
    for (const entityId of entities) {
      const opt = document.createElement('option');
      opt.value = entityId;
      const friendly = states[entityId]?.attributes?.friendly_name;
      if (friendly) opt.label = friendly;
      datalist.appendChild(opt);
    }
  }

  _render() {
    if (!this.shadowRoot) return;
    const cfg = this._config || {};
    const codesStr = (cfg.codes || []).join(', ');
    const codeEntityStr = cfg.code_entity ?? '';
    const maxwInput = (() => {
      if (cfg.max_width === undefined || cfg.max_width === null || cfg.max_width === '') return '360';
      const s = String(cfg.max_width).trim();
      const m = s.match(/^([0-9]+(?:\.[0-9]+)?)\s*px$/i);
      if (m) return m[1];
      if (/^[0-9]+(?:\.[0-9]+)?$/.test(s)) return s;
      return '';
    })();

    const t = (k) => localize(k, this._lang || 'en');

    try {
      this.shadowRoot.innerHTML = `
        <style>
          .editor { padding: 8px 0; font: inherit; color: inherit; }
          .row { display: grid; gap: 12px; margin: 8px 0; }
          .two { grid-template-columns: 1fr 1fr; }
          input[type=text], input[type=number] { width: 100%; box-sizing: border-box; padding: 8px; border-radius: 8px; border: 1px solid rgba(255,255,255,0.15); background: rgba(0,0,0,0.1); color: inherit; }
          label { font-size: 0.9em; }
          .muted { opacity: 0.7; margin: 0 0 8px; }
          h3 { margin: 16px 0 8px; font-weight: 600; }
        </style>
        <div class="editor">
          <div class="row">
            <label> ${t('editor.title_label')}<br/>
              <input id="title" type="text"/>
            </label>
          </div>
          <div class="row two">
            <label> ${t('editor.codes_label')}<br/>
              <input id="codes" type="text"/>
            </label>
            <label> ${t('editor.relock_label')}<br/>
              <input id="relock" type="number" min="0"/>
            </label>
          </div>
          <div class="row">
            <label> ${t('editor.code_entity_label')}<br/>
              <input id="code_entity" type="text" list="code-entity-list" placeholder="input_number.pin_code"/>
              <datalist id="code-entity-list"></datalist>
            </label>
          </div>
          <div class="row">
            <label>
              <input id="mask" type="checkbox" ${cfg.mask_input !== false ? 'checked' : ''}/> ${t('editor.mask_pin')}
            </label>
          </div>
          <div class="row">
            <label> ${t('editor.max_width_label')}<br/>
              <input id="maxw" type="text" placeholder="360"/>
            </label>
          </div>
          <div class="row">
            <label> ${t('editor.hint_label')}<br/>
              <input id="hint" type="text"/>
            </label>
          </div>
          <h3>${t('editor.section_card_behind')}</h3>
          <p class="muted">${t('editor.section_card_help')} <code>card:</code>.</p>
          <div id="child-container"></div>
        </div>
      `;

      this.shadowRoot.getElementById('title').value = cfg.title ?? t('card.title_default');
      this.shadowRoot.getElementById('codes').value = codesStr;
      this.shadowRoot.getElementById('relock').value = String(cfg.relock_seconds ?? 60);
      this.shadowRoot.getElementById('code_entity').value = codeEntityStr;
      this.shadowRoot.getElementById('maxw').value = maxwInput;
      this.shadowRoot.getElementById('hint').value = cfg.hint ?? '';

      // Wire up events safely (guards)
      const add = (id, type, fn) => {
        const el = this.shadowRoot.getElementById(id);
        if (el) el.addEventListener(type, fn, { passive: true });
      };

      add('title', 'input', (e) => { this._config = { ...this._config, title: e.target.value }; });
      add('title', 'change', () => { this._fireChange(); });
      add('codes', 'input', (e) => {
        const arr = String(e.target.value).split(',').map((s) => s.trim()).filter(Boolean);
        this._config = { ...this._config, codes: arr }; 
      });
      add('codes', 'change', () => { this._fireChange(); });
      const updateCodeEntity = (val) => {
        const trimmed = String(val ?? '').trim();
        const next = { ...this._config };
        // A new GUI card starts with the example PIN. Require explicit re-entry to keep it.
        if (trimmed && !next.code_entity && Array.isArray(next.codes)
            && next.codes.length === 1 && String(next.codes[0]) === '1234') {
          next.codes = [];
          this.shadowRoot.getElementById('codes').value = '';
        }
        if (trimmed) next.code_entity = trimmed;
        else delete next.code_entity;
        this._config = next;
      };
      add('code_entity', 'input', (e) => { updateCodeEntity(e.target.value); });
      add('code_entity', 'change', (e) => { updateCodeEntity(e.target.value); this._fireChange(); });
      add('relock', 'input', (e) => { this._config = { ...this._config, relock_seconds: Number(e.target.value) || 0 }; });
      add('relock', 'change', () => { this._fireChange(); });
      add('mask', 'change', (e) => { this._config = { ...this._config, mask_input: !!e.target.checked }; this._fireChange(); });
      add('hint', 'input', (e) => { this._config = { ...this._config, hint: e.target.value }; });
      add('hint', 'change', () => { this._fireChange(); });
      add('maxw', 'input', (e) => {
        const raw0 = String(e.target.value ?? '').trim();
        if (!raw0) { this._config = { ...this._config, max_width: undefined }; return; }
        const raw = raw0.replace(',', '.');
        if (/^[0-9]+(?:\.[0-9]+)?$/.test(raw)) {
          this._config = { ...this._config, max_width: `${raw}px` };
        }
      });
      add('maxw', 'change', () => { this._fireChange(); });

      // Populate entity autocomplete and mount child card editor lazily (no advanced field)
      this._populateEntityDatalist();
      this._mountChildEditor();
    }
    catch (e) {
      // eslint-disable-next-line no-console
      console.error('pin-lock-card editor render failed', e);
    }
  }
}

if (!customElements.get('pin-lock-card-editor')) {
  customElements.define('pin-lock-card-editor', PinLockCardEditor);
}

// ---------------------------------
// The Card
// ---------------------------------
function relockSeconds(config) {
  const seconds = Number(config.relock_seconds ?? 60);
  return Number.isFinite(seconds) && seconds >= 0 ? seconds : 60;
}

class PinLockCard extends LitElement {
  static get properties() {
    return {
      hass: {},
      _config: {},
      _entered: { state: true },
      _unlockUntil: { state: true },
      _childEl: { state: false },
      _remaining: { state: true },
    };
  }

  static getConfigElement() {
    // Ensure editor is registered before returning element
    if (!customElements.get("pin-lock-card-editor")) {
      customElements.define("pin-lock-card-editor", PinLockCardEditor);
    }
    return document.createElement("pin-lock-card-editor");
  }

  static getStubConfig(_hass) {
    return {
      type: "custom:pin-lock-card",
      title: "PIN Lock",
      relock_seconds: 60,
      codes: ["1234"],
      mask_input: true,
      max_width: "360px",
      card: {
        type: "entities",
        entities: [],
        title: "Locked card (edit me)",
      },
    };
  }

  setConfig(config) {
    if (!config) throw new Error("Missing config");
    const hasCodeEntity = typeof config.code_entity === "string" && config.code_entity.trim() !== "";
    const defaults = {
      title: "PIN Lock",
      relock_seconds: 60,
      ...(hasCodeEntity ? {} : { codes: ["1234"] }),
      mask_input: true,
      max_width: "360px",
    };
    const previous = this._config;
    this._config = { ...defaults, ...config };
    if (this._isUnlocked && previous && relockSeconds(previous) !== relockSeconds(this._config)) {
      this._setRelockDeadline();
    }
    this._entered = "";
    this._ensureChild();
    this._tickStart();
  }

  // Helper to expose max width as a CSS var only on locked state
  _maxWidthStyle() {
    const v = this._config?.max_width;
    if (v === undefined || v === null || v === '') return '';
    let val;
    if (typeof v === 'number') {
      val = `${v}px`;
    } else {
      const s = String(v).trim();
      val = /^[0-9]+(?:\.[0-9]+)?$/.test(s) ? `${s}px` : s;
    }
    return `--pin-lock-card-max-width:${val}`;
  }

  // Detect if rendered inside HA's card picker preview (cross shadow roots)
  _getIsPreview() {
    try {
      const selectors = [
        'hui-card-preview',
        'hui-dialog-select-card',
        'hui-card-picker',
        'hui-card-element-editor'
      ];
      let el = this;
      let hops = 0;
      while (el && hops++ < 25) {
        if (el.matches && selectors.some((s) => el.matches(s))) return true;
        const root = el.getRootNode?.();
        if (root?.host) {
          el = root.host;
        } else {
          el = el.parentElement || null;
        }
      }
      return false;
    } catch (_) {
      return false;
    }
  }

  async _ensureChild() {
    if (!this._config?.card) {
      this._childEl = undefined;
      return;
    }
    try {
      const helpers = await (window.loadCardHelpers?.() ?? Promise.resolve(undefined));
      if (helpers?.createCardElement) {
        this._childEl = helpers.createCardElement(this._config.card);
      } else {
        const el = document.createElement("hui-error-card");
        el.setConfig({ type: "error", error: "Card helpers not ready yet", origConfig: this._config.card });
        this._childEl = el;
      }
      if (this._childEl) {
        this._childEl.hass = this.hass;
        this._childEl.addEventListener("ll-rebuild", () => {
          this._childEl = undefined;
          this._ensureChild();
          this.requestUpdate();
        });
      }
    } catch (e) {
      const el = document.createElement("hui-error-card");
      el.setConfig({ type: "error", error: String(e), origConfig: this._config.card });
      this._childEl = el;
      // Expose error for debugging
      // eslint-disable-next-line no-console
      console.error("pin-lock-card: child create failed", e);
    }
  }

  set hass(hass) {
    this.__hass = hass;
    this._lang = getLangFromHass(hass);
    if (this._childEl) this._childEl.hass = hass;
    this._updateRemaining();
  }

  get hass() {
    return this.__hass;
  }

  // ---------- Unlock logic ----------
  get _isUnlocked() {
    return this._unlockUntil && Date.now() < this._unlockUntil;
  }

  _getValidCodes() {
    const raw = this._config?.codes;
    const list = raw === undefined || raw === null ? [] : (Array.isArray(raw) ? raw : [raw]);
    const codes = list.map((c) => String(c).trim()).filter(Boolean);

    const entityId = typeof this._config?.code_entity === "string" ? this._config.code_entity.trim() : "";
    if (entityId) {
      const rawState = this.hass?.states?.[entityId]?.state;
      if (rawState !== undefined && rawState !== null) {
        const stateStr = String(rawState).trim();
        if (stateStr && stateStr !== "unknown" && stateStr !== "unavailable") {
          // Home Assistant input_number states often include a trailing .0 (e.g. "1234.0")
          const normalized = /^\d+\.0+$/.test(stateStr) ? stateStr.replace(/\.0+$/, "") : stateStr;
          codes.push(normalized);
        }
      }
    }
    return codes;
  }

  _tryUnlock() {
    const codes = this._getValidCodes();
    if (codes.includes(this._entered)) {
      this._setRelockDeadline();
      this._entered = "";
      this.requestUpdate();
    } else {
      this._shake();
      this._entered = "";
      this.requestUpdate();
    }
  }

  _setRelockDeadline() {
    const seconds = relockSeconds(this._config);
    this._unlockUntil = seconds === 0 ? Infinity : Date.now() + seconds * 1000;
    this._updateRemaining();
  }

  _lockNow() {
    this._unlockUntil = 0;
    this._entered = "";
    this._updateRemaining();
    this.requestUpdate();
  }

  // Simple visual feedback on wrong code
  async _shake() {
    this.classList.add("shake");
    await sleep(300);
    this.classList.remove("shake");
  }

  _pressDigit(d) {
    if (this._isUnlocked) return;
    this._entered = (this._entered || "") + String(d);
    this.requestUpdate();
  }

  _backspace() {
    this._entered = (this._entered || "").slice(0, -1);
    this.requestUpdate();
  }

  _clear() {
    this._entered = "";
    this.requestUpdate();
  }

  // Keep remaining time fresh while unlocked
  _tickStart() {
    if (this._tickHandle) return;
    this._tickHandle = setInterval(() => this._updateRemaining(), 1000);
  }

  _updateRemaining() {
    if (this._unlockUntil === Infinity) {
      this._remaining = null;
      return;
    }
    if (!this._unlockUntil) {
      this._remaining = 0;
      return;
    }
    const diff = Math.max(0, Math.floor((this._unlockUntil - Date.now()) / 1000));
    this._remaining = diff;
    if (diff <= 0 && this._unlockUntil) {
      this._unlockUntil = 0;
      this.requestUpdate();
    }
  }

  disconnectedCallback() {
    super.disconnectedCallback?.();
    if (this._tickHandle) clearInterval(this._tickHandle);
    this._tickHandle = undefined;
  }

  // ---------- Rendering ----------
  render() {
    if (!this._config) return "";

    // Toggle compact styling when shown in card picker preview
    const isPreview = this._getIsPreview();
    this.classList.toggle('is-preview', !!isPreview);

    const title = this._config.title ?? localize('card.title_default', this._lang || 'en');

    // Keep the same <ha-card> element across lock/unlock transitions.
    // card_mod can inject styles into ha-card's shadowRoot; recreating the element drops those styles.
    const unlocked = this._isUnlocked;

    const masked = this._config.mask_input !== false;
    const display = masked ? "•".repeat(this._entered?.length || 0) : (this._entered || "");

    return html`
      <ha-card class=${unlocked ? "unlocked" : "locked"} style=${unlocked ? "" : this._maxWidthStyle()}>
        ${unlocked ? html`
          <div class="header">
            <div class="title">${title}</div>
            <div class="spacer"></div>
            ${this._remaining !== null ? html`<div class="timer" title="${localize('card.time_to_autolock', this._lang || 'en')}">
              ${this._remaining ?? 0}s
            </div>` : ''}
            <mwc-button dense @click=${this._lockNow}>${localize('card.lock_now', this._lang || 'en')}</mwc-button>
          </div>
          <div class="content">
            ${this._childEl || html`<div class="placeholder">${localize('card.select_card_placeholder', this._lang || 'en')}</div>`}
          </div>
        ` : html`
          <div class="header">
            <div class="title">${title}</div>
            <div class="spacer"></div>
            ${this._config.hint?.trim() ? html`<div class="hint">${this._config.hint}</div>` : ""}
          </div>
          <div class="keypad-wrap">
            <div class="pin-display" aria-label="PIN">${display || html`<span class="placeholder">${localize('card.enter_code', this._lang || 'en')}</span>`}</div>
            ${this._renderKeypad()}
          </div>
        `}
      </ha-card>
    `;
  }

  _renderKeypad() {
    const keys = [1,2,3,4,5,6,7,8,9,"←",0,"OK"];
    return html`
      <div class="keypad" @click=${this._onKeypadClick}>
        ${keys.map((k) => html`<button class="key" data-k="${k}">${k}</button>`)}
      </div>
    `;
  }

  _onKeypadClick(ev) {
    const t = ev.composedPath().find((n) => n?.dataset && n.dataset.k !== undefined);
    if (!t) return;
    const k = t.dataset.k;
    if (k === "←") this._backspace();
    else if (k === "OK") this._tryUnlock();
    else this._pressDigit(k);
  }

  // ---------- Lovelace sizing ----------
  getCardSize() {
    if (this._getIsPreview && this._getIsPreview()) return 2; // smaller in picker
    if (!this._isUnlocked) return 3;
    if (this._childEl?.getCardSize) return this._childEl.getCardSize();
    return 6;
  }

  // ---------- Styles ----------
  static get styles() {
    return css`
      :host { display: block; }
      .header { display: flex; align-items: center; gap: 8px; padding: 12px 16px 0 16px; }
      .title { font-weight: 600; }
      .spacer { flex: 1; }
      .timer { font-variant-numeric: tabular-nums; opacity: 0.75; margin-right: 8px; }

      /* Keep the locked card border aligned with the keypad max width */
      ha-card.locked {
        width: 100%;
        max-width: min(100%, var(--pin-lock-card-max-width, 100%));
        margin: 0 auto;
      }

      .content { padding: 0 8px 8px 8px; }
      .placeholder { opacity: 0.6; padding: 12px; }

      .keypad-wrap { padding: 12px 16px 16px 16px; display: grid; gap: 12px; width: 100%; max-width: 100%; margin: 0 auto; box-sizing: border-box; }
      .pin-display { height: 44px; display: grid; place-items: center; border-radius: var(--ha-card-border-radius, 12px); background: var(--card-secondary-background-color); font-size: 20px; letter-spacing: 8px; }
      .pin-display .placeholder { opacity: 0.6; letter-spacing: normal; }

      .keypad { display: grid; grid-template-columns: repeat(3, 1fr); gap: 10px; }
      .key { height: 48px; border-radius: 12px; border: none; background: var(--secondary-background-color); font-size: 18px; cursor: pointer; }
      .key:active { filter: brightness(0.95); }

      .actions { display: flex; justify-content: flex-end; gap: 8px; }

      /* Compact preview when shown in card picker */
      :host(.is-preview) .header { padding: 6px 10px 0 10px; }
      :host(.is-preview) .title { font-size: 0.9em; }
      :host(.is-preview) .hint { display: none; }
      :host(.is-preview) .keypad-wrap { padding: 6px 10px 10px 10px; gap: 6px; max-width: 220px; }
      :host(.is-preview) .pin-display { height: 28px; font-size: 14px; letter-spacing: 4px; }
      :host(.is-preview) .keypad { gap: 6px; }
      :host(.is-preview) .key { height: 32px; font-size: 14px; border-radius: 10px; }

      /* Responsive tweaks for small screens (mobile) */
      @media (max-width: 380px) {
        .header { padding: 10px 12px 0 12px; }
        .keypad-wrap { padding: 10px 12px 12px 12px; gap: 10px; }
        .pin-display { height: 40px; font-size: 18px; letter-spacing: 6px; }
        .keypad { gap: 8px; }
        .key { height: 44px; font-size: 16px; border-radius: 10px; }
      }

      @media (max-width: 330px) {
        .header { padding: 8px 10px 0 10px; }
        .keypad-wrap { padding: 8px 10px 10px 10px; gap: 8px; }
        .pin-display { height: 36px; font-size: 16px; letter-spacing: 5px; }
        .keypad { gap: 6px; }
        .key { height: 40px; font-size: 15px; border-radius: 10px; }
      }

      :host(.shake) .pin-display { animation: shake 0.3s; }
      @keyframes shake { 0% { transform: translateX(0); } 25% { transform: translateX(-5px); } 50% { transform: translateX(5px); } 75% { transform: translateX(-3px); } 100% { transform: translateX(0); } }
    `;
  }
}

if (!customElements.get("pin-lock-card")) {
  customElements.define("pin-lock-card", PinLockCard);
}

// ----------------------
// Custom card definition for card picker
// ----------------------
window.customCards = window.customCards || [];
window.customCards.push({
  type: "pin-lock-card",
  name: "PIN Lock Card",
  description: "Lock any Lovelace card behind a PIN and automatically relock after a period.",
  preview: true,
});

// Small banner to confirm load
console.info(
  `%c PIN-LOCK-CARD %c v${CARD_VERSION} `,
  "background:#3f51b5;color:white;border-radius:4px 0 0 4px;padding:2px 6px;",
  "background:#e0e0e0;color:#111;border-radius:0 4px 4px 0;padding:2px 6px;"
);

// Optional compatibility wrapper
function loadCard() {}
loadCard();
