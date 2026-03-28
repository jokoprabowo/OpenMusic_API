import { Request, ResponseToolkit, ResponseObject } from '@hapi/hapi';
import { PlayHistoryService, SearchHistoryService } from '../../services';

class HistoryHandler {
  constructor(
    private readonly _playHistoryService: PlayHistoryService,
    private readonly _searchHistoryService: SearchHistoryService,
  ){
    this.postPlayHistoryHandler = this.postPlayHistoryHandler.bind(this);
    this.postSearchHistoryHandler = this.postSearchHistoryHandler.bind(this);
    this.getPlayHistoriesHandler = this.getPlayHistoriesHandler.bind(this);
    this.getSearchHistoriesHandler = this.getSearchHistoriesHandler.bind(this);
  }

  async postPlayHistoryHandler(request: Request, h: ResponseToolkit): Promise<ResponseObject> {
    try {
      const { id: credentialId } = request.auth.credentials as { id: string};
      const { songId } = request.payload as { songId: string };
      await this._playHistoryService.create(credentialId, songId);
      const response = h.response({
        status: 'success',
        message: 'Sejarah berhasil disimpan.',
      }).code(201);
      return response;
    } catch (error) {
      const response = h.response({
        status: 'error',
        message: 'Maaf, terjadi kegagalan pada server kami.',
      }).code(500);
      console.error(error);
      return response;
    }
  }

  async postSearchHistoryHandler(request: Request, h: ResponseToolkit): Promise<ResponseObject> {
    try {
      const { id: credentialId } = request.auth.credentials as { id: string};
      const { query } = request.query as { query: string};
      await this._searchHistoryService.create(credentialId, query);
      const response = h.response({
        status: 'success',
        message: 'Sejarah berhasil disimpan.',
      }).code(201);
      return response;
    } catch (error) {
      const response = h.response({
        status: 'error',
        message: 'Maaf, terjadi kegagalan pada server kami.',
      }).code(500);
      console.error(error);
      return response;
    }
  }

  async getPlayHistoriesHandler(request: Request, h: ResponseToolkit): Promise<ResponseObject> {
    try {
      const { id: credentialId } = request.auth.credentials as { id: string};
      const histories = await this._playHistoryService.findAllByUserId(credentialId);
      const response = h.response({
        status: 'success',
        message: 'Sejarah berhasil didapatkan.',
        data: {
          histories,
        }
      }).code(200);
      return response;
    } catch (error) {
      const response = h.response({
        status: 'error',
        message: 'Maaf, terjadi kegagalan pada server kami.',
      }).code(500);
      console.error(error);
      return response;
    }
  }

  async getSearchHistoriesHandler(request: Request, h: ResponseToolkit): Promise<ResponseObject> {
    try {
      const { id: credentialId } = request.auth.credentials as { id: string};
      const histories = await this._searchHistoryService.findAllByUserId(credentialId);
      const response = h.response({
        status: 'success',
        message: 'Sejarah berhasil didapatkan.',
        data: {
          histories,
        }
      }).code(200);
      return response;
    } catch (error) {
      const response = h.response({
        status: 'error',
        message: 'Maaf, terjadi kegagalan pada server kami.',
      }).code(500);
      console.error(error);
      return response;
    }
  }
}

export default HistoryHandler;
