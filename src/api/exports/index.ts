import { Server, Plugin } from '@hapi/hapi';
import { routes } from './routes';

const exportsPlugin: Plugin<void> = {
  name: 'exports',
  version: '1.0.0',
  register: async (server: Server) => {
    server.route(routes);
  },
};

export default exportsPlugin;
