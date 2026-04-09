import { ServerRoute } from '@hapi/hapi';
import { playHistoryModel, searchHistoryModel } from '../../models';
import { PlayHistoryService, SearchHistoryService } from '../../services';
import HistoryHandler from './handler';
import { ClientError } from '../../exceptions';
import { pathResponse } from '../path';
import Joi from 'joi';

const playHistoryService = new PlayHistoryService(playHistoryModel);
const searchHistoryService = new SearchHistoryService(searchHistoryModel);
const handler = new HistoryHandler(playHistoryService, searchHistoryService);

export const routes: ServerRoute[] = [
  {
    method: 'POST',
    path: '/histories/play',
    options: {
      handler: handler.postPlayHistoryHandler,
      auth: 'openmusic_jwt',
      description: 'Add play history',
      tags: ['api', 'histories'],
      plugins: {
        'hapi-swagger': {
          responses: {
            201: pathResponse('Play history created successfully', 'success', 'Sejarah berhasil disimpan.'),
            401: pathResponse('Unauthorized', 'fail', 'Authentication failed'),
          },
        },
      },
      validate: {
        payload: Joi.object({
          songId: Joi.string().required().example('song-12345'),
        }).label('postPlayHistoryPayloadSchema'),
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
    method: 'POST',
    path: '/histories/search',
    options: {
      handler: handler.postSearchHistoryHandler,
      auth: 'openmusic_jwt',
      description: 'Add search history',
      tags: ['api', 'histories'],
      plugins: {
        'hapi-swagger': {
          responses: {
            201: pathResponse('Search history created successfully', 'success', 'Sejarah berhasil disimpan.'),
            401: pathResponse('Unauthorized', 'fail', 'Authentication failed'),
          },
        },
      },
      validate: {
        query: Joi.object({
          query: Joi.string().required().example('Akhirnya ku menemukanmu')
        }).label('postSearchHistoryQuerySchema'),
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
    method: 'GET',
    path: '/histories/play',
    options: {
      handler: handler.getPlayHistoriesHandler,
      auth: 'openmusic_jwt',
      description: 'Get play histories',
      tags: ['api', 'histories'],
      plugins: {
        'hapi-swagger': {
          responses: {
            200: pathResponse('Playhistories retrieved successfully', 'success', 'Sejarah berhasil didapatkan.'),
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
    method: 'GET',
    path: '/histories/search',
    options: {
      handler: handler.getSearchHistoriesHandler,
      auth: 'openmusic_jwt',
      description: 'Get search histories',
      tags: ['api', 'histories'],
      plugins: {
        'hapi-swagger': {
          responses: {
            200: pathResponse('Search histories retrieved successfully', 'success', 'Sejarah berhasil didapatkan.'),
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
];