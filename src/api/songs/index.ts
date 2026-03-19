import { Server, Plugin } from '@hapi/hapi';
import { routes } from './routes';

const songsPlugin: Plugin<void> = {
  name: 'songs',
  version: '1.0.0',
  register: async (server: Server) => {
    server.route(routes);
  },
};

export default songsPlugin;
