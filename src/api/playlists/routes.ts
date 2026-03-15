import { ServerRoute } from '@hapi/hapi';
import { pool } from '../../config/database';
import PlaylistsHandler from './handler';
import { ActivitiesService, CollaborationsService, PlaylistsService, SongsService, UsersService } from '../../services';
import { PlaylistsValidator } from '../../validators';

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
    handler: handler.postPlaylistHandler,
    options: {
      auth: 'openmusic_jwt',
    },
  },
  {
    method: 'GET',
    path: '/playlists',
    handler: handler.getPlaylistsHandler,
    options: {
      auth: 'openmusic_jwt',
    },
  },
  {
    method: 'DELETE',
    path: '/playlists/{id}',
    handler: handler.deletePlaylistByIdHandler,
    options: {
      auth: 'openmusic_jwt',
    },
  },
  {
    method: 'POST',
    path: '/playlists/{id}/songs',
    handler: handler.postSongToPlaylistHandler,
    options: {
      auth: 'openmusic_jwt',
    },
  },
  {
    method: 'GET',
    path: '/playlists/{id}/songs',
    handler: handler.getSongsByPlaylistIdhandler,
    options: {
      auth: 'openmusic_jwt',
    },
  },
  {
    method: 'DELETE',
    path: '/playlists/{id}/songs',
    handler: handler.deleteSongFromPlaylistHandler,
    options: {
      auth: 'openmusic_jwt',
    },
  },
  {
    method: 'GET',
    path: '/playlists/{id}/activities',
    handler: handler.getPlaylistActivitiesHandler,
    options: {
      auth: 'openmusic_jwt',
    },
  },
];
