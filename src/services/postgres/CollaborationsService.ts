import { nanoid } from 'nanoid';
import { Pool } from 'pg';
import { InvariantError, NotFoundError } from '../../exceptions';
import UsersService from './UsersService';

class CollaborationsService {
  constructor(
    private readonly _pool: Pool,
    private readonly _usersService: UsersService,
  ) {}

  async addCollaboration(playlistId: string, userId: string): Promise<string> {
    await this._usersService.getUserById(userId);

    const id = ''.concat('collaboration-', nanoid(16));
    const createdAt = new Date().toISOString();
    const updatedAt = createdAt;

    const query = {
      text: 'insert into collaborations values($1, $2, $3, $4, $5) returning id',
      values: [id, playlistId, userId, createdAt, updatedAt],
    };

    const result = await this._pool.query(query);

    if (!result.rows.length) {
      throw new NotFoundError('Kolaborasi gagal ditambahkan!, Id tidak ditemukan!');
    }

    return result.rows[0].id;
  }

  async deleteCollaborationByPlaylistAndUserId(playlistId: string, userId: string): Promise<void> {
    const query = {
      text: 'delete from collaborations where playlist_id = $1 and user_id = $2 returning id',
      values: [playlistId, userId],
    };

    const result = await this._pool.query(query);

    if (!result.rows.length) {
      throw new NotFoundError('Kolaborasi gagal dihapus. Id tidak ditemukan!');
    }
  }

  async verifyCollaborator(playlistId: string, userId: string): Promise<void> {
    const query = {
      text: 'select * from collaborations where playlist_id = $1 and user_id = $2',
      values: [playlistId, userId],
    };

    const result = await this._pool.query(query);

    if (!result.rows.length) {
      throw new InvariantError('Kolaborasi gagal diverifikasi!');
    }
  }
}

export default CollaborationsService;
