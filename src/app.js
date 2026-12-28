// Main Application Controller for Mind Over Mood — Local CBT Worksheet Studio
// 100% client-side & iOS/PWA optimized: dual localStorage + IndexedDB persistence,
// native iOS Share Sheet file export, pagehide autosave flush, App-Switcher Privacy Shield,
// optional local 4-digit PIN lock, mobile bottom navigation, and progress score trends.

import {
  WORKSHEETS,
  WORKSHEET_CATEGORIES,
  SITUATION_FINDER_INTENTS,
  getWorksheetById,
  createEmptyData
} from './data/worksheets.js';
import { buildDocumentModel } from './exporters/documentModel.js';
import { generateDocxBytes } from './exporters/docxExporter.js';
import { generatePdfBytes } from './exporters/pdfExporter.js';
import { renderWorksheetPreviewHtml, renderProgressInsightsHtml, escHtml } from './components/worksheetPreview.js';
import { renderPromptStepHtml, bindWizardEvents, syncMoodsAfter, isStepCompleted } from './components/promptWizard.js';
import {
  THEME_KEY,
  safeStorage,
  isIOSDevice,
  isStandalonePWA,
  canNativeShareFile,
  shouldShowIosInstallHint,
  dismissIosInstallHint,
  loadSessionsSync,
  saveSessionsDual,
  reconcileSessionsWithIdb,
  requestPersistentStorage,
  exportFileCrossPlatform,
  getInitialTheme,
  syncThemeColorMeta,
  loadPrivacySettings,
  savePrivacySettings,
  hashPinLocal,
  registerOfflineServiceWorker,
  attachIosLifecycleListeners,
  autoResizeTextarea,
  autoResizeAllTextareas
} from './utils/iosPlatform.js';

function makeFilename(worksheet, sessionTitle, ext) {
  const slug = (s) => String(s || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40);
  const datePart = new Date().toISOString().slice(0, 10);
  const label = sessionTitle && sessionTitle !== worksheet.title
    ? slug(sessionTitle)
    : slug(worksheet.shortTitle || worksheet.title);
  return `MindOverMood_${slug(worksheet.code)}_${label}_${datePart}.${ext}`;
}

const initialPrivacy = loadPrivacySettings();
const useShareVerb = (isIOSDevice() || isStandalonePWA()) && canNativeShareFile('application/pdf');

// --- Application State ---
const state = {
  view: 'library', // 'library' | 'studio' | 'saved'
  category: 'all',
  search: '',
  activeIntent: null,

  // Active Studio session
  sessionId: null,
  worksheet: WORKSHEETS[0],
  sessionTitle: '',
  stepIndex: 0,
  studioMode: window.innerWidth < 820 ? 'prompts' : 'split', // 'prompts' | 'split' | 'preview'
  data: createEmptyData(WORKSHEETS[0]),
  dirty: false,

  sessions: loadSessionsSync(),
  theme: getInitialTheme(),

  // iOS & Privacy UI state
  showInstallBanner: shouldShowIosInstallHint(),
  privacy: initialPrivacy,
  isLocked: Boolean(initialPrivacy.pinHash),
  pinBuffer: '',
  pinError: '',
  showPrivacyModal: false,
  privacyModalError: '',
  showMoreMenu: false,
  mobilePreviewAsTable: false
};

function applyTheme() {
  document.documentElement.setAttribute('data-theme', state.theme);
  safeStorage.set(THEME_KEY, state.theme);
  syncThemeColorMeta(state.theme);
}

function showToast(msg) {
  const shelf = document.getElementById('toast-shelf');
  if (!shelf) return;
  const el = document.createElement('div');
  el.className = 'toast';
  el.textContent = msg;
  shelf.appendChild(el);
  requestAnimationFrame(() => el.classList.add('show'));
  setTimeout(() => {
    el.classList.remove('show');
    setTimeout(() => el.remove(), 250);
  }, 2800);
}

function startNewWorksheet(worksheetId, useSample = false) {
  const ws = getWorksheetById(worksheetId);
  state.worksheet = ws;
  state.sessionId = 'sess-' + Date.now().toString(36) + '-' + Math.random().toString(36).slice(2, 6);
  state.sessionTitle = useSample
    ? `${ws.shortTitle} (Textbook Example)`
    : `${ws.shortTitle} — ${new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`;
  state.stepIndex = 0;
  state.studioMode = window.innerWidth < 820 ? 'prompts' : 'split';
  state.data = useSample && ws.sampleData
    ? JSON.parse(JSON.stringify(ws.sampleData))
    : createEmptyData(ws);
  state.dirty = useSample;
  state.showMoreMenu = false;
  state.view = 'studio';
  renderApp();
  window.scrollTo(0, 0);
}

function openSavedSession(sessionId) {
  const found = state.sessions.find((s) => s.id === sessionId);
  if (!found) return;
  const ws = getWorksheetById(found.worksheetId);
  state.worksheet = ws;
  state.sessionId = found.id;
  state.sessionTitle = found.title || ws.title;
  state.stepIndex = 0;
  state.studioMode = window.innerWidth < 820 ? 'prompts' : 'split';
  state.data = JSON.parse(JSON.stringify(found.data || createEmptyData(ws)));
  state.dirty = false;
  state.showMoreMenu = false;
  state.view = 'studio';
  renderApp();
  window.scrollTo(0, 0);
}

function persistCurrentSession(silent = false) {
  if (!state.sessionId) {
    state.sessionId = 'sess-' + Date.now().toString(36);
  }
  const now = new Date().toISOString();
  const record = {
    id: state.sessionId,
    worksheetId: state.worksheet.id,
    worksheetCode: state.worksheet.code,
    worksheetTitle: state.worksheet.title,
    title: state.sessionTitle.trim() || state.worksheet.title,
    updatedAt: now,
    data: JSON.parse(JSON.stringify(state.data))
  };
  const idx = state.sessions.findIndex((s) => s.id === state.sessionId);
  if (idx >= 0) state.sessions[idx] = record;
  else state.sessions.unshift(record);
  saveSessionsDual(state.sessions);
  state.dirty = false;
  updateSavedCountBadges();
  if (!silent) showToast('Saved locally on this device');
}

