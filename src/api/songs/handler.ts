import { Request, ResponseToolkit, ResponseObject } from '@hapi/hapi';
import { AppError } from '../../exceptions';
import { SongsService } from '../../services';
import { SongsValidator } from '../../validators';

class SongsHandler {
  constructor(
    private readonly _service: SongsService, 
    private readonly _validator: typeof SongsValidator
  ) {
    this.postSongHandler = this.postSongHandler.bind(this);
    this.getSongsHandler = this.getSongsHandler.bind(this);
    this.getSongByIdHandler = this.getSongByIdHandler.bind(this);
    this.putSongByIdHandler = this.putSongByIdHandler.bind(this);
    this.deleteSongByIdHandler = this.deleteSongByIdHandler.bind(this);
  }

  async postSongHandler(request: Request, h: ResponseToolkit): Promise<ResponseObject> {
    try {
      this._validator.validateSongPayload(request.payload);
      const { title, year, genre, performer, duration, albumId } = request.payload as { 
        title: string, year: string, genre: string, performer: string, duration: number | null, albumId: string | null,
       };
      const songId = await this._service.addSong({ title, year, genre, performer, duration, albumId });

      const response = h.response({
        status: 'success',
        message: 'Lagu berhasil ditambahkan!',
        data: {
          songId,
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
      });
      response.code(500);
      console.error(error);
      return response;
    }
  }

  async getSongsHandler(request: Request, h: ResponseToolkit): Promise<ResponseObject> {
    try {
      const { title, performer } = request.query as { title: string | null, performer: string | null};
      const songs = await this._service.getSongs({ title, performer });
      const response = h.response({
        status: 'success',
        message: 'Lagu berhasil didapatkan',
        data: {
          songs,
        },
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
      });
      console.log(error);
      return response;
    }
  }

  async getSongByIdHandler(request: Request, h: ResponseToolkit): Promise<ResponseObject> {
    try {
      const { id } = request.params;
      const song = await this._service.getSongById(id);

      const response = h.response({
        status: 'success',
        message: 'Lagu berhasil didapatkan',
        data: {
          song,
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
      });
      console.log(error);
      return response;
    }
  }

  async putSongByIdHandler(request: Request, h: ResponseToolkit): Promise<ResponseObject> {
    try {
      this._validator.validateSongPayload(request.payload);
      const { id } = request.params;
      const {
        title, year, genre, performer, duration, albumId,
      } = request.payload as {
        title: string, year: number, genre: string, performer: string, duration: number | null, albumId: string | null,
      };

      await this._service.editSongById(id, { title, year, genre, performer, duration, albumId });

      const response = h.response({
        status: 'success',
        message: 'Lagu berhasil diperbarui',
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
      });
      console.log(error);
      return response;
    }
  }

  async deleteSongByIdHandler(request: Request, h: ResponseToolkit): Promise<ResponseObject> {
    try {
      const { id } = request.params;
      await this._service.deleteSongById(id);

      const response = h.response({
        status: 'success',
        message: 'Lagu berhasil dihapus!',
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
      });
      console.log(error);
      return response;
    }
  }
}

export default SongsHandler;
