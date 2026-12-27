/**
 * Trackenza — Iteration 01, Task 03 (Patched)
 * Hydration entries repository (complete CRUD + local-date query).
 */
import { STORES } from '../schema.js';
import { withTransaction, generateId } from '../db.js';
import { StorageError, STORAGE_ERROR_CODES } from '../../errors.js';
import { validatePositiveNumber, validateString } from '../../validation.js';
import { isValidLocalDateString } from '../../utils/date.js';

function validateHydrationInput(input, { isUpdate = false } = {}) {
  if (!input || typeof input !== 'object') {
    throw new StorageError(STORAGE_ERROR_CODES.VALIDATION_ERROR, 'Hydration entry must be an object.');
  }
  const amount = validatePositiveNumber(input.amount, { fieldName: 'Water amount', allowZero: false });
  if (!amount.valid) throw new StorageError(STORAGE_ERROR_CODES.VALIDATION_ERROR, amount.error);

  const unit = validateString(input.unit || 'ml', { required: true, minLength: 1, maxLength: 16, fieldName: 'Unit' });
  if (!unit.valid) throw new StorageError(STORAGE_ERROR_CODES.VALIDATION_ERROR, unit.error);

  if (!isValidLocalDateString(input.date)) {
    throw new StorageError(STORAGE_ERROR_CODES.VALIDATION_ERROR, 'Date must be a valid local YYYY-MM-DD string.');
  }

  if (isUpdate && (!input.id || typeof input.id !== 'string')) {
    throw new StorageError(STORAGE_ERROR_CODES.VALIDATION_ERROR, 'A valid record id is required for updates.');
  }

  return {
    id: input.id ? String(input.id).trim() : generateId('water'),
    amount: amount.value,
    unit: unit.value,
    date: input.date.trim(),
  };
}

export async function createHydrationEntry(input) {
  const clean = validateHydrationInput(input, { isUpdate: false });
  const now = Date.now();
  const record = { ...clean, createdAt: now, updatedAt: now };
  await withTransaction(STORES.HYDRATION_ENTRIES, 'readwrite', (tx) => {
    tx.objectStore(STORES.HYDRATION_ENTRIES).add(record);
  });
  return record;
}

export async function getHydrationEntryById(id) {
  if (!id) return null;
  return withTransaction(STORES.HYDRATION_ENTRIES, 'readonly', (tx) => {
    return new Promise((resolve, reject) => {
      const req = tx.objectStore(STORES.HYDRATION_ENTRIES).get(id);
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => reject(req.error);
    });
  });
}

export async function getHydrationEntriesByDate(dateStr) {
  if (!isValidLocalDateString(dateStr)) {
    throw new StorageError(STORAGE_ERROR_CODES.VALIDATION_ERROR, 'Invalid local date for query.');
  }
  return withTransaction(STORES.HYDRATION_ENTRIES, 'readonly', (tx) => {
    return new Promise((resolve, reject) => {
      const req = tx.objectStore(STORES.HYDRATION_ENTRIES).index('by_date').getAll(dateStr.trim());
      req.onsuccess = () => resolve(req.result || []);
      req.onerror = () => reject(req.error);
    });
  });
}

export async function getAllHydrationEntries() {
  return withTransaction(STORES.HYDRATION_ENTRIES, 'readonly', (tx) => {
    return new Promise((resolve, reject) => {
      const req = tx.objectStore(STORES.HYDRATION_ENTRIES).getAll();
      req.onsuccess = () => resolve(req.result || []);
      req.onerror = () => reject(req.error);
    });
  });
}

export async function updateHydrationEntry(input) {
  const clean = validateHydrationInput(input, { isUpdate: true });

  return withTransaction(STORES.HYDRATION_ENTRIES, 'readwrite', (tx) => {
    return new Promise((resolve, reject) => {
      const store = tx.objectStore(STORES.HYDRATION_ENTRIES);
      const getReq = store.get(clean.id);
      getReq.onerror = () => reject(getReq.error);
      getReq.onsuccess = () => {
        const existing = getReq.result;
        if (!existing) {
          reject(new StorageError(STORAGE_ERROR_CODES.NOT_FOUND, `Hydration entry "${clean.id}" not found.`));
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

export async function deleteHydrationEntry(id) {
  if (!id) return { deleted: false, id: null };
  return withTransaction(STORES.HYDRATION_ENTRIES, 'readwrite', (tx) => {
    return new Promise((resolve, reject) => {
      const store = tx.objectStore(STORES.HYDRATION_ENTRIES);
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
