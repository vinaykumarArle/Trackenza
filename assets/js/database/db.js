/**
 * Trackenza — Iteration 01, Task 03
 * Promise-based IndexedDB connection manager and atomic transaction helper.
 */
import { DB_NAME, DB_VERSION, applySchema } from './schema.js';
import { StorageError, STORAGE_ERROR_CODES, mapDatabaseError } from '../errors.js';

let dbPromise = null;
let activeDb = null;

export function isIndexedDBAvailable() {
  return typeof indexedDB !== 'undefined' && indexedDB !== null;
}

/**
 * Open and initialize trackenza_db once per session.
 * @returns {Promise<IDBDatabase>}
 */
export function initDatabase() {
  if (dbPromise) return dbPromise;

  dbPromise = new Promise((resolve, reject) => {
    if (!isIndexedDBAvailable()) {
      dbPromise = null;
      reject(
        new StorageError(
          STORAGE_ERROR_CODES.STORAGE_UNAVAILABLE,
          'IndexedDB is not supported or is disabled in this browser.'
        )
      );
      return;
    }

    let settled = false;
    let request;
    try {
      request = indexedDB.open(DB_NAME, DB_VERSION);
    } catch (err) {
      dbPromise = null;
      reject(mapDatabaseError(err, 'Failed to open local database.'));
      return;
    }

    request.onupgradeneeded = (event) => {
      try {
        applySchema(event.target.result, event.target.transaction);
      } catch (err) {
        if (!settled) {
          settled = true;
          dbPromise = null;
          reject(mapDatabaseError(err, 'Failed to create or upgrade database schema.'));
        }
      }
    };

    request.onblocked = () => {
      if (!settled) {
        settled = true;
        dbPromise = null;
        reject(
          new StorageError(
            STORAGE_ERROR_CODES.DB_BLOCKED,
            'Database upgrade is blocked by another open Trackenza tab. Close other tabs and reload.'
          )
        );
      }
    };

    request.onerror = () => {
      if (!settled) {
        settled = true;
        dbPromise = null;
        reject(mapDatabaseError(request.error, 'Could not open local database.'));
      }
    };

    request.onsuccess = () => {
      if (settled) {
        request.result.close();
        return;
      }
      settled = true;
      activeDb = request.result;

      activeDb.onversionchange = () => {
        activeDb.close();
        activeDb = null;
        dbPromise = null;
        window.dispatchEvent(
          new CustomEvent('trackenza:db-versionchange', {
            detail: { message: 'Database version changed in another tab. Please reload.' },
          })
        );
      };

      resolve(activeDb);
    };
  });

  return dbPromise;
}

/**
 * Run an atomic IndexedDB transaction.
 * Resolves only after transaction.oncomplete fires.
 * @template T
 * @param {string | string[]} storeNames
 * @param {'readonly' | 'readwrite'} mode
 * @param {(tx: IDBTransaction) => T | Promise<T>} callback
 * @returns {Promise<T>}
 */
export async function withTransaction(storeNames, mode, callback) {
  const db = await initDatabase();
  const names = Array.isArray(storeNames) ? storeNames : [storeNames];

  return new Promise((resolve, reject) => {
    let tx;
    let callbackResult;
    let callbackError = null;

    try {
      tx = db.transaction(names, mode);
    } catch (err) {
      reject(mapDatabaseError(err, 'Failed to start database transaction.'));
      return;
    }

    tx.oncomplete = () => {
      if (callbackError) {
        reject(mapDatabaseError(callbackError));
      } else {
        resolve(callbackResult);
      }
    };

    tx.onabort = () => {
      reject(
        mapDatabaseError(
          callbackError || tx.error,
          'Database transaction was aborted; no changes were saved.'
        )
      );
    };

    tx.onerror = () => {
      reject(mapDatabaseError(tx.error, 'Database transaction failed.'));
    };

    try {
      callbackResult = callback(tx);
    } catch (err) {
      callbackError = err;
      try {
        tx.abort();
      } catch {
        // Ignore abort errors if already inactive
      }
    }
  });
}

/**
 * Generate a stable unique identifier for new records.
 * @param {string} prefix
 * @returns {string}
 */
export function generateId(prefix = 'rec') {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}_${crypto.randomUUID()}`;
  }
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 10)}`;
}
