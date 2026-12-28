// iOS / Mobile Platform Resilience Layer
// Handles: Dual localStorage + IndexedDB persistence, native iOS Share Sheet file export,
// 120s Blob URL retention, Service Worker registration, visualViewport keyboard tracking,
// pagehide synchronous autosave flush, App-Switcher Privacy Curtain, and local 4-digit PIN lock.

export const STORAGE_KEY = 'mom_local_cbt_sessions_v1';
export const THEME_KEY = 'mom_local_cbt_theme_v1';
export const PRIVACY_KEY = 'mom_local_cbt_privacy_v1';
export const INSTALL_DISMISS_KEY = 'mom_ios_install_dismissed_v1';

const IDB_NAME = 'mom_local_cbt_db_v1';
const IDB_STORE = 'kv';

// Safe localStorage wrapper (gracefully degrades to memory if sandboxed)
const memoryStore = {};
export const safeStorage = {
  get(key) {
    try { return window.localStorage.getItem(key); } catch { return memoryStore[key] || null; }
  },
  set(key, val) {
    try { window.localStorage.setItem(key, val); } catch { memoryStore[key] = val; }
  }
};

// --- Platform Detection ---
export function isIOSDevice() {
  if (typeof navigator === 'undefined') return false;
  const ua = navigator.userAgent || '';
  const touchMac = navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1;
  return /iPad|iPhone|iPod/.test(ua) || touchMac;
}

export function isStandalonePWA() {
  if (typeof window === 'undefined') return false;
  return Boolean(
    window.navigator.standalone === true ||
    window.matchMedia?.('(display-mode: standalone)')?.matches
  );
}

export function isTouchDevice() {
  if (typeof window === 'undefined') return false;
  return Boolean(
    window.matchMedia?.('(pointer: coarse)')?.matches ||
    (navigator.maxTouchPoints || 0) > 0
  );
}

export function canNativeShareFile(mimeType = 'application/pdf') {
  try {
    if (typeof navigator === 'undefined' || typeof navigator.share !== 'function' || typeof navigator.canShare !== 'function') {
      return false;
    }
    const probe = new File([new Uint8Array([37, 80, 68, 70])], 'probe.pdf', { type: mimeType });
    return navigator.canShare({ files: [probe] });
  } catch {
    return false;
  }
}

export function shouldShowIosInstallHint() {
  if (!isIOSDevice() || isStandalonePWA()) return false;
  return safeStorage.get(INSTALL_DISMISS_KEY) !== '1';
}

export function dismissIosInstallHint() {
  safeStorage.set(INSTALL_DISMISS_KEY, '1');
}

// --- Dual Persistence (localStorage + IndexedDB mirror) ---
function openIdb() {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') { reject(new Error('no-idb')); return; }
    try {
      const req = indexedDB.open(IDB_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(IDB_STORE)) {
          db.createObjectStore(IDB_STORE);
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    } catch (err) {
      reject(err);
    }
  });
}

async function idbGet(key) {
  try {
    const db = await openIdb();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(IDB_STORE, 'readonly');
      const req = tx.objectStore(IDB_STORE).get(key);
      req.onsuccess = () => resolve(req.result ?? null);
      req.onerror = () => reject(req.error);
    });
  } catch {
    return null;
  }
}

