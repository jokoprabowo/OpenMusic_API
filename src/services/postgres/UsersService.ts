import { Pool } from 'pg';
import { nanoid } from 'nanoid';
import bcrypt from 'bcrypt';
import { AuthenticationError, InvariantError, NotFoundError} from '../../exceptions';

class UsersService {
  constructor(private readonly _pool: Pool) {}

  async addUser({ username, password, fullname }: { username: string, password: string, fullname: string }):
  Promise<string> {
    await this.verifyNewUsername(username);
    const id = ''.concat('user-', nanoid(16));
    const hashedPassword = await bcrypt.hash(password, 10);
    const createdAt = new Date().toISOString();
    const updatedAt = createdAt;

    const query = {
      text: 'insert into users values($1, $2, $3, $4, $5, $6) returning id',
      values: [id, username, hashedPassword, fullname, createdAt, updatedAt],
    };

    const result = await this._pool.query(query);

    if (!result.rows.length) {
      throw new InvariantError('Pengguna gagal ditambahkan!');
    }

    return result.rows[0].id;
  }

  async getUserById(userId: string): Promise<void> {
    const query = {
      text: 'select * from users where id = $1',
      values: [userId],
    };

    const result = await this._pool.query(query);
    if (!result.rows.length) {
      throw new NotFoundError('Pengguna tidak ditemukan!');
    }
  }

  async verifyNewUsername(username: string): Promise<void> {
    const query = {
      text: 'select username from users where username = $1',
      values: [username],
    };

    const result = await this._pool.query(query);

    if (result.rows.length > 0) {
      throw new InvariantError('Gagal menambahkan pengguna. Username sudah digunakan.');
    }
  }

  async verifyUserCredential(username: string, password: string): Promise<string> {
    const query = {
      text: 'select id, password from users where username = $1',
      values: [username],
    };

    const result = await this._pool.query(query);

    if (!result.rows.length) {
      throw new AuthenticationError('Kredensial yang anda berikan salah!');
    }

    const { id, password: hashedPassword } = result.rows[0];

    const match = await bcrypt.compare(password, hashedPassword);

    if (!match) {
      throw new AuthenticationError('Kredensial yang anda berikan salah!');
    }

    return id;
  }
}

export default UsersService;
