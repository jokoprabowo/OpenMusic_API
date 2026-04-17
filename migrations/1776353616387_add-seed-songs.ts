import { MigrationBuilder } from 'node-pg-migrate';

export async function up(pgm: MigrationBuilder): Promise<void> {
  pgm.sql(
    `INSERT INTO songs (id, title, year, genre, performer, duration) VALUES
    ('song-1a2B3c4D5e6F7g8H', 'Tak Ingin Usai', 2022, 'Pop', 'Keisya Levronka', 220),
    ('song-2b3C4d5E6f7G8h9I', 'Sial', 2023, 'Pop', 'Mahalini', 230),
    ('song-3c4D5e6F7g8H9i0J', 'Hati-Hati di Jalan', 2022, 'Pop', 'Tulus', 235),
    ('song-4d5E6f7G8h9I0j1K', 'Monokrom', 2016, 'Pop', 'Tulus', 250),
    ('song-5e6F7g8H9i0J1k2L', 'Komang', 2022, 'Pop', 'Raim Laode', 240),
    ('song-6f7G8h9I0j1K2l3M', 'Evaluasi', 2019, 'Indie', 'Hindia', 245),
    ('song-7g8H9i0J1k2L3m4N', 'Secukupnya', 2019, 'Indie', 'Hindia', 250),
    ('song-8h9I0j1K2l3M4n5O', 'Zona Nyaman', 2018, 'Indie', 'Fourtwnty', 255),
    ('song-9i0J1k2L3m4N5o6P', 'Rumah Kita', 2015, 'Indie', 'Fourtwnty', 260),
    ('song-A0j1K2l3M4n5O6p7Q', 'Melukis Senja', 2020, 'Pop', 'Budi Doremi', 230),

    ('song-B1k2L3m4N5o6P7q8R', 'Mesin Waktu', 2021, 'Pop', 'Budi Doremi', 240),
    ('song-C2l3M4n5O6p7Q8r9S', 'Cinta Luar Biasa', 2018, 'Pop', 'Andmesh', 240),
    ('song-D3m4N5o6P7q8R9s0T', 'Hanya Rindu', 2019, 'Pop', 'Andmesh', 235),
    ('song-E4n5O6p7Q8r9S0t1U', 'Resah Jadi Luka', 2019, 'Pop', 'Daun Jatuh', 250),
    ('song-F5o6P7q8R9s0T1u2V', 'Surat Cinta Untuk Starla', 2016, 'Pop', 'Virgoun', 260),
    ('song-G6p7Q8r9S0t1U2v3W', 'Selamat Tinggal', 2020, 'Pop', 'Virgoun', 245),
    ('song-H7q8R9s0T1u2V3w4X', 'Akad', 2017, 'Indie', 'Payung Teduh', 255),
    ('song-I8r9S0t1U2v3W4x5Y', 'Untuk Perempuan yang Sedang di Pelukan', 2016, 'Indie', 'Payung Teduh', 260),
    ('song-J9s0T1u2V3w4X5y6Z', 'Runtuh', 2021, 'Pop', 'Feby Putri ft. Fiersa Besari', 245),
    ('song-K0t1U2v3W4x5Y6z7A', 'Pupus', 2002, 'Pop', 'Dewa 19', 260),

    ('song-L1u2V3w4X5y6Z7a8B', 'Kangen', 1992, 'Pop', 'Dewa 19', 255),
    ('song-M2v3W4x5Y6z7A8b9C', 'Separuh Nafas', 2000, 'Rock', 'Dewa 19', 245),
    ('song-N3w4X5y6Z7a8B9c0D', 'Dan', 1999, 'Pop', 'Sheila On 7', 245),
    ('song-O4x5Y6z7A8b9C0d1E', 'Seberapa Pantas', 2002, 'Pop', 'Sheila On 7', 255),
    ('song-P5y6Z7a8B9c0D1e2F', 'Bintang di Surga', 2004, 'Rock', 'Peterpan', 250),
    ('song-Q6z7A8b9C0d1E2f3G', 'Walau Habis Terang', 2004, 'Rock', 'Peterpan', 255),
    ('song-R7A8b9C0d1E2f3G4H', 'Dia', 2016, 'Pop', 'Anji', 230),
    ('song-S8b9C0d1E2f3G4H5I', 'Menunggu Kamu', 2016, 'Pop', 'Anji', 235),
    ('song-T9C0d1E2f3G4H5I6J', 'Dekat di Hati', 2014, 'Pop', 'RAN', 245),
    ('song-U0d1E2f3G4H5I6J7K', 'Jangan Menyerah', 2009, 'Pop', 'D''Masiv', 245),

    ('song-V1E2f3G4H5I6J7K8L', 'Bintang Kehidupan', 1989, 'Rock', 'Nike Ardilla', 250),
    ('song-W2f3G4H5I6J7K8L9M', 'Sunny', 2017, 'Pop', 'Isyana Sarasvati', 235),
    ('song-X3G4H5I6J7K8L9M0N', 'Tetap Dalam Jiwa', 2015, 'Pop', 'Isyana Sarasvati', 250),
    ('song-Y4H5I6J7K8L9M0N1O', 'Cinta Sejati', 2014, 'Pop', 'BCL', 240),
    ('song-Z5I6J7K8L9M0N1O2P', 'Sadis', 2008, 'Pop', 'Afgan', 240),
    ('song-a6J7K8L9M0N1O2P3Q', 'Terpukau', 2020, 'Pop', 'Glenn Fredly ft. Yura Yunita', 230),
    ('song-b7K8L9M0N1O2P3Q4R', 'Tak Ada Logika', 2005, 'Pop', 'Agnez Mo', 240),
    ('song-c8L9M0N1O2P3Q4R5S', 'Coke Bottle', 2014, 'Pop', 'Agnez Mo', 235),
    ('song-d9M0N1O2P3Q4R5S6T', 'Laskar Pelangi', 2008, 'Pop', 'Nidji', 250),
    ('song-e0N1O2P3Q4R5S6T7U', 'Hapus Aku', 2005, 'Pop', 'Nidji', 245),

    ('song-f1O2P3Q4R5S6T7U8V', 'Sempurna', 2005, 'Pop', 'Andra and The Backbone', 250),
    ('song-g2P3Q4R5S6T7U8V9W', 'Main Hati', 2013, 'Pop', 'Andra and The Backbone', 240),
    ('song-h3Q4R5S6T7U8V9W0X', 'Kenangan Terindah', 2008, 'Pop', 'Samsons', 245),
    ('song-i4R5S6T7U8V9W0X1Y', 'Naluri Lelaki', 2006, 'Pop', 'Samsons', 250),
    ('song-j5S6T7U8V9W0X1Y2Z', 'Munajat Cinta', 2008, 'Rock', 'The Rock', 260),
    ('song-k6T7U8V9W0X1Y2Z3a', 'Cinta Ini Membunuhku', 2008, 'Rock', 'D''Masiv', 250),
    ('song-l7U8V9W0X1Y2Z3a4b', 'Pergilah Kasih', 1989, 'Pop', 'Chrisye', 260),
    ('song-m8V9W0X1Y2Z3a4b5c', 'Kala Cinta Menggoda', 1997, 'Pop', 'Chrisye', 255),
    ('song-n9W0X1Y2Z3a4b5c6d', 'Kasih Putih', 2001, 'Pop', 'Glenn Fredly', 250),
    ('song-o0X1Y2Z3a4b5c6d7e', 'Januari', 2006, 'Pop', 'Glenn Fredly', 245);`
  );
}

export async function down(pgm: MigrationBuilder): Promise<void> {
  pgm.sql(
    'DELETE FROM songs;'
  );
}