let autosaveTimer = null;
function scheduleAutosave() {
  state.dirty = true;
  clearTimeout(autosaveTimer);
  autosaveTimer = setTimeout(() => {
    persistCurrentSession(true);
  }, 800);
}

function flushPendingSaveSync() {
  if (state.view === 'studio' && state.dirty) {
    clearTimeout(autosaveTimer);
    persistCurrentSession(true);
  }
}

function exportSession(worksheet, data, meta, format) {
  if (worksheet.id === 'ws-9-2') {
    syncMoodsAfter(data);
  }
  const docModel = buildDocumentModel(worksheet, data, meta);
  if (format === 'docx') {
    const bytes = generateDocxBytes(docModel);
    const fname = makeFilename(worksheet, meta.title, 'docx');
    exportFileCrossPlatform(
      bytes,
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      fname,
      {
        title: `${worksheet.code} — ${meta.title || worksheet.title}`,
        onResult(status) {
          if (status === 'shared') showToast('Shared Word worksheet (.docx)');
          else if (status === 'downloaded') showToast(`Saved Word document: ${fname}`);
        }
      }
    );
  } else if (format === 'pdf') {
    const bytes = generatePdfBytes(docModel);
    const fname = makeFilename(worksheet, meta.title, 'pdf');
    exportFileCrossPlatform(
      bytes,
      'application/pdf',
      fname,
      {
        title: `${worksheet.code} — ${meta.title || worksheet.title}`,
        onResult(status) {
          if (status === 'shared') showToast('Shared PDF worksheet (.pdf)');
          else if (status === 'downloaded') showToast(`Saved PDF worksheet: ${fname}`);
        }
      }
    );
  }
}

function updateSavedCountBadges() {
  document.querySelectorAll('.saved-count-sync').forEach((el) => {
    el.textContent = String(state.sessions.length);
  });
}

function refreshLivePreview() {
  const previewContainer = document.getElementById('live-worksheet-preview');
  if (!previewContainer) return;
  previewContainer.innerHTML = renderWorksheetPreviewHtml(state.worksheet, state.data, {
    title: state.sessionTitle,
    date: new Date().toISOString()
  });
  previewContainer.classList.toggle('force-table-view', state.mobilePreviewAsTable);
  bindPreviewJumpClicks(previewContainer);
  updateStepperCheckmarks();
}

function updateStepperCheckmarks() {
  document.querySelectorAll('[data-step-idx]').forEach((btn) => {
    const idx = Number(btn.dataset.stepIdx);
    const step = state.worksheet.steps[idx];
    const done = isStepCompleted(step, state.data);
    btn.classList.toggle('completed', done && idx !== state.stepIndex);
    const numSpan = btn.querySelector('.step-num');
    if (numSpan) {
      numSpan.textContent = (done && idx !== state.stepIndex) ? '✓' : String(idx + 1);
    }
  });
}

function bindPreviewJumpClicks(previewContainer) {
  previewContainer.querySelectorAll('[data-jump-step]').forEach((card) => {
    card.addEventListener('click', () => {
      const idx = Number(card.dataset.jumpStep);
      if (idx >= 0 && idx < state.worksheet.steps.length) {
        state.stepIndex = idx;
        if (state.studioMode === 'preview') state.studioMode = 'prompts';
        renderApp();
        window.scrollTo(0, 0);
      }
    });
  });
}

// --- View Renderers ---
function renderHeader() {
  const hasPin = Boolean(state.privacy.pinHash);
  return `
    <header class="app-header">
      <div class="app-header-inner">
        <div class="brand" data-nav="library" role="button" tabindex="0">
          <div class="brand-mark" aria-hidden="true">M</div>
          <div>
            <h1 class="brand-title">Mind Over Mood</h1>
            <div class="brand-sub">Local CBT Worksheet Studio · 2nd Ed.</div>
          </div>
        </div>

        <nav class="main-nav desktop-nav" aria-label="Main navigation">
          <button type="button" class="nav-tab ${state.view === 'library' ? 'active' : ''}" data-nav="library">Worksheet Library</button>
          <button type="button" class="nav-tab ${state.view === 'studio' ? 'active' : ''}" data-nav="studio">Guided Studio</button>
          <button type="button" class="nav-tab ${state.view === 'saved' ? 'active' : ''}" data-nav="saved">
            Saved Sessions <span class="nav-count saved-count-sync">${state.sessions.length}</span>
          </button>
        </nav>

        <div class="header-right">
          <span class="local-badge" title="All data stays strictly on your device—no cloud servers or accounts required">100% Local & Offline</span>
          ${hasPin ? `<button type="button" class="theme-btn" id="lock-now-btn" title="Lock app now" aria-label="Lock app">🔒</button>` : ''}
          <button type="button" class="theme-btn" id="open-privacy-btn" title="Privacy Shield & Local PIN" aria-label="Privacy settings">
            ${state.privacy.curtainEnabled || hasPin ? '🛡 Privacy' : 'Privacy'}
          </button>
          <button type="button" class="theme-btn" id="toggle-theme-btn" title="Toggle light or dark appearance" aria-label="Toggle theme">
            ${state.theme === 'dark' ? '☀' : '☾'}<span class="hide-xs"> ${state.theme === 'dark' ? 'Light' : 'Dark'}</span>
          </button>
        </div>
      </div>
    </header>
  `;
}

