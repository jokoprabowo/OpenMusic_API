import { Request, ResponseToolkit, ResponseObject } from '@hapi/hapi';
import { AppError } from '../../exceptions';
import { AlbumsService, StorageService } from  '../../services';
import { AlbumsValidator } from '../../validators';
import { Readable } from 'node:stream';

type UploadedFile = Readable & {
  hapi: {
    filename: string;
    headers: Record<string, string>;
  };
};

class AlbumsHandler {
  constructor(
    private readonly _albumsService: AlbumsService,
    private readonly _storageService: StorageService,
    private readonly _validator: typeof AlbumsValidator,
  ) {
    this.postAlbumHandler = this.postAlbumHandler.bind(this);
    this.getAlbumByIdHandler = this.getAlbumByIdHandler.bind(this);
    this.putAlbumByIdHandler = this.putAlbumByIdHandler.bind(this);
    this.deleteAlbumByIdHandler = this.deleteAlbumByIdHandler.bind(this);
    this.postAlbumCoverHandler = this.postAlbumCoverHandler.bind(this);
    this.postLikeAlbumByIdHandler = this.postLikeAlbumByIdHandler.bind(this);
    this.deleteLikeAlbumByIdHandler = this.deleteLikeAlbumByIdHandler.bind(this);
    this.getLikesAlbumByIdHandler = this.getLikesAlbumByIdHandler.bind(this);
  }

  async postAlbumHandler(request: Request, h: ResponseToolkit): Promise<ResponseObject> {
    try {
      this._validator.validateAlbumPayload(request.payload);
      const { name, year, cover } = request.payload as { name: string, year: number, cover: string };
      const albumId = await this._albumsService.addAlbum(name, year, cover);

      const response = h.response({
        status: 'success',
        message: 'Album berhasil ditambahkan',
        data: {
          albumId,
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

  async getAlbumByIdHandler(request: Request, h: ResponseToolkit): Promise<ResponseObject> {
    try {
      const { id } = request.params;
      const album = await this._albumsService.getAlbumById(id);

      const response = h.response({
        status: 'success',
        message: 'Album berhasil ditemukan',
        data: {
          album,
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

  async putAlbumByIdHandler(request: Request, h: ResponseToolkit): Promise<ResponseObject> {
    try {
      this._validator.validateAlbumPayload(request.payload);
      const { id } = request.params;
      const { name, year } = request.payload as { name: string, year: number };
      await this._albumsService.editAlbumById(id, name, year);

      const response = h.response({
        status: 'success',
        message: 'Album berhasil diperbarui',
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

  async deleteAlbumByIdHandler(request: Request, h: ResponseToolkit): Promise<ResponseObject> {
    try {
      const { id } = request.params;
      await this._albumsService.deleteAlbumById(id);

      const response = h.response({
        status: 'success',
        message: 'Album berhasil dihapus',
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

  async postAlbumCoverHandler(request: Request, h: ResponseToolkit): Promise<ResponseObject> {
    try {
      const { cover } = request.payload as { cover: UploadedFile };

      this._validator.validateAlbumCoverPayload(cover.hapi.headers);

      const filename = await this._storageService.writeFile(cover, cover.hapi);

      const fileLocation = `http://${process.env.HOST}:${process.env.PORT}/albums/images/${filename}`;

      await this._albumsService.addAlbumCover(request.params.id, fileLocation);

      const response = h.response({
        status: 'success',
        message: 'Sampul berhasil diunggah',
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

  async postLikeAlbumByIdHandler(request: Request, h: ResponseToolkit): Promise<ResponseObject> {
    try {
      const { id } = request.params;
      const { id: credentialId } = request.auth.credentials as { id: string };

      await this._albumsService.addLikeAlbumById(id, credentialId);

      const response = h.response({
        status: 'success',
        message: 'Like berhasil ditambahkan',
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

  async deleteLikeAlbumByIdHandler(request: Request, h: ResponseToolkit): Promise<ResponseObject> {
    try {
      const { id } = request.params;
      const { id: credentialId } = request.auth.credentials as { id: string };

      await this._albumsService.deleteLikeAlbumById(id, credentialId);

      const response = h.response({
        status: 'success',
        message: 'Like berhasil dihapus',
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

  async getLikesAlbumByIdHandler(request: Request, h: ResponseToolkit): Promise<ResponseObject> {
    try {
      const { id } = request.params;

      const { likes, source } = await this._albumsService.getLikesAlbumById(id);
      const response = h.response({
        status: 'success',
        message: 'Total like album berhasil ditemukan',
        data: {
          likes,
        },
      }).code(200).header('X-Data-Source', source);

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

export default AlbumsHandler;
