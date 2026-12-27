/**
 * Trackenza — Iteration 01, Task 03
 * Consistent typed storage errors.
 */
export const STORAGE_ERROR_CODES = Object.freeze({
  STORAGE_UNAVAILABLE: 'STORAGE_UNAVAILABLE',
  DB_BLOCKED: 'DB_BLOCKED',
  DB_VERSION_CHANGE: 'DB_VERSION_CHANGE',
  QUOTA_EXCEEDED: 'QUOTA_EXCEEDED',
  DUPLICATE_ID: 'DUPLICATE_ID',
  NOT_FOUND: 'NOT_FOUND',
  VALIDATION_ERROR: 'VALIDATION_ERROR',
  TRANSACTION_FAILED: 'TRANSACTION_FAILED',
  CONNECTION_FAILED: 'CONNECTION_FAILED',
});

export class StorageError extends Error {
  /**
   * @param {string} code
   * @param {string} message
   * @param {Error|unknown} [cause]
   */
  constructor(code, message, cause = null) {
    super(message);
    this.name = 'StorageError';
    this.code = code;
    this.cause = cause;
  }
}

/**
 * Map native DOMException / IndexedDB errors into a consistent StorageError.
 * @param {unknown} err
 * @param {string} [fallbackMessage]
 * @returns {StorageError}
 */
export function mapDatabaseError(err, fallbackMessage = 'A local storage error occurred.') {
  if (err instanceof StorageError) return err;

  const domName = err && typeof err === 'object' ? err.name : '';
  if (domName === 'QuotaExceededError') {
    return new StorageError(
      STORAGE_ERROR_CODES.QUOTA_EXCEEDED,
      'Device storage quota exceeded. Free up space and try again.',
      err
    );
  }
  if (domName === 'ConstraintError') {
    return new StorageError(
      STORAGE_ERROR_CODES.DUPLICATE_ID,
      'A record with this identifier already exists.',
      err
    );
  }
  if (domName === 'VersionError') {
    return new StorageError(
      STORAGE_ERROR_CODES.DB_VERSION_CHANGE,
      'A newer database version exists. Please reload this tab.',
      err
    );
  }
  if (domName === 'InvalidStateError' || domName === 'SecurityError') {
    return new StorageError(
      STORAGE_ERROR_CODES.STORAGE_UNAVAILABLE,
      'Local storage is blocked or unavailable in this browser context.',
      err
    );
  }
  return new StorageError(
    STORAGE_ERROR_CODES.TRANSACTION_FAILED,
    fallbackMessage,
    err
  );
}
