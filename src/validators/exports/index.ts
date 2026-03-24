import { ClientError } from '../../exceptions';
import { ExportPlaylistsPayloadSchema } from './schema';

export const ExportsValidator = {
  validateExportPlaylistPayload: (payload: unknown) => {
    const validationResult = ExportPlaylistsPayloadSchema.validate(payload);
    if (validationResult.error) {
      throw new ClientError(validationResult.error.message);
    }
  },
};
