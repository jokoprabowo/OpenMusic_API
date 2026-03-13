import { Server, Plugin } from '@hapi/hapi';
import { routes } from './routes';

const albumsPlugin: Plugin<void> = {
  name: 'albums',
  version: '1.0.0',
  register: async (server: Server) => {
    server.route(routes);
  },
};

export default albumsPlugin;
