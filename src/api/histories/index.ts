import { Server, Plugin } from '@hapi/hapi';
import { routes } from './routes';

const historiesPlugin: Plugin<void> = {
  name: 'histories',
  version: '1.0.0',
  register: async (server: Server) => {
    server.route(routes);
  },
};

export default historiesPlugin;
