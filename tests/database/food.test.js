/**
 * Trackenza — Food Repository Tests (CRUD, validation, duplicate ID, missing record)
 */
import {
  createFoodEntry,
  getFoodEntryById,
  getFoodEntriesByDate,
  updateFoodEntry,
  deleteFoodEntry,
} from '../../assets/js/database/repositories/food.js';

export async function runFoodTests() {
  const results = [];
  const assert = (name, cond, detail = '') => results.push({ name, pass: Boolean(cond), detail });
  const testDate = '2026-12-27';

  // Create
  const created = await createFoodEntry({
    name: 'Boiled Egg',
    quantity: 2,
    unit: 'piece',
    calories: 155,
    protein: 12.6,
    carbs: 1.1,
    fat: 10.6,
    fiber: 0,
    date: testDate,
  });
  assert('Create food entry', Boolean(created.id));

  // Duplicate ID rejection
  let dupRejected = false;
  try {
    await createFoodEntry({ ...created });
  } catch (e) {
    dupRejected = e.code === 'DUPLICATE_ID';
  }
  assert('Reject duplicate food ID', dupRejected);

  // Read by ID & date
  const fetched = await getFoodEntryById(created.id);
  assert('Get food by ID', fetched && fetched.name === 'Boiled Egg');
  const byDate = await getFoodEntriesByDate(testDate);
  assert('Get food by date includes entry', byDate.some((r) => r.id === created.id));

  // Update
  const updated = await updateFoodEntry({ ...created, quantity: 3, calories: 232 });
  assert('Update food preserves id and createdAt', updated.id === created.id && updated.createdAt === created.createdAt && updated.quantity === 3);

  // Update missing record
  let missingRejected = false;
  try {
    await updateFoodEntry({ ...created, id: 'nonexistent_food_id' });
  } catch (e) {
    missingRejected = e.code === 'NOT_FOUND';
  }
  assert('Reject update on missing food record', missingRejected);

  // Invalid negative macro
  let invalidRejected = false;
  try {
    await createFoodEntry({ ...created, id: 'bad_food_1', calories: -10 });
  } catch (e) {
    invalidRejected = e.code === 'VALIDATION_ERROR';
  }
  assert('Reject negative calories', invalidRejected);

  // Delete & delete missing
  const del = await deleteFoodEntry(created.id);
  assert('Delete food entry', del.deleted === true);
  const delMissing = await deleteFoodEntry(created.id);
  assert('Delete missing food entry returns false safely', delMissing.deleted === false);

  return results;
}
