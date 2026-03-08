import { InvariantError } from '../../exceptions';
import {
  PlaylistPayloadSchema,
  SongOnPlaylistPayloadSchema,
} from './schema';

export const PlaylistsValidator = {
  validatePlaylistPayload: (payload: unknown) => {
    const validationResult = PlaylistPayloadSchema.validate(payload);
    if (validationResult.error) {
      throw new InvariantError(validationResult.error.message);
    }
  },
  validateSongOnPlaylistPayload: (payload: unknown) => {
    const validationResult = SongOnPlaylistPayloadSchema.validate(payload);
    if (validationResult.error) {
      throw new InvariantError(validationResult.error.message);
    }
  },
};
