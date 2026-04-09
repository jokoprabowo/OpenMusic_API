import { ServerRoute } from '@hapi/hapi';
import { pool, redisClient } from '../../config/database';
import path from 'node:path';
import AlbumsHandler from './handler';
import { AlbumsService, CacheService, StorageService } from  '../../services';
import { AlbumsValidator } from '../../validators';
import { ClientError } from '../../exceptions';
import { pathResponse } from '../path';
import Joi from 'joi';

const cacheService = new CacheService(redisClient);
const albumsService = new AlbumsService(pool, cacheService);
const storageService = new StorageService(path.resolve(__dirname, 'file/images'));
const handler = new AlbumsHandler(albumsService, storageService, AlbumsValidator);

export const routes: ServerRoute[] = [
  {
    method: 'POST',
    path: '/albums',
    options: {
      handler: handler.postAlbumHandler,
      description: 'Create a new album',
      tags: ['api', 'albums'],
      plugins: {
        'hapi-swagger': {
          responses: {
            201: pathResponse('Album created successfully', 'success', 'Album berhasil ditambahkan', {
              albumId: Joi.string().example('album-12345')
            }, 'postAlbumResponseSchema'),
            400: pathResponse('Bad Request', 'fail', '"name" is required'),
          },
        },
      },
      validate: {
        payload: Joi.object({
          name: Joi.string().required().example('Album A'),
          year: Joi.number().integer().required().example(2020),
          cover: Joi.string().uri().optional().example('https://example.com/cover.jpg'),
        }).label('postAlbumPayloadSchema'),
        failAction: (request, h, err) => {
          throw new ClientError(err?.message as string);
        },
      },
    },
  },
  {
    method: 'GET',
    path: '/albums/{id}',
    options: {
      handler: handler.getAlbumByIdHandler,
      description: 'Get album by id',
      tags: ['api', 'albums'],
      plugins: {
        'hapi-swagger': {
          responses: {
            200: pathResponse('Album retrieved successfully', 'success', 'Album berhasil ditemukan', {
              album: Joi.object({
                id: Joi.string().example('album-12345'),
                name: Joi.string().example('Album A'),
                year: Joi.number().integer().example(2020),
                coverUrl: Joi.string().uri().optional().example('https://example.com/cover.jpg'),
                songs: Joi.array().items(Joi.object({
                  id: Joi.string().example('song-12345'),
                  title: Joi.string().example('Akhirnya ku menemukanmu'),
                  performer: Joi.string().example('Naff'),
                }))
              })
            }, 'getAlbumByIdResponseSchema'),
            404: pathResponse('Album not found', 'fail', 'Album tidak ditemukan!'),
          },
        },
      },
      validate: {
        params: Joi.object({
          id: Joi.string().required().example('album-12345'),
        }),
      },
    },
  },
  {
    method: 'PUT',
    path: '/albums/{id}',
    options: {
      handler: handler.putAlbumByIdHandler,
      description: 'Update album by id',
      tags: ['api', 'albums'],
      plugins: {
        'hapi-swagger': {
          responses: {
            200: pathResponse('Album updated successfully', 'success', 'Album berhasil diperbarui', null, 'putAlbumByIdResponseSchema'),
            400: pathResponse('Bad Request', 'fail', '"name" is required'),
            404: pathResponse('Album not found', 'fail', 'Gagal memperbarui album. Id tidak ditemukan!'),
          },
        },
      },
      validate: {
        params: Joi.object({
          id: Joi.string().required().example('album-12345'),
        }),
        payload: Joi.object({
          name: Joi.string().required().example('Album B'),
          year: Joi.number().integer().required().example(2021),
        }).label('putAlbumByIdPayloadSchema'),
        failAction: (request, h, err) => {
          throw new ClientError(err?.message as string);
        },
      },
    }
  },
  {
    method: 'DELETE',
    path: '/albums/{id}',
    options: {
      handler: handler.deleteAlbumByIdHandler,
      description: 'Delete album by id',
      tags: ['api', 'albums'],
      plugins: {
        'hapi-swagger': {
          responses: {
            200: pathResponse('Album deleted successfully', 'success', 'Album berhasil dihapus', null, 'deleteAlbumByIdResponseSchema'),
            404: pathResponse('Album not found', 'fail', 'Album gagal dihapus. Id tidak ditemukan!'),
          },
        },
      },
      validate: {
        params: Joi.object({
          id: Joi.string().required().example('album-12345'),
        }),
      },
    }
  },
  {
    method: 'POST',
    path: '/albums/{id}/covers',
    options: {
      handler: handler.postAlbumCoverHandler,
      payload: {
        allow: 'multipart/form-data',
        multipart: true,
        output: 'stream',
        maxBytes: 512000,
      },
      description: 'Upload album cover',
      tags: ['api', 'albums'],
      plugins: {
        'hapi-swagger': {
          payloadType: 'form',
          responses: {
            201: pathResponse('Album cover uploaded successfully', 'success', 'Sampul berhasil diunggah', null, 'postAlbumCoverResponseSchema'),
            400: pathResponse('Bad Request', 'fail', '"content-type" must be one of [image/apng, image/avif, image/gif, image/jpeg, image/png, image/webp]'),
            413: pathResponse('Payload Too Large', 'fail', 'Payload content length greater than maximum allowed: 512000'),
            415: pathResponse('Unsupported Media Type', 'fail', 'Unsupported Media Type'),
            404: pathResponse('Album not found', 'fail', 'Gagal menambahkan cover album. Id tidak ditemukan!'),
          },
        },
      },
      validate: {
        params: Joi.object({
          id: Joi.string().required().example('album-12345'),
        }),
        payload: Joi.object({
          cover: Joi.any().meta({ swaggerType: 'file' }).required().description('Album cover image file'),
        }),
        failAction: (request, h, err) => {
          throw new ClientError(err?.message as string);
        },
      },
    },
  },
  {
    method: 'GET',
    path: '/albums/{param*}',
    options: {
      handler: {
        directory: {
          path: path.resolve(__dirname, 'file'),
        },
      },
      description: 'Server static files',
      tags: ['api', 'albums'],
      plugins: {
        'hapi-swagger': {
          responses: {
            200: pathResponse('Static file served successfully', 'success', 'File berhasil disajikan', null, 'getStaticFileResponseSchema'),
            404: pathResponse('File not found', 'fail', 'File tidak ditemukan!'),
          },
        },
      },
    }
  },
  {
    method: 'POST',
    path: '/albums/{id}/likes',
    options: {
      handler: handler.postLikeAlbumByIdHandler,
      auth: 'openmusic_jwt',
      description: 'Like an album',
      tags: ['api', 'albums'],
      plugins: {
        'hapi-swagger': {
          responses: {
            201: pathResponse('Album liked successfully', 'success', 'Like berhasil ditambahkan', null, 'postLikeAlbumByIdResponseSchema'),
            400: pathResponse('Bad Request', 'fail', 'Like gagal ditambahkan!'),
            401: pathResponse('Unauthorized', 'fail', 'Authentication failed'),
          },
        },
      },
      validate: {
        params: Joi.object({
          id: Joi.string().required().example('album-12345'),
        }),
        headers: Joi.object({
          authorization: Joi.string()
            .pattern(/^Bearer\s.+$/)
            .required()
            .example('Bearer eyJhbGci0iJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiJ1c2VyLTIzNDU2IiwiaWF0IjoxNjg4ODg4ODg4fQ.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c'),
        }).unknown(),
      },
    },
  },
  {
    method: 'DELETE',
    path: '/albums/{id}/likes',
    options: {
      handler: handler.deleteLikeAlbumByIdHandler,
      auth: 'openmusic_jwt',
      description: 'Unlike an album',
      tags: ['api', 'albums'],
      plugins: {
        'hapi-swagger': {
          responses: {
            200: pathResponse('Album unliked successfully', 'success', 'Like berhasil dihapus', null, 'deleteLikeAlbumByIdResponseSchema'),
            401: pathResponse('Unauthorized', 'fail', 'Authentication failed'),
            404: pathResponse('Album not found', 'fail', 'Like gagal dihapus. Id tidak ditemukan!'),
          },
        },
      },
      validate: {
        params: Joi.object({
          id: Joi.string().required().example('album-12345'),
        }),
        headers: Joi.object({
          authorization: Joi.string()
            .pattern(/^Bearer\s.+$/)
            .required()
            .example('Bearer eyJhbGci0iJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiJ1c2VyLTIzNDU2IiwiaWF0IjoxNjg4ODg4ODg4fQ.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c'),
        }).unknown(),
      },
    },
  },
  {
    method: 'GET',
    path: '/albums/{id}/likes',
    options: {
      handler: handler.getLikesAlbumByIdHandler,
      description: 'Get likes of an album',
      tags: ['api', 'albums'],
      plugins: {
        'hapi-swagger': {
          responses: {
            200: pathResponse('Album likes retrieved successfully', 'success', 'Total like album berhasil ditemukan', {
              likes: Joi.number().integer().example(200),
            }, 'getLikesAlbumByIdResponseSchema'),
          },
        },
      },
      validate: {
        params: Joi.object({
          id: Joi.string().required().example('album-12345'),
        }),
      },
    },
  },
];
