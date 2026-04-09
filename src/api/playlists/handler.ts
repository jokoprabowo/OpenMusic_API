import { Request, ResponseToolkit, ResponseObject } from '@hapi/hapi';
import { AppError } from '../../exceptions';
import { ActivitiesService, PlaylistsService, SongsService } from '../../services';
import { PlaylistsValidator } from '../../validators';

class PlaylistsHandler {
  constructor(
    private readonly _activitiesService: ActivitiesService,
    private readonly _playlistsService: PlaylistsService, 
    private readonly _songsService: SongsService,
    private readonly _validator: typeof PlaylistsValidator
  ) {
    this.postPlaylistHandler = this.postPlaylistHandler.bind(this);
    this.getPlaylistsHandler = this.getPlaylistsHandler.bind(this);
    this.postSongToPlaylistHandler = this.postSongToPlaylistHandler.bind(this);
    this.getSongsByPlaylistIdhandler = this.getSongsByPlaylistIdhandler.bind(this);
    this.deleteSongFromPlaylistHandler = this.deleteSongFromPlaylistHandler.bind(this);
    this.deletePlaylistByIdHandler = this.deletePlaylistByIdHandler.bind(this);
    this.getPlaylistActivitiesHandler = this.getPlaylistActivitiesHandler.bind(this);
  }

  async postPlaylistHandler(request: Request, h: ResponseToolkit): Promise<ResponseObject> {
    try {
      this._validator.validatePlaylistPayload(request.payload);

      const { name } = request.payload  as { name: string };
      const { id: credentialId } = request.auth.credentials as { id: string };

      const playlistId = await this._playlistsService.addPlaylist(name, credentialId);
      const response = h.response({
        status: 'success',
        message: 'Playlist berhasil ditambahkan!',
        data: {
          playlistId,
        },
      }).code(201);
      return response;
    } catch (error) {
      if (error instanceof AppError) {
        const response = h.response({
          status: error.status,
          message: error.message,
        }).code(error.statusCode);
        return response;
      }

      const response = h.response({
        status: 'error',
        message: 'Maaf, terjadi kegagalan pada server kami.',
      }).code(500);
      console.error(error);
      return response;
    }
  }

  async getPlaylistsHandler(request: Request, h: ResponseToolkit): Promise<ResponseObject> {
    try {
      const { id: credentialId } = request.auth.credentials as { id: string };

      const playlists = await this._playlistsService.getPlaylistsByUserId(credentialId);
      const response = h.response({
        status: 'success',
        message: 'Playlist berhasil diambil!',
        data: {
          playlists,
        },
      }).code(200);

      return response;
    } catch (error) {
      if (error instanceof AppError) {
        const response = h.response({
          status: error.status,
          message: error.message,
        }).code(error.statusCode);
        return response;
      }

      const response = h.response({
        status: 'error',
        message: 'Maaf, terjadi kegagalan pada server kami.',
      }).code(500);
      console.error(error);
      return response;
    }
  }

  async postSongToPlaylistHandler(request: Request, h: ResponseToolkit): Promise<ResponseObject> {
    try {
      this._validator.validateSongOnPlaylistPayload(request.payload);

      const { songId } = request.payload as { songId: string };
      const { id: playlistId } = request.params as { id: string };
      const { id: credentialId } = request.auth.credentials as { id: string };
      const action = 'add';

      await this._playlistsService.verifyPlaylistAccess(playlistId, credentialId);
      await this._songsService.addSongIntoPlaylist(playlistId, songId);
      await this._activitiesService.addActivities(playlistId, songId, credentialId, action);

      const response = h.response({
        status: 'success',
        message: 'Lagu berhasil ditambahkan ke dalam playlist!',
      }).code(201);

      return response;
    } catch (error) {
      if (error instanceof AppError) {
        const response = h.response({
          status: error.status,
          message: error.message,
        }).code(error.statusCode);
        return response;
      }

      const response = h.response({
        status: 'error',
        message: 'Maaf, terjadi kegagalan pada server kami.',
      }).code(500);
      console.error(error);
      return response;
    }
  }

