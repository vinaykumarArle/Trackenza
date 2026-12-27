/**
 * Trackenza — Iteration 01, Task 02.4
 * Reusable Validation Foundation (No UI or nutrition logic)
 */

function result(valid, value, error = null) {
  return { valid, value, error };
}

export function validateRequired(value, fieldName = 'Value') {
  if (value === null || value === undefined) {
    return result(false, value, `${fieldName} is required.`);
  }
  if (typeof value === 'string' && value.trim().length === 0) {
    return result(false, '', `${fieldName} cannot be empty.`);
  }
  return result(true, typeof value === 'string' ? value.trim() : value);
}

export function validateString(value, { required = true, minLength = 0, maxLength = Infinity, fieldName = 'Text' } = {}) {
  if (value === null || value === undefined) {
    return required ? result(false, '', `${fieldName} is required.`) : result(true, '');
  }
  if (typeof value !== 'string') {
    return result(false, null, `${fieldName} must be text.`);
  }
  const trimmed = value.trim();
  if (required && trimmed.length === 0) {
    return result(false, '', `${fieldName} cannot be empty.`);
  }
  if (trimmed.length < minLength) {
    return result(false, trimmed, `${fieldName} must be at least ${minLength} characters.`);
  }
  if (trimmed.length > maxLength) {
    return result(false, trimmed, `${fieldName} must be at most ${maxLength} characters.`);
  }
  return result(true, trimmed);
}

export function validateNumber(value, { required = true, min = -Infinity, max = Infinity, fieldName = 'Number' } = {}) {
  if (value === null || value === undefined || (typeof value === 'string' && value.trim() === '')) {
    return required ? result(false, null, `${fieldName} is required.`) : result(true, null);
  }
  const num = typeof value === 'number' ? value : Number(String(value).trim());
  if (!Number.isFinite(num)) {
    return result(false, null, `${fieldName} must be a valid number.`);
  }
  if (num < min) {
    return result(false, num, `${fieldName} must be at least ${min}.`);
  }
  if (num > max) {
    return result(false, num, `${fieldName} must be at most ${max}.`);
  }
  return result(true, num);
}

export function validatePositiveNumber(value, { fieldName = 'Number', allowZero = false } = {}) {
  const base = validateNumber(value, { required: true, fieldName });
  if (!base.valid) return base;
  if (allowZero ? base.value < 0 : base.value <= 0) {
    const rule = allowZero ? 'zero or greater' : 'greater than zero';
    return result(false, base.value, `${fieldName} must be ${rule}.`);
  }
  return base;
}
