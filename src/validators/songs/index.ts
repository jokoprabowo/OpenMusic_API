import { ClientError } from '../../exceptions';
import { SongPayloadSchema } from './schema';

export const SongsValidator = {
  validateSongPayload: (payload: unknown) => {
    const validationResult = SongPayloadSchema.validate(payload);
    if (validationResult.error) {
      throw new ClientError(validationResult.error.message);
    }
  },
};
