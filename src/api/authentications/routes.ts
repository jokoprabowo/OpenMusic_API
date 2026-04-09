import { ServerRoute } from '@hapi/hapi';
import { pool } from '../../config/database';
import AuthenticationsHandler from './handler';
import { AuthenticationsService, UsersService } from '../../services';
import { TokenManager } from '../../tokenize/TokenManager';
import { AuthenticationsValidator } from '../../validators';
import { ClientError } from '../../exceptions';
import { pathResponse } from '../path';
import Joi from 'joi';

const authenticationsService = new  AuthenticationsService(pool);
const usersService = new UsersService(pool);
const handler = new AuthenticationsHandler(authenticationsService, usersService, TokenManager, AuthenticationsValidator);

export const routes: ServerRoute[] = [
  {
    method: 'POST',
    path: '/authentications',
    options: {
      handler: handler.postAuthenticationHandler,
      description: 'Create a new authentication',
      tags: ['api', 'authentications'],
      plugins: {
        'hapi-swagger': {
          responses: {
            201: pathResponse('Authentication created successfully', 'success', 'Authentication berhasil ditambahkan', {
              accessToken: Joi.string().example('eyJhbGci0iJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiJ1c2VyLTIzNDU2IiwiaWF0IjoxNjg4ODg4ODg4fQ.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c'),
              refreshToken: Joi.string().example('eyJhbGci0iJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiJ1c2VyLTIzNDU2IiwiaWF0IjoxNjg4ODg4ODg4fQ.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c'),
            }, 'postAuthenticationResponseSchema'),
            400: pathResponse('Bad Request', 'fail', '"username" is required'),
            401: pathResponse('Unauthorized', 'fail', 'Authentication failed'),
          },
        },
      },
      validate: {
        payload: Joi.object({
          username: Joi.string().required().example('jprabowo'),
          password: Joi.string().required().example('secret'),
          deviceInfo: Joi.string().optional().example('Mozilla/5.0 (Windows NT 10.0; Win64; x64)'),
          ipAddress: Joi.string().optional().example('127.0.0.1'),
        }).label('postAuthenticationPayloadSchema'),
        failAction: (request, h, err) => {
          throw new ClientError(err?.message as string);
        },
      },
    },
  },
  {
    method: 'PUT',
    path: '/authentications',
    options: {
      handler: handler.putAuthenticationHandler,
      description: 'Refresh an authentication',
      tags: ['api', 'authentications'],
      plugins: {
        'hapi-swagger': {
          responses: {
            200: pathResponse('Authentication updated successfully', 'success', 'Access token berhasil diperbarui', {
              refreshToken: Joi.string().example('eyJhbGci0iJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiJ1c2VyLTIzNDU2IiwiaWF0IjoxNjg4ODg4ODg4fQ.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c'),
            }, 'putAuthenticationResponseSchema'),
            400: pathResponse('Bad Request', 'fail', '"refreshToken" is required'),
            401: pathResponse('Unauthorized', 'fail', 'Authentication failed'),
          },
        },
      },
      validate: {
        payload: Joi.object({
          refreshToken: Joi.string().example('eyJhbGci0iJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiJ1c2VyLTIzNDU2IiwiaWF0IjoxNjg4ODg4ODg4fQ.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c'),
        }).label('putAuthenticationPayloadSchema'),
        failAction: (request, h, err) => {
          throw new ClientError(err?.message as string);
        },
      },
    }
  },
  {
    method: 'DELETE',
    path: '/authentications',
    options: {
      handler: handler.deleteAuthenticationHandler,
      description: 'Logout an authentication',
      tags: ['api', 'authentications'],
      plugins: {
        'hapi-swagger': {
          responses: {
            200: pathResponse('Authentication deleted successfully', 'success', 'Refresh token berhasil dihapus', {
              refreshToken: Joi.string().example('eyJhbGci0iJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiJ1c2VyLTIzNDU2IiwiaWF0IjoxNjg4ODg4ODg4fQ.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c'),
            }, 'deleteAuthenticationResponseSchema'),
            400: pathResponse('Bad Request', 'fail', '"refreshToken" is required'),
          },
        },
      },
      validate: {
        payload: Joi.object({
          refreshToken: Joi.string().example('eyJhbGci0iJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiJ1c2VyLTIzNDU2IiwiaWF0IjoxNjg4ODg4ODg4fQ.SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c'),
        }).label('deleteAuthenticationPayloadSchema'),
        failAction: (request, h, err) => {
          throw new ClientError(err?.message as string);
        },
      },
    }
  },
];
