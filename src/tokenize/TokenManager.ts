import Jwt from '@hapi/jwt';
import { InvariantError } from '../exceptions';

export const TokenManager = {
  generateAccessToken: (payload: { id: string }) => Jwt.token.generate(payload, process.env.ACCESS_TOKEN_KEY!),
  generateRefreshToken: (payload: { id: string }) => Jwt.token.generate(payload, process.env.REFRESH_TOKEN_KEY!),
  verifyRefreshToken: (refreshToken: string) => {
    try {
      const artifacts = Jwt.token.decode(refreshToken);
      Jwt.token.verifySignature(artifacts, process.env.REFRESH_TOKEN_KEY!);
      const { payload } = artifacts.decoded;
      return payload;
    } catch (error) {
      console.error(error);
      throw new InvariantError('Refresh token tidak valid');
    }
  },
};
