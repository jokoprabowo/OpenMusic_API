import { ClientError } from '../../exceptions';
import { UserPayloadSchema } from './schema';

export const UsersValidator = {
  validateUserPayload: (payload: unknown) => {
    const validationResult = UserPayloadSchema.validate(payload);
    if (validationResult.error) {
      throw new ClientError(validationResult.error.message);
    }
  },
};
