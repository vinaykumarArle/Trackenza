/**
 * Trackenza — Settings Repository Tests (set/get/remove/reset)
 */
import {
  getSetting,
  setSetting,
  getAllSettings,
  removeSetting,
} from '../../assets/js/database/repositories/settings.js';

export async function runSettingsTests() {
  const results = [];
  const assert = (name, cond, detail = '') => results.push({ name, pass: Boolean(cond), detail });

  await setSetting('preferredUnits', 'metric');
  const val = await getSetting('preferredUnits');
  assert('Set and get setting', val === 'metric');

  const all = await getAllSettings();
  assert('getAllSettings returns saved key', all.some((s) => s.key === 'preferredUnits'));

  let invalidKeyRejected = false;
  try {
    await setSetting('   ', 'value');
  } catch (e) {
    invalidKeyRejected = e.code === 'VALIDATION_ERROR';
  }
  assert('Reject blank setting key', invalidKeyRejected);

  await removeSetting('preferredUnits');
  const after = await getSetting('preferredUnits');
  assert('removeSetting deletes key', after === null);

  return results;
}
