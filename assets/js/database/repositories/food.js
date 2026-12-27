/**
 * Trackenza — Iteration 01, Task 03
 * Food entries repository (CRUD + local-date query).
 * Nutrition values are stored as supplied — never invented here.
 */
import { STORES } from '../schema.js';
import { withTransaction, generateId } from '../db.js';
import { StorageError, STORAGE_ERROR_CODES } from '../../errors.js';
import { validateString, validatePositiveNumber, validateNumber } from '../../validation.js';
import { isValidLocalDateString } from '../../utils/date.js';

function validateFoodInput(input, { isUpdate = false } = {}) {
  if (!input || typeof input !== 'object') {
    throw new StorageError(STORAGE_ERROR_CODES.VALIDATION_ERROR, 'Food entry must be an object.');
  }

  const name = validateString(input.name, { required: true, minLength: 1, maxLength: 120, fieldName: 'Food name' });
  if (!name.valid) throw new StorageError(STORAGE_ERROR_CODES.VALIDATION_ERROR, name.error);

  const quantity = validatePositiveNumber(input.quantity, { fieldName: 'Quantity', allowZero: false });
  if (!quantity.valid) throw new StorageError(STORAGE_ERROR_CODES.VALIDATION_ERROR, quantity.error);

  const unit = validateString(input.unit, { required: true, minLength: 1, maxLength: 32, fieldName: 'Unit' });
  if (!unit.valid) throw new StorageError(STORAGE_ERROR_CODES.VALIDATION_ERROR, unit.error);

  if (!isValidLocalDateString(input.date)) {
    throw new StorageError(STORAGE_ERROR_CODES.VALIDATION_ERROR, 'Date must be a valid local YYYY-MM-DD string.');
  }

  const macroFields = ['calories', 'protein', 'carbs', 'fat', 'fiber'];
  const macros = {};
  for (const field of macroFields) {
    const check = validateNumber(input[field], { required: true, min: 0, fieldName: field });
    if (!check.valid) throw new StorageError(STORAGE_ERROR_CODES.VALIDATION_ERROR, check.error);
    macros[field] = check.value;
  }

  if (isUpdate && (!input.id || typeof input.id !== 'string')) {
    throw new StorageError(STORAGE_ERROR_CODES.VALIDATION_ERROR, 'A valid record id is required for updates.');
  }

  return {
    id: input.id ? String(input.id).trim() : generateId('food'),
    name: name.value,
    quantity: quantity.value,
    unit: unit.value,
    ...macros,
    date: input.date.trim(),
  };
}

export async function createFoodEntry(input) {
  const clean = validateFoodInput(input, { isUpdate: false });
  const now = Date.now();
  const record = { ...clean, createdAt: now, updatedAt: now };

  await withTransaction(STORES.FOOD_ENTRIES, 'readwrite', (tx) => {
    tx.objectStore(STORES.FOOD_ENTRIES).add(record);
  });
  return record;
}

export async function getFoodEntryById(id) {
  if (!id) return null;
  return withTransaction(STORES.FOOD_ENTRIES, 'readonly', (tx) => {
    return new Promise((resolve, reject) => {
      const req = tx.objectStore(STORES.FOOD_ENTRIES).get(id);
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => reject(req.error);
    });
  });
}

export async function getFoodEntriesByDate(dateStr) {
  if (!isValidLocalDateString(dateStr)) {
    throw new StorageError(STORAGE_ERROR_CODES.VALIDATION_ERROR, 'Invalid local date for query.');
  }
  return withTransaction(STORES.FOOD_ENTRIES, 'readonly', (tx) => {
    return new Promise((resolve, reject) => {
      const req = tx.objectStore(STORES.FOOD_ENTRIES).index('by_date').getAll(dateStr.trim());
      req.onsuccess = () => resolve(req.result || []);
      req.onerror = () => reject(req.error);
    });
  });
}

export async function getAllFoodEntries() {
  return withTransaction(STORES.FOOD_ENTRIES, 'readonly', (tx) => {
    return new Promise((resolve, reject) => {
      const req = tx.objectStore(STORES.FOOD_ENTRIES).getAll();
      req.onsuccess = () => resolve(req.result || []);
      req.onerror = () => reject(req.error);
    });
  });
}

export async function updateFoodEntry(input) {
  const clean = validateFoodInput(input, { isUpdate: true });

  return withTransaction(STORES.FOOD_ENTRIES, 'readwrite', (tx) => {
    return new Promise((resolve, reject) => {
      const store = tx.objectStore(STORES.FOOD_ENTRIES);
      const getReq = store.get(clean.id);
      getReq.onerror = () => reject(getReq.error);
      getReq.onsuccess = () => {
        const existing = getReq.result;
        if (!existing) {
          reject(new StorageError(STORAGE_ERROR_CODES.NOT_FOUND, `Food entry "${clean.id}" not found.`));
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

export async function deleteFoodEntry(id) {
  if (!id) return { deleted: false, id: null };
  return withTransaction(STORES.FOOD_ENTRIES, 'readwrite', (tx) => {
    return new Promise((resolve, reject) => {
      const store = tx.objectStore(STORES.FOOD_ENTRIES);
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
