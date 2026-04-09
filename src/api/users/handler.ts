import { Request, ResponseToolkit, ResponseObject } from '@hapi/hapi';
import { AppError } from '../../exceptions';
import { UsersService } from '../../services';
import { UsersValidator } from '../../validators';

class UsersHandler {
  constructor(
    private readonly _service: UsersService,
    private readonly _validator: typeof UsersValidator
  ) {
    this.postUserHandler = this.postUserHandler.bind(this);
  }

  async postUserHandler(request: Request, h: ResponseToolkit): Promise<ResponseObject> {
    try {
      this._validator.validateUserPayload(request.payload);
      const { username, password, fullname } = request.payload as { username: string, password: string, fullname: string };

      const userId = await this._service.addUser({ username, password, fullname });

      const response = h.response({
        status: 'success',
        message: 'Pengguna berhasil ditambahkan!',
        data: {
          userId,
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
}

export default UsersHandler;
