import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { LOCAL_SONGS } from '../data/localSongs';
import { supabase } from '../lib/supabase';
import { listSharedSongs } from '../lib/songStorage';

const KEY = 'soundspot:v1';
const LEGACY_MOCK_SONG_IDS = new Set(['1', '2', '3', '4', '5', '6']);
const AppContext = createContext(null);
export const useApp = () => useContext(AppContext);

export function AppProvider({ children }) {
  const [songs, setSongs] = useState([]);
  const [history, setHistory] = useState([]);
  const [user, setUser] = useState(null);
  const [isGuest, setIsGuest] = useState(false);
  const [localFavorites, setLocalFavorites] = useState([]);
  const [cloudFavorites, setCloudFavorites] = useState([]);
  const [cloudSongs, setCloudSongs] = useState([]);
  const [cloudSongsLoading, setCloudSongsLoading] = useState(true);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [storageReady, setStorageReady] = useState(false);
  const writes = useRef(Promise.resolve());

  // Restore saved data once on startup and seed only when storage is empty.
  useEffect(() => {
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(KEY);
        if (raw) {
          const data = JSON.parse(raw);
          if (!Array.isArray(data.songs) || !Array.isArray(data.history)) {
            throw new Error('Saved library data has an invalid format.');
          }
          setSongs(data.songs.filter((song) => !LEGACY_MOCK_SONG_IDS.has(song.id)));
          setHistory(data.history);
          setLocalFavorites(Array.isArray(data.localFavorites) ? data.localFavorites : []);
          setCloudFavorites(Array.isArray(data.cloudFavorites) ? data.cloudFavorites : []);
        } else {
          setSongs([]);
        }
        setStorageReady(true);
      } catch (e) {
        setError('Could not load your saved data. Your existing library was not changed.');
      } finally { setLoading(false); }
    })();
  }, []);

  const refreshCloudSongs = useCallback(async () => {
    setCloudSongsLoading(true);
    try {
      const files = await listSharedSongs();
      setCloudSongs(files);
      return files;
    } finally {
      setCloudSongsLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshCloudSongs().catch((loadError) => {
      setError(`Could not load shared songs: ${loadError.message}`);
    });
  }, [refreshCloudSongs]);

  useEffect(() => {
    let mounted = true;

    supabase.auth.getSession().then(({ data }) => {
      if (!mounted) return;
      const sessionUser = data.session?.user;
      setUser(sessionUser ? {
        id: sessionUser.id,
        name: sessionUser.user_metadata?.name || sessionUser.email?.split('@')[0] || 'Listener',
        email: sessionUser.email,
      } : null);
      if (sessionUser) setIsGuest(false);
    });

    const { data: authSubscription } = supabase.auth.onAuthStateChange((_event, session) => {
      if (!mounted) return;
      const sessionUser = session?.user;
      setUser(sessionUser ? {
        id: sessionUser.id,
        name: sessionUser.user_metadata?.name || sessionUser.email?.split('@')[0] || 'Listener',
        email: sessionUser.email,
      } : null);
      if (sessionUser) setIsGuest(false);
      else if (_event === 'SIGNED_OUT') setIsGuest(false);
    });

    return () => {
      mounted = false;
      authSubscription.subscription.unsubscribe();
    };
  }, []);

  const continueAsGuest = () => {
    setUser(null);
    setIsGuest(true);
  };
  const leaveGuestMode = () => setIsGuest(false);

  // Queue writes so rapid edits cannot finish out of order.
  useEffect(() => {
    if (!storageReady) return;
    const snapshot = JSON.stringify({ songs, history, user, localFavorites, cloudFavorites });
    writes.current = writes.current
      .then(() => AsyncStorage.setItem(KEY, snapshot))
      .catch(() => setError('Could not save your changes. Please try again.'));
  }, [songs, history, user, localFavorites, cloudFavorites, storageReady]);

  const newId = () => Date.now().toString() + Math.floor(Math.random() * 1000);
  const addSong = (data) => {
    if (!user) return null;
    const id = newId();
    setSongs((p) => [{ ...data, id, favorite: false }, ...p]);
    return id;
  };
  const updateSong = (id, data) => {
    if (user) setSongs((p) => p.map((s) => (s.id === id ? { ...s, ...data } : s)));
  };
  const deleteSong = (id) => {
    if (user) setSongs((p) => p.filter((s) => s.id !== id));
  };
  const toggleFavorite = (id) => {
    if (!user) return;
    if (LOCAL_SONGS.some((song) => song.id === id)) {
      setLocalFavorites((current) => current.includes(id)
        ? current.filter((favoriteId) => favoriteId !== id)
        : [...current, id]);
      return;
    }
    if (cloudSongs.some((song) => song.id === id)) {
      setCloudFavorites((current) => current.includes(id)
        ? current.filter((favoriteId) => favoriteId !== id)
        : [...current, id]);
      return;
    }
    setSongs((p) => p.map((s) => (s.id === id ? { ...s, favorite: !s.favorite } : s)));
  };
  const addHistory = (song) => {
    if (user) setHistory((p) => [{ ...song, id: newId(), date: new Date().toISOString() }, ...p].slice(0, 20));
  };

  const librarySongs = [
    ...LOCAL_SONGS.map((song) => ({ ...song, favorite: localFavorites.includes(song.id) })),
    ...cloudSongs.map((song) => ({ ...song, favorite: cloudFavorites.includes(song.id) })),
    ...songs,
  ];
  const value = { songs: librarySongs, cloudSongs, history, user, isGuest, cloudSongsLoading, loading, error, setError, setUser, continueAsGuest, leaveGuestMode, refreshCloudSongs, addSong, updateSong, deleteSong, toggleFavorite, addHistory };
  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}
