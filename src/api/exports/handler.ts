import { Request, ResponseToolkit, ResponseObject } from '@hapi/hapi';
import { AppError } from '../../exceptions';
import { PlaylistsService, ProducerService } from '../../services';
import { ExportsValidator } from '../../validators';

class ExportsHandler {
  constructor(
    private readonly _producerService: typeof ProducerService,
    private readonly _playlistsService: PlaylistsService,
    private readonly _validator: typeof ExportsValidator
  ) {
    this.postExportPlaylistHandler = this.postExportPlaylistHandler.bind(this);
  }

  async postExportPlaylistHandler(request: Request, h: ResponseToolkit): Promise<ResponseObject> {
    try {
      this._validator.validateExportPlaylistPayload(request.payload);
      const { targetEmail } = request.payload as { targetEmail: string };
      const { id: credentialId } = request.auth.credentials as { id: string };
      const { id: playlistId } = request.params as { id: string };

      await this._playlistsService.verifyPlaylistOwner(
        playlistId,
        credentialId,
      );

      const message = {
        playlistId,
        targetEmail,
      };

      await this._producerService.sendMessage('export:playlist', JSON.stringify(message));

      return h.response({
        status: 'success',
        message: 'Permintaan Anda sedang kami proses',
      }).code(201);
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

export default ExportsHandler;
