const mapDBtoAlbum = ({
  id,
  name,
  year,
  created_at,
  updated_at,
}) => ({
  id,
  name,
  year,
  createdAt: created_at,
  updatedA: updated_at,
});

const mapDBtoSong = ([
  title,
  year,
  genre,
  performer,
  duraion,
  albumId,
  created_at,
  updated_at,
]) => ({
  title,
  year,
  genre,
  performer,
  duraion,
  albumId,
  createdAt: created_at,
  updatedA: updated_at,
});

module.exports = { mapDBtoAlbum, mapDBtoSong };
