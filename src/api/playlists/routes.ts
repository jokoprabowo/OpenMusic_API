import { ServerRoute } from '@hapi/hapi';
import { pool } from '../../config/database';
import PlaylistsHandler from './handler';
import { ActivitiesService, CollaborationsService, PlaylistsService, SongsService, UsersService } from '../../services';
import { PlaylistsValidator } from '../../validators';
import { ClientError } from '../../exceptions';
import { pathResponse } from '../path';
import Joi from 'joi';

const usersService = new UsersService(pool);
const activitiesService = new ActivitiesService(pool);
const collaborationsService = new CollaborationsService(pool, usersService);
const songsService = new SongsService(pool);
const playlistsService = new PlaylistsService(pool, collaborationsService, songsService);
const handler = new PlaylistsHandler(activitiesService, playlistsService, songsService, PlaylistsValidator);

export const routes: ServerRoute[] = [
  {
    method: 'POST',
    path: '/playlists',
    options: {
      handler: handler.postPlaylistHandler,
      auth: 'openmusic_jwt',
      description: 'Create a new playlist',
      tags: ['api', 'playlists'],
      plugins: {
        'hapi-swagger': {
          responses: {
            201: pathResponse('Playlist created successfully', 'success', 'Playlist berhasil ditambahkan!', {
              playlistId: Joi.string().example('playlist-12345')
            }, 'postPlaylistResponseSchema'),
            400: pathResponse('Bad Request', 'fail', '"name" is required'),
            401: pathResponse('Unauthorized', 'fail', 'Authentication failed'),
          },
        },
      },
      validate: {
        payload: Joi.object({
          name: Joi.string().required().example('Playlist favoritku'),
        }).label('postPlaylistPayloadSchema'),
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
  {
    method: 'GET',
    path: '/playlists',
    options: {
      handler: handler.getPlaylistsHandler,
      auth: 'openmusic_jwt',
      description: 'Get all playlists of the authenticated user',
      tags: ['api', 'playlists'],
      plugins: {
        'hapi-swagger': {
          responses: {
            200: pathResponse('Playlist retrieved successfully', 'success', 'Playlist berhasil diambil!', {
              id: Joi.string().example('playlist-12345'),
              name: Joi.string().example('playlist favoritku'),
              username: Joi.string().example('jprabowo'),
            }, 'getPlaylistsResponseSchema'),
            401: pathResponse('Unauthorized', 'fail', 'Authentication failed'),
          },
        },
      },
      validate: {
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
    path: '/playlists/{id}',
    options: {
      handler: handler.deletePlaylistByIdHandler,
      auth: 'openmusic_jwt',
      description: 'Delete a playlist by its ID',
      tags: ['api', 'playlists'],
      plugins: {
        'hapi-swagger': {
          responses: {
            200: pathResponse('Playlist deleted successfully', 'success', 'Playlist berhasil dihapus!', null, 'deletePlaylistResponseSchema'),
            401: pathResponse('Unauthorized', 'fail', 'Authentication failed'),
            403: pathResponse('Forbidden', 'fail', 'Anda tidak berhak mengakses resource ini'),
            404: pathResponse('Not Found', 'fail', 'Playlist gagal dihapus. Id tidak ditemukan!'),
          },
        },
      },
      validate: {
        params: Joi.object({
          id: Joi.string().required().example('playlist-12345'),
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
    method: 'POST',
    path: '/playlists/{id}/songs',
    options: {
      handler: handler.postSongToPlaylistHandler,
      auth: 'openmusic_jwt',
      description: 'Add a song to a playlist',
      tags: ['api', 'playlists'],
      plugins: {
        'hapi-swagger': {
          responses: {
            201: pathResponse('Song added to playlist successfully', 'success', 'Lagu berhasil ditambahkan ke dalam playlist!',
              null, 'postSongToPlaylistResponseSchema'),
            400: pathResponse('Bad Request', 'fail', '"songId" is required'),
            401: pathResponse('Unauthorized', 'fail', 'Authentication failed'),
            403: pathResponse('Forbidden', 'fail', 'Anda tidak berhak mengakses resource ini'),
            404: pathResponse('Not Found', 'fail', 'Playlist gagal dihapus. Id tidak ditemukan!'),
          },
        },
      },
      validate: {
        payload: Joi.object({
          songId: Joi.string().required().example('song-12345'),
        }),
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
  {
    method: 'GET',
    path: '/playlists/{id}/songs',
    options: {
      handler: handler.getSongsByPlaylistIdhandler,
      auth: 'openmusic_jwt',
      description: 'Get all songs in a playlist by the playlist ID',
      tags: ['api', 'playlists'],
      plugins: {
        'hapi-swagger': {
          responses: {
            200: pathResponse('Songs retrieved successfully', 'success', 'Lagu berhasil didapatkan!', {
              id: Joi.string().example('playlist-12345'),
              name: Joi.string().example('playlist favoritku'),
              username: Joi.string().example('jprabowo'),
              songs: Joi.array().items({
                id: Joi.string().example('song-12345'),
                title: Joi.string().example('Akhirnya ku menemukanmu'),
                performer: Joi.string().example('Naff'),
              }),
            }, 'getSongsByPlaylistIdResponseSchema'),
            400: pathResponse('Bad Request', 'fail', 'Kolaborasi gagal diverifikasi!'),
            401: pathResponse('Unauthorized', 'fail', 'Authentication failed'),
            403: pathResponse('Forbidden', 'fail', 'Anda tidak berhak mengakses resource ini'),
            404: pathResponse('Not Found', 'fail', 'Playlist gagal dihapus. Id tidak ditemukan!'),
          },
        },
      },
      validate: {
        params: Joi.object({
          id: Joi.string().required().example('playlist-12345'),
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
    path: '/playlists/{id}/songs',
    options: {
      handler: handler.deleteSongFromPlaylistHandler,
      auth: 'openmusic_jwt',
      description: 'Delete a song from a playlist',
      tags: ['api', 'playlists'],
      plugins: {
        'hapi-swagger': {
          responses: {
            200: pathResponse('Song deleted from playlist successfully', 'success', 'Lagu berhasil dihapus dari playlist!', null, 'deleteSongFromPlaylistResponseSchema'),
            401: pathResponse('Unauthorized', 'fail', 'Authentication failed'),
            403: pathResponse('Forbidden', 'fail', 'Anda tidak berhak mengakses resource ini'),
            404: pathResponse('Not Found', 'fail', 'Playlist gagal dihapus. Id tidak ditemukan!'),
          },
        },
      },
      validate: {
        params: Joi.object({
          id: Joi.string().required().example('playlist-12345'),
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
    path: '/playlists/{id}/activities',
    options: {
      handler: handler.getPlaylistActivitiesHandler,
      auth: 'openmusic_jwt',
      description: 'Get all activities in a playlist by the playlist ID',
      tags: ['api', 'playlists'],
      plugins: {
        'hapi-swagger': {
          responses: {
            200: pathResponse('Activities retrieved successfully', 'success', 'Aktivitas berhasil didapatkan!', {
              playlistId: Joi.string().example('playlist-12345'),
              activities: Joi.array().items({
                username: Joi.string().example('jprabowo'),
                title: Joi.string().example('Akhirnya ku menemukanmu'),
                action: Joi.string().example('add'),
                time: Joi.string().example('2025-01-01T00:00:00.000Z'),
              })
            }, 'getPlaylistActivitiesResponseSchema'),
            401: pathResponse('Unauthorized', 'fail', 'Authentication failed'),
            403: pathResponse('Forbidden', 'fail', 'Anda tidak berhak mengakses resource ini'),
            404: pathResponse('Not Found', 'fail', 'Playlist gagal dihapus. Id tidak ditemukan!'),
          },
        },
      },
      validate: {
        params: Joi.object({
          id: Joi.string().required().example('playlist-12345'),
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
];
