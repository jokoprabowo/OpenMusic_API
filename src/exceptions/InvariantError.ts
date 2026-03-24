import { AppError } from './AppError';

export class InvariantError extends AppError {
  constructor(message: string) {
    super(message, 500, 'INVARIANT_ERROR');
  }
}
