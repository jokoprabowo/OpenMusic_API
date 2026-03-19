import { Server, Plugin } from '@hapi/hapi';
import { routes } from './routes';

const playlistsPlugin: Plugin<void> = {
  name: 'playlists',
  version: '1.0.0',
  register: async (server: Server) => {
    server.route(routes);
  },
};

export default playlistsPlugin;
