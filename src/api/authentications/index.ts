import { Server, Plugin } from '@hapi/hapi';
import { routes } from './routes';

const authenticationsPlugin: Plugin<void> = {
  name: 'authentications',
  version: '1.0.0',
  register: async (server: Server) => {
    server.route(routes);
  },
};

export default authenticationsPlugin;
