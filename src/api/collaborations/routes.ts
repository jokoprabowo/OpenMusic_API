import { ServerRoute } from '@hapi/hapi';
import { pool } from '../../config/database';
import CollaborationsHandler from './handler';
import { CollaborationsService, PlaylistsService, SongsService, UsersService } from '../../services';
import { CollaborationsValidator } from '../../validators';
import { ClientError } from '../../exceptions';
import { pathResponse } from '../path';
import Joi from 'joi';

const usersService = new UsersService(pool);
const songsService = new SongsService(pool);
const collaborationsService = new CollaborationsService(pool, usersService);
const playlistsService = new PlaylistsService(pool, collaborationsService, songsService);
const handler = new CollaborationsHandler(collaborationsService, playlistsService, CollaborationsValidator);

export const routes: ServerRoute[] = [
  {
    method: 'POST',
    path: '/collaborations',
    options: {
      handler: handler.postCollaborationHandler,
      auth: 'openmusic_jwt',
      description: 'Add a collaborator to a playlist',
      tags: ['api', 'collaborations'],
      plugins: {
        'hapi-swagger': {
          responses: {
            201: pathResponse('Collaboration added successfully', 'success', 'Kolaborasi berhasil ditambahkan!', {
              collaborationId: Joi.string().example('collab-12345'),
            }, 'postCollaborationResponseSchema'),
            400: pathResponse('Bad Request', 'fail', '"userId" is required'),
            401: pathResponse('Unauthorized', 'fail', 'Authentication failed'),
            403: pathResponse('Forbidden', 'fail', 'Anda tidak berhak mengakses resource ini'),
            404: pathResponse('Not Found', 'fail', 'Playlist tidak ditemukan!'),
          },
        },
      },
      validate: {
        payload: Joi.object({
          playlistId: Joi.string().required().example('playlist-12345'),
          userId: Joi.string().required().example('user-12345'),
        }).label('postCollaborationPayloadSchema'),
        headers: Joi.object({
          authorization: Joi.string()
            .pattern(/^Bearer\s.+$/)
            .required()
            .example('Bearer eyJhbGci0iJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiJ1c2VyLTIzNDU2IiwiaWF0IjoxNjg4ODg4ODg4fQ.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c'),
        }).unknown(),
        failAction: (request, h, err) => {
          throw new ClientError(err?.message as string);
        },
      }
    },
  },
  {
    method: 'DELETE',
    path: '/collaborations',
    options: {
      handler: handler.deleteCollaborationHandler,
      auth: 'openmusic_jwt',
      description: 'Remove a collaborator from a playlist',
      tags: ['api', 'collaborations'],
      plugins: {
        'hapi-swagger': {
          responses: {
            200: pathResponse('Collaboration removed successfully', 'success', 'Kolaborasi berhasil dihapus!'),
            400: pathResponse('Bad Request', 'fail', '"userId" is required'),
            401: pathResponse('Unauthorized', 'fail', 'Authentication failed'),
            403: pathResponse('Forbidden', 'fail', 'Anda tidak berhak mengakses resource ini'),
            404: pathResponse('Not Found', 'fail', 'Playlist tidak ditemukan!'),
          },
        },
      },
      validate: {
        payload: Joi.object({
          playlistId: Joi.string().required().example('playlist-12345'),
          userId: Joi.string().required().example('user-12345'),
        }).label('deleteCollaborationPayloadSchema'),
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
