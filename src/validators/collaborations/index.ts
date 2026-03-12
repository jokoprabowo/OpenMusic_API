import { ClientError } from '../../exceptions';
import { CollaboraionPayloadSchema } from './schema';

export const CollaborationsValidator = {
  validateCollaborationPayload: (payload: unknown) => {
    const validationResult = CollaboraionPayloadSchema.validate(payload);
    if (validationResult.error) {
      throw new ClientError(validationResult.error.message);
    }
  },
};
