import { Pool } from 'pg';
import { InvariantError } from '../../exceptions';

class AuthenticationsService {
  constructor(private readonly _pool: Pool) {}

  async addRefreshToken(token: string): Promise<void> {
    const query = {
      text: 'insert into authentications values($1)',
      values: [token],
    };

    await this._pool.query(query);
  }

  async verifyRefreshToken(token: string): Promise<void> {
    const query = {
      text: 'select token from authentications where token = $1',
      values: [token],
    };

    const result = await this._pool.query(query);

    if (!result.rows.length) {
      throw new InvariantError('Refresh token tidak valid!');
    }
  }

  async deleteRefreshToken(token: string): Promise<void> {
    const query = {
      text: 'delete from authentications where token = $1',
      values: [token],
    };

    await this._pool.query(query);
  }
}

export default AuthenticationsService;
