import { ServerRoute } from '@hapi/hapi';
import { pool } from '../../config/database';
import ExportsHandler from './handler';
import { CollaborationsService, PlaylistsService, SongsService, UsersService, ProducerService } from '../../services';
import { ExportsValidator } from '../../validators';
import { ClientError } from '../../exceptions';
import { pathResponse } from '../path';
import Joi from 'joi';

const usersService = new UsersService(pool);
const collaborationsService = new CollaborationsService(pool, usersService);
const songsService = new SongsService(pool);
const playlistsService = new PlaylistsService(pool, collaborationsService, songsService);
const handler = new ExportsHandler(ProducerService, playlistsService, ExportsValidator);

export const routes: ServerRoute[] = [
  {
    method: 'POST',
    path: '/exports/playlists/{id}',
    options: {
      handler: handler.postExportPlaylistHandler,
      auth: 'openmusic_jwt',
      description: 'Export playlist',
      tags: ['api', 'exports'],
      plugins: {
        'hapi-swagger': {
          responses: {
            201: pathResponse('Export playlist successfully', 'success', 'Permintaan Anda sedang kami proses'),
            400: pathResponse('Bad Request', 'fail', '"targetMail" is required'),
          },
        },
      },
      validate: {
        payload: Joi.object({
          targetEmail: Joi.string().email().required().example('jokoprabowo4550@gmail.com'),
        }).label('exportPlaylistPayloadSchema'),
        params: Joi.object({
          id: Joi.string().required().example('playlist-12345'),
        }),
        headers: Joi.object({
          authorization: Joi.string()
            .pattern(/^Bearer\s.+$/)
            .required()
            .example('Bearer eyJhbGci0iJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiJ1c2VyLTIzNDU2IiwiaWF0IjoxNjg4ODg4ODg4fQ.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c'),
        }).unknown(),
        failAction: (request, h, err) => {
          throw new ClientError(err?.message as string);
        },
      },
    },
  },
];
