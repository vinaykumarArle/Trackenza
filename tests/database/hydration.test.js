/**
 * Trackenza — Hydration Repository Tests (Full CRUD incl. updateHydrationEntry)
 */
import {
  createHydrationEntry,
  getHydrationEntryById,
  getHydrationEntriesByDate,
  updateHydrationEntry,
  deleteHydrationEntry,
} from '../../assets/js/database/repositories/hydration.js';

export async function runHydrationTests() {
  const results = [];
  const assert = (name, cond, detail = '') => results.push({ name, pass: Boolean(cond), detail });
  const testDate = '2026-12-27';

  // Concurrent writes on same date
  const [a, b] = await Promise.all([
    createHydrationEntry({ amount: 250, unit: 'ml', date: testDate }),
    createHydrationEntry({ amount: 500, unit: 'ml', date: testDate }),
  ]);
  assert('Concurrent hydration creates succeed with unique IDs', a.id !== b.id);

  const byDate = await getHydrationEntriesByDate(testDate);
  assert('Both hydration entries retained on same date', byDate.some((r) => r.id === a.id) && byDate.some((r) => r.id === b.id));

  // Update
  const updated = await updateHydrationEntry({ ...a, amount: 350 });
  assert('updateHydrationEntry updates amount and preserves id/createdAt', updated.id === a.id && updated.createdAt === a.createdAt && updated.amount === 350);

  // Reject missing update
  let missingRejected = false;
  try {
    await updateHydrationEntry({ id: 'missing_water', amount: 200, unit: 'ml', date: testDate });
  } catch (e) {
    missingRejected = e.code === 'NOT_FOUND';
  }
  assert('Reject update on missing hydration record', missingRejected);

  // Reject zero / negative amount
  let zeroRejected = false;
  try {
    await createHydrationEntry({ amount: 0, unit: 'ml', date: testDate });
  } catch (e) {
    zeroRejected = e.code === 'VALIDATION_ERROR';
  }
  assert('Reject zero water amount', zeroRejected);

  // Cleanup
  await deleteHydrationEntry(a.id);
  await deleteHydrationEntry(b.id);
  const check = await getHydrationEntryById(a.id);
  assert('Delete hydration entry removes record', check === null);

  return results;
}
