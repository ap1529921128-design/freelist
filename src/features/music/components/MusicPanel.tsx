import { useState, useEffect, useCallback } from 'react';
import { Search, Play, Pause, Volume2, Plus, ListMusic, Trash2 } from 'lucide-react';
import { useMusicPlayer } from '../hooks/useMusicPlayer';

export function MusicPanel() {
  const {
    currentSong, isPlaying, volume, currentTime, duration,
    searchResults, playlist,
    search, playSong, togglePlay, seek, setVolume,
    addToPlaylist, removeFromPlaylist, playFromPlaylist, formatTime,
  } = useMusicPlayer();

  const [searchInput, setSearchInput] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const [activeTab, setActiveTab] = useState<'search' | 'playlist'>('search');

  // Debounce search
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(searchInput);
    }, 400);
    return () => clearTimeout(timer);
  }, [searchInput]);

  useEffect(() => {
    if (debouncedQuery) search(debouncedQuery);
  }, [debouncedQuery, search]);

  const handlePlayFromSearch = useCallback(async (song: typeof searchResults[0]) => {
    await playSong(song);
  }, [playSong]);

  const handleAddToPlaylist = useCallback((e: React.MouseEvent, song: typeof searchResults[0]) => {
    e.stopPropagation();
    addToPlaylist(song);
  }, [addToPlaylist]);

  const progressPercent = duration > 0 ? (currentTime / duration) * 100 : 0;

  return (
    <div className="panel music-panel">
      {/* Search */}
      <div className="music-search">
        <div className="search-input-wrapper">
          <Search size={16} className="search-icon" />
          <input
            className="input music-search-input"
            placeholder="搜索歌曲、歌手……"
            value={searchInput}
            onChange={e => setSearchInput(e.target.value)}
          />
        </div>
      </div>

      {/* Tabs */}
      <div className="mode-tabs" style={{ marginBottom: 12 }}>
        <button
          className={`mode-tab ${activeTab === 'search' ? 'active' : ''}`}
          onClick={() => setActiveTab('search')}
        >
          <Search size={14} /> 搜索
        </button>
        <button
          className={`mode-tab ${activeTab === 'playlist' ? 'active' : ''}`}
          onClick={() => setActiveTab('playlist')}
        >
          <ListMusic size={14} /> 播放列表 ({playlist.length})
        </button>
      </div>

      {/* Content */}
      <div className="music-content">
        {activeTab === 'search' ? (
          <div className="music-search-results">
            {searchResults.length === 0 && searchInput && (
              <div className="empty-state">
                <p>没有找到结果～换个关键词试试喵</p>
              </div>
            )}
            {searchResults.length === 0 && !searchInput && (
              <div className="empty-state">
                <p>🔍 搜一首想听的歌吧</p>
                <p style={{ fontSize: '0.75rem', marginTop: 8, color: 'var(--text-muted)' }}>
                  试试「轻音乐」「周杰伦」「钢琴曲」
                </p>
              </div>
            )}
            {searchResults.map(song => (
              <div
                key={song.id}
                className={`music-song-item ${currentSong?.id === song.id ? 'active' : ''}`}
                onClick={() => handlePlayFromSearch(song)}
              >
                <img
                  className="music-song-cover"
                  src={song.album.picUrl ? `${song.album.picUrl}?param=48y48` : ''}
                  alt=""
                  onError={e => { (e.target as HTMLImageElement).style.display = 'none'; }}
                />
                <div className="music-song-info">
                  <div className="music-song-name">{song.name}</div>
                  <div className="music-song-artist">
                    {song.artists.map(a => a.name).join(' / ')}
                  </div>
                </div>
                <div className="music-song-actions">
                  <span className="music-song-duration">{formatTime(song.duration / 1000)}</span>
                  <button
                    className="btn btn-ghost btn-icon music-add-btn"
                    onClick={e => handleAddToPlaylist(e, song)}
                    title="加入播放列表"
                  >
                    <Plus size={14} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="music-playlist">
            {playlist.length === 0 ? (
              <div className="empty-state">
                <p>📭 播放列表是空的</p>
                <p style={{ fontSize: '0.75rem', marginTop: 8, color: 'var(--text-muted)' }}>
                  搜歌然后点 + 加入列表～喵
                </p>
              </div>
            ) : (
              playlist.map(song => (
                <div
                  key={song.id}
                  className={`music-song-item ${currentSong?.id === song.id ? 'active' : ''}`}
                  onClick={() => playFromPlaylist(song)}
                >
                  <img
                    className="music-song-cover"
                    src={song.album.picUrl ? `${song.album.picUrl}?param=48y48` : ''}
                    alt=""
                    onError={e => { (e.target as HTMLImageElement).style.display = 'none'; }}
                  />
                  <div className="music-song-info">
                    <div className="music-song-name">{song.name}</div>
                    <div className="music-song-artist">
                      {song.artists.map(a => a.name).join(' / ')}
                    </div>
                  </div>
                  <button
                    className="btn btn-ghost btn-icon"
                    onClick={e => { e.stopPropagation(); removeFromPlaylist(song.id); }}
                    title="移除"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))
            )}
          </div>
        )}
      </div>

      {/* Now Playing Bar */}
      {currentSong && (
        <div className="music-now-playing">
          <div className="music-player-info">
            <img
              className="music-player-cover"
              src={currentSong.album.picUrl ? `${currentSong.album.picUrl}?param=100y100` : ''}
              alt=""
              onError={e => { (e.target as HTMLImageElement).style.display = 'none'; }}
            />
            <div className="music-player-meta">
              <div className="music-player-title">{currentSong.name}</div>
              <div className="music-player-artist">
                {currentSong.artists.map(a => a.name).join(' / ')}
              </div>
              {/* Progress Bar */}
              <div className="music-progress">
                <span className="music-time">{formatTime(currentTime)}</span>
                <div
                  className="music-progress-track"
                  onClick={e => {
                    const rect = e.currentTarget.getBoundingClientRect();
                    const pct = (e.clientX - rect.left) / rect.width;
                    seek(pct * duration);
                  }}
                >
                  <div className="music-progress-fill" style={{ width: `${progressPercent}%` }} />
                </div>
                <span className="music-time">{formatTime(duration)}</span>
              </div>
            </div>
          </div>
          <div className="music-player-controls">
            <button
              className={`btn btn-ghost btn-icon ${isPlaying ? 'active' : ''}`}
              onClick={togglePlay}
            >
              {isPlaying ? <Pause size={20} /> : <Play size={20} />}
            </button>
          </div>
          {/* Volume */}
          <div className="music-volume">
            <Volume2 size={14} />
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={volume}
              onChange={e => setVolume(parseFloat(e.target.value))}
              className="music-volume-slider"
            />
          </div>
        </div>
      )}
    </div>
  );
}
