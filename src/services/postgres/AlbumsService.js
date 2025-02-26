const { Pool } = require('pg');
const { nanoid } = require('nanoid');
const InvariantError = require('../../exceptions/InvariantError');
const { mapDBtoAlbum, mapDBToSongs } = require('../../utils');
const NotFoundError = require('../../exceptions/NotFoundError');

class AlbumsService {
  constructor() {
    this._pool = new Pool();
  }

  async addAlbum({ name, year }) {
    const id = ''.concat('album-', nanoid(16));
    const createdAt = new Date().toISOString();
    const updatedAt = createdAt;

    const query = {
      text: 'insert into albums values($1, $2, $3, $4, $5) returning id',
      values: [id, name, year, createdAt, updatedAt],
    };

    const result = await this._pool.query(query);

    if (!result.rows[0].id) {
      throw new InvariantError('Album gagal ditambahkan!');
    }

    return result.rows[0].id;
  }

  async getAlbumById(id) {
    const query = {
      text: 'select * from albums where id = $1',
      values: [id],
    };

    const songlist = {
      text: 'select * from songs where album_id = $1',
      values: [id],
    };

    const album = await this._pool.query(query);
    const songs = await this._pool.query(songlist);

    const result = album.rows.map(mapDBtoAlbum)[0];

    if (!result) {
      throw new NotFoundError('Album tidak ditemukan!');
    }

    if (!songs.rows.length) {
      result.songs = songs.rows;
    } else {
      result.songs = songs.rows.map(mapDBToSongs);
    }

    return result;
  }

  async editAlbumById(id, { name, year }) {
    const updatedAt = new Date().toISOString();

    const query = {
      text: 'update albums set name = $1, year = $2, updated_at = $3 where id = $4 returning id',
      values: [name, year, updatedAt, id],
    };

    const result = await this._pool.query(query);

    if (!result.rows.length) {
      throw new NotFoundError('Gagal memperbarui album. Id tidak ditemukan!');
    }
  }

  async deleteAlbumById(id) {
    const query = {
      text: 'delete from albums where id = $1 returning id',
      values: [id],
    };

    const result = await this._pool.query(query);

    if (!result.rows.length) {
      throw new NotFoundError('Album gagal dihapus. Id tidak ditemukan!');
    }
  }
}

module.exports = AlbumsService;
