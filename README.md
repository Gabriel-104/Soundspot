# SoundSpot

SoundSpot is a dark-themed music library app built with React Native, Expo SDK 58, and Expo Router. It can play and identify bundled tracks from the local song collection.

## Setup

```sh
npm install
npx expo start
```

Open the project in Expo Go by scanning the QR code. Use `npx expo start --clear` if Metro needs its cache cleared.

## Features

- Supabase email/password sign-in and account creation, plus anonymous guest listening.
- Library with title/artist search and genre filters. Signed-in users can manage favorites and their library.
- View and play bundled songs. Tracks added to `src/songs/` appear in the library.
- Playback and local matching for audio files bundled in `src/songs/`.
- Signed-in users can upload audio and its title, artist, album, genre, and year from the Add Song page. Details are stored in the public-readable, uploader-write `song_metadata` table; owners can edit details for older uploads. All visitors can browse, play, and download songs in the Library and Identify tabs.
- Profile with account details and logout.
- Songs, identification history, and login session persist in AsyncStorage across app restarts.
- Zod form validation with inline errors, plus feedback for loading, empty results, and storage failures.

## Project structure

- `app/`: Expo Router screens and navigation.
- `src/`: Context, reusable components, schemas, theme, and mock data.
- `src/songs/`: bundled MP3, M4A, or WAV files. Their filenames become track titles in the library and Identify screen.

Add audio files to `src/songs/`, then reload or restart Expo so Metro can bundle them. The app can play and identify tracks in this local collection; recognizing music from the microphone requires an external audio-recognition service.

The Identify screen provides cloud song uploads for signed-in users. Uploads are stored under the user's ID and protected by Supabase Storage row-level security. The bucket is public for listening, so anyone can also download its audio files. Uploads are limited to supported audio types and 50 MB. Native downloads open the system share/save sheet; web downloads use the browser.

## Known limitations

- Local matching only identifies bundled tracks; it does not recognize ambient audio through the microphone.
- Manually added library songs do not include playable audio files.
- Guest access is for listening only; signing in is required to upload or manage personal library actions.
