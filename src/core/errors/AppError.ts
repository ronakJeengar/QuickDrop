export type AppErrorCode =
  | 'VALIDATION_ERROR'
  | 'AUTH_ERROR'
  | 'INSUFFICIENT_STOCK'
  | 'INSUFFICIENT_BALANCE'
  | 'COUPON_INVALID'
  | 'NOT_FOUND'
  | 'NETWORK_ERROR'
  | 'UNKNOWN_ERROR';

export class AppError extends Error {
  readonly code: AppErrorCode;
  readonly statusCode?: number;

  constructor(code: AppErrorCode, message: string, statusCode?: number) {
    super(message);
    this.name = 'AppError';
    this.code = code;
    this.statusCode = statusCode;
  }
}

export class ValidationError extends AppError {
  constructor(message: string) {
    super('VALIDATION_ERROR', message, 400);
    this.name = 'ValidationError';
  }
}

export class AuthError extends AppError {
  constructor(message: string) {
    super('AUTH_ERROR', message, 401);
    this.name = 'AuthError';
  }
}

export class InsufficientStockError extends AppError {
  constructor(message: string) {
    super('INSUFFICIENT_STOCK', message, 409);
    this.name = 'InsufficientStockError';
  }
}

export class InsufficientBalanceError extends AppError {
  constructor(message: string) {
    super('INSUFFICIENT_BALANCE', message, 402);
    this.name = 'InsufficientBalanceError';
  }
}

export class NotFoundError extends AppError {
  constructor(message: string) {
    super('NOT_FOUND', message, 404);
    this.name = 'NotFoundError';
  }
}

export class NetworkError extends AppError {
  constructor(message = 'Network request failed') {
    super('NETWORK_ERROR', message, 503);
    this.name = 'NetworkError';
  }
}
