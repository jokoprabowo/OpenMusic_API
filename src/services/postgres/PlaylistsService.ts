import { Pool } from 'pg';
import { nanoid } from 'nanoid';
import { AuthorizationError, InvariantError, NotFoundError } from '../../exceptions';
import CollaborationsService from './CollaborationsService';
import SongsService from './SongsService';

class PlaylistsService {
  constructor(
    private readonly _pool: Pool,
    private readonly _collaborationsService: CollaborationsService,
    private readonly _songsService: SongsService) {}

  async addPlaylist(name: string, owner: string): Promise<string> {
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

  async getPlaylistsByUserId(id: string): Promise<{ id: string, name: string, username: string }[]> {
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

  async getPlaylistById(playlistId: string, owner: string): Promise<{ id: string, name: string, username: string,
    songs: { id: string, title: string, performer: string }[] }> {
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

  async getSongsByPlaylistId(playlistId: string): Promise<{ id: string, name: string }[]> {
    const query = {
      text: 'select id, name from playlists where id = $1',
      values: [playlistId],
    };

    const result = await this._pool.query(query);
    const results = await this._songsService.getSongsByPlaylistId(playlistId);

    const playlist = result.rows[0];
    const songs = results;

    playlist.songs = songs;

    return playlist;
  }

  async verifyPlaylistOwner(playlistId: string, owner: string): Promise<void> {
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

  async deletePlaylistById(playlistId: string, owner: string): Promise<void> {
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

  async verifyPlaylistAccess(playlistId: string, userId: string): Promise<void> {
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

export default PlaylistsService;
