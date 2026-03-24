import { ServerRoute } from '@hapi/hapi';
import { pool } from '../../config/database';
import UsersHandler from './handler';
import { UsersService } from '../../services';
import { UsersValidator } from '../../validators';

const usersService = new UsersService(pool);
const handler = new UsersHandler(usersService, UsersValidator);

export const routes: ServerRoute[] = [
  {
    method: 'POST',
    path: '/users',
    handler: handler.postUserHandler,
  },
];
