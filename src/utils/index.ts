export const mapDBtoAlbum = ({
  id,
  name,
  year,
  cover,
  songs,
}: {
  id: string,
  name: string,
  year: number,
  cover: string,
  songs?: typeof mapDBtoSongs[],
}) => ({
  id,
  name,
  year,
  coverUrl: cover,
  songs,
});

export const mapDBtoSongs = ({
  id,
  title,
  performer,
} : {
  id: string,
  title: string,
  performer: string,
}) => ({
  id,
  title,
  performer,
});

export const mapDBtoSong = ({
  id,
  title,
  year,
  genre,
  performer,
  duration,
  album_id,
} : {
  id: string,
  title: string,
  year: number,
  genre: string,
  performer: string,
  duration: number,
  album_id: string,
}) => ({
  id,
  title,
  year,
  genre,
  performer,
  duration,
  albumId: album_id,
});

export { encryptInput, checkInput } from './encrypt';
