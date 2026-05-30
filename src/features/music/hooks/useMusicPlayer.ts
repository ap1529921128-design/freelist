import { useState, useCallback, useRef, useEffect } from 'react';
import type { NeteaseSong, PlayerState } from '../../../shared/types';

const API_BASE = '/api/netease';

async function searchSongs(keywords: string): Promise<NeteaseSong[]> {
  const res = await fetch(`${API_BASE}/search?keywords=${encodeURIComponent(keywords)}&limit=30`);
  const data = await res.json();
  return (data.result?.songs || []).map((s: any) => ({
    id: s.id,
    name: s.name,
    artists: (s.artists || []).map((a: any) => ({ id: a.id, name: a.name })),
    album: s.al ? { id: s.al.id, name: s.al.name, picUrl: s.al.picUrl } :
           s.album ? { id: s.album.id, name: s.album.name, picUrl: s.album.picUrl } :
           { id: 0, name: '', picUrl: '' },
    duration: s.duration || 0,
  }));
}

async function getSongUrl(id: number): Promise<string> {
  const res = await fetch(`${API_BASE}/song/url/v1?id=${id}&level=standard`);
  const data = await res.json();
  const urlData = data.data?.[0];
  return urlData?.url || '';
}

export function useMusicPlayer() {
  const [state, setState] = useState<PlayerState>({
    currentSong: null,
    isPlaying: false,
    volume: 0.6,
    currentTime: 0,
    duration: 0,
    playlist: [],
    searchResults: [],
  });

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    if (!audioRef.current) {
      audioRef.current = new Audio();
      audioRef.current.volume = state.volume;
    }
    const audio = audioRef.current;

    const handleTimeUpdate = () => {
      setState(prev => ({ ...prev, currentTime: audio.currentTime }));
    };
    const handleDurationChange = () => {
      setState(prev => ({ ...prev, duration: audio.duration }));
    };
    const handleEnded = () => {
      setState(prev => ({ ...prev, isPlaying: false, currentTime: 0 }));
    };

    audio.addEventListener('timeupdate', handleTimeUpdate);
    audio.addEventListener('durationchange', handleDurationChange);
    audio.addEventListener('ended', handleEnded);

    return () => {
      audio.removeEventListener('timeupdate', handleTimeUpdate);
      audio.removeEventListener('durationchange', handleDurationChange);
      audio.removeEventListener('ended', handleEnded);
    };
  }, []);

  // Sync volume
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.volume = state.volume;
    }
  }, [state.volume]);

  const search = useCallback(async (query: string) => {
    setSearchQuery(query);
    if (!query.trim()) {
      setState(prev => ({ ...prev, searchResults: [] }));
      return;
    }
    try {
      const songs = await searchSongs(query);
      setState(prev => ({ ...prev, searchResults: songs }));
    } catch {
      setState(prev => ({ ...prev, searchResults: [] }));
    }
  }, []);

  const playSong = useCallback(async (song: NeteaseSong) => {
    const audio = audioRef.current;
    if (!audio) return;

    try {
      const url = await getSongUrl(song.id);
      if (!url) return;
      audio.src = url;
      await audio.play();
      setState(prev => ({
        ...prev,
        currentSong: song,
        isPlaying: true,
        currentTime: 0,
      }));
    } catch {
      // silent fail
    }
  }, []);

  const togglePlay = useCallback(async () => {
    const audio = audioRef.current;
    if (!audio || !state.currentSong) return;

    if (state.isPlaying) {
      audio.pause();
      setState(prev => ({ ...prev, isPlaying: false }));
    } else {
      try {
        if (!audio.src) {
          const url = await getSongUrl(state.currentSong.id);
          if (!url) return;
          audio.src = url;
        }
        await audio.play();
        setState(prev => ({ ...prev, isPlaying: true }));
      } catch {
        // silent fail
      }
    }
  }, [state.isPlaying, state.currentSong]);

  const seek = useCallback((time: number) => {
    if (audioRef.current) {
      audioRef.current.currentTime = time;
      setState(prev => ({ ...prev, currentTime: time }));
    }
  }, []);

  const setVolume = useCallback((v: number) => {
    setState(prev => ({ ...prev, volume: Math.max(0, Math.min(1, v)) }));
  }, []);

  const addToPlaylist = useCallback((song: NeteaseSong) => {
    setState(prev => ({
      ...prev,
      playlist: [...prev.playlist.filter(s => s.id !== song.id), song],
    }));
  }, []);

  const removeFromPlaylist = useCallback((songId: number) => {
    setState(prev => ({
      ...prev,
      playlist: prev.playlist.filter(s => s.id !== songId),
    }));
  }, []);

  const playFromPlaylist = useCallback(async (song: NeteaseSong) => {
    await playSong(song);
  }, [playSong]);

  const formatTime = useCallback((seconds: number): string => {
    if (!seconds || !isFinite(seconds)) return '00:00';
    const m = Math.floor(seconds / 60);
    const s = Math.floor(seconds % 60);
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  }, []);

  return {
    ...state,
    audioRef,
    searchQuery,
    search,
    playSong,
    togglePlay,
    seek,
    setVolume,
    addToPlaylist,
    removeFromPlaylist,
    playFromPlaylist,
    formatTime,
  };
}
