import { ServerRoute } from '@hapi/hapi';
import { pool } from '../../config/database';
import AuthenticationsHandler from './handler';
import { AuthenticationsService, UsersService } from '../../services';
import { TokenManager } from '../../tokenize/TokenManager';
import { AuthenticationsValidator } from '../../validators';

const authenticationsService = new  AuthenticationsService(pool);
const usersService = new UsersService(pool);
const handler = new AuthenticationsHandler(authenticationsService, usersService, TokenManager, AuthenticationsValidator);

export const routes: ServerRoute[] = [
  {
    method: 'POST',
    path: '/authentications',
    handler: handler.postAuthenticationHandler,
  },
  {
    method: 'PUT',
    path: '/authentications',
    handler: handler.putAuthenticationHandler,
  },
  {
    method: 'DELETE',
    path: '/authentications',
    handler: handler.deleteAuthenticationHandler,
  },
];
