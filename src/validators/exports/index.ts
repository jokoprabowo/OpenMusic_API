import { InvariantError } from '../../exceptions';
import { ExportPlaylistsPayloadSchema } from './schema';

export const ExportsValidator = {
  validateExportPlaylistPayload: (payload: unknown) => {
    const validationResult = ExportPlaylistsPayloadSchema.validate(payload);
    if (validationResult.error) {
      throw new InvariantError(validationResult.error.message);
    }
  },
};
