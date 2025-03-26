const { Pool } = require('pg');
const { nanoid } = require('nanoid');
const InvariantError = require('../../exceptions/InvariantError');
const { mapDBtoAlbum, mapDBToSongs } = require('../../utils');
const NotFoundError = require('../../exceptions/NotFoundError');

class AlbumsService {
  constructor(cacheService) {
    this._pool = new Pool();
    this._cacheService = cacheService;
  }

  async addAlbum({ name, year, cover = null }) {
    const id = ''.concat('album-', nanoid(16));
    const createdAt = new Date().toISOString();
    const updatedAt = createdAt;

    const query = {
      text: 'insert into albums values($1, $2, $3, $4, $5, $6) returning id',
      values: [id, name, year, cover, createdAt, updatedAt],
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

  async addAlbumCover(id, url) {
    const updatedAt = new Date().toISOString();

    const query = {
      text: 'update albums set cover = $1, updated_at = $2 where id = $3 returning id',
      values: [url, updatedAt, id],
    };

    const result = await this._pool.query(query);

    if (!result.rows.length) {
      throw new NotFoundError('Gagal menambahkan cover album. Id tidak ditemukan!');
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

  async verifyAlbumLikeById(albumId, userId) {
    const query = {
      text: 'select * from album_likes where album_id = $1 and user_id = $2',
      values: [albumId, userId],
    };

    const result = await this._pool.query(query);

    if (result.rows.length) {
      throw new InvariantError('Like gagal ditambahkan. Id sudah ada!');
    }
  }

  async addLikeAlbumById(albumId, userId) {
    await this.getAlbumById(albumId);

    await this.verifyAlbumLikeById(albumId, userId);

    const id = ''.concat('like-', nanoid(16));
    const createdAt = new Date().toISOString();
    const updatedAt = createdAt;

    const query = {
      text: 'insert into album_likes values($1, $2, $3, $4, $5) returning id',
      values: [id, albumId, userId, createdAt, updatedAt],
    };

    const result = await this._pool.query(query);

    if (!result.rows.length) {
      throw new InvariantError('Like gagal ditambahkan!');
    }

    this._cacheService.delete(`album_likes:${albumId}`);

    return result.rows[0].id;
  }

  async deleteLikeAlbumById(albumId, userId) {
    await this.getAlbumById(albumId);

    const query = {
      text: 'delete from album_likes where album_id = $1 and user_id = $2 returning id',
      values: [albumId, userId],
    };

    const result = await this._pool.query(query);

    this._cacheService.delete(`album_likes:${albumId}`);

    if (!result.rows.length) {
      throw new NotFoundError('Like gagal dihapus. Id tidak ditemukan!');
    }
  }

  async getLikesAlbumById(albumId) {
    try {
      const result = await this._cacheService.get(`album_likes:${albumId}`);
      return {
        likes: parseInt(result, 10),
        source: 'cache',
      };
    } catch (error) {
      const query = {
        text: 'select * from album_likes where album_id = $1',
        values: [albumId],
      };

      const result = await this._pool.query(query);

      this._cacheService.set(`album_likes:${albumId}`, JSON.stringify(result.rows.length));

      const likes = result.rows.length;

      return {
        likes,
        source: 'database',
      };
    }
  }
}

module.exports = AlbumsService;
