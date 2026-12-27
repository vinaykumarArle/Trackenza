/**
 * Trackenza — Iteration 01, Task 03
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
 * @param {IDBDatabase} db
 */
export function applySchema(db) {
  for (const def of STORE_SCHEMAS) {
    if (!db.objectStoreNames.contains(def.name)) {
      const store = db.createObjectStore(def.name, { keyPath: def.keyPath });
      for (const idx of def.indexes) {
        if (!store.indexNames.contains(idx.name)) {
          store.createIndex(idx.name, idx.keyPath, idx.options);
        }
      }
    }
  }
}
