const { nanoid } = require('nanoid');
const { Pool } = require('pg');
const InvariantError = require('../../exceptions/InvariantError');

class ActivitiesService {
  constructor() {
    this._pool = new Pool();
  }

  async addActivities(playlistId, songId, userId, action) {
    const id = ''.concat('activity-', nanoid(16));
    const createdAt = new Date().toISOString();
    const updatedAt = createdAt;

    const query = {
      text: 'insert into activities values($1, $2, $3, $4, $5, $6, $7) returning id',
      values: [id, playlistId, songId, userId, action, createdAt, updatedAt],
    };

    const result = await this._pool.query(query);

    if (!result.rows.length) {
      throw new InvariantError('Aktivitas gagal ditambahkan!');
    }
  }

  async getActivitiesByPlaylistId(playlistId) {
    const query = {
      text: `select users.username, songs.title, activities.action, activities.created_at as time
      from activities
      left join users on users.id = activities.user_id
      left join playlists on playlists.id = activities.playlist_id
      left join songs on songs.id = activities.song_id
      where activities.playlist_id = $1`,
      values: [playlistId],
    };

    const result = await this._pool.query(query);

    return result.rows;
  }
}

module.exports = ActivitiesService;
