/**
 * Trackenza — Iteration 01, Task 03 (Patched)
 * Versioned IndexedDB schema definition.
 */
export const DB_NAME = 'trackenza_db';
export const DB_VERSION = 1;

export const STORES = Object.freeze({
  FOOD_ENTRIES: 'foodEntries',
  HYDRATION_ENTRIES: 'hydrationEntries',
  ACTIVITY_ENTRIES: 'activityEntries',
  SETTINGS: 'settings',
});

export const STORE_SCHEMAS = Object.freeze([
  {
    name: STORES.FOOD_ENTRIES,
    keyPath: 'id',
    indexes: [{ name: 'by_date', keyPath: 'date', options: { unique: false } }],
  },
  {
    name: STORES.HYDRATION_ENTRIES,
    keyPath: 'id',
    indexes: [{ name: 'by_date', keyPath: 'date', options: { unique: false } }],
  },
  {
    name: STORES.ACTIVITY_ENTRIES,
    keyPath: 'id',
    indexes: [{ name: 'by_date', keyPath: 'date', options: { unique: false } }],
  },
  {
    name: STORES.SETTINGS,
    keyPath: 'key',
    indexes: [],
  },
]);

/**
 * Apply schema upgrades safely without deleting existing user stores.
 * Checks and creates missing indexes independently on both new and existing stores.
 * @param {IDBDatabase} db
 * @param {IDBTransaction | null} [upgradeTransaction]
 */
export function applySchema(db, upgradeTransaction = null) {
  for (const def of STORE_SCHEMAS) {
    const store = db.objectStoreNames.contains(def.name)
      ? upgradeTransaction?.objectStore(def.name)
      : db.createObjectStore(def.name, { keyPath: def.keyPath });

    if (!store) continue;

    for (const idx of def.indexes) {
      if (!store.indexNames.contains(idx.name)) {
        store.createIndex(idx.name, idx.keyPath, idx.options);
      }
    }
  }
}
