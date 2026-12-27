/**
 * Trackenza — Database & Schema Tests (Browser ES Module)
 */
import { initDatabase, withTransaction } from '../../assets/js/database/db.js';
import { STORES, STORE_SCHEMAS, applySchema } from '../../assets/js/database/schema.js';

export async function runDbTests() {
  const results = [];
  const assert = (name, cond, detail = '') => results.push({ name, pass: Boolean(cond), detail });

  const db = await initDatabase();
  assert('Database opens', Boolean(db));

  for (const def of STORE_SCHEMAS) {
    assert(`Object store exists: ${def.name}`, db.objectStoreNames.contains(def.name));
  }

  // Verify indexes exist via readonly transaction
  await withTransaction(STORES.FOOD_ENTRIES, 'readonly', (tx) => {
    assert('foodEntries has by_date index', tx.objectStore(STORES.FOOD_ENTRIES).indexNames.contains('by_date'));
  });
  await withTransaction(STORES.HYDRATION_ENTRIES, 'readonly', (tx) => {
    assert('hydrationEntries has by_date index', tx.objectStore(STORES.HYDRATION_ENTRIES).indexNames.contains('by_date'));
  });
  await withTransaction(STORES.ACTIVITY_ENTRIES, 'readonly', (tx) => {
    assert('activityEntries has by_date index', tx.objectStore(STORES.ACTIVITY_ENTRIES).indexNames.contains('by_date'));
  });

  // Verify applySchema adds missing indexes to an existing store (mocked)
  const createdIndexes = [];
  const mockStore = {
    indexNames: { contains: () => false },
    createIndex: (name) => createdIndexes.push(name),
  };
  const mockDb = {
    objectStoreNames: { contains: () => true },
    createObjectStore: () => { throw new Error('Should not recreate existing store'); },
  };
  const mockTx = { objectStore: () => mockStore };
  applySchema(mockDb, mockTx);
  assert('applySchema adds missing indexes on existing stores', createdIndexes.length === 3);

  return results;
}