function renderMobileBottomNav() {
  return `
    <nav class="mobile-bottom-nav" aria-label="Mobile navigation">
      <button type="button" class="mbn-item ${state.view === 'library' ? 'active' : ''}" data-nav="library">
        <span class="mbn-icon" aria-hidden="true">◫</span>
        <span>Library</span>
      </button>
      <button type="button" class="mbn-item ${state.view === 'studio' ? 'active' : ''}" data-nav="studio">
        <span class="mbn-icon" aria-hidden="true">✎</span>
        <span>Studio</span>
      </button>
      <button type="button" class="mbn-item ${state.view === 'saved' ? 'active' : ''}" data-nav="saved">
        <span class="mbn-icon" aria-hidden="true">▤</span>
        <span>Saved (<span class="saved-count-sync">${state.sessions.length}</span>)</span>
      </button>
    </nav>
  `;
}

function renderIosInstallBanner() {
  if (!state.showInstallBanner) return '';
  return `
    <div class="ios-install-banner" role="region" aria-label="Install to iOS Home Screen">
      <div class="ios-install-text">
        <strong>Best experience on iPhone & iPad:</strong> Tap Safari’s <strong>Share</strong> button (□↑) and choose <strong>Add to Home Screen</strong> for full-screen offline launching and permanent local storage (exempt from Safari’s 7-day cleanup).
      </div>
      <button type="button" class="icon-remove" id="dismiss-ios-banner" aria-label="Dismiss tip">×</button>
    </div>
  `;
}

function renderLibraryView() {
  const recommendedSet = new Set(
    state.activeIntent
      ? (SITUATION_FINDER_INTENTS.find((i) => i.id === state.activeIntent)?.recommendedIds || [])
      : []
  );

  const q = state.search.trim().toLowerCase();
  const filtered = WORKSHEETS.filter((ws) => {
    if (state.category !== 'all' && ws.category !== state.category) return false;
    if (recommendedSet.size > 0 && !recommendedSet.has(ws.id)) return false;
    if (q) {
      const hay = `${ws.code} ${ws.title} ${ws.whenToUse} ${ws.summary} ${ws.chapter}`.toLowerCase();
      return hay.includes(q);
    }
    return true;
  });

  return `
    ${renderIosInstallBanner()}
    <section class="library-hero">
      <div class="hero-top">
        <div>
          <div class="hero-kicker">Mind Over Mood, Second Edition · Dennis Greenberger & Christine A. Padesky</div>
          <h2 class="hero-title">Work through a situation step by step, then export your filled worksheet.</h2>
          <p class="hero-lead">
            Choose any of the 15 CBT worksheets below. Answer guided prompts directly from the textbook at your own pace—watch the worksheet fill itself in live, then save privately as a formatted <strong>.DOCX</strong> or <strong>.PDF</strong> right on your device.
          </p>
        </div>
        <div class="hero-cta-row">
          <button type="button" class="btn btn-primary" data-start-ws="ws-9-2">Start 7-Column Thought Record</button>
          <button type="button" class="btn btn-secondary" data-start-sample="ws-9-2">Explore Textbook Example</button>
        </div>
      </div>

      <div class="intent-finder-label">Not sure which worksheet fits your situation? Pick what feels closest right now:</div>
      <div class="intent-grid">
        ${SITUATION_FINDER_INTENTS.map((intent) => `
          <button type="button" class="intent-card ${state.activeIntent === intent.id ? 'active' : ''}" data-intent="${intent.id}">
            <strong>${escHtml(intent.label)}</strong>
            <span>${escHtml(intent.detail)}</span>
          </button>
        `).join('')}
      </div>
    </section>

    <div class="library-toolbar">
      <div class="cat-pills">
        ${WORKSHEET_CATEGORIES.map((c) => `
          <button type="button" class="cat-pill ${state.category === c.id ? 'active' : ''}" data-category="${c.id}">${escHtml(c.label)}</button>
        `).join('')}
        ${state.activeIntent ? `<button type="button" class="cat-pill" id="clear-intent-btn">✕ Clear Filter</button>` : ''}
      </div>
      <input type="search" id="library-search" class="search-input" enterkeyhint="search" placeholder="Search worksheets or topics…" value="${escHtml(state.search)}" aria-label="Search worksheets"/>
    </div>

    <div class="worksheet-grid">
      ${filtered.length === 0 ? `<div class="empty-hint" style="grid-column:1/-1;">No worksheets matched that filter. Try clearing the search or situation filter.</div>` : ''}
      ${filtered.map((ws) => `
        <article class="ws-card ${recommendedSet.has(ws.id) ? 'recommended' : ''}">
          <div>
            <div class="ws-card-top">
              <span class="ws-code">${escHtml(ws.code)}</span>
              <span class="ws-pages">${escHtml(ws.chapter)} · ${escHtml(ws.pages)}</span>
            </div>
            <h3 class="ws-card-title">${escHtml(ws.title)}</h3>
            <p class="ws-card-when">${escHtml(ws.whenToUse)}</p>
          </div>
          <div class="ws-card-footer">
            <span class="ws-step-meta">${ws.steps.length} guided ${ws.steps.length === 1 ? 'section' : 'steps'} · ${ws.orientation === 'landscape' ? 'Landscape' : 'Portrait'}</span>
            <div style="display:flex; gap:6px;">
              ${ws.sampleData ? `<button type="button" class="btn btn-ghost btn-sm" data-start-sample="${ws.id}">Example</button>` : ''}
              <button type="button" class="btn btn-primary btn-sm" data-start-ws="${ws.id}">Start Prompts →</button>
            </div>
          </div>
        </article>
      `).join('')}
    </div>
  `;
}

