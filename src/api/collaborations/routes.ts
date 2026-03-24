import { ServerRoute } from '@hapi/hapi';
import { pool } from '../../config/database';
import CollaborationsHandler from './handler';
import { CollaborationsService, PlaylistsService, SongsService, UsersService } from '../../services';
import { CollaborationsValidator } from '../../validators';

const usersService = new UsersService(pool);
const songsService = new SongsService(pool);
const collaborationsService = new CollaborationsService(pool, usersService);
const playlistsService = new PlaylistsService(pool, collaborationsService, songsService);
const handler = new CollaborationsHandler(collaborationsService, playlistsService, CollaborationsValidator);

export const routes: ServerRoute[] = [
  {
    method: 'POST',
    path: '/collaborations',
    handler: handler.postCollaborationHandler,
    options: {
      auth: 'openmusic_jwt',
    },
  },
  {
    method: 'DELETE',
    path: '/collaborations',
    handler: handler.deleteCollaborationHandler,
    options: {
      auth: 'openmusic_jwt',
    },
  },
];
