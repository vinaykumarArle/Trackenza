/**
 * Trackenza — Iteration 01, Task 03 (Patched)
 * Single Application Entry Point with safe IndexedDB startup & retry support.
 */
import { APP_CONFIG } from './config.js';
import { initEvents } from './events.js';
import { initNavigation, setDashboardState } from './ui/navigation.js';
import { initDatabase } from './database/db.js';

let uiInitialized = false;
let dbReady = false;
let startupPromise = null;

function removeStorageBanner() {
  const existing = document.getElementById('storageStatusBanner');
  if (existing) existing.remove();
}

function showStorageBanner(message) {
  const main = document.getElementById('mainContent');
  if (!main) return;
  removeStorageBanner();

  const box = document.createElement('div');
  box.id = 'storageStatusBanner';
  box.className = 'state-panel state-panel--error';
  box.setAttribute('role', 'alert');
  box.style.marginBottom = '1rem';

  const title = document.createElement('p');
  title.className = 'state-title';
  title.textContent = 'Local storage issue';

  const desc = document.createElement('p');
  desc.className = 'state-desc';
  desc.textContent = message;

  const retryBtn = document.createElement('button');
  retryBtn.type = 'button';
  retryBtn.className = 'btn btn--ghost';
  retryBtn.textContent = 'Retry storage connection';
  retryBtn.addEventListener('click', () => {
    startApp({ retry: true });
  }, { once: true });

  box.append(title, desc, retryBtn);
  main.prepend(box);
}

/**
 * Initialize UI once and initialize IndexedDB with retry support on failure.
 * @param {{ retry?: boolean }} [options]
 * @returns {Promise<boolean>}
 */
export async function startApp(options = {}) {
  if (dbReady && !options.retry) return true;
  if (startupPromise) return startupPromise;

  if (!uiInitialized) {
    uiInitialized = true;
    initEvents();
    initNavigation(window.location.hash);

    window.addEventListener('trackenza:db-versionchange', (event) => {
      dbReady = false;
      showStorageBanner(event.detail?.message || 'Database updated in another tab. Reload to continue.');
    });
  }

  startupPromise = (async () => {
    try {
      await initDatabase();
      dbReady = true;
      removeStorageBanner();
      setDashboardState('empty');
      return true;
    } catch (err) {
      dbReady = false;
      console.error(`[${APP_CONFIG.name}] Startup/DB error:`, err);
      setDashboardState('error');
      showStorageBanner(err?.message || 'Trackenza could not initialize local storage. Please reload or check browser settings.');
      return false;
    } finally {
      startupPromise = null;
    }
  })();

  return startupPromise;
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => startApp(), { once: true });
} else {
  startApp();
}