function renderStudioView() {
  const ws = state.worksheet;
  const totalSteps = ws.steps.length;
  const isFirst = state.stepIndex === 0;
  const isLast = state.stepIndex >= totalSteps - 1;
  const exportVerb = useShareVerb ? 'Share' : 'Save';

  return `
    <div class="studio-bar">
      <div class="studio-identity">
        <button type="button" class="btn btn-ghost btn-sm hide-xs" data-nav="library">← Library</button>
        <span class="ws-code">${escHtml(ws.code)}</span>
        <textarea id="session-title-input" class="session-title-input" rows="1" wrap="soft" autocapitalize="sentences" spellcheck="true" placeholder="Name this session…" aria-label="Session title">${escHtml(state.sessionTitle)}</textarea>
      </div>

      <div class="studio-actions">
        <div class="view-mode-switch" role="group" aria-label="Studio layout mode">
          <button type="button" class="mode-btn ${state.studioMode === 'prompts' ? 'active' : ''}" data-studio-mode="prompts">Prompts</button>
          <button type="button" class="mode-btn hide-mobile ${state.studioMode === 'split' ? 'active' : ''}" data-studio-mode="split">Split View</button>
          <button type="button" class="mode-btn ${state.studioMode === 'preview' ? 'active' : ''}" data-studio-mode="preview">Filled Sheet</button>
        </div>

        <button type="button" class="btn btn-secondary btn-sm hide-mobile" id="save-session-btn">Save</button>
        <button type="button" class="btn btn-secondary btn-sm" id="export-docx-btn">${exportVerb} .DOCX</button>
        <button type="button" class="btn btn-primary btn-sm" id="export-pdf-btn">${exportVerb} .PDF</button>

        <div class="more-menu-wrap">
          <button type="button" class="btn btn-secondary btn-sm" id="more-menu-btn" aria-expanded="${state.showMoreMenu}" aria-label="More worksheet actions">•••</button>
          ${state.showMoreMenu ? `
            <div class="more-menu-popover" role="menu">
              <button type="button" class="menu-row" id="menu-save-btn" role="menuitem">Save Locally Now</button>
              ${ws.sampleData ? `<button type="button" class="menu-row" id="load-example-btn" role="menuitem">Load Textbook Example</button>` : ''}
              <button type="button" class="menu-row" id="print-ws-btn" role="menuitem">Print / AirPrint Sheet</button>
              <button type="button" class="menu-row danger" id="clear-ws-btn" role="menuitem">Clear All Fields</button>
            </div>
          ` : ''}
        </div>
      </div>
    </div>

    ${totalSteps > 1 ? `
      <div class="stepper-strip" role="tablist" aria-label="Worksheet prompt steps">
        ${ws.steps.map((s, idx) => {
          const done = isStepCompleted(s, state.data);
          const isCurrent = idx === state.stepIndex;
          return `
            <button type="button" class="step-pill ${isCurrent ? 'active' : ''} ${done && !isCurrent ? 'completed' : ''}" data-step-idx="${idx}" role="tab" aria-selected="${isCurrent}">
              <span class="step-num">${done && !isCurrent ? '✓' : idx + 1}</span>
              <span>${escHtml(s.title)}</span>
            </button>
          `;
        }).join('')}
      </div>
    ` : ''}

    <div class="studio-workspace mode-${state.studioMode}">
      <section class="wizard-pane" id="wizard-swipe-zone" aria-label="Guided situation prompts">
        <div id="wizard-step-host">
          ${renderPromptStepHtml(ws, state.stepIndex, state.data)}
        </div>
        <div class="wizard-nav-footer">
          <button type="button" class="btn btn-secondary" id="step-prev-btn" ${isFirst ? 'disabled style="opacity:0.45;cursor:not-allowed;"' : ''}>← Prev</button>
          <span class="wizard-step-counter">Step ${state.stepIndex + 1} of ${totalSteps}</span>
          ${!isLast
            ? `<button type="button" class="btn btn-primary" id="step-next-btn">Next →</button>`
            : `<button type="button" class="btn btn-primary" id="step-finish-btn">Review Filled Sheet →</button>`}
        </div>
      </section>

      <section class="preview-pane" aria-label="Live filled worksheet preview">
        <div class="preview-pane-header">
          <span class="preview-pane-label">Live Auto-Filled Worksheet Sheet</span>
          ${ws.orientation === 'landscape' ? `
            <button type="button" class="btn btn-ghost btn-sm show-mobile-only" id="toggle-mobile-table-btn">
              ${state.mobilePreviewAsTable ? 'Card View' : 'Wide Table'}
            </button>
          ` : `<span class="muted-text hide-xs" style="font-size:12px;">Updates live as you answer prompts</span>`}
        </div>
        <div id="live-worksheet-preview" class="${state.mobilePreviewAsTable ? 'force-table-view' : ''}">
          ${renderWorksheetPreviewHtml(ws, state.data, { title: state.sessionTitle, date: new Date().toISOString() })}
        </div>
      </section>
    </div>
  `;
}

function renderSavedView() {
  const backupVerb = useShareVerb ? 'Share JSON Backup' : 'Export JSON Backup';
  return `
    ${renderIosInstallBanner()}
    <div class="saved-header">
      <div>
        <h2 class="hero-title" style="font-size:24px; margin-bottom:4px;">Saved Local Sessions</h2>
        <p class="muted-text" style="margin:0;">Mirrored in localStorage & IndexedDB on your device. Nothing ever leaves your phone or computer.</p>
      </div>
      <div style="display:flex; gap:8px; flex-wrap:wrap;">
        <button type="button" class="btn btn-secondary btn-sm" id="backup-json-btn">${backupVerb}</button>
        <label class="btn btn-secondary btn-sm" style="cursor:pointer;">
          Import JSON Backup
          <input type="file" id="import-json-input" accept=".json,application/json" style="display:none;"/>
        </label>
        <button type="button" class="btn btn-primary btn-sm" data-nav="library">+ New Worksheet</button>
      </div>
    </div>

    ${renderProgressInsightsHtml(state.sessions)}

    ${state.sessions.length === 0 ? `
      <div class="empty-hint" style="padding:36px; text-align:center;">
        <p style="margin:0 0 12px; font-size:15px;">You don’t have any saved worksheet sessions yet.</p>
        <button type="button" class="btn btn-primary" data-nav="library">Choose a Worksheet to Begin</button>
      </div>
    ` : `
      <div class="saved-list">
        ${state.sessions.map((s) => `
          <article class="saved-card">
            <div>
              <span class="ws-code">${escHtml(s.worksheetCode || 'Worksheet')}</span>
              <h3 class="saved-card-title">${escHtml(s.title)}</h3>
              <div class="saved-card-meta">${escHtml(s.worksheetTitle)} · Updated ${new Date(s.updatedAt).toLocaleString()}</div>
            </div>
            <div class="saved-card-actions">
              <button type="button" class="btn btn-primary btn-sm" data-open-session="${s.id}">Open</button>
              <button type="button" class="btn btn-secondary btn-sm" data-export-session-docx="${s.id}">.DOCX</button>
              <button type="button" class="btn btn-secondary btn-sm" data-export-session-pdf="${s.id}">.PDF</button>
              <button type="button" class="btn btn-ghost btn-sm" data-delete-session="${s.id}" style="margin-left:auto;color:var(--mom-warm);">Delete</button>
            </div>
          </article>
        `).join('')}
      </div>
    `}
  `;
}

