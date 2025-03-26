class PlaylistsHandler {
  constructor(playlistsService, songsService, activitiesService, validator) {
    this._playlistsService = playlistsService;
    this._songsService = songsService;
    this._activitiesService = activitiesService;
    this._validator = validator;

    this.postPlaylistHandler = this.postPlaylistHandler.bind(this);
    this.getPlaylistsHandler = this.getPlaylistsHandler.bind(this);
    this.postSongToPlaylistHandler = this.postSongToPlaylistHandler.bind(this);
    this.getSongsByPlaylistIdhandler = this.getSongsByPlaylistIdhandler.bind(this);
    this.deleteSongFromPlaylistHandler = this.deleteSongFromPlaylistHandler.bind(this);
    this.deletePlaylistByIdHandler = this.deletePlaylistByIdHandler.bind(this);
    this.getPlaylistActivitiesHandler = this.getPlaylistActivitiesHandler.bind(this);
  }

  async postPlaylistHandler(request, h) {
    this._validator.validatePlaylistPayload(request.payload);

    const { name } = request.payload;
    const { id: credentialId } = request.auth.credentials;

    const playlistId = await this._playlistsService.addPlaylist(name, credentialId);
    const response = h.response({
      status: 'success',
      message: 'Playlist berhasil ditambahkan!',
      data: {
        playlistId,
      },
    }).code(201);
    return response;
  }

  async getPlaylistsHandler(request, h) {
    const { id: credentialId } = request.auth.credentials;

    const playlists = await this._playlistsService.getPlaylistsByUserId(credentialId);
    const response = h.response({
      status: 'success',
      data: {
        playlists,
      },
    });

    return response;
  }

  async postSongToPlaylistHandler(request, h) {
    this._validator.validateSongOnPlaylistPayload(request.payload);

    const { songId } = request.payload;
    const { id: playlistId } = request.params;
    const { id: credentialId } = request.auth.credentials;
    const action = 'add';

    await this._playlistsService.verifyPlaylistAccess(playlistId, credentialId);
    await this._songsService.addSongIntoPlaylist(playlistId, songId);
    await this._activitiesService.addActivities(playlistId, songId, credentialId, action);

    const response = h.response({
      status: 'success',
      message: 'Lagu berhasil ditambahkan ke dalam playlist!',
    }).code(201);

    return response;
  }

  async getSongsByPlaylistIdhandler(request, h) {
    const { id: playlistId } = request.params;
    const { id: credentialId } = request.auth.credentials;

    const playlist = await this._playlistsService.getPlaylistById(playlistId, credentialId);
    const songs = await this._songsService.getSongsByPlaylistId(playlistId);

    playlist.songs = songs;

    const response = h.response({
      status: 'success',
      data: {
        playlist,
      },
    });

    return response;
  }

  async deleteSongFromPlaylistHandler(request, h) {
    this._validator.validateSongOnPlaylistPayload(request.payload);

    const { songId } = request.payload;
    const { id: playlistId } = request.params;
    const { id: credentialId } = request.auth.credentials;
    const action = 'delete';

    await this._playlistsService.verifyPlaylistAccess(playlistId, credentialId);
    await this._songsService.deleteSongFromPlaylist(playlistId, songId);
    await this._activitiesService.addActivities(playlistId, songId, credentialId, action);

    const response = h.response({
      status: 'success',
      message: 'Lagu berhasil dihapus dari playlist!',
    });

    return response;
  }

  async deletePlaylistByIdHandler(request, h) {
    const { id } = request.params;
    const { id: credentialId } = request.auth.credentials;

    await this._playlistsService.deletePlaylistById(id, credentialId);

    const response = h.response({
      status: 'success',
      message: 'Playlist berhasil dihapus!',
    });

    return response;
  }

  async getPlaylistActivitiesHandler(request, h) {
    const { id: playlistId } = request.params;
    const { id: credentialId } = request.auth.credentials;

    await this._playlistsService.verifyPlaylistAccess(playlistId, credentialId);
    const activities = await this._activitiesService.getActivitiesByPlaylistId(playlistId);

    const response = h.response({
      status: 'success',
      data: {
        playlistId,
        activities,
      },
    });

    return response;
  }
}

module.exports = PlaylistsHandler;
