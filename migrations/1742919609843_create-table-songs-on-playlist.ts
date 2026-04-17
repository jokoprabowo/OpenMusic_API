import type { MigrationBuilder } from 'node-pg-migrate';

export async function up(pgm: MigrationBuilder): Promise<void> {
  pgm.createTable('songs_on_playlist', {
    id: {
      type: 'VARCHAR(50)',
      primaryKey: true,
    },
    playlist_id: {
      type: 'VARCHAR(50)',
      notNull: true,
    },
    song_id: {
      type: 'VARCHAR(50)',
      notNull: true,
    },
    created_at: {
      type: 'timestamp',
      notNull: true,
      default: pgm.func('current_timestamp'),
    },
    updated_at: {
      type: 'timestamp',
      notNull: false,
    },
  });

  pgm.addConstraint('songs_on_playlist', 'fk_songs_on_playlist.playlist_id_playlists.id', {
    foreignKeys: {
      columns: 'playlist_id',
      references: 'playlists(id)',
      onDelete: 'CASCADE',
    },
  });

  pgm.addConstraint('songs_on_playlist', 'fk_songs_on_playlist.song_id_songs.id', {
    foreignKeys: {
      columns: 'song_id',
      references: 'songs(id)',
      onDelete: 'CASCADE',
    },
  });
};

export async function down(pgm: MigrationBuilder): Promise<void> {
  pgm.dropConstraint('songs_on_playlist', 'fk_songs_on_playlist.playlist_id_playlists.id');

  pgm.dropConstraint('songs_on_playlist', 'fk_songs_on_playlist.song_id_songs.id');

  pgm.dropTable('songs_on_playlist');
};
