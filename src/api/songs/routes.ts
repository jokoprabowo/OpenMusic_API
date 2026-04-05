import { ServerRoute } from '@hapi/hapi';
import { pool } from '../../config/database';
import SongsHandler from './handler';
import { SongsService } from '../../services';
import { SongsValidator } from '../../validators';
import { ClientError } from '../../exceptions';
import { pathResponse } from '../path';
import Joi from 'joi';

const songsService = new SongsService(pool);
const handler = new SongsHandler(songsService, SongsValidator);

export const routes: ServerRoute[] = [
  {
    method: 'POST',
    path: '/songs',
    options: {
      handler: handler.postSongHandler,
      description: 'Create a new song',
      tags: ['api', 'songs'],
      plugins: {
        'hapi-swagger': {
          responses: {
            201: pathResponse('Create a new song successfully', 'success', 'Lagu berhasil ditambahkan!', {
              songId: Joi.string().example('song-12345'),
            }, 'createSongResponseSchema'),
            400: pathResponse('Bad Request', 'fail', '"title" is required'),
          },
        },
      },
      validate: {
        payload: Joi.object({
          title: Joi.string().required().example('Akhirnya ku menemukanmu'),
          year: Joi.number().integer().required().example(2006),
          genre: Joi.string().required().example('Pop'),
          performer: Joi.string().required().example('Naff'),
          duration: Joi.number().integer().optional().example(306),
          albumId: Joi.string().optional().example('album-12345'),
        }).label('createSongPayloadSchema'),
        failAction: (request, h, err) => {
          throw new ClientError(err?.message as string);
        },
      },
    },
  },
  {
    method: 'GET',
    path: '/songs',
    options: {
      handler: handler.getSongsHandler,
      description: 'Get all songs',
      tags: ['api', 'songs'],
      plugins: {
        'hapi-swagger': {
          responses: {
            200: pathResponse('Get all songs successfully', 'success', 'Lagu berhasil didapatkan', {
              songs: Joi.array().items({
                id: Joi.string().example('song-12345'),
                title: Joi.string().example('Akhirnya ku menemukanmu'),
                performer: Joi.string().example('Naff'),
              }),
            }, 'getSongsResponseSchema'),
          },
        },
      },
      validate: {
        query: Joi.object({
          title: Joi.string().optional().example('Akhirnya ku menemukanmu'),
          performer: Joi.string().optional().example('Naff'),
        }).label('getSongsQuerySchema'),
      },
    },
  },
  {
    method: 'GET',
    path: '/songs/{id}',
    options: {
      handler: handler.getSongByIdHandler,
      description: 'Get a song by ID',
      tags: ['api', 'songs'],
      plugins: {
        'hapi-swagger': {
          responses: {
            200: pathResponse('Get a song by ID successfully', 'success', 'Lagu berhasil didapatkan', {
              song: Joi.object({
                id: Joi.string().example('song-12345'),
                title: Joi.string().example('Akhirnya ku menemukanmu'),
                year: Joi.number().integer().example(2006),
                genre: Joi.string().example('Pop'),
                performer: Joi.string().example('Naff'),
                duration: Joi.number().integer().example(306),
                albumId: Joi.string().example('album-12345'),
              })
            }, 'getSongByIdResponseSchema'),
            404: pathResponse('Not Found', 'fail', 'Lagu tidak ditemukan!'),
          },
        },
      },
      validate: {
        params: Joi.object({
          id: Joi.string().required().example('song-12345'),
        }),
      },
    },
  },
  {
    method: 'PUT',
    path: '/songs/{id}',
    options: {
      handler: handler.putSongByIdHandler,
      description: 'Update a song by ID',
      tags: ['api', 'songs'],
      plugins: {
        'hapi-swagger': {
          responses: {
            200: pathResponse('Update a song by ID successfully', 'success', 'Lagu berhasil diperbarui', null, 'putSongByIdResponseSchema'),
            400: pathResponse('Bad Request', 'fail', '"title" is required'),
            404: pathResponse('Not Found', 'fail', 'Gagal memperbarui lagu, id tidak ditemukan!'),
          },
        },
      },
      validate: {
        payload: Joi.object({
          title: Joi.string().required().example('Akhirnya ku menemukanmu'),
          year: Joi.number().integer().required().example(2006),
          genre: Joi.string().required().example('Pop'),
          performer: Joi.string().required().example('Naff'),
          duration: Joi.number().integer().optional().example(306),
          albumId: Joi.string().optional().example('album-12345'),
        }).label('putSongPayloadSchema'),
        failAction: (request, h, err) => {
          throw new ClientError(err?.message as string);
        },
      },
    },
  },
  {
    method: 'DELETE',
    path: '/songs/{id}',
    options: {
      handler: handler.deleteSongByIdHandler,
      description: 'Delete a song by ID',
      tags: ['api', 'songs'],
      plugins: {
        'hapi-swagger': {
          responses: {
            200: pathResponse('Delete a song by ID successfully', 'success', 'Lagu berhasil dihapus!', null, 'deleteSongByIdResponseSchema'),
            404: pathResponse('Not Found', 'fail', 'Lagu gagal dihapus. Id tidak ditemukan!'),
          },
        },
      },
      validate: {
        params: Joi.object({
          id: Joi.string().required().example('song-12345'),
        }),
      },
    },
  },
];
