import { Pool } from 'pg';
import { nanoid } from 'nanoid';
import crypto from 'node:crypto';
import { encryptInput, checkInput } from '../../utils';
import { ClientError } from '../../exceptions';

class AuthenticationsService {
  constructor(private readonly _pool: Pool) {}

  async addRefreshToken(userId: string, deviceInfo: string | null, ipAddress: string | null): Promise<string> {
    const id = ''.concat('token-', nanoid(16));
    const selector = crypto.randomBytes(32).toString('hex');
    const token = crypto.randomBytes(32).toString('hex');
    const hashedToken = await encryptInput(token);
    const expireDate = new Date();
    expireDate.setDate(expireDate.getDate() + 7);
    const expiresAt = expireDate.toISOString();

    const query = {
      text: 'insert into authentications values($1,$2,$3,$4,$5,$6,default,$7)',
      values: [id, userId, selector, hashedToken, deviceInfo, ipAddress, expiresAt],
    };

    await this._pool.query(query);

    return (selector+'.'+token);
  }

  async findUserIdBySelector(selector: string): Promise<string> {
    const query = {
      text: 'select user_id from authentications where selector = $1',
      values: [selector],
    };
    
    const { rows } = await this._pool.query(query);
    if(!rows[0]) {
      throw new ClientError('Refresh token tidak valid!');
    }

    return rows[0].user_id;
  }

  async verifyRefreshToken(selector: string, token: string): Promise<boolean> {
    const query = {
      text: 'select token, is_revoked from authentications where selector = $1 and expires_at > now()',
      values: [selector],
    };

    const activeToken = (await this._pool.query(query)).rows[0];
    if (!activeToken) {
      throw new ClientError('Refresh token tidak valid!');
    }

    const isMatch = await checkInput(token, activeToken.token);

    if (!isMatch) {
      throw new ClientError('Refresh token tidak valid!');
    }

    return activeToken.is_revoked;
  }

  async revokeRefreshToken(selector: string): Promise<void> {
    const query = {
      text: 'update authentications set is_revoked = true where selector = $1',
      values: [selector],
    };

    await this._pool.query(query);
  }

  async revokeAllRefreshToken(userId: string): Promise<void> {
    const query = {
      text: 'update authentications set is_revoked = true where user_id = $1',
      values: [userId],
    };

    await this._pool.query(query);
  }
}

export default AuthenticationsService;
