import { Pool } from 'pg';
import { nanoid } from 'nanoid';
import { ClientError, NotFoundError } from '../../exceptions';
import { mapDBtoSong, mapDBtoSongs } from '../../utils';

class SongsService {
  constructor(private readonly _pool: Pool) {}

  async addSong({ title, year, genre, performer, duration, albumId } :
    { title: string, year: string, genre: string, performer: string,
      duration: number | null, albumId: string | null }): Promise<string> {
    const id = ''.concat('song-', nanoid(16));
    const createdAt = new Date().toISOString();
    const updatedAt = createdAt;

    const query = {
      text: 'insert into songs values ($1, $2, $3, $4, $5, $6, $7, $8, $9) returning id',
      values: [
        id, title, year, genre, performer, duration, albumId, createdAt, updatedAt,
      ],
    };

    const result = await this._pool.query(query);

    if (!result.rows[0].id) {
      throw new ClientError('Lagu gagal ditambahkan!');
    }

    return result.rows[0].id;
  }

  async getSongs({ title, performer }: { title: string | null, performer: string | null }): Promise<{
    id: string, title: string, performer: string,
  }[]> {
    let query;
    if (title !== null && title !== undefined) {
      if (performer !== null && performer !== undefined) {
        query = {
          text: 'select * from songs where title ~* $1 and performer ~* $2',
          values: [title, performer],
        };
      } else {
        query = {
          text: 'select * from songs where title ~* $1',
          values: [title],
        };
      }
    } else if (performer !== null && performer !== undefined) {
      query = {
        text: 'select * from songs where performer ~* $1',
        values: [performer],
      };
    } else {
      query = 'select * from songs';
    }
    const result = await this._pool.query(query);
    return result.rows.map(mapDBtoSongs);
  }

  async getSongsByPlaylistId(id: string): Promise<{ id: string, title: string, performer: string }[]> {
    const query = {
      text: `select songs.id, songs.title, songs.performer from songs
      left join songs_on_playlist on songs.id = songs_on_playlist.song_id
      where songs_on_playlist.playlist_id = $1`,
      values: [id],
    };

    const songs = await this._pool.query(query);

    if (!songs.rows.length) {
      throw new NotFoundError('Lagu tidak ditemukan!');
    }

    return songs.rows;
  }

  async getSongById(id: string): Promise<{
    id: string, title: string, year: number, genre: string, performer: string, duration: number, albumId: string,
  }> {
    const query = {
      text: 'select * from songs where id = $1',
      values: [id],
    };

    const result = await this._pool.query(query);

    if (!result.rows.length) {
      throw new NotFoundError('Lagu tidak ditemukan!');
    }

    return result.rows.map(mapDBtoSong)[0];
  }

  async editSongById(id: string, {
    title, year, genre, performer, duration = null, albumId = null,
  } : {
    title: string, year: number, genre: string, performer: string, duration: number | null, albumId: string | null,
  }): Promise<void> {
    const updatedAt = new Date().toISOString();

    const query = {
      text: 'update songs set title = $1, year = $2, genre = $3, performer = $4, duration = $5,'
      + ' album_id = $6, updated_at = $7 where id = $8 returning id',
      values: [title, year, genre, performer, duration, albumId, updatedAt, id],
    };

    const result = await this._pool.query(query);

    if (!result.rows.length) {
      throw new NotFoundError('Gagal memperbarui lagu, id tidak ditemukan!');
    }
  }

  async deleteSongById(id: string): Promise<void> {
    const query = {
      text: 'delete from songs where id = $1 returning id',
      values: [id],
    };

    const result = await this._pool.query(query);

    if (!result.rows.length) {
      throw new NotFoundError('Lagu gagal dihapus. Id tidak ditemukan!');
    }
  }

  async addSongIntoPlaylist(playlistId: string, songId: string): Promise<string> {
    const id = ''.concat('songOnPlaylist-', nanoid(16));
    const createdAt = new Date().toISOString();
    const updatedAt = createdAt;

    const check = await this.getSongById(songId);

    if (!check) {
      throw new NotFoundError('Gagal menambahkan lagu ke playlist. Id lagu tidak ditemukan!');
    }

    const query = {
      text: 'insert into songs_on_playlist values ($1, $2, $3, $4, $5) returning id',
      values: [id, playlistId, songId, createdAt, updatedAt],
    };

    const result = await this._pool.query(query);

    return result.rows[0].id;
  }

  async deleteSongFromPlaylist(playlistId: string, songId: string): Promise<void> {
    const query = {
      text: 'delete from songs_on_playlist where playlist_id = $1 and song_id = $2 returning id',
      values: [playlistId, songId],
    };

    const result = await this._pool.query(query);

    if (!result.rows.length) {
      throw new NotFoundError('Gagal menghapus lagu, id tidak ditemukan!');
    }
  }
}

export default SongsService;