function renderPrivacyModalHtml() {
  if (!state.showPrivacyModal) return '';
  const hasPin = Boolean(state.privacy.pinHash);
  return `
    <div class="modal-backdrop" id="privacy-modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="privacy-modal-title">
      <div class="modal-card">
        <div class="modal-head">
          <h3 id="privacy-modal-title">On-Device Privacy Shield</h3>
          <button type="button" class="icon-remove" id="close-privacy-modal" aria-label="Close">×</button>
        </div>
        <p class="muted-text" style="margin:0 0 14px;">Everything stays 100% local on your device. Add an extra privacy layer when journaling on an iPhone, iPad, or shared computer.</p>

        <label class="privacy-toggle-row">
          <div>
            <strong>App-Switcher Privacy Curtain</strong>
            <div class="muted-text" style="font-size:12.5px;">Automatically blurs worksheets whenever you switch apps so iOS doesn’t snapshot private thoughts.</div>
          </div>
          <input type="checkbox" id="toggle-curtain-cb" ${state.privacy.curtainEnabled ? 'checked' : ''}/>
        </label>

        <div class="privacy-pin-section">
          <strong>4-Digit Local Passcode Lock</strong>
          <div class="muted-text" style="font-size:12.5px; margin-bottom:10px;">
            ${hasPin ? 'Passcode lock is active. Only a salted hash is stored locally.' : 'Optional 4-digit PIN to guard your saved worksheets when opening the app.'}
          </div>
          ${hasPin ? `
            <div style="display:flex; gap:8px; flex-wrap:wrap;">
              <button type="button" class="btn btn-primary btn-sm" id="modal-lock-now-btn">Lock App Now</button>
              <button type="button" class="btn btn-secondary btn-sm" id="remove-pin-btn" style="color:var(--mom-warm);">Remove 4-Digit PIN</button>
            </div>
          ` : `
            <div class="inline-adder">
              <input type="password" inputmode="numeric" pattern="[0-9]*" maxlength="4" id="new-pin-input" class="text-input" placeholder="Enter 4 digits…" autocomplete="off"/>
              <button type="button" class="btn btn-primary" id="save-pin-btn">Set PIN</button>
            </div>
            ${state.privacyModalError ? `<div class="pin-err-msg">${escHtml(state.privacyModalError)}</div>` : ''}
          `}
        </div>
      </div>
    </div>
  `;
}

function renderPinLockScreenHtml() {
  if (!state.isLocked) return '';
  const dots = [0, 1, 2, 3].map((i) => `<span class="pin-dot ${i < state.pinBuffer.length ? 'filled' : ''}"></span>`).join('');
  return `
    <div class="lock-overlay" role="dialog" aria-modal="true" aria-label="Unlock Mind Over Mood">
      <div class="lock-box">
        <div class="brand-mark" style="margin:0 auto 12px; width:48px; height:48px; font-size:24px;">M</div>
        <h2 class="lock-title">Mind Over Mood</h2>
        <p class="muted-text" style="margin:0 0 18px;">Enter your 4-digit local passcode</p>
        <div class="pin-dots" aria-label="${state.pinBuffer.length} of 4 digits entered">${dots}</div>
        ${state.pinError ? `<div class="pin-err-msg" style="margin-bottom:12px;">${escHtml(state.pinError)}</div>` : '<div style="height:24px;"></div>'}
        <div class="pin-keypad">
          ${[1,2,3,4,5,6,7,8,9].map((n) => `<button type="button" class="pin-key" data-pin-digit="${n}">${n}</button>`).join('')}
          <button type="button" class="pin-key ghost" data-pin-clear="1">Clear</button>
          <button type="button" class="pin-key" data-pin-digit="0">0</button>
          <button type="button" class="pin-key ghost" data-pin-back="1" aria-label="Backspace">⌫</button>
        </div>
      </div>
    </div>
  `;
}

function renderApp() {
  const root = document.getElementById('app-root');
  if (!root) return;

  let bodyHtml = '';
  if (state.view === 'library') bodyHtml = renderLibraryView();
  else if (state.view === 'studio') bodyHtml = renderStudioView();
  else bodyHtml = renderSavedView();

  root.innerHTML = `
    ${renderHeader()}
    <main class="app-main">${bodyHtml}</main>
    ${renderMobileBottomNav()}
    ${renderPrivacyModalHtml()}
    ${renderPinLockScreenHtml()}
    <div id="privacy-curtain" class="privacy-curtain" hidden>
      <div class="curtain-inner">
        <div class="brand-mark" style="width:52px;height:52px;font-size:26px;margin:0 auto 12px;">M</div>
        <div style="font-family:var(--font-serif);font-size:19px;font-weight:700;">Mind Over Mood</div>
        <div class="muted-text" style="margin-top:4px;">Private Local Session Hidden</div>
      </div>
    </div>
    <div id="toast-shelf" class="toast-shelf" aria-live="polite"></div>
  `;

  attachDomEvents();
  autoResizeAllTextareas(root);

  if (state.view === 'studio') {
    const activePill = root.querySelector('.stepper-strip .step-pill.active');
    if (activePill && typeof activePill.scrollIntoView === 'function') {
      activePill.scrollIntoView({ behavior: 'auto', inline: 'center', block: 'nearest' });
    }
  }
}

