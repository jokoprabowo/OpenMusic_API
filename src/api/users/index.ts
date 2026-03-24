import { Server, Plugin } from '@hapi/hapi';
import { routes } from './routes';

const usersPlugin: Plugin<void> = {
  name: 'users',
  version: '1.0.0',
  register: async (server: Server) => {
    server.route(routes);
  },
};

export default usersPlugin;
