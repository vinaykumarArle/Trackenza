/**
 * Trackenza — Iteration 01, Task 02.2
 * View Navigation & Dashboard State Rendering (No self-initialization)
 */
import { APP_CONFIG, resolveView, resolveDemoState } from '../config.js';

export function navigateTo(viewId, options = {}) {
  const targetView = resolveView(viewId);

  document.querySelectorAll(APP_CONFIG.selectors.viewSections).forEach((section) => {
    const isActive = section.dataset.view === targetView;
    section.classList.toggle('is-active', isActive);
    section.hidden = !isActive;
  });

  document.querySelectorAll(APP_CONFIG.selectors.navTargets).forEach((btn) => {
    if (btn.dataset.navTarget === targetView) {
      btn.setAttribute('aria-current', 'page');
    } else {
      btn.removeAttribute('aria-current');
    }
  });

  const heading = document.querySelector(`[data-view="${targetView}"] h1`);
  if (heading && options.focusHeading) {
    heading.setAttribute('tabindex', '-1');
    heading.focus({ preventScroll: true });
  }

  if (typeof history !== 'undefined' && window.location.hash !== `#${targetView}`) {
    history.replaceState(null, '', `#${targetView}`);
  }

  return targetView;
}

export function setDashboardState(stateId) {
  const nextState = resolveDemoState(stateId);

  document.querySelectorAll(APP_CONFIG.selectors.demoStatePanels).forEach((panel) => {
    const isMatch = panel.dataset.statePanel === nextState;
    panel.hidden = !isMatch;
    panel.setAttribute('aria-hidden', String(!isMatch));
  });

  document.querySelectorAll(APP_CONFIG.selectors.demoStateButtons).forEach((btn) => {
    const isSelected = btn.dataset.demoState === nextState;
    btn.setAttribute('aria-pressed', String(isSelected));
  });

  return nextState;
}

export function initNavigation(initialHash = '') {
  const cleaned = String(initialHash || '').replace(/^#/, '');
  navigateTo(cleaned || APP_CONFIG.defaultView);
  setDashboardState(APP_CONFIG.defaultDemoState);
}
