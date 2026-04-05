import { Request, ResponseToolkit, ResponseObject } from '@hapi/hapi';
import { AppError, ClientError } from '../../exceptions';
import { AuthenticationsService, UsersService } from '../../services';
import { TokenManager } from '../../tokenize/TokenManager';
import { AuthenticationsValidator } from '../../validators';

class AuthenticationsHandler {
  constructor(
    private readonly _authenticationsService: AuthenticationsService,
    private readonly _usersService: UsersService,
    private readonly _tokenManager: typeof TokenManager,
    private readonly _validator: typeof AuthenticationsValidator,
  ) {
    this.postAuthenticationHandler = this.postAuthenticationHandler.bind(this);
    this.putAuthenticationHandler = this.putAuthenticationHandler.bind(this);
    this.deleteAuthenticationHandler = this.deleteAuthenticationHandler.bind(this);
  }

  async postAuthenticationHandler(request: Request, h: ResponseToolkit): Promise<ResponseObject> {
    try {
      this._validator.validatePostAuthenticationPayload(request.payload);

      const { username, password, deviceInfo, ipAddress } = request.payload as 
      { username: string, password: string, deviceInfo: string, ipAddress: string };
      const id = await this._usersService.verifyUserCredential(username, password);

      const accessToken = this._tokenManager.generateAccessToken({ id });
      const refreshToken = await this._authenticationsService.addRefreshToken(id, deviceInfo, ipAddress);

      const response = h.response({
        status: 'success',
        message: 'Authentication berhasil ditambahkan',
        data: {
          accessToken,
          refreshToken,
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

  async putAuthenticationHandler(request: Request, h: ResponseToolkit): Promise<ResponseObject> {
    try {
      this._validator.validatePutAuthenticationPayload(request.payload);

      const { refreshToken } = request.payload as { refreshToken: string };
      const [selector, token] = refreshToken.split('.');
      const id = await this._authenticationsService.findUserIdBySelector(selector);
      const verified = await this._authenticationsService.verifyRefreshToken(selector, token);
      if(verified) {
        await this._authenticationsService.revokeAllRefreshToken(id);
        throw new ClientError('Refresh token invalid, harap login kembali!');
      }
      const accessToken = this._tokenManager.generateAccessToken({ id });

      const response = h.response({
        status: 'success',
        message: 'Access token berhasil diperbarui',
        data: {
          accessToken,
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

  async deleteAuthenticationHandler(request: Request, h: ResponseToolkit): Promise<ResponseObject> {
    try {
      this._validator.validateDeleteAuthenticationPayload(request.payload);

      const { refreshToken } = request.payload as { refreshToken: string };
      const [selector, token] = refreshToken.split('.');
      await this._authenticationsService.verifyRefreshToken(selector, token);
      await this._authenticationsService.revokeRefreshToken(selector);

      const response = h.response({
        status: 'success',
        message: 'Refresh token berhasil dihapus',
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

export default AuthenticationsHandler;
