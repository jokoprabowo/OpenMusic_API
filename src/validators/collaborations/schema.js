const Joi = require('joi');

const CollaboraionPayloadSchema = Joi.object({
  playlistId: Joi.string().required(),
  userId: Joi.string().required(),
});

module.exports = { CollaboraionPayloadSchema };
