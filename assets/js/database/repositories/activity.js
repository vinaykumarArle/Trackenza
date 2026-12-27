/**
 * Trackenza — Iteration 01, Task 03
 * Activity entries repository (CRUD + local-date query).
 */
import { STORES } from '../schema.js';
import { withTransaction, generateId } from '../db.js';
import { StorageError, STORAGE_ERROR_CODES } from '../../errors.js';
import { validatePositiveNumber, validateString } from '../../validation.js';
import { isValidLocalDateString } from '../../utils/date.js';

function validateActivityInput(input, { isUpdate = false } = {}) {
  if (!input || typeof input !== 'object') {
    throw new StorageError(STORAGE_ERROR_CODES.VALIDATION_ERROR, 'Activity entry must be an object.');
  }
  const steps = validatePositiveNumber(input.steps, { fieldName: 'Steps', allowZero: true });
  if (!steps.valid) throw new StorageError(STORAGE_ERROR_CODES.VALIDATION_ERROR, steps.error);

  const activityType = validateString(input.activityType || 'walking', {
    required: true,
    minLength: 1,
    maxLength: 40,
    fieldName: 'Activity type',
  });
  if (!activityType.valid) throw new StorageError(STORAGE_ERROR_CODES.VALIDATION_ERROR, activityType.error);

  if (!isValidLocalDateString(input.date)) {
    throw new StorageError(STORAGE_ERROR_CODES.VALIDATION_ERROR, 'Date must be a valid local YYYY-MM-DD string.');
  }

  if (isUpdate && (!input.id || typeof input.id !== 'string')) {
    throw new StorageError(STORAGE_ERROR_CODES.VALIDATION_ERROR, 'A valid record id is required for updates.');
  }

  return {
    id: input.id ? String(input.id).trim() : generateId('act'),
    steps: Math.round(steps.value),
    activityType: activityType.value,
    date: input.date.trim(),
  };
}

export async function createActivityEntry(input) {
  const clean = validateActivityInput(input, { isUpdate: false });
  const now = Date.now();
  const record = { ...clean, createdAt: now, updatedAt: now };

  await withTransaction(STORES.ACTIVITY_ENTRIES, 'readwrite', (tx) => {
    tx.objectStore(STORES.ACTIVITY_ENTRIES).add(record);
  });
  return record;
}

export async function getActivityEntryById(id) {
  if (!id) return null;
  return withTransaction(STORES.ACTIVITY_ENTRIES, 'readonly', (tx) => {
    return new Promise((resolve, reject) => {
      const req = tx.objectStore(STORES.ACTIVITY_ENTRIES).get(id);
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => reject(req.error);
    });
  });
}

export async function getActivityEntriesByDate(dateStr) {
  if (!isValidLocalDateString(dateStr)) {
    throw new StorageError(STORAGE_ERROR_CODES.VALIDATION_ERROR, 'Invalid local date for query.');
  }
  return withTransaction(STORES.ACTIVITY_ENTRIES, 'readonly', (tx) => {
    return new Promise((resolve, reject) => {
      const req = tx.objectStore(STORES.ACTIVITY_ENTRIES).index('by_date').getAll(dateStr.trim());
      req.onsuccess = () => resolve(req.result || []);
      req.onerror = () => reject(req.error);
    });
  });
}

export async function getAllActivityEntries() {
  return withTransaction(STORES.ACTIVITY_ENTRIES, 'readonly', (tx) => {
    return new Promise((resolve, reject) => {
      const req = tx.objectStore(STORES.ACTIVITY_ENTRIES).getAll();
      req.onsuccess = () => resolve(req.result || []);
      req.onerror = () => reject(req.error);
    });
  });
}

export async function updateActivityEntry(input) {
  const clean = validateActivityInput(input, { isUpdate: true });

  return withTransaction(STORES.ACTIVITY_ENTRIES, 'readwrite', (tx) => {
    return new Promise((resolve, reject) => {
      const store = tx.objectStore(STORES.ACTIVITY_ENTRIES);
      const getReq = store.get(clean.id);
      getReq.onerror = () => reject(getReq.error);
      getReq.onsuccess = () => {
        const existing = getReq.result;
        if (!existing) {
          reject(new StorageError(STORAGE_ERROR_CODES.NOT_FOUND, `Activity entry "${clean.id}" not found.`));
          return;
        }
        const updated = {
          ...existing,
          ...clean,
          id: existing.id,
          createdAt: existing.createdAt,
          updatedAt: Date.now(),
        };
        const putReq = store.put(updated);
        putReq.onsuccess = () => resolve(updated);
        putReq.onerror = () => reject(putReq.error);
      };
    });
  });
}

export async function deleteActivityEntry(id) {
  if (!id) return { deleted: false, id: null };
  return withTransaction(STORES.ACTIVITY_ENTRIES, 'readwrite', (tx) => {
    return new Promise((resolve, reject) => {
      const store = tx.objectStore(STORES.ACTIVITY_ENTRIES);
      const getReq = store.get(id);
      getReq.onerror = () => reject(getReq.error);
      getReq.onsuccess = () => {
        if (!getReq.result) {
          resolve({ deleted: false, id });
          return;
        }
        const delReq = store.delete(id);
        delReq.onsuccess = () => resolve({ deleted: true, id });
        delReq.onerror = () => reject(delReq.error);
      };
    });
  });
}
