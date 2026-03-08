import { InvariantError } from '../../exceptions';
import { UserPayloadSchema } from './schema';

export const UsersValidator = {
  validateUserPayload: (payload: string) => {
    const validationResult = UserPayloadSchema.validate(payload);
    if (validationResult.error) {
      throw new InvariantError(validationResult.error.message);
    }
  },
};
