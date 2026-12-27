/**
 * Trackenza — Iteration 01, Task 02.3
 * Central Event Delegation (Single-Bind Safe)
 */
import { APP_CONFIG } from './config.js';
import { navigateTo, setDashboardState } from './ui/navigation.js';

let eventsInitialized = false;

function handleDelegatedClick(event) {
  const target = event.target instanceof Element ? event.target : null;
  if (!target) return;

  const navBtn = target.closest(APP_CONFIG.selectors.navTargets);
  if (navBtn) {
    navigateTo(navBtn.dataset.navTarget, { focusHeading: true });
    return;
  }

  const demoBtn = target.closest(APP_CONFIG.selectors.demoStateButtons);
  if (demoBtn) {
    setDashboardState(demoBtn.dataset.demoState);
    return;
  }

  if (target.closest(APP_CONFIG.selectors.dialogOpenTriggers)) {
    const dialog = document.querySelector(APP_CONFIG.selectors.dialog);
    if (dialog && typeof dialog.showModal === 'function' && !dialog.open) {
      dialog.showModal();
    }
    return;
  }

  if (target.closest(APP_CONFIG.selectors.dialogCloseTriggers)) {
    const dialog = document.querySelector(APP_CONFIG.selectors.dialog);
    if (dialog && dialog.open) {
      dialog.close();
    }
  }
}

export function initEvents() {
  if (eventsInitialized) return false;
  eventsInitialized = true;
  document.addEventListener('click', handleDelegatedClick);
  return true;
}

export function resetEventsForTest() {
  if (eventsInitialized) {
    document.removeEventListener('click', handleDelegatedClick);
    eventsInitialized = false;
  }
}