function reRenderWizardStepOnly() {
  const host = document.getElementById('wizard-step-host');
  if (!host) return;
  host.innerHTML = renderPromptStepHtml(state.worksheet, state.stepIndex, state.data);
  bindWizardHost(host);
  autoResizeAllTextareas(host);
  refreshLivePreview();
}

function bindWizardHost(host) {
  if (host._momBound) return;
  host._momBound = true;
  bindWizardEvents(host, state, {
    onDataMutated() {
      refreshLivePreview();
      scheduleAutosave();
    },
    onStructuralChange() {
      reRenderWizardStepOnly();
      scheduleAutosave();
    }
  });
}

function bindSwipeNavigation(el) {
  if (!el || el._swipeBound) return;
  el._swipeBound = true;
  let startX = 0;
  let startY = 0;
  let tracking = false;

  el.addEventListener('touchstart', (e) => {
    if (e.touches.length !== 1) return;
    // Never hijack drags on sliders, text inputs, buttons, or scrollable tables
    if (e.target.closest('input, textarea, button, select, .ws-table-scroll, .prompt-cards-grid')) {
      tracking = false;
      return;
    }
    startX = e.touches[0].clientX;
    startY = e.touches[0].clientY;
    tracking = true;
  }, { passive: true });

  el.addEventListener('touchend', (e) => {
    if (!tracking || !e.changedTouches.length) return;
    tracking = false;
    const dx = e.changedTouches[0].clientX - startX;
    const dy = e.changedTouches[0].clientY - startY;
    // Require clear horizontal intent (> 75px and mostly horizontal)
    if (Math.abs(dx) > 75 && Math.abs(dx) > Math.abs(dy) * 1.8) {
      if (dx < 0 && state.stepIndex < state.worksheet.steps.length - 1) {
        state.stepIndex++;
        renderApp();
        window.scrollTo(0, 0);
      } else if (dx > 0 && state.stepIndex > 0) {
        state.stepIndex--;
        renderApp();
        window.scrollTo(0, 0);
      }
    }
  }, { passive: true });
}

