import { createContext, useContext, useEffect, useRef, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { MOCK_SONGS } from '../data/mockData';

const KEY = 'soundspot:v1';
const AppContext = createContext(null);
export const useApp = () => useContext(AppContext);

export function AppProvider({ children }) {
  const [songs, setSongs] = useState([]);
  const [history, setHistory] = useState([]);
  const [user, setUser] = useState(null);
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
          setSongs(data.songs);
          setHistory(data.history);
          setUser(data.user ?? null);
        } else {
          setSongs(MOCK_SONGS);
        }
        setStorageReady(true);
      } catch (e) {
        setError('Could not load your saved data. Your existing library was not changed.');
      } finally { setLoading(false); }
    })();
  }, []);

  // Queue writes so rapid edits cannot finish out of order.
  useEffect(() => {
    if (!storageReady) return;
    const snapshot = JSON.stringify({ songs, history, user });
    writes.current = writes.current
      .then(() => AsyncStorage.setItem(KEY, snapshot))
      .catch(() => setError('Could not save your changes. Please try again.'));
  }, [songs, history, user, storageReady]);

  const newId = () => Date.now().toString() + Math.floor(Math.random() * 1000);
  const addSong = (data) => { const id = newId(); setSongs((p) => [{ ...data, id, favorite: false }, ...p]); return id; };
  const updateSong = (id, data) => setSongs((p) => p.map((s) => (s.id === id ? { ...s, ...data } : s)));
  const deleteSong = (id) => setSongs((p) => p.filter((s) => s.id !== id));
  const toggleFavorite = (id) => setSongs((p) => p.map((s) => (s.id === id ? { ...s, favorite: !s.favorite } : s)));
  const addHistory = (song) => setHistory((p) => [{ ...song, id: newId(), date: new Date().toISOString() }, ...p].slice(0, 20));

  const value = { songs, history, user, loading, error, setError, setUser, addSong, updateSong, deleteSong, toggleFavorite, addHistory };
  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}
