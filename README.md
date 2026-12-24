# SoundSpot

SoundSpot is a dark-themed music library app built with React Native, Expo SDK 58, and Expo Router. It can play and identify bundled tracks from the local song collection.

## Setup

```sh
npm install
npx expo start
```

Open the project in Expo Go by scanning the QR code. Use `npx expo start --clear` if Metro needs its cache cleared.

## Mock login

- Email: `demo@soundspot.app`
- Password: `Music123`

## Features

- Welcome and validated mock-login screens.
- Library with title/artist search, genre and favorites filters, and favorite toggles.
- View and play bundled songs. Tracks added to `src/songs/` appear in the library.
- Playback and local matching for audio files bundled in `src/songs/`.
- Profile with account details and logout.
- Songs, identification history, and login session persist in AsyncStorage across app restarts.
- Zod form validation with inline errors, plus feedback for loading, empty results, and storage failures.

## Project structure

- `app/`: Expo Router screens and navigation.
- `src/`: Context, reusable components, schemas, theme, and mock data.
- `src/songs/`: bundled MP3, M4A, or WAV files. Their filenames become track titles in the library and Identify screen.

Add audio files to `src/songs/`, then reload or restart Expo so Metro can bundle them. The app can play and identify tracks in this local collection; recognizing music from the microphone requires an external audio-recognition service.

## Known limitations

- Local matching only identifies bundled tracks; it does not recognize ambient audio through the microphone.
- Manually added library songs do not include playable audio files.
- Authentication uses one predefined demo account and is not secure or connected to a backend.