async function idbSet(key, val) {
  try {
    const db = await openIdb();
    await new Promise((resolve, reject) => {
      const tx = db.transaction(IDB_STORE, 'readwrite');
      tx.objectStore(IDB_STORE).put(val, key);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    // Ignore silently when IndexedDB is unavailable (e.g. restricted sandbox)
  }
}

export function loadSessionsSync() {
  try {
    const raw = safeStorage.get(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveSessionsDual(list) {
  const serialized = JSON.stringify(list);
  safeStorage.set(STORAGE_KEY, serialized);
  // Mirror asynchronously to IndexedDB for stronger iOS durability
  idbSet(STORAGE_KEY, list);
}

export async function reconcileSessionsWithIdb(currentSessions) {
  const idbList = await idbGet(STORAGE_KEY);
  if (!Array.isArray(idbList) || idbList.length === 0) {
    if (currentSessions.length > 0) idbSet(STORAGE_KEY, currentSessions);
    return null;
  }
  // Merge by session id keeping most recently updated copy
  const byId = new Map();
  for (const s of currentSessions) {
    if (s && s.id) byId.set(s.id, s);
  }
  let changed = false;
  for (const s of idbList) {
    if (!s || !s.id) continue;
    const existing = byId.get(s.id);
    if (!existing) {
      byId.set(s.id, s);
      changed = true;
    } else if (new Date(s.updatedAt || 0) > new Date(existing.updatedAt || 0)) {
      byId.set(s.id, s);
      changed = true;
    }
  }
  if (!changed) return null;
  const merged = Array.from(byId.values()).sort(
    (a, b) => new Date(b.updatedAt || 0) - new Date(a.updatedAt || 0)
  );
  safeStorage.set(STORAGE_KEY, JSON.stringify(merged));
  return merged;
}

export function requestPersistentStorage() {
  try {
    if (navigator.storage && typeof navigator.storage.persist === 'function') {
      navigator.storage.persist().catch(() => {});
    }
  } catch {
    // Ignore
  }
}

// --- Native iOS Share Sheet + Safe Long-Lived Blob Download ---
// IMPORTANT: Must be invoked synchronously inside the user's click/tap gesture so iOS WebKit
// permits navigator.share({ files }) without throwing NotAllowedError.
export function exportFileCrossPlatform(bytes, mimeType, filename, { title, onResult } = {}) {
  const file = typeof File !== 'undefined'
    ? new File([bytes], filename, { type: mimeType })
    : null;

  const canShare = Boolean(
    file &&
    typeof navigator !== 'undefined' &&
    typeof navigator.share === 'function' &&
    typeof navigator.canShare === 'function' &&
    (() => { try { return navigator.canShare({ files: [file] }); } catch { return false; } })()
  );

  // Use native Share Sheet on touch/iOS devices (or standalone PWA) where it integrates with Apple Files / iCloud / AirDrop
  if (canShare && (isIOSDevice() || isStandalonePWA() || isTouchDevice())) {
    navigator.share({
      files: [file],
      title: title || filename
    }).then(() => {
      onResult?.('shared', filename);
    }).catch((err) => {
      if (err && err.name === 'AbortError') {
        // User intentionally dismissed the Share Sheet — do NOT trigger a duplicate download
        onResult?.('cancelled', filename);
        return;
      }
      // Fallback to Blob download if Web Share rejects this MIME or fails
      triggerLongLivedDownload(bytes, mimeType, filename);
      onResult?.('downloaded', filename);
    });
    return;
  }

  triggerLongLivedDownload(bytes, mimeType, filename);
  onResult?.('downloaded', filename);
}

export function triggerLongLivedDownload(bytes, mimeType, filename) {
  const blob = new Blob([bytes], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.rel = 'noopener';
  // On standalone iOS PWA where <a download> might otherwise navigate away from app shell:
  if (isStandalonePWA()) {
    a.target = '_blank';
  }
  document.body.appendChild(a);
  a.click();
  setTimeout(() => {
    a.remove();
  }, 100);
  // Keep Blob URL alive for 2 full minutes so iOS Safari's "Do you want to download?" sheet never expires!
  setTimeout(() => {
    URL.revokeObjectURL(url);
  }, 120000);
}

// --- Dynamic iOS Status Bar / Theme Color ---
export function getInitialTheme() {
  const saved = safeStorage.get(THEME_KEY);
  if (saved === 'light' || saved === 'dark') return saved;
  try {
    if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
      return 'dark';
    }
  } catch {
    // Ignore
  }
  return 'light';
}

export function syncThemeColorMeta(theme) {
  const color = theme === 'dark' ? '#15181C' : '#F6F3EC';
  const existing = Array.from(document.querySelectorAll('meta[name="theme-color"]'));
  existing.forEach((m, i) => {
    if (i > 0) m.remove();
  });
  let meta = existing[0];
  if (!meta) {
    meta = document.createElement('meta');
    meta.name = 'theme-color';
    document.head.appendChild(meta);
  }
  meta.removeAttribute('media');
  meta.setAttribute('content', color);
}

// --- Privacy Shield & Local 4-Digit PIN Lock ---
export function loadPrivacySettings() {
  try {
    const raw = safeStorage.get(PRIVACY_KEY);
    const p = raw ? JSON.parse(raw) : {};
    return {
      curtainEnabled: Boolean(p.curtainEnabled),
      pinHash: typeof p.pinHash === 'string' && p.pinHash ? p.pinHash : ''
    };
  } catch {
    return { curtainEnabled: false, pinHash: '' };
  }
}

export function savePrivacySettings(settings) {
  safeStorage.set(PRIVACY_KEY, JSON.stringify({
    curtainEnabled: Boolean(settings.curtainEnabled),
    pinHash: settings.pinHash || ''
  }));
}

export async function hashPinLocal(pin) {
  const salted = `mom-cbt-local-pin-v1::${String(pin)}`;
  try {
    if (window.crypto && window.crypto.subtle) {
      const buf = new TextEncoder().encode(salted);
      const digest = await window.crypto.subtle.digest('SHA-256', buf);
      return Array.from(new Uint8Array(digest)).map((b) => b.toString(16).padStart(2, '0')).join('');
    }
  } catch {
    // Fallback for file:// origins without crypto.subtle
  }
  let h1 = 0x811c9dc5;
  let h2 = 0x9e3779b9;
  for (let i = 0; i < salted.length; i++) {
    const c = salted.charCodeAt(i);
    h1 = Math.imul(h1 ^ c, 0x01000193) >>> 0;
    h2 = Math.imul(h2 ^ (c + i), 0x85ebca6b) >>> 0;
  }
  return `fnv-${h1.toString(16).padStart(8, '0')}${h2.toString(16).padStart(8, '0')}`;
}

// --- Service Worker & iOS Lifecycle Hooks ---
export function registerOfflineServiceWorker() {
  try {
    if (!('serviceWorker' in navigator)) return;
    if (window.location.protocol !== 'http:' && window.location.protocol !== 'https:') return;
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    });
  } catch {
    // Ignore on file:// or sandboxed frames
  }
}

export function attachIosLifecycleListeners({ onFlushSave, onVisibilityChange }) {
  // iOS suspends Safari immediately on app-switch and skips beforeunload; flush synchronously on pagehide & hidden!
  window.addEventListener('pagehide', () => {
    onFlushSave?.();
  });

  document.addEventListener('visibilitychange', () => {
    const hidden = document.visibilityState === 'hidden';
    if (hidden) onFlushSave?.();
    onVisibilityChange?.(hidden);
  });

  // Detect iOS virtual keyboard via visualViewport so bottom tab bar hides cleanly while typing
  if (window.visualViewport) {
    const checkKeyboard = () => {
      const active = document.activeElement;
      const isEditable = active && (active.tagName === 'INPUT' || active.tagName === 'TEXTAREA');
      const shrunk = window.visualViewport.height < window.innerHeight * 0.78;
      document.body.classList.toggle('keyboard-open', Boolean(isEditable && shrunk));
    };
    window.visualViewport.addEventListener('resize', checkKeyboard);
    document.addEventListener('focusin', () => setTimeout(checkKeyboard, 120));
    document.addEventListener('focusout', () => {
      setTimeout(() => document.body.classList.remove('keyboard-open'), 100);
    });
  }
}

// Auto-grow textarea utility (ensures ALL wrapped lines are immediately visible with zero clipping)
export function autoResizeTextarea(el) {
  if (!el || el.tagName !== 'TEXTAREA') return;
  const cs = window.getComputedStyle(el);
  const borderV = (parseFloat(cs.borderTopWidth) || 0) + (parseFloat(cs.borderBottomWidth) || 0);
  el.style.height = 'auto';
  const minH = el.classList.contains('session-title-input') ? 38
    : el.classList.contains('single-wrap') ? 46
    : el.classList.contains('compact') ? 68
    : 92;
  const needed = el.scrollHeight > 0 ? (el.scrollHeight + borderV + 2) : minH;
  el.style.height = Math.max(minH, needed) + 'px';
}

export function autoResizeAllTextareas(root = document) {
  const run = () => {
    root.querySelectorAll('textarea').forEach((ta) => autoResizeTextarea(ta));
  };
  run();
  if (typeof requestAnimationFrame === 'function') {
    requestAnimationFrame(run);
  }
}