function attachDomEvents() {
  // Header + mobile bottom nav
  document.querySelectorAll('[data-nav]').forEach((el) => {
    el.addEventListener('click', () => {
      flushPendingSaveSync();
      state.showMoreMenu = false;
      state.view = el.dataset.nav;
      renderApp();
      window.scrollTo(0, 0);
    });
  });

  // Dismiss iOS Install Banner
  const dismissIosBtn = document.getElementById('dismiss-ios-banner');
  if (dismissIosBtn) {
    dismissIosBtn.addEventListener('click', () => {
      dismissIosInstallHint();
      state.showInstallBanner = false;
      renderApp();
    });
  }

  // Theme toggle
  const themeBtn = document.getElementById('toggle-theme-btn');
  if (themeBtn) {
    themeBtn.addEventListener('click', () => {
      state.theme = state.theme === 'dark' ? 'light' : 'dark';
      applyTheme();
      renderApp();
    });
  }

  // Privacy modal open/close & PIN lock
  const openPrivBtn = document.getElementById('open-privacy-btn');
  if (openPrivBtn) {
    openPrivBtn.addEventListener('click', () => {
      state.privacyModalError = '';
      state.showPrivacyModal = true;
      renderApp();
    });
  }

  const lockNowBtn = document.getElementById('lock-now-btn');
  if (lockNowBtn) {
    lockNowBtn.addEventListener('click', () => {
      flushPendingSaveSync();
      state.pinBuffer = '';
      state.pinError = '';
      state.isLocked = true;
      renderApp();
    });
  }

  const closePrivBtn = document.getElementById('close-privacy-modal');
  const backdrop = document.getElementById('privacy-modal-backdrop');
  if (closePrivBtn) {
    closePrivBtn.addEventListener('click', () => {
      state.showPrivacyModal = false;
      renderApp();
    });
  }
  if (backdrop) {
    backdrop.addEventListener('click', (e) => {
      if (e.target === backdrop) {
        state.showPrivacyModal = false;
        renderApp();
      }
    });
  }

  const curtainCb = document.getElementById('toggle-curtain-cb');
  if (curtainCb) {
    curtainCb.addEventListener('change', (e) => {
      state.privacy.curtainEnabled = Boolean(e.target.checked);
      savePrivacySettings(state.privacy);
      showToast(state.privacy.curtainEnabled ? 'App-Switcher Privacy Curtain enabled' : 'Privacy Curtain turned off');
    });
  }

  const savePinBtn = document.getElementById('save-pin-btn');
  if (savePinBtn) {
    savePinBtn.addEventListener('click', async () => {
      const val = (document.getElementById('new-pin-input')?.value || '').trim();
      if (!/^\d{4}$/.test(val)) {
        state.privacyModalError = 'Please enter exactly 4 digits (0–9).';
        renderApp();
        return;
      }
      state.privacy.pinHash = await hashPinLocal(val);
      state.privacy.curtainEnabled = true;
      savePrivacySettings(state.privacy);
      state.showPrivacyModal = false;
      renderApp();
      showToast('4-digit local passcode enabled');
    });
  }

  const removePinBtn = document.getElementById('remove-pin-btn');
  if (removePinBtn) {
    removePinBtn.addEventListener('click', () => {
      state.privacy.pinHash = '';
      savePrivacySettings(state.privacy);
      state.showPrivacyModal = false;
      renderApp();
      showToast('4-digit passcode removed');
    });
  }

  const modalLockBtn = document.getElementById('modal-lock-now-btn');
  if (modalLockBtn) {
    modalLockBtn.addEventListener('click', () => {
      flushPendingSaveSync();
      state.showPrivacyModal = false;
      state.pinBuffer = '';
      state.pinError = '';
      state.isLocked = true;
      renderApp();
    });
  }

  // PIN keypad handlers when locked
  if (state.isLocked) {
    document.querySelectorAll('[data-pin-digit]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        if (state.pinBuffer.length >= 4) return;
        state.pinBuffer += btn.dataset.pinDigit;
        state.pinError = '';
        if (state.pinBuffer.length === 4) {
          const attemptHash = await hashPinLocal(state.pinBuffer);
          if (attemptHash === state.privacy.pinHash) {
            state.isLocked = false;
            state.pinBuffer = '';
            state.pinError = '';
          } else {
            state.pinBuffer = '';
            state.pinError = 'Incorrect passcode — please try again.';
          }
        }
        renderApp();
      });
    });

    const clr = document.querySelector('[data-pin-clear]');
    if (clr) clr.addEventListener('click', () => { state.pinBuffer = ''; state.pinError = ''; renderApp(); });
    const bk = document.querySelector('[data-pin-back]');
    if (bk) bk.addEventListener('click', () => { state.pinBuffer = state.pinBuffer.slice(0, -1); renderApp(); });
  }

  // Library View events
  if (state.view === 'library') {
    document.querySelectorAll('[data-intent]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.activeIntent = state.activeIntent === btn.dataset.intent ? null : btn.dataset.intent;
        state.category = 'all';
        renderApp();
      });
    });

    const clearIntentBtn = document.getElementById('clear-intent-btn');
    if (clearIntentBtn) {
      clearIntentBtn.addEventListener('click', () => {
        state.activeIntent = null;
        renderApp();
      });
    }

    document.querySelectorAll('[data-category]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.category = btn.dataset.category;
        renderApp();
      });
    });

    const searchInp = document.getElementById('library-search');
    if (searchInp) {
      searchInp.addEventListener('input', (e) => {
        const pos = e.target.selectionStart;
        state.search = e.target.value;
        renderApp();
        const nextInp = document.getElementById('library-search');
        if (nextInp) {
          nextInp.focus();
          nextInp.setSelectionRange(pos, pos);
        }
      });
    }

    document.querySelectorAll('[data-start-ws]').forEach((btn) => {
      btn.addEventListener('click', () => startNewWorksheet(btn.dataset.startWs, false));
    });

    document.querySelectorAll('[data-start-sample]').forEach((btn) => {
      btn.addEventListener('click', () => startNewWorksheet(btn.dataset.startSample, true));
    });
  }

  // Studio View events
  if (state.view === 'studio') {
    const host = document.getElementById('wizard-step-host');
    if (host) bindWizardHost(host);

    const swipeZone = document.getElementById('wizard-swipe-zone');
    if (swipeZone) bindSwipeNavigation(swipeZone);

    const previewEl = document.getElementById('live-worksheet-preview');
    if (previewEl) bindPreviewJumpClicks(previewEl);

    const titleInp = document.getElementById('session-title-input');
    if (titleInp) {
      titleInp.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          titleInp.blur();
        }
      });
      titleInp.addEventListener('input', (e) => {
        const cleaned = e.target.value.replace(/\r?\n/g, ' ');
        if (cleaned !== e.target.value) e.target.value = cleaned;
        state.sessionTitle = cleaned;
        autoResizeTextarea(e.target);
        refreshLivePreview();
        scheduleAutosave();
      });
    }

    document.querySelectorAll('[data-studio-mode]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.studioMode = btn.dataset.studioMode;
        state.showMoreMenu = false;
        renderApp();
      });
    });

    const mobileTableBtn = document.getElementById('toggle-mobile-table-btn');
    if (mobileTableBtn) {
      mobileTableBtn.addEventListener('click', () => {
        state.mobilePreviewAsTable = !state.mobilePreviewAsTable;
        renderApp();
      });
    }

    document.querySelectorAll('[data-step-idx]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.stepIndex = Number(btn.dataset.stepIdx);
        renderApp();
        window.scrollTo(0, 0);
      });
    });

    const prevBtn = document.getElementById('step-prev-btn');
    if (prevBtn) {
      prevBtn.addEventListener('click', () => {
        if (state.stepIndex > 0) {
          state.stepIndex--;
          renderApp();
          window.scrollTo(0, 0);
        }
      });
    }

    const nextBtn = document.getElementById('step-next-btn');
    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        if (state.stepIndex < state.worksheet.steps.length - 1) {
          state.stepIndex++;
          renderApp();
          window.scrollTo(0, 0);
        }
      });
    }

    const finishBtn = document.getElementById('step-finish-btn');
    if (finishBtn) {
      finishBtn.addEventListener('click', () => {
        persistCurrentSession(true);
        state.studioMode = 'preview';
        renderApp();
        window.scrollTo(0, 0);
        showToast('Worksheet filled & ready to share or save');
      });
    }

    const moreBtn = document.getElementById('more-menu-btn');
    if (moreBtn) {
      moreBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        state.showMoreMenu = !state.showMoreMenu;
        renderApp();
      });
    }

    const menuSaveBtn = document.getElementById('menu-save-btn');
    if (menuSaveBtn) {
      menuSaveBtn.addEventListener('click', () => {
        state.showMoreMenu = false;
        persistCurrentSession(false);
        renderApp();
      });
    }

    const printBtn = document.getElementById('print-ws-btn');
    if (printBtn) {
      printBtn.addEventListener('click', () => {
        state.showMoreMenu = false;
        renderApp();
        setTimeout(() => window.print(), 100);
      });
    }

    const loadExBtn = document.getElementById('load-example-btn');
    if (loadExBtn) {
      loadExBtn.addEventListener('click', () => {
        if (!state.worksheet.sampleData) return;
        state.data = JSON.parse(JSON.stringify(state.worksheet.sampleData));
        state.sessionTitle = `${state.worksheet.shortTitle} (Textbook Example)`;
        state.showMoreMenu = false;
        renderApp();
        showToast('Loaded textbook example into prompts & worksheet');
      });
    }

    const clearBtn = document.getElementById('clear-ws-btn');
    if (clearBtn) {
      clearBtn.addEventListener('click', () => {
        state.data = createEmptyData(state.worksheet);
        state.stepIndex = 0;
        state.showMoreMenu = false;
        renderApp();
        showToast('Cleared worksheet fields');
      });
    }

    const saveBtn = document.getElementById('save-session-btn');
    if (saveBtn) {
      saveBtn.addEventListener('click', () => persistCurrentSession(false));
    }

    const docxBtn = document.getElementById('export-docx-btn');
    if (docxBtn) {
      docxBtn.addEventListener('click', () => {
        persistCurrentSession(true);
        exportSession(state.worksheet, state.data, { title: state.sessionTitle }, 'docx');
      });
    }

    const pdfBtn = document.getElementById('export-pdf-btn');
    if (pdfBtn) {
      pdfBtn.addEventListener('click', () => {
        persistCurrentSession(true);
        exportSession(state.worksheet, state.data, { title: state.sessionTitle }, 'pdf');
      });
    }
  }

  // Saved Sessions View events
  if (state.view === 'saved') {
    document.querySelectorAll('[data-open-session]').forEach((btn) => {
      btn.addEventListener('click', () => openSavedSession(btn.dataset.openSession));
    });

    document.querySelectorAll('[data-export-session-docx]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const s = state.sessions.find((x) => x.id === btn.dataset.exportSessionDocx);
        if (s) exportSession(getWorksheetById(s.worksheetId), s.data, { title: s.title, date: s.updatedAt }, 'docx');
      });
    });

    document.querySelectorAll('[data-export-session-pdf]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const s = state.sessions.find((x) => x.id === btn.dataset.exportSessionPdf);
        if (s) exportSession(getWorksheetById(s.worksheetId), s.data, { title: s.title, date: s.updatedAt }, 'pdf');
      });
    });

    document.querySelectorAll('[data-delete-session]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.deleteSession;
        state.sessions = state.sessions.filter((x) => x.id !== id);
        saveSessionsDual(state.sessions);
        renderApp();
        showToast('Deleted local session');
      });
    });

    const backupBtn = document.getElementById('backup-json-btn');
    if (backupBtn) {
      backupBtn.addEventListener('click', () => {
        const bytes = new TextEncoder().encode(JSON.stringify({
          app: 'MindOverMoodLocal',
          version: 2,
          exportedAt: new Date().toISOString(),
          sessions: state.sessions
        }, null, 2));
        const fname = `MindOverMood_LocalBackup_${new Date().toISOString().slice(0, 10)}.json`;
        exportFileCrossPlatform(bytes, 'application/json', fname, {
          title: 'Mind Over Mood Local Backup',
          onResult(status) {
            if (status === 'shared') showToast('Shared JSON backup');
            else if (status === 'downloaded') showToast('Exported local JSON backup');
          }
        });
      });
    }

    const importInp = document.getElementById('import-json-input');
    if (importInp) {
      importInp.addEventListener('change', (e) => {
        const file = e.target.files?.[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => {
          try {
            const parsed = JSON.parse(String(reader.result || '{}'));
            const incoming = Array.isArray(parsed.sessions) ? parsed.sessions : (Array.isArray(parsed) ? parsed : []);
            const existingIds = new Set(state.sessions.map((x) => x.id));
            let added = 0;
            for (const item of incoming) {
              if (item && item.worksheetId && !existingIds.has(item.id)) {
                state.sessions.push(item);
                added++;
              }
            }
            saveSessionsDual(state.sessions);
            renderApp();
            showToast(`Imported ${added} session${added === 1 ? '' : 's'} onto this device`);
          } catch {
            showToast('Could not read JSON backup file');
          }
        };
        reader.readAsText(file);
      });
    }
  }
}

