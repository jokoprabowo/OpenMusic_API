import { Server, Plugin } from '@hapi/hapi';
import { routes } from './routes';

const collaborationsPlugin: Plugin<void> = {
  name: 'collaborations',
  version: '1.0.0',
  register: async (server: Server) => {
    server.route(routes);
  },
};

export default collaborationsPlugin;
