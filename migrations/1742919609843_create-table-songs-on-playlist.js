exports.shorthands = undefined;

exports.up = (pgm) => {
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
      type: 'TEXT',
      notNull: true,
    },
    updated_at: {
      type: 'TEXT',
      notNull: true,
    },
  });

  pgm.addConstraint('songs_on_playlist', 'fk_songs_on_playlist.playlist_id_playlists.id', {
    foreignKeys: {
      columns: 'playlist_id',
      references: 'playlists(id)',
      onDelete: 'cascade',
    },
  });

  pgm.addConstraint('songs_on_playlist', 'fk_songs_on_playlist.song_id_songs.id', {
    foreignKeys: {
      columns: 'song_id',
      references: 'songs(id)',
      onDelete: 'cascade',
    },
  });
};

exports.down = (pgm) => {
  pgm.dropConstraint('songs_on_playlist', 'fk_songs_on_playlist.playlist_id_playlists.id');

  pgm.dropConstraint('songs_on_playlist', 'fk_songs_on_playlist.song_id_songs.id');

  pgm.dropTable('songs_on_playlist');
};
