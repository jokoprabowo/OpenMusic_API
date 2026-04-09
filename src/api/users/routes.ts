import { ServerRoute } from '@hapi/hapi';
import { pool } from '../../config/database';
import UsersHandler from './handler';
import { UsersService } from '../../services';
import { UsersValidator } from '../../validators';
import { ClientError } from '../../exceptions';
import { pathResponse } from '../path';
import Joi from 'joi';

const usersService = new UsersService(pool);
const handler = new UsersHandler(usersService, UsersValidator);

export const routes: ServerRoute[] = [
  {
    method: 'POST',
    path: '/users',
    options: {
      handler: handler.postUserHandler,
      description: 'Create a new user',
      tags: ['api', 'users'],
      plugins: {
        'hapi-swagger': {
          responses: {
            201: pathResponse('User created successfully', 'success', 'Pengguna berhasil ditambahkan!', {
              userId: Joi.string().example('user-12345'),
            }, 'CreateUserResponseSchema'),
            400: pathResponse('Bad Request', 'fail', 'Invalid request payload'),
          },
        },
      },
      validate: {
        payload: Joi.object({
          username: Joi.string().required().example('jprabowo'),
          password: Joi.string().required().example('secret'),
          fullname: Joi.string().required().example('Joko Prabowo'),
        }).label('CreateUserPayloadSchema'),
        failAction: (request, h, err) => {
          throw new ClientError(err?.message as string);
        },
      },
    },
  },
];
