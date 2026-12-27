/**
 * Trackenza — Activity Repository Tests (CRUD, zero steps, negative rejection)
 */
import {
  createActivityEntry,
  getActivityEntriesByDate,
  updateActivityEntry,
  deleteActivityEntry,
} from '../../assets/js/database/repositories/activity.js';

export async function runActivityTests() {
  const results = [];
  const assert = (name, cond, detail = '') => results.push({ name, pass: Boolean(cond), detail });
  const testDate = '2026-12-27';

  // Zero steps allowed
  const created = await createActivityEntry({ steps: 0, activityType: 'walking', date: testDate });
  assert('Create activity entry with 0 steps', created.steps === 0);

  // Update
  const updated = await updateActivityEntry({ ...created, steps: 9500 });
  assert('Update activity steps preserves id/createdAt', updated.id === created.id && updated.createdAt === created.createdAt && updated.steps === 9500);

  // Reject negative steps
  let negRejected = false;
  try {
    await createActivityEntry({ steps: -100, activityType: 'walking', date: testDate });
  } catch (e) {
    negRejected = e.code === 'VALIDATION_ERROR';
  }
  assert('Reject negative steps', negRejected);

  const byDate = await getActivityEntriesByDate(testDate);
  assert('Retrieve activity by date', byDate.some((r) => r.id === created.id));

  await deleteActivityEntry(created.id);
  return results;
}
