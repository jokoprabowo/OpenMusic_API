import { ServerRoute } from '@hapi/hapi';
import { pool } from '../../config/database';
import ExportsHandler from './handler';
import { CollaborationsService, PlaylistsService, SongsService, UsersService, ProducerService } from '../../services';
import { ExportsValidator } from '../../validators';

const usersService = new UsersService(pool);
const collaborationsService = new CollaborationsService(pool, usersService);
const songsService = new SongsService(pool);
const playlistsService = new PlaylistsService(pool, collaborationsService, songsService);
const handler = new ExportsHandler(ProducerService, playlistsService, ExportsValidator);

export const routes: ServerRoute[] = [
  {
    method: 'POST',
    path: '/export/playlists/{id}',
    handler: handler.postExportPlaylistHandler,
    options: {
      auth: 'openmusic_jwt',
    },
  },
];
