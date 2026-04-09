import { Request, ResponseToolkit, ResponseObject } from '@hapi/hapi';
import { AppError } from '../../exceptions';
import { CollaborationsService, PlaylistsService } from '../../services';
import { CollaborationsValidator } from '../../validators';

class CollaboraionsHandler {
  constructor(
    private readonly _collaborationsService: CollaborationsService,
    private readonly _playlistsService: PlaylistsService,
    private readonly _validator: typeof CollaborationsValidator,
  ) {
    this.postCollaborationHandler = this.postCollaborationHandler.bind(this);
    this.deleteCollaborationHandler = this.deleteCollaborationHandler.bind(this);
  }

  async postCollaborationHandler(request: Request, h: ResponseToolkit): Promise<ResponseObject> {
    try {
      this._validator.validateCollaborationPayload(request.payload);

      const { playlistId, userId } = request.payload as { playlistId: string, userId: string };
      const { id: credentialId } = request.auth.credentials as { id: string};

      await this._playlistsService.verifyPlaylistOwner(playlistId, credentialId);
      const collaborationId = await this._collaborationsService.addCollaboration(playlistId, userId);
      const response = h.response({
        status: 'success',
        message: 'Kolaborasi berhasil ditambahkan!',
        data: {
          collaborationId,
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

  async deleteCollaborationHandler(request: Request, h: ResponseToolkit): Promise<ResponseObject> {
    try {
      this._validator.validateCollaborationPayload(request.payload);

      const { playlistId, userId } = request.payload as { playlistId: string, userId: string };
      const { id: credentialId } = request.auth.credentials as { id: string};

      await this._playlistsService.verifyPlaylistOwner(playlistId, credentialId);
      await this._collaborationsService.deleteCollaborationByPlaylistAndUserId(playlistId, userId);
      const response = h.response({
        status: 'success',
        message: 'Kolaborasi berhasil dihapus!',
      });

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

export default CollaboraionsHandler;