// Close studio overflow menu when clicking outside
document.addEventListener('click', (e) => {
  if (state.showMoreMenu && !e.target.closest('.more-menu-wrap')) {
    state.showMoreMenu = false;
    renderApp();
  }
});

// Keyboard shortcut: Ctrl/Cmd + S saves locally when in studio
window.addEventListener('keydown', (e) => {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 's' && state.view === 'studio') {
    e.preventDefault();
    persistCurrentSession(false);
  }
});

// Register iOS lifecycle listeners (pagehide flush + App-Switcher Privacy Curtain + virtual keyboard)
attachIosLifecycleListeners({
  onFlushSave: flushPendingSaveSync,
  onVisibilityChange(hidden) {
    const curtain = document.getElementById('privacy-curtain');
    if (curtain && state.privacy.curtainEnabled) {
      curtain.hidden = !hidden;
    }
    if (hidden && state.privacy.pinHash) {
      state.isLocked = true;
      state.pinBuffer = '';
    } else if (!hidden && state.isLocked) {
      renderApp();
    }
  }
});

// Smoothly adapt Studio layout when rotating iPhone 17 Pro Max between Portrait (440pt) and Landscape (956pt)
if (typeof window.matchMedia === 'function') {
  const wideQuery = window.matchMedia('(min-width: 820px)');
  const onWidthCross = (e) => {
    if (state.view !== 'studio' || state.studioMode === 'preview') return;
    const targetMode = e.matches ? 'split' : 'prompts';
    if (state.studioMode !== targetMode) {
      state.studioMode = targetMode;
      renderApp();
    }
  };
  if (typeof wideQuery.addEventListener === 'function') {
    wideQuery.addEventListener('change', onWidthCross);
  }
}

// Recompute wrapped textarea heights cleanly when rotating between Portrait and Landscape
let resizeTaTimer = null;
window.addEventListener('resize', () => {
  clearTimeout(resizeTaTimer);
  resizeTaTimer = setTimeout(() => autoResizeAllTextareas(document), 120);
});

// Boot: theme sync, offline Service Worker, persistent storage request, IndexedDB hydration
applyTheme();
registerOfflineServiceWorker();
requestPersistentStorage();
renderApp();

reconcileSessionsWithIdb(state.sessions).then((merged) => {
  if (merged) {
    state.sessions = merged;
    updateSavedCountBadges();
    if (state.view === 'saved') renderApp();
  }
});