  async getSongsByPlaylistIdhandler(request: Request, h: ResponseToolkit): Promise<ResponseObject> {
    try {
      const { id: playlistId } = request.params as { id: string };
      const { id: credentialId } = request.auth.credentials as { id: string };

      const playlist = await this._playlistsService.getPlaylistById(playlistId, credentialId);
      const songs = await this._songsService.getSongsByPlaylistId(playlistId);

      playlist.songs = songs;

      const response = h.response({
        status: 'success',
        message: 'Lagu berhasil didapatkan!',
        data: {
          playlist,
        },
      }).code(200);

      return response;
    } catch (error) {
      if (error instanceof AppError) {
        const response = h.response({
          status: error.status,
          message: error.message,
        }).code(error.statusCode);
        return response;
      }

      const response = h.response({
        status: 'error',
        message: 'Maaf, terjadi kegagalan pada server kami.',
      }).code(500);
      console.error(error);
      return response;
    }
  }

  async deleteSongFromPlaylistHandler(request: Request, h: ResponseToolkit): Promise<ResponseObject> {
    try {
      this._validator.validateSongOnPlaylistPayload(request.payload);

      const { songId } = request.payload as { songId: string };
      const { id: playlistId } = request.params as { id: string };
      const { id: credentialId } = request.auth.credentials as { id: string };
      const action = 'delete';

      await this._playlistsService.verifyPlaylistAccess(playlistId, credentialId);
      await this._songsService.deleteSongFromPlaylist(playlistId, songId);
      await this._activitiesService.addActivities(playlistId, songId, credentialId, action);

      const response = h.response({
        status: 'success',
        message: 'Lagu berhasil dihapus dari playlist!',
      }).code(200);

      return response;
    } catch (error) {
      if (error instanceof AppError) {
        const response = h.response({
          status: error.status,
          message: error.message,
        }).code(error.statusCode);
        return response;
      }

      const response = h.response({
        status: 'error',
        message: 'Maaf, terjadi kegagalan pada server kami.',
      }).code(500);
      console.error(error);
      return response;
    }
  }

  async deletePlaylistByIdHandler(request: Request, h: ResponseToolkit): Promise<ResponseObject> {
    try {
      const { id } = request.params as { id: string };
      const { id: credentialId } = request.auth.credentials as { id: string };

      await this._playlistsService.deletePlaylistById(id, credentialId);

      const response = h.response({
        status: 'success',
        message: 'Playlist berhasil dihapus!',
      }).code(200);

      return response;
    } catch (error) {
      if (error instanceof AppError) {
        const response = h.response({
          status: error.status,
          message: error.message,
        }).code(error.statusCode);
        return response;
      }

      const response = h.response({
        status: 'error',
        message: 'Maaf, terjadi kegagalan pada server kami.',
      }).code(500);
      console.error(error);
      return response;
    }
  }

  async getPlaylistActivitiesHandler(request: Request, h: ResponseToolkit): Promise<ResponseObject> {
    
    try {
      const { id: playlistId } = request.params as { id: string };
      const { id: credentialId } = request.auth.credentials as { id: string };

      await this._playlistsService.verifyPlaylistAccess(playlistId, credentialId);
      const activities = await this._activitiesService.getActivitiesByPlaylistId(playlistId);

      const response = h.response({
        status: 'success',
        message: 'Aktivitas berhasil didapatkan!',
        data: {
          playlistId,
          activities,
        },
      }).code(200);

      return response;
    } catch (error) {
      if (error instanceof AppError) {
        const response = h.response({
          status: error.status,
          message: error.message,
        }).code(error.statusCode);
        return response;
      }

      const response = h.response({
        status: 'error',
        message: 'Maaf, terjadi kegagalan pada server kami.',
      }).code(500);
      console.error(error);
      return response;
    }
  }
}

export default PlaylistsHandler;
