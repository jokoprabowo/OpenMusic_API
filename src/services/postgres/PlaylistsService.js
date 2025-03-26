const { Pool } = require('pg');
const { nanoid } = require('nanoid');
const InvariantError = require('../../exceptions/InvariantError');
const NotFoundError = require('../../exceptions/NotFoundError');
const AuthorizationError = require('../../exceptions/AuthorizationError');

class PlaylistsService {
  constructor(collaborationsService, songService) {
    this._pool = new Pool();
    this._collaborationsService = collaborationsService;
    this._songService = songService;
  }

  async addPlaylist(name, owner) {
    const id = ''.concat('playlist-', nanoid(16));
    const createdAt = new Date().toISOString();
    const updatedAt = createdAt;
    const query = {
      text: 'insert into playlists values($1, $2, $3, $4, $5) returning id',
      values: [id, name, owner, createdAt, updatedAt],
    };

    const result = await this._pool.query(query);

    if (!result.rows.length) {
      throw new InvariantError('Playlist gagal ditambahkan!');
    }

    return result.rows[0].id;
  }

  async getPlaylistsByUserId(id) {
    const query = {
      text: `select playlists.id, playlists.name, users.username
      from playlists
      left join collaborations on collaborations.playlist_id = playlists.id
      left join users on users.id = playlists.owner
      where collaborations.user_id = $1 or playlists.owner = $1`,
      values: [id],
    };

    const result = await this._pool.query(query);

    return result.rows;
  }

  async getPlaylistById(playlistId, owner) {
    await this.verifyPlaylistAccess(playlistId, owner);

    const query = {
      text: `select playlists.id, playlists.name, users.username
      from playlists
      left join users on users.id = playlists.owner
      where playlists.id = $1`,
      values: [playlistId],
    };

    const result = await this._pool.query(query);

    if (!result.rows.length) {
      throw new NotFoundError('Playlist tidak ditemukan!');
    }

    return result.rows[0];
  }

  async getSongsByPlaylistId(playlistId) {
    const query = {
      text: 'select id, name from playlists where id = $1',
      values: [playlistId],
    };

    const result = await this._pool.query(query);
    const results = await this._songService.getSongsByPlaylistId(playlistId);

    const playlist = result.rows[0];
    const songs = results.rows;

    playlist.songs = songs;

    return playlist;
  }

  async verifyPlaylistOwner(playlistId, owner) {
    const query = {
      text: 'select * from playlists where id = $1',
      values: [playlistId],
    };

    const result = await this._pool.query(query);

    if (!result.rows.length) {
      throw new NotFoundError('Playlist tidak ditemukan!');
    }

    const playlist = result.rows[0];

    if (playlist.owner !== owner) {
      throw new AuthorizationError('Anda tidak berhak mengakses resource ini');
    }
  }

  async deletePlaylistById(playlistId, owner) {
    await this.verifyPlaylistOwner(playlistId, owner);

    const query = {
      text: 'delete from playlists where id = $1 returning id',
      values: [playlistId],
    };

    const result = await this._pool.query(query);

    if (!result.rows.length) {
      throw new NotFoundError('Playlist gagal dihapus. Id tidak ditemukan!');
    }
  }

  async verifyPlaylistAccess(playlistId, userId) {
    try {
      await this.verifyPlaylistOwner(playlistId, userId);
    } catch (error) {
      if (error instanceof NotFoundError) {
        throw error;
      }
      try {
        await this._collaborationsService.verifyCollaborator(playlistId, userId);
      } catch {
        throw error;
      }
    }
  }
}

module.exports = PlaylistsService;
