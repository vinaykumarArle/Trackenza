/**
 * Trackenza — Iteration 01, Task 03
 * Single Application Entry Point with IndexedDB bootstrap.
 */
import { APP_CONFIG } from './config.js';
import { initEvents } from './events.js';
import { initNavigation, setDashboardState } from './ui/navigation.js';
import { initDatabase } from './database/db.js';

let appStarted = false;

function showStorageBanner(message) {
  const main = document.getElementById('mainContent');
  if (!main) return;
  const existing = document.getElementById('storageStatusBanner');
  if (existing) existing.remove();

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

  box.append(title, desc);
  main.prepend(box);
}

export async function startApp() {
  if (appStarted) return false;
  appStarted = true;

  try {
    initEvents();
    initNavigation(window.location.hash);

    window.addEventListener('trackenza:db-versionchange', (event) => {
      showStorageBanner(event.detail?.message || 'Database updated in another tab. Reload to continue.');
    });

    await initDatabase();
    return true;
  } catch (err) {
    console.error(`[${APP_CONFIG.name}] Startup/DB error:`, err);
    setDashboardState('error');
    showStorageBanner(err?.message || 'Trackenza could not initialize local storage. Please reload or check browser settings.');
    return false;
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', startApp, { once: true });
} else {
  startApp();
}
