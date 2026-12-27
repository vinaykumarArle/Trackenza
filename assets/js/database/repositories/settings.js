/**
 * Trackenza — Iteration 01, Task 03
 * Settings repository (key/value CRUD + reset).
 */
import { STORES } from '../schema.js';
import { withTransaction } from '../db.js';
import { StorageError, STORAGE_ERROR_CODES } from '../../errors.js';
import { validateString } from '../../validation.js';

export async function getSetting(key) {
  const check = validateString(key, { required: true, minLength: 1, maxLength: 80, fieldName: 'Setting key' });
  if (!check.valid) throw new StorageError(STORAGE_ERROR_CODES.VALIDATION_ERROR, check.error);

  return withTransaction(STORES.SETTINGS, 'readonly', (tx) => {
    return new Promise((resolve, reject) => {
      const req = tx.objectStore(STORES.SETTINGS).get(check.value);
      req.onsuccess = () => resolve(req.result ? req.result.value : null);
      req.onerror = () => reject(req.error);
    });
  });
}

export async function setSetting(key, value) {
  const check = validateString(key, { required: true, minLength: 1, maxLength: 80, fieldName: 'Setting key' });
  if (!check.valid) throw new StorageError(STORAGE_ERROR_CODES.VALIDATION_ERROR, check.error);

  const record = { key: check.value, value, updatedAt: Date.now() };
  await withTransaction(STORES.SETTINGS, 'readwrite', (tx) => {
    tx.objectStore(STORES.SETTINGS).put(record);
  });
  return record;
}

export async function getAllSettings() {
  return withTransaction(STORES.SETTINGS, 'readonly', (tx) => {
    return new Promise((resolve, reject) => {
      const req = tx.objectStore(STORES.SETTINGS).getAll();
      req.onsuccess = () => resolve(req.result || []);
      req.onerror = () => reject(req.error);
    });
  });
}

export async function removeSetting(key) {
  const check = validateString(key, { required: true, minLength: 1, maxLength: 80, fieldName: 'Setting key' });
  if (!check.valid) throw new StorageError(STORAGE_ERROR_CODES.VALIDATION_ERROR, check.error);

  await withTransaction(STORES.SETTINGS, 'readwrite', (tx) => {
    tx.objectStore(STORES.SETTINGS).delete(check.value);
  });
  return { deleted: true, key: check.value };
}

export async function resetSettings() {
  await withTransaction(STORES.SETTINGS, 'readwrite', (tx) => {
    tx.objectStore(STORES.SETTINGS).clear();
  });
  return { reset: true };
}
