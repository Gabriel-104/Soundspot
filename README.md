# SoundSpot

SoundSpot is a dark-themed music library app built with React Native, Expo SDK 58, and Expo Router. It includes a simulated song-identification flow backed entirely by local mock data.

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
- Add, edit, view, and delete songs. Deletion requires confirmation.
- Simulated song identification from a local catalog, including identification history and save-to-library.
- Profile with account details and logout.
- Songs, identification history, and login session persist in AsyncStorage across app restarts.
- Zod form validation with inline errors, plus feedback for loading, empty results, and storage failures.

## Project structure

- `app/`: Expo Router screens and navigation.
- `src/`: Context, reusable components, schemas, theme, and mock data.

## Known limitations

- Song identification waits briefly and chooses a local catalog entry; it does not listen to audio or call a recognition service.
- Play/pause is a UI simulation and does not play audio.
- Authentication uses one predefined demo account and is not secure or connected to a backend.
