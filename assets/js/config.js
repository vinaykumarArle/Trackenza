/**
 * Trackenza — Iteration 01, Task 03
 * Shared, stable application configuration.
 */
export const APP_CONFIG = Object.freeze({
  name: 'Trackenza',
  version: '0.1.0-iter01-task03',
  defaultView: 'dashboard',
  defaultDemoState: 'empty',
  views: Object.freeze(['dashboard', 'food', 'badges', 'settings']),
  demoStates: Object.freeze(['empty', 'loading', 'error']),
  db: Object.freeze({
    name: 'trackenza_db',
    version: 1,
  }),
  selectors: Object.freeze({
    viewSections: '.view-section',
    navTargets: '[data-nav-target]',
    demoStateButtons: '[data-demo-state]',
    demoStatePanels: '[data-state-panel]',
    dialog: '#shellDialog',
    dialogOpenTriggers: '[data-open-dialog]',
    dialogCloseTriggers: '[data-close-dialog]',
  }),
  date: Object.freeze({
    isoFormat: 'YYYY-MM-DD',
    defaultLocale: 'en-IN',
  }),
});

export function resolveView(viewId) {
  return APP_CONFIG.views.includes(viewId) ? viewId : APP_CONFIG.defaultView;
}

export function resolveDemoState(stateId) {
  return APP_CONFIG.demoStates.includes(stateId) ? stateId : APP_CONFIG.defaultDemoState;
}
