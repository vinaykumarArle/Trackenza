/**
 * Trackenza Iteration 01 — Task 01
 * Accessible View Navigation (Touch + Keyboard, Single-Bind Safe)
 */

const VALID_VIEWS = new Set(['dashboard', 'food', 'badges', 'settings']);
let initialized = false;

/**
 * Switch the active application view.
 * @param {string} viewId
 * @param {{ focusHeading?: boolean }} [options]
 */
export function navigateTo(viewId, options = {}) {
  const targetView = VALID_VIEWS.has(viewId) ? viewId : 'dashboard';

  document.querySelectorAll('.view-section').forEach((section) => {
    const isActive = section.dataset.view === targetView;
    section.classList.toggle('is-active', isActive);
    section.hidden = !isActive;
  });

  document.querySelectorAll('[data-nav-target]').forEach((btn) => {
    const isActive = btn.dataset.navTarget === targetView;
    if (isActive) {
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

  if (window.location.hash !== `#${targetView}`) {
    history.replaceState(null, '', `#${targetView}`);
  }
}

/**
 * Initialize navigation listeners once.
 */
export function initNavigation() {
  if (initialized) return;
  initialized = true;

  const navLinks = Array.from(document.querySelectorAll('[data-nav-target]'));

  navLinks.forEach((btn, idx) => {
    btn.addEventListener('click', () => {
      navigateTo(btn.dataset.navTarget, { focusHeading: true });
    });

    btn.addEventListener('keydown', (event) => {
      if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
        event.preventDefault();
        const next = navLinks[(idx + 1) % navLinks.length];
        next.focus();
      } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
        event.preventDefault();
        const prev = navLinks[(idx - 1 + navLinks.length) % navLinks.length];
        prev.focus();
      }
    });
  });

  // Quick-view state preview controls on Dashboard (Task 01 QA only)
  document.querySelectorAll('[data-demo-state]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const targetState = btn.dataset.demoState;
      document.querySelectorAll('[data-state-panel]').forEach((panel) => {
        panel.hidden = panel.dataset.statePanel !== targetState;
      });
    });
  });

  // Accessible modal open/close triggers
  const dialog = document.getElementById('shellDialog');
  document.querySelectorAll('[data-open-dialog]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (dialog && typeof dialog.showModal === 'function') {
        dialog.showModal();
      }
    });
  });
  document.querySelectorAll('[data-close-dialog]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (dialog && dialog.open) {
        dialog.close();
      }
    });
  });

  const initialHash = window.location.hash.replace('#', '');
  navigateTo(initialHash || 'dashboard');
}

initNavigation();
