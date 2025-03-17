const CollaboraionsHandler = require('./handler');
const routes = require('./routes');

module.exports = {
  name: 'collaborations',
  version: '1.0.0',
  register: async (server, {
    playlistsService,
    collaborationsService,
    validator,
  }) => {
    const collaboraionsHandler = new CollaboraionsHandler(
      playlistsService,
      collaborationsService,
      validator,
    );
    server.route(routes(collaboraionsHandler));
  },
};
