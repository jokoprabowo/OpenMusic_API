import { ServerRoute } from '@hapi/hapi';
import { pool } from '../../config/database';
import SongsHandler from './handler';
import { SongsService } from '../../services';
import { SongsValidator } from '../../validators';

const songsService = new SongsService(pool);
const handler = new SongsHandler(songsService, SongsValidator);

export const routes: ServerRoute[] = [
  {
    method: 'POST',
    path: '/songs',
    handler: handler.postSongHandler,
  },
  {
    method: 'GET',
    path: '/songs',
    handler: handler.getSongsHandler,
  },
  {
    method: 'GET',
    path: '/songs/{id}',
    handler: handler.getSongByIdHandler,
  },
  {
    method: 'PUT',
    path: '/songs/{id}',
    handler: handler.putSongByIdHandler,
  },
  {
    method: 'DELETE',
    path: '/songs/{id}',
    handler: handler.deleteSongByIdHandler,
  },
];
