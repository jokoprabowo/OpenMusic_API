import { InvariantError } from '../../exceptions';
import { AlbumPayloadSchema, AlbumCoverPayloadSchema } from './schema';

export const AlbumsValidator = {
  validateAlbumPayload: (payload: unknown) => {
    const validationResult = AlbumPayloadSchema.validate(payload);
    if (validationResult.error) {
      throw new InvariantError(validationResult.error.message);
    }
  },
  validateAlbumCoverPayload: (payload: unknown) => {
    const validationResult = AlbumCoverPayloadSchema.validate(payload);
    if (validationResult.error) {
      throw new InvariantError(validationResult.error.message);
    }
  },
};
