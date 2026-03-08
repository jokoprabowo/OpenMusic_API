import Joi from 'joi';

export const ExportPlaylistsPayloadSchema = Joi.object({
  targetEmail: Joi.string().email().required(),
});
